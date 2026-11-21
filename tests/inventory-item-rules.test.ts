import { describe, expect, it } from "vitest";
import {
  isConsumableItem,
  isQuantityManagedItem,
  isStackableItem,
} from "../lib/inventory-item-rules";

describe("característica consumível", () => {
  it("reconhece equipamento consumível sem depender da categoria legada", () => {
    expect(
      isConsumableItem({
        kind: "GEAR",
        effectsConfig: { category: "EQUIPMENT", features: ["CONSUMABLE"] },
      }),
    ).toBe(true);
  });

  it("mantém compatibilidade com poções e instâncias legadas", () => {
    expect(
      isConsumableItem({ kind: "GEAR", effectsConfig: { category: "POTION" } }),
    ).toBe(true);
    expect(isConsumableItem({ kind: "CONSUMABLE", effectsConfig: {} })).toBe(
      true,
    );
  });

  it("não oferece consumo a equipamento comum", () => {
    expect(
      isConsumableItem({
        kind: "GEAR",
        effectsConfig: { category: "EQUIPMENT", features: [] },
      }),
    ).toBe(false);
  });

  it("reconhece item empilhável não consumível como estoque gerenciável", () => {
    const item = {
      kind: "TREASURE",
      effectsConfig: { category: "TREASURE", features: ["STACKABLE"] },
    };
    expect(isConsumableItem(item)).toBe(false);
    expect(isStackableItem(item)).toBe(true);
    expect(isQuantityManagedItem(item)).toBe(true);
  });

  it("mantém equipamentos comuns fora do fluxo de estoque", () => {
    expect(
      isQuantityManagedItem({
        kind: "GEAR",
        effectsConfig: { category: "EQUIPMENT", features: [] },
      }),
    ).toBe(false);
  });
});
