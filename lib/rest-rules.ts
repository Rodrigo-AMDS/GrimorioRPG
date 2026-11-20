export type RestKind = "short" | "long";

function stringsFromRule(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsFromRule);
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([key, item]) => [
      key,
      ...stringsFromRule(item),
    ]);
  return [];
}

export function recoveryMatches(rule: unknown, rest: RestKind): boolean {
  const expected = rest === "long" ? ["long", "longo"] : ["short", "curto"];
  return stringsFromRule(rule).some((value) => {
    const normalized = value.trim().toLocaleLowerCase("pt-BR");
    return (
      expected.includes(normalized) ||
      expected.some((candidate) => normalized.includes(candidate))
    );
  });
}

export function recoveredHitDice(total: number, available: number): number {
  const safeTotal = Math.max(0, Math.floor(total));
  const minimumRecovery =
    safeTotal > 0 ? Math.max(1, Math.floor(safeTotal / 2)) : 0;
  return Math.min(
    safeTotal,
    Math.max(Math.max(0, Math.floor(available)), minimumRecovery),
  );
}

export function restoredHitPoints(
  maximum: number | undefined,
  current: number | undefined,
): number | undefined {
  if (typeof maximum !== "number" || !Number.isFinite(maximum) || maximum <= 0)
    return current;
  return Math.max(0, Math.floor(maximum));
}

export function applyShortRest(
  rolls: number[],
  sides: number,
  constitutionModifier: number,
  current: number | undefined,
  maximum: number | undefined,
  available: number,
): {
  hpCurrent: number | undefined;
  hitDiceAvailable: number;
  recovery: number;
} {
  const safeSides = Math.max(1, Math.floor(sides));
  const safeAvailable = Math.max(0, Math.floor(available));
  if (rolls.length > safeAvailable) throw new Error("NO_HIT_DICE");
  if (
    rolls.some(
      (roll) => !Number.isInteger(roll) || roll < 1 || roll > safeSides,
    )
  )
    throw new Error("INVALID_ROLL");
  const recovery = rolls.reduce(
    (total, roll) =>
      total + Math.max(0, Math.floor(roll + constitutionModifier)),
    0,
  );
  const hpCurrent =
    typeof current === "number" && typeof maximum === "number"
      ? Math.min(Math.max(0, maximum), Math.max(0, current) + recovery)
      : current;
  return {
    hpCurrent,
    hitDiceAvailable: safeAvailable - rolls.length,
    recovery,
  };
}
