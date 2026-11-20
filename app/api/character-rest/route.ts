import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { canManageCampaign, requireCampaignAccess } from "@/lib/authorization";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import {
  recoveryMatches,
  recoveredHitDice,
  restoredHitPoints,
  applyShortRest,
  type RestKind,
} from "@/lib/rest-rules";
import { abilityModifier } from "@/lib/condition-rules";
import { effectiveAbilityScores } from "@/lib/ability-scores";

const restSchema = z.object({
  campaignId: z.string().uuid(),
  characterId: z.string().uuid(),
  rest: z.enum(["short", "long"]),
  rolls: z.array(z.coerce.number().int().min(1).max(100)).max(20).default([]),
});

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? { ...(value as JsonRecord) }
    : {};
}

async function authorize(campaignId: string, characterId: string) {
  const session = await currentSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      members: {
        where: { userId: session.userId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) throw new Error("NOT_FOUND");
  const access = {
    campaignId,
    userId: session.userId,
    ownerId: campaign.ownerId,
    membership: campaign.members[0],
  };
  requireCampaignAccess(access, "manage");
  if (!canManageCampaign(access)) throw new Error("FORBIDDEN");
  const character = await prisma.character.findFirst({
    where: { id: characterId, campaignId },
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
  return character;
}

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : String(error || "");
  const code =
    error instanceof Prisma.PrismaClientKnownRequestError ? error.code : "";
  const databaseCode =
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.meta &&
    typeof error.meta === "object" &&
    "code" in error.meta
      ? String(error.meta.code)
      : "";
  if (error)
    console.error(
      `[character-rest] operation failed ${JSON.stringify({ name: error instanceof Error ? error.name : typeof error, code, databaseCode, reason: message })}`,
    );
  const status =
    message === "UNAUTHENTICATED"
      ? 401
      : message === "NOT_FOUND"
        ? 404
        : message.includes("FORBIDDEN")
          ? 403
          : databaseCode === "42P01"
            ? 503
            : 400;
  const known: Record<string, string> = {
    UNCONFIGURED_HP:
      "O descanso foi aplicado, mas os pontos de vida máximos ainda não estão preenchidos na ficha.",
    PERSISTENCE_FAILED:
      "Não foi possível persistir o descanso. Nenhuma recuperação parcial foi aplicada.",
    INVALID_ROLL: "Informe resultados válidos para o dado de vida.",
    NO_HIT_DICE: "Não há dados de vida suficientes para essa recuperação.",
  };
  return NextResponse.json(
    {
      ok: false,
      error:
        known[message] ||
        (status === 403
          ? "Sem permissão para alterar esta ficha."
          : "Não foi possível registrar o descanso. Verifique os dados da ficha e tente novamente."),
    },
    { status },
  );
}

export async function POST(request: Request) {
  try {
    const data = restSchema.parse(await request.json());
    const character = await authorize(data.campaignId, data.characterId);
    const rest = data.rest as RestKind;
    const overrides = asRecord(character.overrides);
    const currentHp =
      typeof overrides.hpCurrent === "number" ? overrides.hpCurrent : undefined;
    const maximumHp =
      typeof overrides.hpMax === "number" ? overrides.hpMax : undefined;
    const totalHitDice =
      typeof overrides.hitDiceTotal === "number" ? overrides.hitDiceTotal : 0;
    const availableHitDice =
      typeof overrides.hitDiceAvailable === "number"
        ? overrides.hitDiceAvailable
        : totalHitDice;
    const hitDieSides = Math.max(
      1,
      Number.parseInt(
        String(overrides.hitDice || "d8").replace(/^d/i, ""),
        10,
      ) || 8,
    );
    const constitution = effectiveAbilityScores(
      character.baseStats,
    ).constitution;
    const nextOverrides: JsonRecord = { ...overrides };
    if (rest === "long") {
      const recoveredHp = restoredHitPoints(maximumHp, currentHp);
      if (recoveredHp !== undefined) nextOverrides.hpCurrent = recoveredHp;
      nextOverrides.hpTemp = 0;
      nextOverrides.hitDiceAvailable = recoveredHitDice(
        totalHitDice,
        availableHitDice,
      );
      nextOverrides.exhaustion = Math.max(
        0,
        typeof overrides.exhaustion === "number"
          ? Math.floor(overrides.exhaustion) - 1
          : 0,
      );
      nextOverrides.deathSuccesses = 0;
      nextOverrides.deathFailures = 0;
      delete nextOverrides.concentration;
    } else {
      const shortRest = applyShortRest(
        data.rolls,
        hitDieSides,
        abilityModifier(constitution),
        currentHp,
        maximumHp,
        availableHitDice,
      );
      if (shortRest.hpCurrent !== undefined)
        nextOverrides.hpCurrent = shortRest.hpCurrent;
      nextOverrides.hitDiceAvailable = shortRest.hitDiceAvailable;
    }

    const result = await prisma.$transaction(async (tx) => {
      const resources = character.resources.filter(
        (resource) =>
          recoveryMatches(resource.recoveryRule, rest) ||
          (rest === "long" &&
            /^SPELL_SLOT_\d+$/.test(resource.kind) &&
            !resource.kind.includes("PACT")),
      );
      for (const resource of resources)
        await tx.characterResource.update({
          where: { id: resource.id },
          data: { current: resource.maximum },
        });
      const recoverableAssignments = character.featureAssignments.filter(
        (assignment) =>
          (assignment.maxUsesOverride ?? assignment.catalogEntry.maxUses) !==
            null && recoveryMatches(assignment.catalogEntry.recoveryRule, rest),
      );
      for (const assignment of recoverableAssignments)
        await tx.characterFeatureAssignment.update({
          where: { id: assignment.id },
          data: {
            currentUses:
              assignment.maxUsesOverride ?? assignment.catalogEntry.maxUses,
          },
        });
      if (rest === "long")
        await tx.$executeRaw(
          Prisma.sql`DELETE FROM "character_concentrations" WHERE "characterId" = CAST(${character.id} AS uuid)`,
        );
      const updated = await tx.character.update({
        where: { id: character.id },
        data: { overrides: nextOverrides as Prisma.InputJsonValue },
      });
      return {
        updated,
        resources: resources.map((resource) => ({
          id: resource.id,
          kind: resource.kind,
          current: resource.maximum,
          maximum: resource.maximum,
        })),
        recoveredAssignments: recoverableAssignments.length,
        concentration: null,
      };
    });
    return NextResponse.json({
      ok: true,
      rest,
      overrides: result.updated.overrides,
      resources: result.resources,
      recoveredAssignments: result.recoveredAssignments,
      concentration: result.concentration,
      hpConfigured: maximumHp !== undefined && maximumHp > 0,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
