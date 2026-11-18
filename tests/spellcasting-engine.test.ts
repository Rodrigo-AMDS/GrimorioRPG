import { describe, expect, it } from "vitest";
import { compatibleSlots, concentrationCheckDc, normalizeSpellSlots, ritualAllowed, spellCastEffect, spellcastingSummary } from "../lib/spellcasting-engine";

describe("spellcasting engine", () => {
  it("calculates the 5e 2014 wizard summary", () => {
    expect(spellcastingSummary("Mago", 3, { intelligence: 16 }, 6)).toMatchObject({ ability: "Inteligência", modifier: 3, saveDc: 13, attackBonus: 5, preparedLimit: 6 });
  });

  it("keeps pact slots distinct and filters compatible available slots", () => {
    const slots = normalizeSpellSlots([{ id: "a", kind: "SPELL_SLOT_1", current: 0, maximum: 4 }, { id: "b", kind: "SPELL_PACT_SLOT_2", current: 2, maximum: 2 }]);
    expect(slots.find((slot) => slot.pact)?.level).toBe(2);
    expect(compatibleSlots(slots, 1).map((slot) => slot.id)).toEqual([]);
  });

  it("collapses duplicate conventional slots without restoring spent capacity", () => {
    expect(normalizeSpellSlots([
      { id: "full", kind: "SPELL_SLOT_1", current: 2, maximum: 2 },
      { id: "spent", kind: "SPELL_SLOT_1", current: 1, maximum: 2 },
      { id: "pact", kind: "SPELL_PACT_SLOT_1", current: 1, maximum: 1 },
    ])).toMatchObject([
      { kind: "SPELL_SLOT_1", current: 1, maximum: 2 },
      { kind: "SPELL_PACT_SLOT_1", current: 1, maximum: 1 },
    ]);
  });

  it("only allows a wizard ritual when the entry is marked ritual", () => {
    expect(ritualAllowed("Mago", { ritual: true, source: "PHB 2014" }, {})).toBe(true);
    expect(ritualAllowed("Feiticeiro", { ritual: true, source: "PHB 2014" }, {})).toBe(false);
  });

  it("calculates concentration DC using half damage rounded down", () => {
    expect(concentrationCheckDc(19)).toBe(10);
    expect(concentrationCheckDc(22)).toBe(11);
  });

  it("resolves structured upcasting without changing the original spell circle", () => {
    expect(spellCastEffect({ name: "Curar Ferimentos", rules: { scaling: { kind: "dice", base: "1d8", perSlot: "1d8" }, healingBonus: "2 + círculo da magia" } }, 1, 1, 2)).toEqual({ text: "1d8 +5", hasScaling: false });
    expect(spellCastEffect({ name: "Curar Ferimentos", rules: { scaling: { kind: "dice", base: "1d8", perSlot: "1d8" }, healingBonus: "2 + círculo da magia" } }, 1, 3, 2)).toEqual({ text: "3d8 +7", hasScaling: true });
    expect(spellCastEffect({ name: "Bênção", rules: { scaling: { kind: "targets", base: 3, perSlot: 1 } } }, 1, 3, 2)?.text).toBe("até 5 alvos");
  });

  it("reports a no-op when a higher slot has no structured scaling", () => {
    expect(spellCastEffect({ name: "Armadura Arcana", rules: {} }, 1, 2, 2)?.text).toContain("não recebe efeitos adicionais");
  });
});
