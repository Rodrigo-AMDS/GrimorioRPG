import { describe, expect, it } from "vitest";
import { canonicalEquipmentSlot, isCompatibleEquipmentSlot, itemEquipmentSlots } from "../lib/equipment-rules";

describe("compatibilidade estruturada de equipamento", () => {
  it("exige duas mãos para armas configuradas como duas mãos", () => {
    const bow = { kind: "WEAPON", effectsConfig: { grip: "TWO_HANDS" } };
    expect(itemEquipmentSlots(bow)).toEqual(["PRIMARY_TWO_HANDS", "SECONDARY_TWO_HANDS"]);
    expect(isCompatibleEquipmentSlot(bow, "PRIMARY_OFF")).toBe(true);
    expect(canonicalEquipmentSlot(bow, "PRIMARY_OFF")).toBe("PRIMARY_TWO_HANDS");
  });

  it("permite as duas configurações de uma arma versátil", () => {
    const weapon = { kind: "WEAPON", effectsConfig: { grip: "VERSATILE" } };
    expect(isCompatibleEquipmentSlot(weapon, "PRIMARY_MAIN")).toBe(true);
    expect(isCompatibleEquipmentSlot(weapon, "PRIMARY_TWO_HANDS")).toBe(true);
  });

  it("não coloca consumível na área de equipamento sem finalidade explícita", () => {
    expect(itemEquipmentSlots({ kind: "CONSUMABLE", effectsConfig: {} })).toEqual([]);
  });
});
