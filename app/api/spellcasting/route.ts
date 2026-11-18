import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { canManageCampaign, requireCampaignAccess } from "@/lib/authorization";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import {
  compatibleSlots,
  normalizeSpellSlots,
  ritualAllowed,
  requiresPrepared,
  spellcastingSummary,
} from "@/lib/spellcasting-engine";
import { getCharacterRuleAutomation } from "@/lib/rule-automation";
import { summarizeSpellAssignments } from "@/lib/spell-preparation";

const stateSchema = z.object({
  campaignId: z.string().uuid(),
  characterId: z.string().uuid(),
});
const castSchema = stateSchema.extend({
  assignmentId: z.string().uuid().nullable().optional(),
  automaticFeatureId: z.string().min(1).max(160).nullable().optional(),
  operation: z.enum(["CAST", "USE_ABILITY"]).default("CAST"),
  slotId: z.string().uuid().nullable().optional(),
  castType: z.enum(["NORMAL", "RITUAL"]).default("NORMAL"),
  replaceConcentration: z.boolean().default(false),
  idempotencyKey: z.string().min(16).max(80),
});
const adjustSchema = stateSchema.extend({
  resourceId: z.string().uuid(),
  current: z.number().int().min(0).max(999),
});
const concentrationSchema = stateSchema.extend({
  active: z.boolean(),
  spellName: z.string().trim().min(1).max(160).optional(),
});

type DbCharacter = {
  id: string;
  className: string | null;
  level: number;
  baseStats: unknown;
};
type HistoryRow = {
  id: string;
  entryName: string;
  castType: string;
  slotLevel: number | null;
  consumed: boolean;
  concentrationChanged: boolean;
  createdAt: Date;
};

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
    select: { id: true, className: true, level: true, baseStats: true },
  });
  if (!character) throw new Error("NOT_FOUND");
  return character as DbCharacter;
}

function errorResponse(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  const code =
    error instanceof Prisma.PrismaClientKnownRequestError ? error.code : "";
  const databaseCode =
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.meta &&
    typeof error.meta === "object" &&
    "code" in error.meta
      ? String(error.meta.code)
      : "";
  if (code || message || error)
    console.error(
      `[spellcasting] operation failed ${JSON.stringify({ name: error instanceof Error ? error.name : typeof error, code, databaseCode, reason: message || String(error) })}`,
    );
  const status =
    message === "UNAUTHENTICATED"
      ? 401
      : message === "NOT_FOUND"
        ? 404
        : message.includes("FORBIDDEN")
          ? 403
          : message === "CONCENTRATION_REPLACE_REQUIRED"
            ? 409
            : databaseCode === "42P01"
              ? 503
              : 400;
  const errors: Record<string, string> = {
    CASTING_ACCESS: "Esta magia não está disponível para este personagem.",
    SPELL_SLOT_REQUIRED: "Escolha um espaço compatível.",
    SPELL_SLOT_UNAVAILABLE: "O espaço selecionado não está disponível.",
    SPELL_PREPARATION_REQUIRED:
      "Esta magia precisa estar preparada para ser conjurada.",
    FEATURE_UNAVAILABLE:
      "Esta característica não está disponível para este personagem.",
    FEATURE_NOT_USABLE: "Esta característica não possui usos disponíveis.",
    RITUAL_INVALID:
      "Esta magia não pode ser conjurada como ritual por este personagem.",
    CONCENTRATION_REPLACE_REQUIRED:
      "Confirme a substituição da concentração ativa.",
    SLOT_LIMIT_INVALID:
      "A quantidade disponível deve ficar entre zero e o máximo do espaço.",
    P2010:
      "O armazenamento do motor de conjuração ainda não está disponível. A migration da Etapa 3 precisa ser aplicada.",
    "42P01":
      "O armazenamento do motor de conjuração ainda não está disponível. A migration da Etapa 3 precisa ser aplicada.",
  };
  return NextResponse.json(
    {
      error:
        errors[errors[message] ? message : databaseCode || code] ||
        (status === 403
          ? "Sem permissão para alterar esta ficha."
          : "Não foi possível registrar a operação. Verifique os dados da conjuração e tente novamente."),
    },
    { status },
  );
}

