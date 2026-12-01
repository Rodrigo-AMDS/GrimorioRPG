import { NextResponse } from "next/server";
import { z } from "zod";
import { currentSession } from "@/lib/session";
import { canManageCampaign, requireCampaignAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { featureRecordSchema, normalizeFeatureRecord } from "@/lib/feature-record-validation";

async function authorize(campaignId: string, characterId: string) {
  const session = await currentSession(); if (!session) throw new Error("UNAUTHENTICATED");
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId }, include: { members: { where: { userId: session.userId }, select: { role: true, isActive: true } } } });
  if (!campaign) throw new Error("NOT_FOUND");
  const access = { campaignId, userId: session.userId, ownerId: campaign.ownerId, membership: campaign.members[0] };
  requireCampaignAccess(access, "manage"); if (!canManageCampaign(access)) throw new Error("FORBIDDEN");
  const character = await prisma.character.findFirst({ where: { id: characterId, campaignId }, select: { id: true } }); if (!character) throw new Error("NOT_FOUND");
}
function failure(error: unknown) { const message = error instanceof Error ? error.message : ""; const status = message === "UNAUTHENTICATED" ? 401 : message === "NOT_FOUND" ? 404 : message.includes("FORBIDDEN") ? 403 : 400; const validation = message === "USES_EXCEED_MAXIMUM" ? "Os usos atuais não podem superar o máximo." : message === "USES_REQUIRE_MAXIMUM" ? "Informe o máximo antes dos usos atuais." : message === "SPELL_LEVEL_INVALID" ? "Magias devem ter nível de 1 a 9; truques usam nível 0." : "Não foi possível salvar este registro."; return NextResponse.json({ error: status === 403 ? "Sem permissão para alterar esta ficha." : validation }, { status }); }
function entryData(data: ReturnType<typeof normalizeFeatureRecord>) { return { kind: data.kind, name: data.name, description: data.description, source: data.source ?? null, level: data.level ?? null, school: data.school ?? null, activation: data.activation ?? null, range: data.range ?? null, duration: data.duration ?? null, concentration: data.concentration, ritual: data.ritual, maxUses: data.maxUses ?? null, recoveryRule: data.recoveryRule ?? null, tags: data.tags, rules: data.rules }; }

export async function POST(request: Request) {
  try {
    const data = normalizeFeatureRecord(
      featureRecordSchema.parse(await request.json()),
    );
    await authorize(data.campaignId, data.characterId);
    const assignment = await prisma.$transaction(async (tx) => {
      const globalEntry = await tx.featureCatalogEntry.findFirst({
        where: {
          campaignId: data.campaignId,
          ownerCharacterId: null,
          kind: data.kind,
          name: { equals: data.name, mode: "insensitive" },
        },
      });
      const entry =
        globalEntry ||
        (await tx.featureCatalogEntry.create({
          data: {
            campaignId: data.campaignId,
            ownerCharacterId: null,
            ...entryData(data),
          },
        }));
      return tx.characterFeatureAssignment.upsert({
        where: {
          characterId_catalogEntryId: {
            characterId: data.characterId,
            catalogEntryId: entry.id,
          },
        },
        create: {
          characterId: data.characterId,
          catalogEntryId: entry.id,
          prepared: data.prepared,
          currentUses: data.currentUses ?? data.maxUses ?? null,
        },
        update: {},
        include: { catalogEntry: true },
      });
    });
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) { return failure(error); }
}

export async function PATCH(request: Request) { try { const raw = await request.json(); if ("entryId" in raw) { const parsed = featureRecordSchema.extend({ entryId: z.string().uuid() }).parse(raw); const data = normalizeFeatureRecord(parsed); await authorize(data.campaignId, data.characterId); const assignment = await prisma.$transaction(async (tx) => { const existing = await tx.characterFeatureAssignment.findFirst({ where: { characterId: data.characterId, catalogEntryId: parsed.entryId, catalogEntry: { campaignId: data.campaignId, ownerCharacterId: data.characterId } }, include: { catalogEntry: true } }); if (!existing) throw new Error("NOT_FOUND"); await tx.featureCatalogEntry.update({ where: { id: existing.catalogEntry.id }, data: entryData(data) }); return tx.characterFeatureAssignment.update({ where: { id: existing.id }, data: { prepared: data.prepared, currentUses: data.currentUses ?? data.maxUses ?? null }, include: { catalogEntry: true } }); }); return NextResponse.json({ assignment }); }
    const data = z.object({ campaignId: z.string().uuid(), characterId: z.string().uuid(), assignmentId: z.string().uuid(), prepared: z.boolean().optional(), currentUses: z.number().int().min(0).max(999).nullable().optional() }).parse(raw); await authorize(data.campaignId, data.characterId); const assignment = await prisma.characterFeatureAssignment.findFirst({ where: { id: data.assignmentId, characterId: data.characterId, catalogEntry: { campaignId: data.campaignId } }, include: { catalogEntry: true } }); if (!assignment) throw new Error("NOT_FOUND"); if (data.currentUses !== undefined && assignment.catalogEntry.maxUses !== null && data.currentUses !== null && data.currentUses > assignment.catalogEntry.maxUses) throw new Error("USES_EXCEED_MAXIMUM"); const updated = await prisma.characterFeatureAssignment.update({ where: { id: assignment.id }, data: { prepared: data.prepared, currentUses: data.currentUses }, include: { catalogEntry: true } }); return NextResponse.json({ assignment: updated });
  } catch (error) { return failure(error); } }

export async function DELETE(request: Request) { try { const data = z.object({ campaignId: z.string().uuid(), characterId: z.string().uuid(), entryId: z.string().uuid() }).parse(await request.json()); await authorize(data.campaignId, data.characterId); const result = await prisma.featureCatalogEntry.deleteMany({ where: { id: data.entryId, campaignId: data.campaignId, ownerCharacterId: data.characterId } }); if (!result.count) throw new Error("NOT_FOUND"); return NextResponse.json({ ok: true }); } catch (error) { return failure(error); } }
