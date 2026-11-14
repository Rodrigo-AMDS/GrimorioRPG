import { describe, expect, it } from "vitest";
import { deriveCharacterFeatures, proficiencyBonusForLevel } from "../lib/character-proficiencies";

describe("integração das características da ficha", () => {
  it("deriva proficiência por nível sem fixar o cenário de validação", () => {
    expect(proficiencyBonusForLevel(1)).toBe(2);
    expect(proficiencyBonusForLevel(5)).toBe(3);
    expect(proficiencyBonusForLevel(17)).toBe(6);
  });

  it("deriva as características fixas do Ladino Criminoso Draconato Negro", () => {
    const result = deriveCharacterFeatures({ species: "Draconato Negro", className: "Ladino", background: "Criminoso", level: 1 }, { dexterity: 15, intelligence: 14 });
    expect(result.hitDie).toBe("d8");
    expect(result.hitDiceTotal).toBe(1);
    expect(result.savingThrows.dexterity?.proficient).toBe(true);
    expect(result.savingThrows.intelligence?.proficient).toBe(true);
    expect(result.skills.deception?.proficiency).toBe("proficient");
    expect(result.skills.stealth?.proficiency).toBe("proficient");
    expect(result.resistances).toContain("Ácido — Ancestralidade dracônica");
    expect(result.proficiencies.languages).toEqual(["Comum", "Dracônico"]);
  });
});
