import { describe, expect, it } from "vitest";
import {
  applyOriginAbilityBonuses,
  effectiveAbilityScores,
} from "../lib/ability-scores";
import {
  abilityModifier,
  calculatedSavingThrow,
  calculatedSkillBonus,
} from "../lib/condition-rules";

describe("ability score source", () => {
  it("treats persisted scores as effective and does not reapply origin bonuses", () => {
    const scores = effectiveAbilityScores({ strength: 15, charisma: 13 });

    expect(scores.strength).toBe(15);
    expect(scores.charisma).toBe(13);
    expect(abilityModifier(scores.strength)).toBe(2);
    expect(abilityModifier(scores.charisma)).toBe(1);
  });

  it("applies origin bonuses once when converting raw creation scores", () => {
    const scores = applyOriginAbilityBonuses(
      { strength: 13, charisma: 12 },
      { strength: 2, charisma: 1 },
    );

    expect(scores.strength).toBe(15);
    expect(scores.charisma).toBe(13);
  });

  it("uses the effective modifier for skills and saving throws", () => {
    const strength = effectiveAbilityScores({ strength: 15 }).strength;
    const charisma = effectiveAbilityScores({ charisma: 13 }).charisma;

    expect(calculatedSkillBonus(strength, 2)).toBe(2);
    expect(calculatedSkillBonus(strength, 2, "proficient")).toBe(4);
    expect(calculatedSkillBonus(strength, 2, "expertise")).toBe(6);
    expect(calculatedSkillBonus(charisma, 2)).toBe(1);
    expect(calculatedSkillBonus(charisma, 2, "proficient")).toBe(3);
    expect(calculatedSkillBonus(charisma, 2, "expertise")).toBe(5);
    expect(calculatedSavingThrow(charisma, 2, true)).toBe(3);
  });
});
