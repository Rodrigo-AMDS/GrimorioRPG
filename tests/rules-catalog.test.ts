import { describe, expect, it } from "vitest";
import { rulesCatalogCounts2024 } from "../prisma/rules-catalog-2024.mjs";

describe("catálogo base 2024", () => {
  it("mantém a base aberta esperada do SRD 5.2.1", () => {
    expect(rulesCatalogCounts2024).toEqual({ species: 9, classes: 12, backgrounds: 4, alignments: 9, skills: 18 });
  });
});