async function concentrationFor(characterId: string) {
  const rows = await prisma.$queryRaw<
    Array<{ id: string; spellName: string; startedAt: Date }>
  >(
    Prisma.sql`SELECT "id", "spellName", "startedAt" FROM "character_concentrations" WHERE "characterId" = CAST(${characterId} AS uuid) LIMIT 1`,
  );
  return rows[0] ?? null;
}

async function ensureSpellResources(
  characterId: string,
  spellSlots: Array<{ level: number; slots: number; pact: boolean }>,
) {
  const desired = new Map(
    spellSlots.map((slot) => [
      `SPELL_${slot.pact ? "PACT_" : ""}SLOT_${slot.level}`,
      slot.slots,
    ]),
  );
  await prisma.$transaction(async (tx) => {
    const existing = await tx.characterResource.findMany({
      where: { characterId, kind: { startsWith: "SPELL_" } },
      orderBy: { id: "asc" },
    });
    const grouped = new Map<string, typeof existing>();
    for (const resource of existing)
      grouped.set(resource.kind, [
        ...(grouped.get(resource.kind) || []),
        resource,
      ]);
    for (const [kind, resources] of grouped) {
      const isConventional = /^SPELL_SLOT_\d+$/.test(kind);
      if (!isConventional && !kind.startsWith("SPELL_PACT_SLOT_")) continue;
      const maximum =
        desired.get(kind) ??
        Math.max(...resources.map((resource) => resource.maximum), 0);
      if (!maximum) continue;
      const current = Math.min(
        maximum,
        ...resources.map((resource) => Math.max(0, resource.current)),
      );
      const [canonical, ...duplicates] = resources;
      await tx.characterResource.update({
        where: { id: canonical.id },
        data: {
          current,
          maximum,
          recoveryRule: kind.startsWith("SPELL_PACT_")
            ? ["short", "long"]
            : "long",
        },
      });
      if (duplicates.length)
        await tx.characterResource.deleteMany({
          where: { id: { in: duplicates.map((resource) => resource.id) } },
        });
    }
    for (const slot of spellSlots) {
      const kind = `SPELL_${slot.pact ? "PACT_" : ""}SLOT_${slot.level}`;
      if (!grouped.has(kind)) {
        await tx.characterResource.create({
          data: {
            characterId,
            kind,
            current: slot.slots,
            maximum: slot.slots,
            recoveryRule: slot.pact ? ["short", "long"] : "long",
          },
        });
      }
    }
  });
}

