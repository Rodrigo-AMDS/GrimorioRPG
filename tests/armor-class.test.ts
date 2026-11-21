import { describe, expect, it } from "vitest";
import { calculateArmorClass } from "../lib/armor-class";

describe("classe de armadura derivada do equipamento", () => {
  const chainmail = (equippedSlot: string | null = "CHEST") => ({ kind: "ARMOR", equippedSlot, effectsConfig: { category: "ARMOR", armor: { category: "Pesada", baseArmorClass: 16, armorBonus: null } } });
  it("usa 10 mais Destreza sem armadura", () => expect(calculateArmorClass({ dexterity: 14, items: [] })).toBe(12));
  it("usa CA fixa para armadura pesada", () => {
    expect(calculateArmorClass({ dexterity: 18, items: [chainmail()] })).toBe(16);
    expect(calculateArmorClass({ dexterity: 8, items: [chainmail()] })).toBe(16);
  });
  it("limita Destreza na armadura média e soma escudo", () => {
    const medium = { kind: "ARMOR", equippedSlot: "CHEST", effectsConfig: { category: "ARMOR", armor: { category: "Média", baseArmorClass: 14 } } };
    const shield = { kind: "ARMOR", equippedSlot: "PRIMARY_OFF", effectsConfig: { category: "SHIELD", shield: { armorClassBonus: 2 } } };
    expect(calculateArmorClass({ dexterity: 18, items: [medium, shield] })).toBe(18);
  });
  it("preserva override explícito sem equipamento estruturado", () => expect(calculateArmorClass({ dexterity: 18, items: [], override: 21 })).toBe(21));
});
