import { describe, expect, it } from "vitest";
import { rulesCatalogCounts2024 } from "../prisma/rules-catalog-2024.mjs";
import { rulesCatalogCounts2014 } from "../prisma/rules-catalog-2014.mjs";

describe("catálogo base 2024", () => {
  it("mantém a base aberta esperada do SRD 5.2.1", () => {
    expect(rulesCatalogCounts2024).toEqual({ species: 9, classes: 12, backgrounds: 4, alignments: 9, skills: 18 });
  });
});

describe("catálogo base 2014", () => {
  it("mantém espécies, escolhas e especializações estruturadas", () => {
    expect(rulesCatalogCounts2014).toEqual({
      species: 9,
      speciesOptions: 19,
      classes: 12,
      subclasses: 40,
      backgrounds: 18,
      principalBackgrounds: 13,
      variants: 5,
      alignments: 9,
    });
  });
});