export async function GET(request: Request) {
  try {
    const data = stateSchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    const character = await authorize(data.campaignId, data.characterId);
    const [assignments, concentration, history] = await Promise.all([
      prisma.characterFeatureAssignment.findMany({
        where: {
          characterId: character.id,
          catalogEntry: { campaignId: data.campaignId },
        },
        include: { catalogEntry: true },
        orderBy: { sortOrder: "asc" },
      }),
      concentrationFor(character.id),
      prisma.$queryRaw<HistoryRow[]>(
        Prisma.sql`SELECT "id", "entryName", "castType", "slotLevel", "consumed", "concentrationChanged", "createdAt" FROM "spellcasting_history" WHERE "characterId" = CAST(${character.id} AS uuid) ORDER BY "createdAt" DESC LIMIT 30`,
      ),
    ]);
    const stats =
      character.baseStats &&
      typeof character.baseStats === "object" &&
      !Array.isArray(character.baseStats)
        ? (character.baseStats as Record<string, unknown>)
        : {};
    const assignmentSummary = summarizeSpellAssignments(assignments);
    const summary = spellcastingSummary(
      character.className,
      character.level,
      stats,
      assignmentSummary.selectedPrepared,
    );
    const automation = await getCharacterRuleAutomation(
      data.campaignId,
      character.id,
    );
    await ensureSpellResources(
      character.id,
      automation?.spellcasting.spellSlots || [],
    );
    const resources = await prisma.characterResource.findMany({
      where: { characterId: character.id },
    });
    const automaticFeatures =
      automation?.automaticFeatures.map((feature) => {
        const mechanics =
          feature.mechanics &&
          typeof feature.mechanics === "object" &&
          !Array.isArray(feature.mechanics)
            ? (feature.mechanics as Record<string, unknown>)
            : {};
        const maxUses =
          typeof mechanics.maxUses === "number" ? mechanics.maxUses : null;
        const resource = resources.find(
          (item) => item.kind === `FEATURE_${feature.id}`,
        );
        return {
          ...feature,
          usage:
            maxUses === null
              ? null
              : {
                  current: resource?.current ?? maxUses,
                  maximum: resource?.maximum ?? maxUses,
                  recoveryRule:
                    resource?.recoveryRule ?? mechanics.recovery ?? null,
                },
        };
      }) || [];
    return NextResponse.json({
      assignments,
      automaticFeatures,
      slots: normalizeSpellSlots(resources),
      concentration,
      history,
      summary: {
        ...summary,
        ...(automation
          ? {
              ...automation.spellcasting,
              ...assignmentSummary,
              alwaysPrepared: automation.automaticFeatures.filter(
                (feature) =>
                  (feature.category === "SPELL" ||
                    feature.category === "CANTRIP") &&
                  Boolean(
                    (feature.mechanics as Record<string, unknown> | null)
                      ?.alwaysPrepared,
                  ),
              ).length,
            }
          : assignmentSummary),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const data = adjustSchema.parse(await request.json());
    await authorize(data.campaignId, data.characterId);
    const resource = await prisma.characterResource.findFirst({
      where: {
        id: data.resourceId,
        characterId: data.characterId,
        kind: { startsWith: "SPELL_" },
      },
      select: { id: true, maximum: true },
    });
    if (!resource || data.current > resource.maximum)
      throw new Error("SLOT_LIMIT_INVALID");
    const result = await prisma.characterResource.updateMany({
      where: {
        id: data.resourceId,
        characterId: data.characterId,
        kind: { startsWith: "SPELL_" },
      },
      data: { current: data.current },
    });
    if (!result.count) throw new Error("NOT_FOUND");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const data = concentrationSchema.parse(await request.json());
    await authorize(data.campaignId, data.characterId);
    await prisma.$executeRaw(
      Prisma.sql`DELETE FROM "character_concentrations" WHERE "characterId" = CAST(${data.characterId} AS uuid)`,
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request) {
  try {
    const data = concentrationSchema.parse(await request.json());
    await authorize(data.campaignId, data.characterId);
    if (!data.active) {
      await prisma.$executeRaw(
        Prisma.sql`DELETE FROM "character_concentrations" WHERE "characterId" = CAST(${data.characterId} AS uuid)`,
      );
    } else {
      if (!data.spellName) throw new Error("CONCENTRATION_NAME_REQUIRED");
      await prisma.$transaction(async (tx) => {
        await tx.$executeRaw(
          Prisma.sql`DELETE FROM "character_concentrations" WHERE "characterId" = CAST(${data.characterId} AS uuid)`,
        );
        await tx.$executeRaw(
          Prisma.sql`INSERT INTO "character_concentrations" ("id", "characterId", "assignmentId", "spellName") VALUES (gen_random_uuid(), CAST(${data.characterId} AS uuid), NULL, ${data.spellName})`,
        );
      });
    }
    return NextResponse.json({
      ok: true,
      concentration: data.active
        ? await concentrationFor(data.characterId)
        : null,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const data = castSchema.parse(await request.json());
    const character = await authorize(data.campaignId, data.characterId);
    const prior = await prisma.$queryRaw<HistoryRow[]>(
      Prisma.sql`SELECT "id", "entryName", "castType", "slotLevel", "consumed", "concentrationChanged", "createdAt" FROM "spellcasting_history" WHERE "characterId" = CAST(${character.id} AS uuid) AND "idempotencyKey" = ${data.idempotencyKey} LIMIT 1`,
    );
    if (prior[0])
      return NextResponse.json({
        history: prior[0],
        duplicate: true,
        concentration: await concentrationFor(character.id),
      });
    const assignment = data.assignmentId
      ? await prisma.characterFeatureAssignment.findFirst({
          where: {
            id: data.assignmentId,
            characterId: character.id,
            catalogEntry: { campaignId: data.campaignId },
          },
          include: { catalogEntry: true },
        })
      : null;
    const automation = data.automaticFeatureId
      ? await getCharacterRuleAutomation(data.campaignId, character.id)
      : null;
    const automatic = automation?.automaticFeatures.find(
      (feature) => feature.id === data.automaticFeatureId,
    );
    if (data.operation === "USE_ABILITY") {
      if (!automatic || automatic.category !== "ABILITY")
        throw new Error("FEATURE_UNAVAILABLE");
      const mechanics =
        automatic.mechanics &&
        typeof automatic.mechanics === "object" &&
        !Array.isArray(automatic.mechanics)
          ? (automatic.mechanics as Record<string, unknown>)
          : {};
      const maximum =
        typeof mechanics.maxUses === "number" ? mechanics.maxUses : null;
      if (maximum === null) throw new Error("FEATURE_UNAVAILABLE");
      const resourceKind = `FEATURE_${automatic.id}`;
      const result = await prisma.$transaction(async (tx) => {
        const existing = await tx.$queryRaw<HistoryRow[]>(
          Prisma.sql`SELECT "id", "entryName", "castType", "slotLevel", "consumed", "concentrationChanged", "createdAt" FROM "spellcasting_history" WHERE "idempotencyKey" = ${data.idempotencyKey} LIMIT 1`,
        );
        if (existing[0]) return { history: existing[0], duplicate: true };
        const existingResource = await tx.characterResource.findFirst({
          where: { characterId: character.id, kind: resourceKind },
        });
        const resource =
          existingResource ||
          (await tx.characterResource.create({
            data: {
              characterId: character.id,
              kind: resourceKind,
              current: maximum,
              maximum,
              recoveryRule:
                typeof mechanics.recovery === "string"
                  ? mechanics.recovery
                  : "Descanso curto ou longo",
            },
          }));
        const updated = await tx.$executeRaw(
          Prisma.sql`UPDATE "character_resources" SET "current" = "current" - 1 WHERE "id" = CAST(${resource.id} AS uuid) AND "characterId" = CAST(${character.id} AS uuid) AND "current" > 0`,
        );
        if (!updated) throw new Error("FEATURE_NOT_USABLE");
        const rows = await tx.$queryRaw<HistoryRow[]>(
          Prisma.sql`INSERT INTO "spellcasting_history" ("id", "characterId", "assignmentId", "entryName", "origin", "originalLevel", "slotLevel", "castType", "consumed", "concentrationChanged", "idempotencyKey", "details") VALUES (gen_random_uuid(), CAST(${character.id} AS uuid), NULL, ${automatic.name}, ${automatic.source}, ${automatic.level ?? 0}, NULL, 'ABILITY', true, false, ${data.idempotencyKey}, CAST(${JSON.stringify({ resourceKind })} AS jsonb)) RETURNING "id", "entryName", "castType", "slotLevel", "consumed", "concentrationChanged", "createdAt"`,
        );
        return { history: rows[0], duplicate: false };
      });
      return NextResponse.json({
        ...result,
        concentration: await concentrationFor(character.id),
      });
    }
    const entry =
      assignment?.catalogEntry ||
      (automatic && automatic.category !== "ABILITY"
        ? {
            id: null,
            name: automatic.name,
            source: automatic.source,
            level: automatic.level,
            concentration: Boolean(
              (automatic.mechanics as Record<string, unknown> | null)
                ?.concentration,
            ),
            ritual: Boolean(
              (automatic.mechanics as Record<string, unknown> | null)?.ritual,
            ),
            rules: automatic.mechanics,
          }
        : null);
    if (!entry || (assignment && assignment.catalogEntry.kind !== "SPELL"))
      throw new Error("CASTING_ACCESS");
    const rules =
      entry.rules &&
      typeof entry.rules === "object" &&
      !Array.isArray(entry.rules)
        ? (entry.rules as Record<string, string>)
        : {};
    const level = entry.level ?? 0;
    if (level === 0 && data.castType !== "NORMAL")
      throw new Error("RITUAL_INVALID");
    if (
      level > 0 &&
      assignment &&
      requiresPrepared(character.className, assignment.prepared) &&
      data.castType !== "RITUAL"
    )
      throw new Error("SPELL_PREPARATION_REQUIRED");
    if (
      data.castType === "RITUAL" &&
      !ritualAllowed(character.className, entry, rules)
    )
      throw new Error("RITUAL_INVALID");
    const slotAutomation = await getCharacterRuleAutomation(
      data.campaignId,
      character.id,
    );
    await ensureSpellResources(
      character.id,
      slotAutomation?.spellcasting.spellSlots || [],
    );
    const resources = await prisma.characterResource.findMany({
      where: { characterId: character.id },
    });
    const slots = normalizeSpellSlots(resources);
    let selected = data.slotId
      ? slots.find((slot) => slot.id === data.slotId)
      : undefined;
    if (level > 0 && data.castType === "NORMAL") {
      if (!selected || !compatibleSlots([selected], level).length)
        throw new Error(
          data.slotId ? "SPELL_SLOT_UNAVAILABLE" : "SPELL_SLOT_REQUIRED",
        );
      if (
        selected.pact &&
        !character.className?.toLocaleLowerCase("pt-BR").includes("brux")
      )
        throw new Error("SPELL_SLOT_UNAVAILABLE");
    } else if (data.castType === "RITUAL") {
      selected = undefined;
    }
    const active = await concentrationFor(character.id);
    if (entry.concentration && active && !data.replaceConcentration)
      throw new Error("CONCENTRATION_REPLACE_REQUIRED");
    try {
      const result = await prisma.$transaction(async (tx) => {
        const existing = await tx.$queryRaw<HistoryRow[]>(
          Prisma.sql`SELECT "id", "entryName", "castType", "slotLevel", "consumed", "concentrationChanged", "createdAt" FROM "spellcasting_history" WHERE "idempotencyKey" = ${data.idempotencyKey} LIMIT 1`,
        );
        if (existing[0]) return { history: existing[0], duplicate: true };
        if (selected) {
          const updated = await tx.$executeRaw(
            Prisma.sql`UPDATE "character_resources" SET "current" = "current" - 1 WHERE "id" = CAST(${selected.id} AS uuid) AND "characterId" = CAST(${character.id} AS uuid) AND "current" > 0`,
          );
          if (!updated) throw new Error("SPELL_SLOT_UNAVAILABLE");
        }
        const changed = Boolean(entry.concentration);
        if (changed) {
          await tx.$executeRaw(
            Prisma.sql`DELETE FROM "character_concentrations" WHERE "characterId" = CAST(${character.id} AS uuid)`,
          );
          await tx.$executeRaw(
            Prisma.sql`INSERT INTO "character_concentrations" ("id", "characterId", "assignmentId", "spellName") VALUES (gen_random_uuid(), CAST(${character.id} AS uuid), ${assignment?.id ? Prisma.sql`CAST(${assignment.id} AS uuid)` : Prisma.sql`NULL`}, ${entry.name})`,
          );
        }
        const rows = await tx.$queryRaw<HistoryRow[]>(
          Prisma.sql`INSERT INTO "spellcasting_history" ("id", "characterId", "assignmentId", "entryName", "origin", "originalLevel", "slotLevel", "castType", "consumed", "concentrationChanged", "idempotencyKey", "details") VALUES (gen_random_uuid(), CAST(${character.id} AS uuid), ${assignment?.id ? Prisma.sql`CAST(${assignment.id} AS uuid)` : Prisma.sql`NULL`}, ${entry.name}, ${entry.source}, ${level}, ${selected?.level ?? null}, ${data.castType}, ${Boolean(selected)}, ${changed}, ${data.idempotencyKey}, CAST(${JSON.stringify({ ritualTimeAdded: data.castType === "RITUAL" ? "10 minutos" : null })} AS jsonb)) RETURNING "id", "entryName", "castType", "slotLevel", "consumed", "concentrationChanged", "createdAt"`,
        );
        return { history: rows[0], duplicate: false };
      });
      return NextResponse.json({
        ...result,
        concentration: entry.concentration
          ? await concentrationFor(character.id)
          : active,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const existing = await prisma.$queryRaw<HistoryRow[]>(
          Prisma.sql`SELECT "id", "entryName", "castType", "slotLevel", "consumed", "concentrationChanged", "createdAt" FROM "spellcasting_history" WHERE "idempotencyKey" = ${data.idempotencyKey} LIMIT 1`,
        );
        if (existing[0])
          return NextResponse.json({
            history: existing[0],
            duplicate: true,
            concentration: await concentrationFor(character.id),
          });
      }
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
