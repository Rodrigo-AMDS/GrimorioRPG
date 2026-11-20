import type { AbilityKey } from "@/lib/condition-rules";

export const ABILITY_KEYS: AbilityKey[] = [
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
];

function numeric(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Character.baseStats stores the effective scores used by the sheet. */
export function effectiveAbilityScores(
  value: unknown,
): Record<AbilityKey, number> {
  const source =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  return Object.fromEntries(
    ABILITY_KEYS.map((key) => [key, numeric(source[key]) ?? 10]),
  ) as Record<AbilityKey, number>;
}

/** Applies origin bonuses once when raw scores become persisted scores. */
export function applyOriginAbilityBonuses(
  scores: unknown,
  bonuses: unknown,
): Record<AbilityKey, number> {
  const base = effectiveAbilityScores(scores);
  const origin =
    bonuses && typeof bonuses === "object" && !Array.isArray(bonuses)
      ? (bonuses as Record<string, unknown>)
      : {};
  return Object.fromEntries(
    ABILITY_KEYS.map((key) => [key, base[key] + (numeric(origin[key]) ?? 0)]),
  ) as Record<AbilityKey, number>;
}
