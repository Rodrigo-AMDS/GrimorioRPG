import { z } from "zod";

export const ITEM_CATEGORIES = [
  "WEAPON",
  "ARMOR",
  "SHIELD",
  "AMMUNITION",
  "POTION",
  "SCROLL",
  "EQUIPMENT",
  "TOOL",
  "DOCUMENT",
  "TREASURE",
  "MATERIAL_COMPONENT",
  "MISCELLANEOUS",
] as const;
export const ITEM_FEATURES = [
  "MAGICAL",
  "CONSUMABLE",
  "EQUIPPABLE",
  "STACKABLE",
  "ATTUNEMENT_REQUIRED",
  "HAS_CHARGES",
  "HIDDEN_INFORMATION",
] as const;
export const EQUIPMENT_SLOT_OPTIONS = [
  "HEAD",
  "CHEST",
  "HANDS",
  "FEET",
  "CLOAK",
  "NECK",
  "RING_LEFT",
  "RING_RIGHT",
  "PRIMARY_MAIN",
  "PRIMARY_OFF",
  "PRIMARY_TWO_HANDS",
  "SECONDARY_MAIN",
  "SECONDARY_OFF",
  "SECONDARY_TWO_HANDS",
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];
export type ItemFeature = (typeof ITEM_FEATURES)[number];

const optionalText = z.string().trim().max(2000).optional().nullable();
const nonNegative = z.number().finite().min(0).optional().nullable();

export const arsenalItemConfigSchema = z.object({
  schemaVersion: z.literal(2),
  category: z.enum(ITEM_CATEGORIES),
  subcategory: optionalText,
  features: z.array(z.enum(ITEM_FEATURES)).default([]),
  compatibleSlots: z.array(z.enum(EQUIPMENT_SLOT_OPTIONS)).default([]),
  weight: nonNegative,
  value: z.object({
    amount: nonNegative,
    currency: z.enum(["PC", "PP", "PE", "PO", "PL"]).nullable(),
    copper: z.number().int().nonnegative().nullable(),
  }),
  weapon: z
    .object({
      classification: optionalText,
      attackRange: optionalText,
      damage: optionalText,
      damageType: optionalText,
      properties: z.array(z.string().max(80)),
      grip: optionalText,
      versatileDamage: optionalText,
      normalRange: nonNegative,
      maximumRange: nonNegative,
      compatibleAmmunition: optionalText,
      attackBonus: z.number().int().min(-20).max(20).nullable(),
      damageBonus: z.number().int().min(-20).max(20).nullable(),
    })
    .nullable(),
  armor: z
    .object({
      category: optionalText,
      baseArmorClass: nonNegative,
      dexterityMode: optionalText,
      dexterityLimit: nonNegative,
      strengthRequirement: nonNegative,
      stealthDisadvantage: z.boolean(),
      armorBonus: z.number().int().min(-20).max(20).nullable(),
    })
    .nullable(),
  shield: z
    .object({
      armorClassBonus: z.number().int().min(-20).max(20).nullable(),
      properties: z.array(z.string().max(80)),
      specialEffects: optionalText,
    })
    .nullable(),
  ammunition: z
    .object({
      ammunitionType: optionalText,
      compatibleWeapons: optionalText,
      unitsPerUse: z.number().int().min(1).max(999).nullable(),
      effects: optionalText,
      attackBonus: z.number().int().min(-20).max(20).nullable(),
      damageBonus: z.number().int().min(-20).max(20).nullable(),
    })
    .nullable(),
  consumable: z
    .object({
      effect: optionalText,
      activation: optionalText,
      duration: optionalText,
      healingOrDamage: optionalText,
      conditions: optionalText,
      unitsPerUse: z.number().int().min(1).max(999).nullable(),
    })
    .nullable(),
  scroll: z
    .object({
      spellId: optionalText,
      spellName: optionalText,
      spellLevel: z.number().int().min(0).max(9).nullable(),
      requirements: optionalText,
      consumedOnUse: z.boolean(),
      rules: optionalText,
    })
    .nullable(),
  equipment: z
    .object({
      type: optionalText,
      utility: optionalText,
      capacity: optionalText,
      proficiencyRequirement: optionalText,
      mechanics: optionalText,
    })
    .nullable(),
  document: z
    .object({
      documentType: optionalText,
      content: optionalText,
      author: optionalText,
      recipient: optionalText,
      language: optionalText,
      gmNotes: optionalText,
    })
    .nullable(),
  magic: z
    .object({
      effects: optionalText,
      attunementRequirement: optionalText,
      maximumCharges: z.number().int().min(1).max(999).nullable(),
      chargeCost: z.number().int().min(1).max(999).nullable(),
      recoveryMethod: optionalText,
      recoveredCharges: optionalText,
      recoveryConditions: optionalText,
    })
    .nullable(),
  customProperties: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(500),
      }),
    )
    .max(20),
});

export type ArsenalItemConfig = z.infer<typeof arsenalItemConfigSchema>;

const moneyRate: Record<string, number> = {
  PC: 1,
  PP: 10,
  PE: 50,
  PO: 100,
  PL: 1000,
};
export function copperValue(amount: number | null, currency: string | null) {
  return amount === null || !currency
    ? null
    : Math.round(amount * moneyRate[currency]);
}
export function itemKindFor(category: ItemCategory) {
  return category === "WEAPON"
    ? "WEAPON"
    : category === "ARMOR" || category === "SHIELD"
      ? "ARMOR"
      : category === "DOCUMENT" || category === "SCROLL"
        ? "DOCUMENT"
        : category === "TREASURE"
          ? "TREASURE"
          : category === "POTION" || category === "AMMUNITION"
            ? "CONSUMABLE"
            : "GEAR";
}
