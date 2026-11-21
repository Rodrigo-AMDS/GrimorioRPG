export type EquipmentRuleItem = {
  kind: string;
  effectsConfig?: unknown;
};

export const HAND_SET_SLOTS = [
  "PRIMARY_MAIN",
  "PRIMARY_OFF",
  "PRIMARY_TWO_HANDS",
  "SECONDARY_MAIN",
  "SECONDARY_OFF",
  "SECONDARY_TWO_HANDS",
] as const;

const configOf = (item: EquipmentRuleItem) =>
  item.effectsConfig &&
  typeof item.effectsConfig === "object" &&
  !Array.isArray(item.effectsConfig)
    ? (item.effectsConfig as Record<string, unknown>)
    : {};

const textConfig = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

function stringConfig(item: EquipmentRuleItem, key: string) {
  const value = configOf(item)[key];
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

export function itemEquipmentSlots(item: EquipmentRuleItem): string[] {
  const configuredSlot = stringConfig(item, "slot");
  const grip = stringConfig(item, "grip") || configuredSlot;
  const category = stringConfig(item, "category");
  const config = configOf(item);
  const explicitSlots = Array.isArray(config.compatibleSlots)
    ? config.compatibleSlots
        .filter((slot): slot is string => typeof slot === "string")
        .map((slot) => slot.trim().toUpperCase())
    : [];

  if (explicitSlots.length > 0) return [...new Set(explicitSlots)];

  const hasArmorData = Boolean(
    config.armor && typeof config.armor === "object",
  );

  if (item.kind === "WEAPON") {
    if (grip === "TWO_HANDS")
      return ["PRIMARY_TWO_HANDS", "SECONDARY_TWO_HANDS"];
    if (grip === "VERSATILE")
      return [
        "PRIMARY_MAIN",
        "PRIMARY_TWO_HANDS",
        "SECONDARY_MAIN",
        "SECONDARY_TWO_HANDS",
      ];
    return ["PRIMARY_MAIN", "PRIMARY_OFF", "SECONDARY_MAIN", "SECONDARY_OFF"];
  }

  // O Arsenal universal guarda a finalidade em category e os dados mecânicos
  // em armor/shield; esses itens não precisam repetir o slot legado.
  if (
    category === "ARMOR" ||
    (item.kind === "ARMOR" && hasArmorData && category !== "SHIELD")
  )
    return ["CHEST"];
  if (category === "SHIELD") return ["PRIMARY_OFF", "SECONDARY_OFF"];
  if (configuredSlot === "OFF_HAND") return ["PRIMARY_OFF", "SECONDARY_OFF"];
  if (item.kind === "GEAR" && category === "EQUIPMENT") {
    const equipment =
      config.equipment &&
      typeof config.equipment === "object" &&
      !Array.isArray(config.equipment)
        ? (config.equipment as Record<string, unknown>)
        : {};
    const descriptor =
      `${textConfig(config.subcategory)} ${textConfig(equipment.type)}`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase();
    if (/AMULETO|SIMBOLO SAGRADO/.test(descriptor)) return ["NECK"];
    if (/ANEL/.test(descriptor)) return ["RING_LEFT", "RING_RIGHT"];
    if (/CAPACETE|ELMO/.test(descriptor)) return ["HEAD"];
    if (/BOTA|BOTAS/.test(descriptor)) return ["FEET"];
    if (/LUVA|LUVAS/.test(descriptor)) return ["HANDS"];
    if (/CAPA/.test(descriptor)) return ["CLOAK"];
  }
  if (!configuredSlot || configuredSlot === "BACKPACK") return [];
  return [configuredSlot];
}

export function isCompatibleEquipmentSlot(
  item: EquipmentRuleItem,
  slot: string,
) {
  return equipmentDropSlots(item).includes(slot);
}

export function equipmentDropSlots(item: EquipmentRuleItem): string[] {
  const configuredSlot = stringConfig(item, "slot");
  const grip = stringConfig(item, "grip") || configuredSlot;
  if (item.kind === "WEAPON" && grip === "TWO_HANDS") {
    return [
      "PRIMARY_MAIN",
      "PRIMARY_OFF",
      "PRIMARY_TWO_HANDS",
      "SECONDARY_MAIN",
      "SECONDARY_OFF",
      "SECONDARY_TWO_HANDS",
    ];
  }
  return itemEquipmentSlots(item);
}

export function canonicalEquipmentSlot(item: EquipmentRuleItem, slot: string) {
  const configuredSlot = stringConfig(item, "slot");
  const grip = stringConfig(item, "grip") || configuredSlot;
  if (item.kind === "WEAPON" && grip === "TWO_HANDS") {
    if (slot.startsWith("PRIMARY_")) return "PRIMARY_TWO_HANDS";
    if (slot.startsWith("SECONDARY_")) return "SECONDARY_TWO_HANDS";
  }
  return slot;
}

export function equipmentActionLabel(slot: string) {
  const labels: Record<string, string> = {
    PRIMARY_MAIN: "Conjunto 1 · mão principal",
    PRIMARY_OFF: "Conjunto 1 · mão secundária",
    PRIMARY_TWO_HANDS: "Conjunto 1 · duas mãos",
    SECONDARY_MAIN: "Conjunto 2 · mão principal",
    SECONDARY_OFF: "Conjunto 2 · mão secundária",
    SECONDARY_TWO_HANDS: "Conjunto 2 · duas mãos",
    CHEST: "Equipar armadura",
    HEAD: "Equipar em cabeça",
    HANDS: "Equipar em mãos",
    FEET: "Equipar em pés",
    CLOAK: "Equipar em capa",
    NECK: "Equipar em amuleto",
    RING_LEFT: "Equipar no anel 1",
    RING_RIGHT: "Equipar no anel 2",
  };
  return labels[slot] || "Equipar em slot compatível";
}

export function equipmentLocationLabel(slot: string | null | undefined) {
  if (!slot) return "Mochila";
  return equipmentActionLabel(slot)
    .replace(" · ", " — ")
    .replace(/^Equipar em slot compatível$/, "Localização registrada");
}
