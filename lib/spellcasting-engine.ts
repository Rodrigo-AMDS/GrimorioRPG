import { effectiveAbilityScores } from "./ability-scores";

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

export type SpellCastEffect = {
  text: string;
  hasScaling: boolean;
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

const PREPARED_CLASSES = new Set([
  "mago",
  "clérigo",
  "clerigo",
  "druida",
  "paladino",
]);

function normalizedClass(value: string | null | undefined) {
  return value?.trim().toLocaleLowerCase("pt-BR") || "";
}

function classEntry(value: string | null | undefined) {
  const normalized = normalizedClass(value);
  const key = Object.keys(CASTING_ABILITY_BY_CLASS).find(
    (name) => normalized === name || normalized.startsWith(`${name} `),
  );
  return key ? CASTING_ABILITY_BY_CLASS[key] : undefined;
}

export function abilityKeyForClass(className: string | null | undefined) {
  const ability = classEntry(className);
  return ability === "Inteligência"
    ? "intelligence"
    : ability === "Sabedoria"
      ? "wisdom"
      : ability === "Carisma"
        ? "charisma"
        : null;
}

export function abilityModifier(score: number | null | undefined) {
  return typeof score === "number" && Number.isFinite(score)
    ? Math.floor((score - 10) / 2)
    : null;
}

export function proficiencyBonus(level: number) {
  return 2 + Math.max(0, Math.floor((Math.max(1, level) - 1) / 4));
}

export function spellcastingSummary(
  className: string | null | undefined,
  level: number,
  stats: Record<string, unknown>,
  preparedCount: number,
): SpellcastingSummary {
  const ability = classEntry(className) || null;
  const key = abilityKeyForClass(className);
  const effectiveStats = effectiveAbilityScores(stats);
  const modifier = abilityModifier(key ? effectiveStats[key] : null);
  const pb = proficiencyBonus(level);
  return {
    ability,
    modifier,
    proficiencyBonus: pb,
    saveDc: modifier === null ? null : 8 + pb + modifier,
    attackBonus: modifier === null ? null : pb + modifier,
    preparedLimit: PREPARED_CLASSES.has(
      normalizedClass(className).split(" ")[0],
    )
      ? normalizedClass(className).startsWith("paladino")
        ? Math.max(1, Math.floor(level / 2) + (modifier ?? 0))
        : Math.max(1, level + (modifier ?? 0))
      : null,
  };
}

export function normalizeSpellSlots(
  resources: Array<{
    id: string;
    kind: string;
    current: number;
    maximum: number;
  }>,
): SpellSlot[] {
  const normalized = resources
    .map((resource) => {
      const match = resource.kind.match(/^SPELL_(PACT_)?SLOT_(\d+)$/);
      if (!match) return null;
      const level = Number(match[2]);
      const maximum = Math.max(0, resource.maximum);
      return {
        id: resource.id,
        kind: resource.kind,
        level,
        current: Math.min(maximum, Math.max(0, resource.current)),
        maximum,
        pact: Boolean(match[1]),
      };
    })
    .filter((value): value is SpellSlot => value !== null);
  const unique = new Map<string, SpellSlot>();
  for (const slot of normalized) {
    const previous = unique.get(slot.kind);
    if (!previous) unique.set(slot.kind, slot);
    else
      unique.set(slot.kind, {
        ...previous,
        current: Math.min(previous.current, slot.current),
        maximum: Math.max(previous.maximum, slot.maximum),
      });
  }
  return [...unique.values()].sort(
    (a, b) => a.level - b.level || Number(a.pact) - Number(b.pact),
  );
}

export function compatibleSlots(slots: SpellSlot[], originalLevel: number) {
  return slots.filter(
    (slot) => !slot.pact && slot.level >= originalLevel && slot.current > 0,
  );
}

export function ritualAllowed(
  className: string | null | undefined,
  entry: { ritual: boolean; source?: string | null },
  rules: Record<string, string>,
) {
  if (!entry.ritual) return false;
  if (rules.ritualCapable === "true") return true;
  const normalized = normalizedClass(className);
  return normalized === "mago" || normalized.startsWith("mago ");
}

export function requiresPrepared(
  className: string | null | undefined,
  prepared: boolean,
) {
  const normalized = normalizedClass(className);
  return (
    (PREPARED_CLASSES.has(normalized) ||
      Array.from(PREPARED_CLASSES).some((name) =>
        normalized.startsWith(`${name} `),
      )) &&
    !prepared
  );
}

export function concentrationCheckDc(damage: number) {
  if (!Number.isFinite(damage) || damage < 0) throw new Error("DAMAGE_INVALID");
  return Math.max(10, Math.floor(damage / 2));
}

function recordOf(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/**
 * Resolves only structured, catalogued scaling. Free-form legacy text remains
 * visible to the user but is never interpreted as a mechanical rule.
 */
export function spellCastEffect(
  entry: { name: string; rules?: unknown },
  originalLevel: number,
  slotLevel: number,
  modifier: number | null,
): SpellCastEffect | null {
  const rules = recordOf(entry.rules);
  const scaling = recordOf(rules.scaling);
  const steps = Math.max(0, slotLevel - originalLevel);
  if (typeof scaling.text === "string")
    return {
      text: scaling.text.replace(/\{slot\}/g, String(slotLevel)),
      hasScaling: steps > 0,
    };
  if (
    scaling.kind === "dice" &&
    typeof scaling.base === "string" &&
    typeof scaling.perSlot === "string"
  ) {
    const baseMatch = scaling.base.match(/^(\d+)d(\d+)$/i);
    const perMatch = scaling.perSlot.match(/^(\d+)d(\d+)$/i);
    if (baseMatch && perMatch && baseMatch[2] === perMatch[2]) {
      const count = Number(baseMatch[1]) + steps * Number(perMatch[1]);
      const healingBonus =
        typeof rules.healingBonus === "string" &&
        /círculo da magia/i.test(rules.healingBonus)
          ? Number(rules.healingBonus.match(/^(\d+)/)?.[1] || 0) + slotLevel
          : 0;
      const totalBonus = modifier === null ? null : modifier + healingBonus;
      const bonus =
        totalBonus === null
          ? "modificador de conjuração"
          : `${totalBonus >= 0 ? "+" : ""}${totalBonus}`;
      return {
        text: `${count}d${baseMatch[2]} ${bonus}`,
        hasScaling: steps > 0,
      };
    }
  }
  if (
    scaling.kind === "targets" &&
    typeof scaling.base === "number" &&
    typeof scaling.perSlot === "number"
  ) {
    return {
      text: `até ${scaling.base + steps * scaling.perSlot} alvo${scaling.base + steps * scaling.perSlot === 1 ? "" : "s"}`,
      hasScaling: steps > 0,
    };
  }
  if (
    scaling.kind === "count" &&
    typeof scaling.base === "number" &&
    typeof scaling.perSlot === "number"
  ) {
    return {
      text: `${scaling.base + steps * scaling.perSlot} ${typeof scaling.label === "string" ? scaling.label : "unidades"}`,
      hasScaling: steps > 0,
    };
  }
  if (slotLevel > originalLevel && Object.keys(scaling).length === 0)
    return {
      text: "Esta magia não recebe efeitos adicionais ao ser conjurada neste círculo.",
      hasScaling: false,
    };
  return typeof rules.effect === "string" && rules.effect.trim()
    ? { text: rules.effect, hasScaling: false }
    : null;
}
