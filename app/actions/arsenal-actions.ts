"use server";

import { createHash, randomUUID } from "crypto";
import { InventoryItemKind, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { requireCampaignAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { currentSession } from "@/lib/session";
import {
  arsenalItemConfigSchema,
  copperValue,
  itemKindFor,
  ITEM_CATEGORIES,
  ITEM_FEATURES,
  EQUIPMENT_SLOT_OPTIONS,
} from "@/lib/arsenal-item-config";

const text = (data: FormData, key: string) =>
  String(data.get(key) || "").trim();
const numberOrNull = (data: FormData, key: string, integer = false) => {
  const value = text(data, key);
  if (!value) return null;
  const number = Number(value);
  return Number.isFinite(number) && (!integer || Number.isInteger(number))
    ? number
    : Number.NaN;
};
const flag = (data: FormData, key: string) => data.get(key) === "on";
const relevant = (category: string, value: string) => category === value;

export async function saveArsenalItem(
  campaignId: string,
  itemId: string | null,
  formData: FormData,
) {
  const actor = await currentSession();
  if (!actor) redirect("/entrar");
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      members: {
        where: { userId: actor.userId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) notFound();
  requireCampaignAccess(
    {
      campaignId,
      userId: actor.userId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  const name = text(formData, "name");
  const category = text(formData, "category");
  if (
    !name ||
    name.length > 160 ||
    !ITEM_CATEGORIES.includes(category as (typeof ITEM_CATEGORIES)[number])
  )
    throw new Error("Informe nome e categoria válidos.");
  const features = formData
    .getAll("features")
    .map(String)
    .filter((value): value is (typeof ITEM_FEATURES)[number] =>
      ITEM_FEATURES.includes(value as (typeof ITEM_FEATURES)[number]),
    );
  const compatibleSlots = formData
    .getAll("compatibleSlots")
    .map(String)
    .filter((value): value is (typeof EQUIPMENT_SLOT_OPTIONS)[number] =>
      EQUIPMENT_SLOT_OPTIONS.includes(
        value as (typeof EQUIPMENT_SLOT_OPTIONS)[number],
      ),
    );
  const numberFields = [
    "weight",
    "valueAmount",
    "weaponNormalRange",
    "weaponMaximumRange",
    "weaponAttackBonus",
    "weaponDamageBonus",
    "armorBaseClass",
    "armorDexterityLimit",
    "armorStrengthRequirement",
    "armorBonus",
    "shieldArmorClassBonus",
    "ammunitionUnitsPerUse",
    "ammunitionAttackBonus",
    "ammunitionDamageBonus",
    "consumableUnitsPerUse",
    "scrollSpellLevel",
    "magicMaximumCharges",
    "magicChargeCost",
  ];
  if (
    numberFields.some((key) =>
      Number.isNaN(
        numberOrNull(
          formData,
          key,
          ![
            "weight",
            "valueAmount",
            "weaponNormalRange",
            "weaponMaximumRange",
            "armorBaseClass",
            "armorDexterityLimit",
            "armorStrengthRequirement",
          ].includes(key),
        ),
      ),
    )
  )
    throw new Error("Há um número inválido no formulário.");
  const amount = numberOrNull(formData, "valueAmount");
  const currency = text(formData, "valueCurrency") || null;
  const customProperties = formData
    .getAll("customPropertyKey")
    .map((key, index) => ({
      key: String(key).trim(),
      value: String(formData.getAll("customPropertyValue")[index] || "").trim(),
    }))
    .filter((entry) => entry.key || entry.value);
  const configResult = arsenalItemConfigSchema.safeParse({
    schemaVersion: 2,
    category,
    subcategory: text(formData, "subcategory") || null,
    features,
    compatibleSlots: features.includes("EQUIPPABLE") ? compatibleSlots : [],
    weight: numberOrNull(formData, "weight"),
    value: { amount, currency, copper: copperValue(amount, currency) },
    weapon: relevant(category, "WEAPON")
      ? {
          classification: text(formData, "weaponClassification") || null,
          attackRange: text(formData, "weaponAttackRange") || null,
          damage: text(formData, "weaponDamage") || null,
          damageType: text(formData, "weaponDamageType") || null,
          properties: formData
            .getAll("weaponProperties")
            .map(String)
            .concat(
              text(formData, "weaponCustomProperties")
                .split(",")
                .map((value) => value.trim())
                .filter(Boolean),
            ),
          grip: text(formData, "weaponGrip") || null,
          versatileDamage: text(formData, "weaponVersatileDamage") || null,
          normalRange: numberOrNull(formData, "weaponNormalRange"),
          maximumRange: numberOrNull(formData, "weaponMaximumRange"),
          compatibleAmmunition:
            text(formData, "weaponCompatibleAmmunition") || null,
          attackBonus: numberOrNull(formData, "weaponAttackBonus", true),
          damageBonus: numberOrNull(formData, "weaponDamageBonus", true),
        }
      : null,
    armor: relevant(category, "ARMOR")
      ? {
          category: text(formData, "armorCategory") || null,
          baseArmorClass: numberOrNull(formData, "armorBaseClass"),
          dexterityMode: text(formData, "armorDexterityMode") || null,
          dexterityLimit: numberOrNull(formData, "armorDexterityLimit"),
          strengthRequirement: numberOrNull(
            formData,
            "armorStrengthRequirement",
          ),
          stealthDisadvantage: flag(formData, "armorStealthDisadvantage"),
          armorBonus: numberOrNull(formData, "armorBonus", true),
        }
      : null,
    shield: relevant(category, "SHIELD")
      ? {
          armorClassBonus: numberOrNull(
            formData,
            "shieldArmorClassBonus",
            true,
          ),
          properties: formData.getAll("shieldProperties").map(String),
          specialEffects: text(formData, "shieldSpecialEffects") || null,
        }
      : null,
    ammunition: relevant(category, "AMMUNITION")
      ? {
          ammunitionType: text(formData, "ammunitionType") || null,
          compatibleWeapons:
            text(formData, "ammunitionCompatibleWeapons") || null,
          unitsPerUse: numberOrNull(formData, "ammunitionUnitsPerUse", true),
          effects: text(formData, "ammunitionEffects") || null,
          attackBonus: numberOrNull(formData, "ammunitionAttackBonus", true),
          damageBonus: numberOrNull(formData, "ammunitionDamageBonus", true),
        }
      : null,
    consumable:
      category === "POTION" || features.includes("CONSUMABLE")
        ? {
            effect: text(formData, "consumableEffect") || null,
            activation: text(formData, "consumableActivation") || null,
            duration: text(formData, "consumableDuration") || null,
            healingOrDamage:
              text(formData, "consumableHealingOrDamage") || null,
            conditions: text(formData, "consumableConditions") || null,
            unitsPerUse: numberOrNull(formData, "consumableUnitsPerUse", true),
          }
        : null,
    scroll: relevant(category, "SCROLL")
      ? {
          spellId: text(formData, "scrollSpellId") || null,
          spellName: text(formData, "scrollSpellName") || null,
          spellLevel: numberOrNull(formData, "scrollSpellLevel", true),
          requirements: text(formData, "scrollRequirements") || null,
          consumedOnUse: flag(formData, "scrollConsumedOnUse"),
          rules: text(formData, "scrollRules") || null,
        }
      : null,
    equipment:
      category === "EQUIPMENT" || category === "TOOL"
        ? {
            type: text(formData, "equipmentType") || null,
            utility: text(formData, "equipmentUtility") || null,
            capacity: text(formData, "equipmentCapacity") || null,
            proficiencyRequirement:
              text(formData, "equipmentProficiencyRequirement") || null,
            mechanics: text(formData, "equipmentMechanics") || null,
          }
        : null,
    document:
      category === "DOCUMENT" || category === "SCROLL"
        ? {
            documentType: text(formData, "documentType") || null,
            content: text(formData, "documentContent") || null,
            author: text(formData, "documentAuthor") || null,
            recipient: text(formData, "documentRecipient") || null,
            language: text(formData, "documentLanguage") || null,
            gmNotes: text(formData, "documentGmNotes") || null,
          }
        : null,
    magic:
      features.includes("MAGICAL") ||
      features.includes("ATTUNEMENT_REQUIRED") ||
      features.includes("HAS_CHARGES")
        ? {
            effects: text(formData, "magicEffects") || null,
            attunementRequirement:
              text(formData, "magicAttunementRequirement") || null,
            maximumCharges: numberOrNull(formData, "magicMaximumCharges", true),
            chargeCost: numberOrNull(formData, "magicChargeCost", true),
            recoveryMethod: text(formData, "magicRecoveryMethod") || null,
            recoveredCharges: text(formData, "magicRecoveredCharges") || null,
            recoveryConditions:
              text(formData, "magicRecoveryConditions") || null,
          }
        : null,
    customProperties,
  });
  if (!configResult.success)
    throw new Error("Revise os campos específicos do item.");
  const config = configResult.data;
  const image = formData.get("image");
  let imageAssetId: string | undefined;
  if (image instanceof File && image.size > 0) {
    if (
      image.size > 5_000_000 ||
      !["image/png", "image/jpeg", "image/webp"].includes(image.type)
    )
      throw new Error("Use PNG, JPG ou WebP de até 5 MB.");
    const bytes = Buffer.from(await image.arrayBuffer());
    const asset = await prisma.asset.create({
      data: {
        campaignId,
        uploadedById: actor.userId,
        storageKey: `arsenal/${campaignId}/${randomUUID()}`,
        mimeType: image.type,
        sizeBytes: BigInt(bytes.length),
        checksum: createHash("sha256").update(bytes).digest("hex"),
        originalName: image.name || null,
        data: bytes,
      },
    });
    imageAssetId = asset.id;
  }
  const data = {
    name,
    kind: itemKindFor(config.category) as InventoryItemKind,
    rarity: text(formData, "rarity") || null,
    description: text(formData, "description") || null,
    effectsConfig: config as Prisma.InputJsonValue,
    ...(imageAssetId ? { imageAssetId } : {}),
    ...(flag(formData, "removeImage") ? { imageAssetId: null } : {}),
  };
  if (itemId) {
    const existing = await prisma.itemTemplate.findFirst({
      where: { id: itemId, campaignId },
      select: { id: true },
    });
    if (!existing) notFound();
    await prisma.itemTemplate.update({
      where: { id: existing.id },
      data: data as Prisma.ItemTemplateUncheckedUpdateInput,
    });
  } else await prisma.itemTemplate.create({ data: { campaignId, ...data } });
  revalidatePath(`/campanhas/${campaignId}/mestre/arsenal`);
  revalidatePath(`/campanhas/${campaignId}/mestre/personagens`);
}

export async function deleteArsenalItem(
  campaignId: string,
  itemId: string,
): Promise<
  { ok: true } | { ok: false; reason: "linked" | "missing" | "error" }
> {
  const actor = await currentSession();
  if (!actor) return { ok: false, reason: "error" };
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      members: {
        where: { userId: actor.userId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) return { ok: false, reason: "missing" };
  requireCampaignAccess(
    {
      campaignId,
      userId: actor.userId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  try {
    const result = await prisma.$transaction(async (tx) => {
      const item = await tx.itemTemplate.findFirst({
        where: { id: itemId, campaignId },
        select: {
          id: true,
          _count: { select: { instances: true, attachments: true } },
        },
      });
      if (!item) return "missing" as const;
      if (item._count.instances > 0 || item._count.attachments > 0)
        return "linked" as const;
      await tx.itemTemplate.delete({ where: { id: item.id } });
      return "deleted" as const;
    });
    if (result === "missing") return { ok: false, reason: "missing" };
    if (result === "linked") return { ok: false, reason: "linked" };
  } catch {
    return { ok: false, reason: "linked" };
  }
  revalidatePath(`/campanhas/${campaignId}/mestre/arsenal`);
  revalidatePath(`/campanhas/${campaignId}/mestre/personagens`);
  return { ok: true };
}
