import { describe, expect, it } from "vitest";
import { compatibleSlots, concentrationCheckDc, normalizeSpellSlots, ritualAllowed, spellcastingSummary } from "../lib/spellcasting-engine";

describe("spellcasting engine", () => {
  it("calculates the 5e 2014 wizard summary", () => {
    expect(spellcastingSummary("Mago", 3, { intelligence: 16 }, 6)).toMatchObject({ ability: "Inteligência", modifier: 3, saveDc: 13, attackBonus: 5, preparedLimit: 6 });
  });

  it("keeps pact slots distinct and filters compatible available slots", () => {
    const slots = normalizeSpellSlots([{ id: "a", kind: "SPELL_SLOT_1", current: 0, maximum: 4 }, { id: "b", kind: "SPELL_PACT_SLOT_2", current: 2, maximum: 2 }]);
    expect(slots.find((slot) => slot.pact)?.level).toBe(2);
    expect(compatibleSlots(slots, 1).map((slot) => slot.id)).toEqual([]);
  });

  it("only allows a wizard ritual when the entry is marked ritual", () => {
    expect(ritualAllowed("Mago", { ritual: true, source: "PHB 2014" }, {})).toBe(true);
    expect(ritualAllowed("Feiticeiro", { ritual: true, source: "PHB 2014" }, {})).toBe(false);
  });

  it("calculates concentration DC using half damage rounded down", () => {
    expect(concentrationCheckDc(19)).toBe(10);
    expect(concentrationCheckDc(22)).toBe(11);
  });
});
