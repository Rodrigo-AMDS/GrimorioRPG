import { describe, expect, it } from "vitest";
import { summarizeSpellAssignments } from "../lib/spell-preparation";

const spell = (id: string, level: number, prepared = false) => ({
  prepared,
  catalogEntry: { id, kind: "SPELL", level },
});

describe("spell preparation summary", () => {
  it("counts prepared spells and cantrips separately", () => {
    expect(
      summarizeSpellAssignments([
        spell("healing-word", 1, true),
        spell("bless", 1, false),
        spell("light", 0),
      ]),
    ).toEqual({ selectedPrepared: 1, selectedCantrips: 1 });
  });

  it("does not double-count duplicated assignments", () => {
    expect(
      summarizeSpellAssignments([
        spell("healing-word", 1, true),
        spell("healing-word", 1, true),
        spell("light", 0),
      ]),
    ).toEqual({ selectedPrepared: 1, selectedCantrips: 1 });
  });

  it("reflects preparation removal", () => {
    expect(summarizeSpellAssignments([spell("healing-word", 1)])).toEqual({
      selectedPrepared: 0,
      selectedCantrips: 0,
    });
  });
});
