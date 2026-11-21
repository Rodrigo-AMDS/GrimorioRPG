import { describe, expect, it } from "vitest";
import {
  canonicalEquipmentSlot,
  equipmentActionLabel,
  isCompatibleEquipmentSlot,
  itemEquipmentSlots,
} from "../lib/equipment-rules";

describe("compatibilidade estruturada de equipamento", () => {
  it("exige duas mãos para armas configuradas como duas mãos", () => {
    const bow = { kind: "WEAPON", effectsConfig: { grip: "TWO_HANDS" } };
    expect(itemEquipmentSlots(bow)).toEqual([
      "PRIMARY_TWO_HANDS",
      "SECONDARY_TWO_HANDS",
    ]);
    expect(isCompatibleEquipmentSlot(bow, "PRIMARY_OFF")).toBe(true);
    expect(canonicalEquipmentSlot(bow, "PRIMARY_OFF")).toBe(
      "PRIMARY_TWO_HANDS",
    );
  });

  it("permite as duas configurações de uma arma versátil", () => {
    const weapon = { kind: "WEAPON", effectsConfig: { grip: "VERSATILE" } };
    expect(isCompatibleEquipmentSlot(weapon, "PRIMARY_MAIN")).toBe(true);
    expect(isCompatibleEquipmentSlot(weapon, "PRIMARY_TWO_HANDS")).toBe(true);
  });

  it("não coloca consumível na área de equipamento sem finalidade explícita", () => {
    expect(
      itemEquipmentSlots({ kind: "CONSUMABLE", effectsConfig: {} }),
    ).toEqual([]);
  });

  it("reconhece armadura universal como slot corporal", () => {
    const chainmail = {
      kind: "ARMOR",
      effectsConfig: {
        schemaVersion: 2,
        category: "ARMOR",
        armor: {
          category: "Pesada",
          baseArmorClass: 16,
          strengthRequirement: 13,
        },
      },
    };
    expect(itemEquipmentSlots(chainmail)).toEqual(["CHEST"]);
    expect(isCompatibleEquipmentSlot(chainmail, "CHEST")).toBe(true);
    expect(equipmentActionLabel("CHEST")).toBe("Equipar armadura");
  });

  it("mantém escudos na mão secundária", () => {
    const shield = {
      kind: "ARMOR",
      effectsConfig: { category: "SHIELD", shield: { armorClassBonus: 2 } },
    };
    expect(itemEquipmentSlots(shield)).toEqual([
      "PRIMARY_OFF",
      "SECONDARY_OFF",
    ]);
  });

  it("usa slots compatíveis persistidos sem depender do nome do item", () => {
    const amulet = {
      kind: "GEAR",
      effectsConfig: {
        category: "EQUIPMENT",
        compatibleSlots: ["NECK"],
        equipment: { type: "Símbolo sagrado" },
      },
    };
    expect(itemEquipmentSlots(amulet)).toEqual(["NECK"]);
    expect(isCompatibleEquipmentSlot(amulet, "NECK")).toBe(true);
    expect(isCompatibleEquipmentSlot(amulet, "CHEST")).toBe(false);
  });

  it("normaliza equipamento legado pelo subtipo estruturado, não pelo nome", () => {
    const amulet = {
      kind: "GEAR",
      effectsConfig: {
        category: "EQUIPMENT",
        subcategory: "Símbolo Sagrado",
        equipment: { type: "Símbolo sagrado (amuleto)" },
      },
    };
    expect(itemEquipmentSlots(amulet)).toEqual(["NECK"]);
  });

  it("permite anel nos dois slots de anel", () => {
    const ring = {
      kind: "GEAR",
      effectsConfig: {
        category: "EQUIPMENT",
        compatibleSlots: ["RING_LEFT", "RING_RIGHT"],
      },
    };
    expect(itemEquipmentSlots(ring)).toEqual(["RING_LEFT", "RING_RIGHT"]);
  });
});
