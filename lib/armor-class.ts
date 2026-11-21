import { itemTemplateDisplayConfig } from "./item-template-display";

type ArmorClassItem = { kind: string; equippedSlot?: string | null; effectsConfig?: unknown };
const numberValue = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") { const parsed = Number(value); return Number.isFinite(parsed) ? parsed : null; }
  return null;
};
const categoryOf = (value: unknown) => String(value || "").trim().toLocaleLowerCase("pt-BR");
const itemCategory = (item: ArmorClassItem) => categoryOf((item.effectsConfig && typeof item.effectsConfig === "object" && !Array.isArray(item.effectsConfig) ? (item.effectsConfig as Record<string, unknown>).category : null));

export function abilityModifier(score: unknown): number {
  const value = numberValue(score) ?? 10;
  return Math.floor((value - 10) / 2);
}

export function calculateArmorClass({ dexterity, items, override }: { dexterity: unknown; items: ArmorClassItem[]; override?: unknown }): number {
  const explicitOverride = numberValue(override);
  const dexterityModifier = abilityModifier(dexterity);
  const equipped = items.filter((item) => item.equippedSlot);
  const bodyArmor = equipped.find((item) => {
    const config = itemTemplateDisplayConfig(item.effectsConfig);
    return item.kind === "ARMOR" && itemCategory(item) !== "shield" && categoryOf(config.armorCategory) !== "escudo" && item.equippedSlot === "CHEST";
  });
  const shield = equipped.find((item) => itemCategory(item) === "shield" || categoryOf(itemTemplateDisplayConfig(item.effectsConfig).armorCategory) === "escudo");
  if (!bodyArmor && !shield && explicitOverride !== null) return explicitOverride;
  let armorClass = 10 + dexterityModifier;
  if (bodyArmor) {
    const config = itemTemplateDisplayConfig(bodyArmor.effectsConfig);
    const base = numberValue(config.armorClass) ?? 10;
    const category = categoryOf(config.armorCategory);
    const armorBonus = numberValue(config.armorBonus) ?? 0;
    if (category.includes("pesad")) armorClass = base + armorBonus;
    else if (category.includes("méd") || category.includes("med")) armorClass = base + Math.min(dexterityModifier, 2) + armorBonus;
    else armorClass = base + dexterityModifier + armorBonus;
  }
  if (shield) armorClass += numberValue(itemTemplateDisplayConfig(shield.effectsConfig).shieldArmorClassBonus) ?? 2;
  return armorClass;
}
