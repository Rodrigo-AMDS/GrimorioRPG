export type RestKind = "short" | "long";

function stringsFromRule(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsFromRule);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, item]) => [key, ...stringsFromRule(item)]);
  return [];
}

export function recoveryMatches(rule: unknown, rest: RestKind): boolean {
  const expected = rest === "long" ? ["long", "longo"] : ["short", "curto"];
  return stringsFromRule(rule).some((value) => { const normalized = value.trim().toLocaleLowerCase("pt-BR"); return expected.includes(normalized) || expected.some((candidate) => normalized.includes(candidate)); });
}

export function recoveredHitDice(total: number, available: number): number {
  const safeTotal = Math.max(0, Math.floor(total));
  const minimumRecovery = safeTotal > 0 ? Math.max(1, Math.floor(safeTotal / 2)) : 0;
  return Math.min(safeTotal, Math.max(Math.max(0, Math.floor(available)), minimumRecovery));
}

export function restoredHitPoints(maximum: number | undefined, current: number | undefined): number | undefined {
  if (typeof maximum !== "number" || !Number.isFinite(maximum) || maximum <= 0) return current;
  return Math.max(0, Math.floor(maximum));
}
