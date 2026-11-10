import { describe, expect, it } from "vitest";
import { carryingCapacity, summarizeInventoryWeight } from "../lib/inventory-weight";

describe("inventory weight", () => {
  it("uses D&D 2024 carrying capacity by size and Strength", () => {
    expect(carryingCapacity(10)).toBe(150);
    expect(carryingCapacity(10, "LARGE")).toBe(300);
    expect(carryingCapacity(10, "TINY")).toBe(75);
  });

  it("totals weight by quantity and marks missing weights explicitly", () => {
    expect(summarizeInventoryWeight([
      { weight: 2.5, quantity: 4 },
      { weight: "1.5", quantity: 2 },
      { weight: null, quantity: 1 },
    ], 10)).toEqual({ current: 13, capacity: 150, knownItems: 2, unknownItems: 1, status: "normal" });
  });

  it("marks near and over capacity", () => {
    expect(summarizeInventoryWeight([{ weight: 12, quantity: 10 }], 10).status).toBe("near");
    expect(summarizeInventoryWeight([{ weight: 16, quantity: 10 }], 10).status).toBe("over");
  });
});
