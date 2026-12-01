import { NextResponse } from "next/server";
import { z } from "zod";
import { currentSession } from "@/lib/session";
import { canManageCampaign, requireCampaignAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

const ids = z.object({ campaignId: z.string().uuid(), characterId: z.string().uuid(), catalogEntryId: z.string().uuid() });
async function authorize(data: z.infer<typeof ids>) {
  const session = await currentSession(); if (!session) throw new Error("UNAUTHENTICATED");
  const campaign = await prisma.campaign.findUnique({ where: { id: data.campaignId }, include: { members: { where: { userId: session.userId }, select: { role: true, isActive: true } } } });
  if (!campaign) throw new Error("NOT_FOUND");
  const access = { campaignId: data.campaignId, userId: session.userId, ownerId: campaign.ownerId, membership: campaign.members[0] };
  requireCampaignAccess(access, "manage"); if (!canManageCampaign(access)) throw new Error("FORBIDDEN");
  const [character, entry] = await Promise.all([prisma.character.findFirst({ where: { id: data.characterId, campaignId: data.campaignId }, select: { id: true } }), prisma.featureCatalogEntry.findFirst({ where: { id: data.catalogEntryId, campaignId: data.campaignId, ownerCharacterId: null }, select: { id: true } })]);
  if (!character || !entry) throw new Error("NOT_FOUND");
}
function failure(error: unknown) { const message = error instanceof Error ? error.message : ""; const status = message === "UNAUTHENTICATED" ? 401 : message === "NOT_FOUND" ? 404 : message.includes("FORBIDDEN") ? 403 : 400; return NextResponse.json({ error: status === 403 ? "Sem permissão para esta campanha." : "Não foi possível processar o vínculo." }, { status }); }

export async function GET(request: Request) {
  try { const data = ids.pick({ campaignId: true, characterId: true }).parse(Object.fromEntries(new URL(request.url).searchParams)); const session = await currentSession(); if (!session) throw new Error("UNAUTHENTICATED"); const character = await prisma.character.findFirst({ where: { id: data.characterId, campaignId: data.campaignId }, select: { id: true, campaign: { select: { ownerId: true, members: { where: { userId: session.userId }, select: { role: true, isActive: true } } } } } }); if (!character) throw new Error("NOT_FOUND"); const access = { campaignId: data.campaignId, userId: session.userId, ownerId: character.campaign.ownerId, membership: character.campaign.members[0] }; requireCampaignAccess(access, "manage"); const assignments = await prisma.characterFeatureAssignment.findMany({ where: { characterId: data.characterId, catalogEntry: { campaignId: data.campaignId } }, include: { catalogEntry: true }, orderBy: { sortOrder: "asc" } }); return NextResponse.json({ assignments }); } catch (error) { return failure(error); }
}
export async function POST(request: Request) {
  try { const data = ids.extend({ prepared: z.boolean().optional(), currentUses: z.number().int().min(0).nullable().optional(), maxUsesOverride: z.number().int().min(0).nullable().optional() }).parse(await request.json()); await authorize(data); const assignment = await prisma.characterFeatureAssignment.upsert({ where: { characterId_catalogEntryId: { characterId: data.characterId, catalogEntryId: data.catalogEntryId } }, create: { characterId: data.characterId, catalogEntryId: data.catalogEntryId, prepared: data.prepared ?? false, currentUses: data.currentUses ?? null, maxUsesOverride: data.maxUsesOverride ?? null }, update: { prepared: data.prepared, currentUses: data.currentUses, maxUsesOverride: data.maxUsesOverride }, include: { catalogEntry: true } }); return NextResponse.json({ assignment }); } catch (error) { return failure(error); }
}
export async function DELETE(request: Request) {
  try { const data = ids.parse(await request.json()); await authorize(data); await prisma.characterFeatureAssignment.deleteMany({ where: { characterId: data.characterId, catalogEntryId: data.catalogEntryId } }); return NextResponse.json({ ok: true }); } catch (error) { return failure(error); }
}
