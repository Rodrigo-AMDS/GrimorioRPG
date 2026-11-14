import { describe, expect, it } from "vitest";
import { abilityModifier, applyDamage, applyHealing, calculatedSavingThrow, calculatedSkillBonus, normalizeExhaustion, passivePerception, SKILLS } from "../lib/condition-rules";

describe("regras da aba Condição", () => {
  it("calcula modificadores e proficiência sem arredondamento incorreto", () => {
    expect(abilityModifier(15)).toBe(2);
    expect(calculatedSkillBonus(15, 2, "proficient")).toBe(4);
    expect(calculatedSkillBonus(15, 2, "expertise", 1)).toBe(7);
    expect(calculatedSavingThrow(8, 2, true)).toBe(1);
  });

  it("calcula percepção passiva com vantagem ou desvantagem situacional", () => {
    expect(passivePerception(4)).toBe(14);
    expect(passivePerception(4, 0, true, false)).toBe(19);
    expect(passivePerception(4, 0, true, true)).toBe(14);
  });

  it("absorve dano pelos pontos temporários antes dos pontos atuais", () => {
    expect(applyDamage(8, 3, 5)).toEqual({ hpCurrent: 6, hpTemp: 0 });
    expect(applyDamage(8, 3, 20)).toEqual({ hpCurrent: 0, hpTemp: 0 });
  });

  it("limita cura aos pontos de vida máximos", () => {
    expect(applyHealing(7, 8, 4)).toBe(8);
  });

  it("mantém as perícias em ordem alfabética pt-BR", () => {
    const labels = SKILLS.map(skill => skill.label);
    expect(labels).toEqual([...labels].sort((left, right) => left.localeCompare(right, "pt-BR")));
    expect(labels.indexOf("Prestidigitação")).toBeLessThan(labels.indexOf("Religião"));
  });

  it("normaliza exaustão persistida e respeita os níveis de 2014", () => {
    expect(normalizeExhaustion("0")).toBe(0);
    expect(normalizeExhaustion(3.9)).toBe(3);
    expect(normalizeExhaustion(6)).toBe(6);
    expect(normalizeExhaustion(9)).toBe(6);
  });
});
