import { describe, expect, it } from "vitest";
import {
  applyShortRest,
  recoveryMatches,
  recoveredHitDice,
  restoredHitPoints,
} from "../lib/rest-rules";

describe("regras de descanso", () => {
  it("identifica recuperação curta e longa em regras estruturadas ou textuais", () => {
    expect(recoveryMatches({ rest: "long" }, "long")).toBe(true);
    expect(recoveryMatches({ rest: "Descanso longo" }, "long")).toBe(true);
    expect(recoveryMatches("Descanso curto", "short")).toBe(true);
    expect(recoveryMatches({ rest: "long" }, "short")).toBe(false);
  });

  it("recupera metade dos dados de vida, com mínimo de um", () => {
    expect(recoveredHitDice(3, 0)).toBe(1);
    expect(recoveredHitDice(4, 0)).toBe(2);
    expect(recoveredHitDice(4, 3)).toBe(3);
    expect(recoveredHitDice(0, 0)).toBe(0);
  });

  it("não inventa PV máximos ausentes e limita o valor recuperado", () => {
    expect(restoredHitPoints(undefined, 5)).toBe(5);
    expect(restoredHitPoints(14, 5)).toBe(14);
  });

  it("aplica vários dados físicos, limita PV e consome somente os dados usados", () => {
    expect(applyShortRest([4, 8], 8, 3, 10, 20, 3)).toEqual({
      hpCurrent: 20,
      hitDiceAvailable: 1,
      recovery: 18,
    });
    expect(applyShortRest([], 8, -2, 10, 20, 3)).toEqual({
      hpCurrent: 10,
      hitDiceAvailable: 3,
      recovery: 0,
    });
  });

  it("rejeita rolagem fora do dado ou quantidade acima do saldo", () => {
    expect(() => applyShortRest([9], 8, 0, 10, 20, 1)).toThrow("INVALID_ROLL");
    expect(() => applyShortRest([4, 4], 8, 0, 10, 20, 1)).toThrow(
      "NO_HIT_DICE",
    );
  });
});
