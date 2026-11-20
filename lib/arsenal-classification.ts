export type LegacyArsenalKind = "WEAPON" | "ARMOR" | "GEAR" | "DOCUMENT" | "CONSUMABLE" | "TREASURE";

const categoryForKind: Record<LegacyArsenalKind, string> = {
  WEAPON: "WEAPON",
  ARMOR: "ARMOR",
  GEAR: "EQUIPMENT",
  DOCUMENT: "DOCUMENT",
  CONSUMABLE: "MISCELLANEOUS",
  TREASURE: "TREASURE",
};

const hasConfigValue = (config: Record<string, unknown>, keys: string[]) => keys.some((key) => typeof config[key] === "string" && String(config[key]).trim() !== "");

export function categoryForLegacyItem(kind: LegacyArsenalKind, config: Record<string, unknown>) {
  if (kind !== "CONSUMABLE") return categoryForKind[kind];
  if (hasConfigValue(config, ["damage", "damageType", "rangeNormal", "rangeMax", "ammunition"]) || /muni[cç][aã]o|flecha|virote|proj[eé]til/i.test(String(config.properties || ""))) return "AMMUNITION";
  if (hasConfigValue(config, ["useEffect", "charges", "effectDescription"])) return "POTION";
  return "MISCELLANEOUS";
}

export function legacyFeatures(kind: LegacyArsenalKind, category: string, existing: string[]) {
  const features = new Set(existing);
  if (kind === "CONSUMABLE") features.add("CONSUMABLE");
  if (category === "AMMUNITION") features.add("STACKABLE");
  return Array.from(features);
}
