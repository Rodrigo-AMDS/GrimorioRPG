import { describe, expect, it } from "vitest";
import { itemTemplateDisplayConfig } from "../lib/item-template-display";

describe("projeção da definição do Arsenal no inventário", () => {
  it("lê o dano da configuração versionada sem gravá-lo na instância", () => {
    expect(
      itemTemplateDisplayConfig({
        schemaVersion: 2,
        weapon: {
          damage: "1d6 + FOR",
          damageType: "Concussão",
          properties: ["Versátil", "Pesada"],
          grip: "Uma mão",
        },
      }),
    ).toMatchObject({
      damage: "1d6 + FOR",
      damageType: "Concussão",
      properties: "Versátil, Pesada",
      grip: "Uma mão",
    });
  });

  it("mantém compatibilidade com definições legadas planas", () => {
    expect(
      itemTemplateDisplayConfig({ damage: "1d8", damageType: "Perfurante" }),
    ).toMatchObject({ damage: "1d8", damageType: "Perfurante" });
  });

  it("projeta propriedades de armadura sem movê-las para a instância", () => {
    expect(
      itemTemplateDisplayConfig({
        schemaVersion: 2,
        category: "ARMOR",
        armor: {
          category: "Pesada",
          baseArmorClass: 16,
          strengthRequirement: 13,
          stealthDisadvantage: true,
          dexterityMode: "Não aplica modificador",
        },
      }),
    ).toMatchObject({
      armorClass: 16,
      armorCategory: "Pesada",
      armorStrengthRequirement: 13,
      armorStealthDisadvantage: true,
    });
  });
});
