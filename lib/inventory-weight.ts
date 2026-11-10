export type CarryingSize = "TINY" | "SMALL_MEDIUM" | "LARGE" | "HUGE" | "GARGANTUAN";

export type WeightItem = {
  quantity: number;
  weight: unknown;
};

export type WeightSummary = {
  current: number;
  capacity: number;
  knownItems: number;
  unknownItems: number;
  status: "normal" | "near" | "over";
};

const capacityMultiplier: Record<CarryingSize, number> = {
  TINY: 7.5,
  SMALL_MEDIUM: 15,
  LARGE: 30,
  HUGE: 60,
  GARGANTUAN: 120,
};

function positiveNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }
  return null;
}

export function carryingCapacity(strength: unknown, size: unknown = "SMALL_MEDIUM"): number {
  const score = positiveNumber(strength) ?? 0;
  const normalizedSize = typeof size === "string" && size in capacityMultiplier ? size as CarryingSize : "SMALL_MEDIUM";
  return score * capacityMultiplier[normalizedSize];
}

export function summarizeInventoryWeight(items: WeightItem[], strength: unknown, size?: unknown): WeightSummary {
  let current = 0;
  let knownItems = 0;
  let unknownItems = 0;
  for (const item of items) {
    const weight = positiveNumber(item.weight);
    const quantity = Math.max(0, Math.floor(positiveNumber(item.quantity) ?? 0));
    if (weight === null) {
      unknownItems += quantity > 0 ? 1 : 0;
      continue;
    }
    knownItems += 1;
    current += weight * quantity;
  }
  const capacity = carryingCapacity(strength, size);
  const status = capacity > 0 && current > capacity ? "over" : capacity > 0 && current >= capacity * 0.8 ? "near" : "normal";
  return { current, capacity, knownItems, unknownItems, status };
}

export function readWeight(...values: unknown[]): number | null {
  for (const value of values) {
    const weight = positiveNumber(value);
    if (weight !== null) return weight;
  }
  return null;
}
