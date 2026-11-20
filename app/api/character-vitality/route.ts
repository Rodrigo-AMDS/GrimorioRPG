import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { canManageCampaign, requireCampaignAccess } from "@/lib/authorization";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { abilityModifier } from "@/lib/condition-rules";
import { recoveryMatches } from "@/lib/rest-rules";
import { effectiveAbilityScores } from "@/lib/ability-scores";

const operationSchema = z.object({
  campaignId: z.string().uuid(),
  characterId: z.string().uuid(),
  operation: z.enum(["damage", "heal", "temporary", "short-die"]),
  amount: z.coerce.number().int().min(0).max(9999).optional(),
  temporaryChoice: z.enum(["keep", "replace"]).optional(),
  roll: z.coerce.number().int().min(1).max(100).optional(),
});

type JsonRecord = Record<string, unknown>;
const record = (value: unknown): JsonRecord =>
  value && typeof value === "object" && !Array.isArray(value)
    ? { ...(value as JsonRecord) }
    : {};
const number = (value: unknown, fallback = 0) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

function failure(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (error)
    console.error("[character-vitality] operation failed", {
      name: error instanceof Error ? error.name : typeof error,
      reason: message,
    });
  const status =
    message === "UNAUTHENTICATED"
      ? 401
      : message === "NOT_FOUND"
        ? 404
        : message.includes("FORBIDDEN")
          ? 403
          : 400;
  const known: Record<string, string> = {
    INVALID_ROLL: "Informe um resultado válido para este dado.",
    NO_HIT_DICE: "Não há dados de vida disponíveis.",
    INVALID_OPERATION: "Não foi possível aplicar esta operação.",
  };
  return NextResponse.json(
    {
      ok: false,
      error:
        known[message] ||
        (status === 403
          ? "Sem permissão para alterar esta ficha."
          : "Não foi possível aplicar a operação. Tente novamente."),
    },
    { status },
  );
}

export async function POST(request: Request) {
  try {
    const input = operationSchema.parse(await request.json());
    const session = await currentSession();
    if (!session) throw new Error("UNAUTHENTICATED");
    const campaign = await prisma.campaign.findUnique({
      where: { id: input.campaignId },
      include: {
        members: {
          where: { userId: session.userId },
          select: { role: true, isActive: true },
        },
      },
    });
    if (!campaign) throw new Error("NOT_FOUND");
    const access = {
      campaignId: input.campaignId,
      userId: session.userId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    };
    requireCampaignAccess(access, "manage");
    if (!canManageCampaign(access)) throw new Error("FORBIDDEN");

    const result = await prisma.$transaction(async (tx) => {
      const character = await tx.character.findFirst({
        where: { id: input.characterId, campaignId: input.campaignId },
        select: {
          id: true,
          baseStats: true,
          overrides: true,
          resources: {
            select: {
              id: true,
              kind: true,
              current: true,
              maximum: true,
              recoveryRule: true,
            },
          },
          featureAssignments: {
            select: {
              id: true,
              currentUses: true,
              maxUsesOverride: true,
              catalogEntry: { select: { maxUses: true, recoveryRule: true } },
            },
          },
        },
      });
      if (!character) throw new Error("NOT_FOUND");
      const overrides = record(character.overrides);
      const constitution = effectiveAbilityScores(
        character.baseStats,
      ).constitution;
      const currentHp = Math.max(0, number(overrides.hpCurrent));
      const maxHp = Math.max(0, number(overrides.hpMax));
      const hpTemp = Math.max(0, number(overrides.hpTemp));
      const next = { ...overrides };

      if (input.operation === "damage") {
        const damage = Math.max(0, Math.floor(input.amount || 0));
        const absorbed = Math.min(hpTemp, damage);
        next.hpTemp = hpTemp - absorbed;
        next.hpCurrent = Math.max(0, currentHp - (damage - absorbed));
      } else if (input.operation === "heal") {
        next.hpCurrent = Math.min(
          maxHp,
          currentHp + Math.max(0, Math.floor(input.amount || 0)),
        );
      } else if (input.operation === "temporary") {
        const value = Math.max(0, Math.floor(input.amount || 0));
        next.hpTemp = input.temporaryChoice === "keep" ? hpTemp : value;
      } else if (input.operation === "short-die") {
        const available = Math.max(
          0,
          Math.floor(
            number(overrides.hitDiceAvailable, number(overrides.hitDiceTotal)),
          ),
        );
        if (available < 1) throw new Error("NO_HIT_DICE");
        const sides = Math.max(
          1,
          Number.parseInt(
            String(overrides.hitDice || "d8").replace(/^d/i, ""),
            10,
          ) || 8,
        );
        const roll = Math.floor(input.roll || 0);
        if (roll < 1 || roll > sides) throw new Error("INVALID_ROLL");
        next.hpCurrent = Math.min(
          maxHp,
          currentHp + Math.max(0, roll + abilityModifier(constitution)),
        );
        next.hitDiceAvailable = available - 1;
      } else {
        throw new Error("INVALID_OPERATION");
      }

      const recoverable =
        input.operation === "short-die"
          ? character.resources.filter((resource) =>
              recoveryMatches(resource.recoveryRule, "short"),
            )
          : [];
      for (const resource of recoverable)
        await tx.characterResource.update({
          where: { id: resource.id },
          data: { current: resource.maximum },
        });
      const recoverableAssignments =
        input.operation === "short-die"
          ? character.featureAssignments.filter(
              (assignment) =>
                (assignment.maxUsesOverride ??
                  assignment.catalogEntry.maxUses) !== null &&
                recoveryMatches(assignment.catalogEntry.recoveryRule, "short"),
            )
          : [];
      for (const assignment of recoverableAssignments)
        await tx.characterFeatureAssignment.update({
          where: { id: assignment.id },
          data: {
            currentUses:
              assignment.maxUsesOverride ?? assignment.catalogEntry.maxUses,
          },
        });
      const updated = await tx.character.update({
        where: { id: character.id },
        data: { overrides: next as Prisma.InputJsonValue },
      });
      return {
        overrides: updated.overrides,
        resources: recoverable.map((resource) => ({
          id: resource.id,
          kind: resource.kind,
          current: resource.maximum,
          maximum: resource.maximum,
        })),
        recoveredAssignments: recoverableAssignments.length,
      };
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return failure(error);
  }
}
