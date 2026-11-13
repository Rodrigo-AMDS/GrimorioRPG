import { describe, expect, it } from "vitest";
import { updateCharacterSchema } from "../lib/validation";

describe("vinculação da Identidade", () => {
  it("mantém cada campo estrutural no payload validado", () => {
    const parsed = updateCharacterSchema.parse({
      ownerUserId: "00000000-0000-4000-8000-000000000001",
      name: "Krev Zektra",
      species: "Draconato Negro",
      className: "Ladino",
      background: "Criminoso",
      level: "1",
      strength: "10",
      dexterity: "15",
      constitution: "10",
      intelligence: "14",
      wisdom: "13",
      charisma: "13",
      featuresJson: "[]",
      sheetJson: "{}",
    });

    expect(parsed).toMatchObject({
      ownerUserId: "00000000-0000-4000-8000-000000000001",
      name: "Krev Zektra",
      species: "Draconato Negro",
      className: "Ladino",
      background: "Criminoso",
      level: 1,
      strength: 10,
      dexterity: 15,
      constitution: 10,
      intelligence: 14,
      wisdom: 13,
      charisma: 13,
    });
  });
});
