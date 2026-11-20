import { describe, expect, it } from "vitest";
import { copperValue, itemKindFor } from "../lib/arsenal-item-config";

describe("configuração universal do Arsenal", () => {
  it("normaliza moedas sem exigir conversão manual do Mestre", () => {
    expect(copperValue(2.5, "PO")).toBe(250);
    expect(copperValue(1, "PL")).toBe(1000);
    expect(copperValue(null, "PC")).toBeNull();
  });

  it("mantém categorias sem mecânica como equipamento legado compatível", () => {
    expect(itemKindFor("WEAPON")).toBe("WEAPON");
    expect(itemKindFor("DOCUMENT")).toBe("DOCUMENT");
    expect(itemKindFor("MISCELLANEOUS")).toBe("GEAR");
  });
});
