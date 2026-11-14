export type AbilityKey = "strength" | "dexterity" | "constitution" | "intelligence" | "wisdom" | "charisma";

export type AbilityScores = Partial<Record<AbilityKey, number>>;

export type SkillProficiency = "none" | "proficient" | "expertise";

export type SkillRule = { key: string; label: string; ability: AbilityKey; abilityLabel: string };

export const SKILLS: SkillRule[] = [
  { key: "acrobatics", label: "Acrobacia", ability: "dexterity", abilityLabel: "DES" },
  { key: "animalHandling", label: "Adestrar Animais", ability: "wisdom", abilityLabel: "SAB" },
  { key: "arcana", label: "Arcanismo", ability: "intelligence", abilityLabel: "INT" },
  { key: "athletics", label: "Atletismo", ability: "strength", abilityLabel: "FOR" },
  { key: "performance", label: "Atuação", ability: "charisma", abilityLabel: "CAR" },
  { key: "deception", label: "Enganação", ability: "charisma", abilityLabel: "CAR" },
  { key: "stealth", label: "Furtividade", ability: "dexterity", abilityLabel: "DES" },
  { key: "history", label: "História", ability: "intelligence", abilityLabel: "INT" },
  { key: "intimidation", label: "Intimidação", ability: "charisma", abilityLabel: "CAR" },
  { key: "insight", label: "Intuição", ability: "wisdom", abilityLabel: "SAB" },
  { key: "investigation", label: "Investigação", ability: "intelligence", abilityLabel: "INT" },
  { key: "medicine", label: "Medicina", ability: "wisdom", abilityLabel: "SAB" },
  { key: "nature", label: "Natureza", ability: "intelligence", abilityLabel: "INT" },
  { key: "perception", label: "Percepção", ability: "wisdom", abilityLabel: "SAB" },
  { key: "persuasion", label: "Persuasão", ability: "charisma", abilityLabel: "CAR" },
  { key: "religion", label: "Religião", ability: "intelligence", abilityLabel: "INT" },
  { key: "sleightOfHand", label: "Prestidigitação", ability: "dexterity", abilityLabel: "DES" },
  { key: "survival", label: "Sobrevivência", ability: "wisdom", abilityLabel: "SAB" }
];

SKILLS.sort((left, right) => left.label.localeCompare(right.label, "pt-BR"));

export const SAVING_THROWS: Array<{ key: AbilityKey; label: string; short: string }> = [
  { key: "strength", label: "Força", short: "FOR" },
  { key: "dexterity", label: "Destreza", short: "DES" },
  { key: "constitution", label: "Constituição", short: "CON" },
  { key: "intelligence", label: "Inteligência", short: "INT" },
  { key: "wisdom", label: "Sabedoria", short: "SAB" },
  { key: "charisma", label: "Carisma", short: "CAR" }
];

export function abilityModifier(score: number | undefined): number {
  return Math.floor(((score ?? 10) - 10) / 2);
}

export function proficiencyMultiplier(state: SkillProficiency | undefined): number {
  return state === "expertise" ? 2 : state === "proficient" ? 1 : 0;
}

export function calculatedSkillBonus(score: number | undefined, proficiencyBonus: number, state: SkillProficiency = "none", adjustment = 0): number {
  return abilityModifier(score) + proficiencyBonus * proficiencyMultiplier(state) + adjustment;
}

export function calculatedSavingThrow(score: number | undefined, proficiencyBonus: number, proficient: boolean, adjustment = 0): number {
  return abilityModifier(score) + (proficient ? proficiencyBonus : 0) + adjustment;
}

export function passivePerception(perceptionBonus: number, passiveAdjustment = 0, advantage = false, disadvantage = false): number {
  const situational = advantage && !disadvantage ? 5 : disadvantage && !advantage ? -5 : 0;
  return 10 + perceptionBonus + passiveAdjustment + situational;
}

export function normalizeExhaustion(value: unknown): number {
  const numeric = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : 0;
  return Number.isFinite(numeric) ? Math.max(0, Math.min(6, Math.floor(numeric))) : 0;
}

export function applyDamage(hpCurrent: number, hpTemp: number, amount: number): { hpCurrent: number; hpTemp: number } {
  const damage = Math.max(0, Math.floor(amount));
  const absorbed = Math.min(hpTemp, damage);
  return { hpCurrent: Math.max(0, hpCurrent - (damage - absorbed)), hpTemp: hpTemp - absorbed };
}

export function applyHealing(hpCurrent: number, hpMax: number, amount: number): number {
  return Math.min(Math.max(0, hpMax), Math.max(0, hpCurrent) + Math.max(0, Math.floor(amount)));
}
