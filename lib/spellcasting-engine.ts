export type SpellcastingClass = "prepared" | "known";

export type SpellcastingSummary = {
  ability: string | null;
  modifier: number | null;
  proficiencyBonus: number;
  saveDc: number | null;
  attackBonus: number | null;
  preparedLimit: number | null;
};

export type SpellSlot = {
  id: string;
  kind: string;
  level: number;
  current: number;
  maximum: number;
  pact: boolean;
};

export const CASTING_ABILITY_BY_CLASS: Record<string, string> = {
  mago: "Inteligência",
  clérigo: "Sabedoria",
  clerigo: "Sabedoria",
  druida: "Sabedoria",
  feiticeiro: "Carisma",
  bruxo: "Carisma",
  bardo: "Carisma",
  paladino: "Carisma",
  patrulheiro: "Sabedoria",
};

const PREPARED_CLASSES = new Set(["mago", "clérigo", "clerigo", "druida", "paladino"]);

function normalizedClass(value: string | null | undefined) {
  return value?.trim().toLocaleLowerCase("pt-BR") || "";
}

function classEntry(value: string | null | undefined) {
  const normalized = normalizedClass(value);
  const key = Object.keys(CASTING_ABILITY_BY_CLASS).find((name) => normalized === name || normalized.startsWith(`${name} `));
  return key ? CASTING_ABILITY_BY_CLASS[key] : undefined;
}

export function abilityKeyForClass(className: string | null | undefined) {
  const ability = classEntry(className);
  return ability === "Inteligência" ? "intelligence" : ability === "Sabedoria" ? "wisdom" : ability === "Carisma" ? "charisma" : null;
}

export function abilityModifier(score: number | null | undefined) {
  return typeof score === "number" && Number.isFinite(score) ? Math.floor((score - 10) / 2) : null;
}

export function proficiencyBonus(level: number) {
  return 2 + Math.max(0, Math.floor((Math.max(1, level) - 1) / 4));
}

export function spellcastingSummary(className: string | null | undefined, level: number, stats: Record<string, unknown>, preparedCount: number) : SpellcastingSummary {
  const ability = classEntry(className) || null;
  const key = abilityKeyForClass(className);
  const modifier = abilityModifier(key && typeof stats[key] === "number" ? stats[key] as number : null);
  const pb = proficiencyBonus(level);
  return {
    ability,
    modifier,
    proficiencyBonus: pb,
    saveDc: modifier === null ? null : 8 + pb + modifier,
    attackBonus: modifier === null ? null : pb + modifier,
    preparedLimit: PREPARED_CLASSES.has(normalizedClass(className).split(" ")[0])
      ? normalizedClass(className).startsWith("paladino")
        ? Math.max(1, Math.floor(level / 2) + (modifier ?? 0))
        : Math.max(1, level + (modifier ?? 0))
      : null,
  };
}

export function normalizeSpellSlots(resources: Array<{ id: string; kind: string; current: number; maximum: number }>): SpellSlot[] {
  return resources
    .map((resource) => {
      const match = resource.kind.match(/^SPELL_(PACT_)?SLOT_(\d+)$/);
      if (!match) return null;
      const level = Number(match[2]);
      const maximum = Math.max(0, resource.maximum);
      return { id: resource.id, kind: resource.kind, level, current: Math.min(maximum, Math.max(0, resource.current)), maximum, pact: Boolean(match[1]) };
    })
    .filter((value): value is SpellSlot => value !== null)
    .sort((a, b) => a.level - b.level || Number(a.pact) - Number(b.pact));
}

export function compatibleSlots(slots: SpellSlot[], originalLevel: number) {
  return slots.filter((slot) => !slot.pact && slot.level >= originalLevel && slot.current > 0);
}

export function ritualAllowed(className: string | null | undefined, entry: { ritual: boolean; source?: string | null }, rules: Record<string, string>) {
  if (!entry.ritual) return false;
  if (rules.ritualCapable === "true") return true;
  const normalized = normalizedClass(className);
  return normalized === "mago" || normalized.startsWith("mago ");
}

export function requiresPrepared(className: string | null | undefined, prepared: boolean) {
  const normalized = normalizedClass(className);
  return (PREPARED_CLASSES.has(normalized) || Array.from(PREPARED_CLASSES).some((name) => normalized.startsWith(`${name} `))) && !prepared;
}

export function concentrationCheckDc(damage: number) {
  if (!Number.isFinite(damage) || damage < 0) throw new Error("DAMAGE_INVALID");
  return Math.max(10, Math.floor(damage / 2));
}
