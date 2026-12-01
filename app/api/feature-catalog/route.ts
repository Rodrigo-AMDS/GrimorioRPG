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
  const status = message === "UNAUTHENTICATED" ? 401 : message === "NOT_FOUND" ? 404 : message.includes("FORBIDDEN") ? 403 : message === "ENTRY_IN_USE" || message === "DUPLICATE_ENTRY" ? 409 : 400;
  const errorMessage = status === 403
    ? "Sem permissão para esta campanha."
    : message === "ENTRY_IN_USE"
      ? "Esta definição ainda está vinculada a personagens; remova os vínculos antes de excluí-la."
      : message === "DUPLICATE_ENTRY"
        ? "Já existe uma definição com este nome e categoria na campanha."
        : "Não foi possível processar o catálogo.";
  return NextResponse.json({ error: errorMessage }, { status });
}

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams; const campaignId = params.get("campaignId"); const scope = params.get("scope");
    if (!campaignId) return NextResponse.json({ error: "campaignId obrigatório" }, { status: 400 });
    await authorize(campaignId);
    const entries = await prisma.featureCatalogEntry.findMany({
      where: { campaignId, ...(scope === "library" || !scope ? { ownerCharacterId: null } : {}) },
      include: { _count: { select: { assignments: true } } },
      orderBy: [{ kind: "asc" }, { level: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ entries });
  } catch (error) { return failure(error); }
}

export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    await authorize(data.campaignId);
    const existing = await prisma.featureCatalogEntry.findFirst({
      where: {
        campaignId: data.campaignId,
        ownerCharacterId: null,
        kind: data.kind,
        name: { equals: data.name, mode: "insensitive" },
      },
      include: { _count: { select: { assignments: true } } },
    });
    if (existing) return NextResponse.json({ entry: existing, reused: true });
    const entry = await prisma.featureCatalogEntry.create({
      data: { ...data, ownerCharacterId: null, tags: data.tags, rules: data.rules },
      include: { _count: { select: { assignments: true } } },
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) { return failure(error); }
}

export async function PATCH(request: Request) {
  try {
    const raw = await request.json();
    const data = schema.extend({ entryId: z.string().uuid() }).parse(raw);
    await authorize(data.campaignId);
    const current = await prisma.featureCatalogEntry.findFirst({
      where: { id: data.entryId, campaignId: data.campaignId, ownerCharacterId: null },
      select: { id: true },
    });
    if (!current) throw new Error("NOT_FOUND");
    const duplicate = await prisma.featureCatalogEntry.findFirst({
      where: {
        campaignId: data.campaignId,
        ownerCharacterId: null,
        kind: data.kind,
        name: { equals: data.name, mode: "insensitive" },
        id: { not: data.entryId },
      },
      select: { id: true },
    });
    if (duplicate) throw new Error("DUPLICATE_ENTRY");
    const entry = await prisma.featureCatalogEntry.update({
      where: { id: data.entryId },
      data: {
        kind: data.kind,
        name: data.name,
        description: data.description ?? null,
        source: data.source ?? null,
        level: data.level ?? null,
        school: data.school ?? null,
        activation: data.activation ?? null,
        range: data.range ?? null,
        duration: data.duration ?? null,
        concentration: data.concentration,
        ritual: data.ritual,
        maxUses: data.maxUses ?? null,
        recoveryRule: data.recoveryRule ?? null,
        tags: data.tags,
        rules: data.rules,
      },
      include: { _count: { select: { assignments: true } } },
    });
    return NextResponse.json({ entry });
  } catch (error) { return failure(error); }
}

export async function DELETE(request: Request) {
  try {
    const data = z.object({ campaignId: z.string().uuid(), entryId: z.string().uuid() }).parse(await request.json());
    await authorize(data.campaignId);
    const entry = await prisma.featureCatalogEntry.findFirst({
      where: { id: data.entryId, campaignId: data.campaignId, ownerCharacterId: null },
      include: { _count: { select: { assignments: true } } },
    });
    if (!entry) throw new Error("NOT_FOUND");
    if (entry._count.assignments > 0) throw new Error("ENTRY_IN_USE");
    await prisma.featureCatalogEntry.delete({ where: { id: entry.id } });
    return NextResponse.json({ ok: true });
  } catch (error) { return failure(error); }
}
