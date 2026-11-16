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
  item.effectsConfig && typeof item.effectsConfig === "object" && !Array.isArray(item.effectsConfig)
    ? (item.effectsConfig as Record<string, unknown>)
    : {};

function stringConfig(item: EquipmentRuleItem, key: string) {
  const value = configOf(item)[key];
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

export function itemEquipmentSlots(item: EquipmentRuleItem): string[] {
  const configuredSlot = stringConfig(item, "slot");
  const grip = stringConfig(item, "grip") || configuredSlot;

  if (item.kind === "WEAPON") {
    if (grip === "TWO_HANDS") return ["PRIMARY_TWO_HANDS", "SECONDARY_TWO_HANDS"];
    if (grip === "VERSATILE") return ["PRIMARY_MAIN", "PRIMARY_TWO_HANDS", "SECONDARY_MAIN", "SECONDARY_TWO_HANDS"];
    return ["PRIMARY_MAIN", "PRIMARY_OFF", "SECONDARY_MAIN", "SECONDARY_OFF"];
  }

  if (configuredSlot === "OFF_HAND") return ["PRIMARY_OFF", "SECONDARY_OFF"];
  if (!configuredSlot || configuredSlot === "BACKPACK") return [];
  return [configuredSlot];
}

export function isCompatibleEquipmentSlot(item: EquipmentRuleItem, slot: string) {
  return equipmentDropSlots(item).includes(slot);
}

export function equipmentDropSlots(item: EquipmentRuleItem): string[] {
  const configuredSlot = stringConfig(item, "slot");
  const grip = stringConfig(item, "grip") || configuredSlot;
  if (item.kind === "WEAPON" && grip === "TWO_HANDS") {
    return ["PRIMARY_MAIN", "PRIMARY_OFF", "PRIMARY_TWO_HANDS", "SECONDARY_MAIN", "SECONDARY_OFF", "SECONDARY_TWO_HANDS"];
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
  };
  return labels[slot] || "Equipar em slot compatível";
}

export function equipmentLocationLabel(slot: string | null | undefined) {
  if (!slot) return "Mochila";
  return equipmentActionLabel(slot).replace(" · ", " — ").replace(/^Equipar em slot compatível$/, "Localização registrada");
}
