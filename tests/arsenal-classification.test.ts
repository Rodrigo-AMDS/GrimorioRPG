import { describe, expect, it } from "vitest";
import { categoryForLegacyItem, legacyFeatures } from "../lib/arsenal-classification";

describe("classificação compatível do Arsenal", () => {
  it("classifica item consumível com dano e munição como munição", () => {
    const category = categoryForLegacyItem("CONSUMABLE", { damage: "1d6", damageType: "Perfurante", properties: "Munição" });
    expect(category).toBe("AMMUNITION");
    expect(legacyFeatures("CONSUMABLE", category, [])).toEqual(["CONSUMABLE", "STACKABLE"]);
  });

  it("não transforma todo consumível em poção", () => {
    expect(categoryForLegacyItem("CONSUMABLE", { useEffect: "recuperar PV" })).toBe("POTION");
    expect(categoryForLegacyItem("CONSUMABLE", { description: "objeto de uso único" })).toBe("MISCELLANEOUS");
  });
});
