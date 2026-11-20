import { createHash, randomUUID } from "crypto";
import { InventoryItemKind, Prisma } from "@prisma/client";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { ArsenalCatalog } from "@/components/arsenal-catalog";
import { MasterShell } from "@/components/master-shell";
import { requireCampaignAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { currentSession } from "@/lib/session";
import { categoryForLegacyItem, legacyFeatures } from "@/lib/arsenal-classification";
import { deleteArsenalItem } from "@/app/actions/arsenal-actions";

const kinds = new Set(Object.values(InventoryItemKind));
const text = (data: FormData, key: string) => String(data.get(key) || "").trim();
type ArsenalRow = {
  id: string;
  name: string;
  kind: InventoryItemKind;
  rarity: string | null;
  description: string | null;
  effectsConfig: Prisma.JsonValue | null;
  image: { id: string } | null;
  category?: string | null;
  weight?: number | null;
  valueInCopper?: number | null;
  features?: { feature: string }[];
};
const objectConfig = (value: Prisma.JsonValue | null) => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const numericConfig = (config: Record<string, unknown>, key: string) => typeof config[key] === "number" && Number.isFinite(config[key]) ? config[key] as number : null;
const configuredCopperValue = (config: Record<string, unknown>) => {
  const value = config.value;
  return value && typeof value === "object" && !Array.isArray(value) && typeof (value as Record<string, unknown>).copper === "number" ? (value as Record<string, unknown>).copper as number : numericConfig(config, "valueInCopper");
};
const configFeatures = (config: Record<string, unknown>) => Array.isArray(config.features) ? config.features.filter((value): value is string => typeof value === "string") : [];

export default async function Arsenal({ params }: { params: Promise<{ id: string }> }) {
  const session = await currentSession(); if (!session) redirect("/entrar");
  const { id } = await params;
  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { members: { where: { userId: session.userId }, select: { role: true, isActive: true } } } });
  if (!campaign) notFound();
  requireCampaignAccess({ campaignId: id, userId: session.userId, ownerId: campaign.ownerId, membership: campaign.members[0] }, "manage");
  let items: ArsenalRow[];
  try {
    items = await prisma.itemTemplate.findMany({ where: { campaignId: id }, include: { image: { select: { id: true } }, features: { select: { feature: true } } }, orderBy: { name: "asc" } }) as unknown as ArsenalRow[];
  } catch {
    // O banco legado ainda não possui a migration universal. O catálogo continua funcional
    // usando kind/effectsConfig até a migration ser aplicada com aprovação.
    items = await prisma.itemTemplate.findMany({ where: { campaignId: id }, include: { image: { select: { id: true } } }, orderBy: { name: "asc" } }) as unknown as ArsenalRow[];
  }
  const catalogItems = items.map((item) => {
    const config = objectConfig(item.effectsConfig);
    const category = item.category || (typeof config.category === "string" ? config.category : categoryForLegacyItem(item.kind, config));
    const features = legacyFeatures(item.kind, category, item.features?.map((feature) => feature.feature) || configFeatures(config));
    return { ...item, category, weight: item.weight ?? numericConfig(config, "weight"), valueInCopper: item.valueInCopper ?? configuredCopperValue(config), features };
  });

  async function createItem(formData: FormData) {
    "use server";
    const actor = await currentSession(); if (!actor) redirect("/entrar");
    const name = text(formData, "name");
    const kind = text(formData, "kind") as InventoryItemKind;
    if (!name || name.length > 160 || !kinds.has(kind)) return;
    const accessCampaign = await prisma.campaign.findUnique({ where: { id }, include: { members: { where: { userId: actor.userId }, select: { role: true, isActive: true } } } });
    if (!accessCampaign) notFound();
    requireCampaignAccess({ campaignId: id, userId: actor.userId, ownerId: accessCampaign.ownerId, membership: accessCampaign.members[0] }, "manage");
    const weightValue = text(formData, "weight"); const weight = weightValue === "" ? null : Number(weightValue); if (weight !== null && (!Number.isFinite(weight) || weight < 0 || weight > 100000)) return;
    const config = { slot: text(formData, "slot") || null, grip: text(formData, "grip") || null, rangeNormal: text(formData, "rangeNormal") || null, rangeMax: text(formData, "rangeMax") || null, capacity: Number(text(formData, "capacity")) || null, damage: text(formData, "damage") || null, damageType: text(formData, "damageType") || null, properties: text(formData, "properties") || null, armorClass: Number(text(formData, "armorClass")) || null, charges: Number(text(formData, "charges")) || null, useEffect: text(formData, "useEffect") || null, effectDescription: text(formData, "effectDescription") || null, weight };
    const image = formData.get("image"); let imageAssetId: string | undefined;
    if (image instanceof File && image.size > 0) {
      if (image.size > 5_000_000 || !["image/png", "image/jpeg", "image/webp"].includes(image.type)) return;
      const bytes = Buffer.from(await image.arrayBuffer());
      const asset = await prisma.asset.create({ data: { campaignId: id, uploadedById: actor.userId, storageKey: `arsenal/${id}/${randomUUID()}`, mimeType: image.type, sizeBytes: BigInt(bytes.length), checksum: createHash("sha256").update(bytes).digest("hex"), originalName: image.name || null, data: bytes } });
      imageAssetId = asset.id;
    }
    await prisma.itemTemplate.create({ data: { campaignId: id, name, kind, rarity: text(formData, "rarity") || "Comum", description: text(formData, "description") || null, imageAssetId, effectsConfig: config as Prisma.InputJsonValue } });
    revalidatePath(`/campanhas/${id}/mestre/arsenal`);
  }

  async function updateItem(formData: FormData) {
    "use server";
    const actor = await currentSession(); if (!actor) redirect("/entrar");
    const itemId = text(formData, "itemId"); const name = text(formData, "name"); const kind = text(formData, "kind") as InventoryItemKind;
    if (!itemId || !name || name.length > 160 || !kinds.has(kind)) return;
    const accessCampaign = await prisma.campaign.findUnique({ where: { id }, include: { members: { where: { userId: actor.userId }, select: { role: true, isActive: true } } } });
    if (!accessCampaign) notFound();
    requireCampaignAccess({ campaignId: id, userId: actor.userId, ownerId: accessCampaign.ownerId, membership: accessCampaign.members[0] }, "manage");
    const existing = await prisma.itemTemplate.findFirst({ where: { id: itemId, campaignId: id }, select: { id: true } }); if (!existing) return;
    const weightValue = text(formData, "weight"); const weight = weightValue === "" ? null : Number(weightValue); if (weight !== null && (!Number.isFinite(weight) || weight < 0 || weight > 100000)) return;
    const config = { slot: text(formData, "slot") || null, grip: text(formData, "grip") || null, rangeNormal: text(formData, "rangeNormal") || null, rangeMax: text(formData, "rangeMax") || null, capacity: Number(text(formData, "capacity")) || null, damage: text(formData, "damage") || null, damageType: text(formData, "damageType") || null, properties: text(formData, "properties") || null, armorClass: Number(text(formData, "armorClass")) || null, charges: Number(text(formData, "charges")) || null, useEffect: text(formData, "useEffect") || null, effectDescription: text(formData, "effectDescription") || null, weight };
    const image = formData.get("image"); let imageAssetId: string | undefined;
    if (image instanceof File && image.size > 0) { if (image.size > 5_000_000 || !["image/png", "image/jpeg", "image/webp"].includes(image.type)) return; const bytes = Buffer.from(await image.arrayBuffer()); const asset = await prisma.asset.create({ data: { campaignId: id, uploadedById: actor.userId, storageKey: `arsenal/${id}/${randomUUID()}`, mimeType: image.type, sizeBytes: BigInt(bytes.length), checksum: createHash("sha256").update(bytes).digest("hex"), originalName: image.name || null, data: bytes } }); imageAssetId = asset.id; }
    await prisma.itemTemplate.update({ where: { id: existing.id }, data: { name, kind, rarity: text(formData, "rarity") || "Comum", description: text(formData, "description") || null, effectsConfig: config as Prisma.InputJsonValue, ...(imageAssetId ? { imageAssetId } : {}) } });
    revalidatePath(`/campanhas/${id}/mestre/arsenal`); revalidatePath(`/campanhas/${id}/mestre/personagens`);
  }

  return <MasterShell campaignId={id} campaignName={campaign.name} active="arsenal"><main className="main master-main"><section className="arsenal-workbench"><header className="arsenal-heading"><div><p className="library-rubric">ACERVO DA CAMPANHA</p><h1>Arsenal</h1><p>Acervo de itens da campanha.</p></div><div className="arsenal-heading-side"><span><b>{catalogItems.length}</b> {catalogItems.length === 1 ? "item cadastrado" : "itens cadastrados"}</span><Link className="arsenal-create" href={`/campanhas/${id}/mestre/arsenal/novo`}>✦ Criar item</Link></div></header><ArsenalCatalog campaignId={id} deleteAction={deleteArsenalItem.bind(null,id)} items={catalogItems.map((item) => ({ id: item.id, name: item.name, category: item.category, legacyKind: item.kind, rarity: item.rarity, description: item.description, imageId: item.image?.id || null, weight: item.weight, valueInCopper: item.valueInCopper, features: item.features, config: objectConfig(item.effectsConfig) }))} /></section></main></MasterShell>;
}
