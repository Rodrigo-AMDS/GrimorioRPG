import { NextResponse } from "next/server";
import { z } from "zod";
import { currentSession } from "@/lib/session";
import { canManageCampaign, requireCampaignAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  campaignId: z.string().uuid(), kind: z.enum(["ABILITY", "SPELL", "RESOURCE"]),
  name: z.string().trim().min(1).max(160), description: z.string().trim().max(10000).nullable().optional(),
  source: z.string().trim().max(160).nullable().optional(), level: z.number().int().min(0).max(20).nullable().optional(),
  school: z.string().trim().max(80).nullable().optional(), activation: z.string().trim().max(80).nullable().optional(),
  range: z.string().trim().max(120).nullable().optional(), duration: z.string().trim().max(120).nullable().optional(),
  concentration: z.boolean().default(false), ritual: z.boolean().default(false),
  maxUses: z.number().int().min(0).max(999).nullable().optional(), recoveryRule: z.string().trim().max(120).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  rules: z.record(z.string(), z.string().trim().max(2000)).default({})
});

async function authorize(campaignId: string) {
  const session = await currentSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId }, include: { members: { where: { userId: session.userId }, select: { role: true, isActive: true } } } });
  if (!campaign) throw new Error("NOT_FOUND");
  const access = { campaignId, userId: session.userId, ownerId: campaign.ownerId, membership: campaign.members[0] };
  requireCampaignAccess(access, "manage");
  if (!canManageCampaign(access)) throw new Error("FORBIDDEN");
}

function failure(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const status = message === "UNAUTHENTICATED" ? 401 : message === "NOT_FOUND" ? 404 : message.includes("FORBIDDEN") ? 403 : 400;
  return NextResponse.json({ error: status === 403 ? "Sem permissão para esta campanha." : "Não foi possível processar o catálogo." }, { status });
}

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams; const campaignId = params.get("campaignId"); const scope = params.get("scope");
    if (!campaignId) return NextResponse.json({ error: "campaignId obrigatório" }, { status: 400 });
    await authorize(campaignId);
    const entries = await prisma.featureCatalogEntry.findMany({ where: { campaignId, ...(scope === "library" ? { ownerCharacterId: null } : {}) }, orderBy: [{ kind: "asc" }, { level: "asc" }, { name: "asc" }] });
    return NextResponse.json({ entries });
  } catch (error) { return failure(error); }
}

export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    await authorize(data.campaignId);
    const entry = await prisma.featureCatalogEntry.create({ data: { ...data, tags: data.tags, rules: data.rules } });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) { return failure(error); }
}

export async function DELETE(request: Request) {
  try {
    const data = z.object({ campaignId: z.string().uuid(), entryId: z.string().uuid() }).parse(await request.json());
    await authorize(data.campaignId);
    await prisma.featureCatalogEntry.deleteMany({ where: { id: data.entryId, campaignId: data.campaignId } });
    return NextResponse.json({ ok: true });
  } catch (error) { return failure(error); }
}
