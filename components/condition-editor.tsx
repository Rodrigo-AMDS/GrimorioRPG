"use client";

import { useEffect, useMemo, useState } from "react";
import {
  abilityModifier,
  applyDamage,
  applyHealing,
  calculatedSavingThrow,
  calculatedSkillBonus,
  normalizeExhaustion,
  passivePerception,
  SAVING_THROWS,
  SKILLS,
  type AbilityKey,
  type AbilityScores,
  type SkillProficiency,
} from "@/lib/condition-rules";
import {
  deriveCharacterFeatures,
  type DerivedCharacterFeatures,
} from "@/lib/character-proficiencies";
import type { CharacterRuleAutomation } from "@/lib/rule-automation";

type SkillValue = {
  proficiency?: SkillProficiency;
  proficient?: boolean;
  bonusAdjustment?: number;
  bonus?: number;
};
type ActiveCondition = {
  id: string;
  name: string;
  source?: string;
  duration?: string;
};
type ProficiencyLists = {
  languages: string[];
  tools: string[];
  weapons: string[];
  armor: string[];
};
type ConditionData = {
  armorClass?: number;
  initiative?: number;
  speed?: string;
  speedMeters?: number;
  hpMax?: number;
  hpCurrent?: number;
  hpTemp?: number;
  proficiencyBonus?: number;
  inspiration?: boolean;
  concentration?: { active: boolean; effect?: string; duration?: string };
  hitDice?: string;
  hitDiceTotal?: number;
  hitDiceAvailable?: number;
  deathSuccesses?: number;
  deathFailures?: number;
  exhaustion?: number;
  skillValues?: Record<string, SkillValue>;
  savingThrows?: Partial<
    Record<AbilityKey, { proficient?: boolean; adjustment?: number }>
  >;
  proficiencies?:
    | Partial<ProficiencyLists>
    | { languages?: string; tools?: string; weapons?: string; armor?: string };
  conditions?: ActiveCondition[];
  resistances?: string[];
  immunities?: string[];
  vulnerabilities?: string[];
  conditionImmunities?: string[];
  passivePerceptionAdjustment?: number;
  passiveAdvantage?: boolean;
  passiveDisadvantage?: boolean;
  concentrationCheckPending?: boolean;
};
type PersistedConcentration = {
  spellName: string;
  startedAt?: string | Date;
} | null;
type RestResource = {
  id: string;
  kind: string;
  current: number;
  maximum: number;
  recoveryRule: unknown;
};

const conditionOptions = [
  "Agarrado",
  "Amedrontado",
  "Atordoado",
  "Caído",
  "Cego",
  "Enfeitiçado",
  "Envenenado",
  "Impedido",
  "Incapacitado",
  "Inconsciente",
  "Invisível",
  "Paralisado",
  "Petrificado",
  "Surdo",
];
const damageTypes = [
  "Ácido",
  "Concussão",
  "Cortante",
  "Elétrico",
  "Fogo",
  "Frio",
  "Necrótico",
  "Perfurante",
  "Psíquico",
  "Radiante",
  "Trovejante",
  "Veneno",
  "Força",
];
const clean = (value: unknown): ConditionData =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as ConditionData)
    : {};
const numberValue = (value: unknown, fallback = 0) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;
const csv = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter(
        (entry): entry is string =>
          typeof entry === "string" && entry.trim().length > 0,
      )
    : typeof value === "string"
      ? value
          .split(/[\n,]/)
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
const canonicalArmor = (value: string) => {
  const key = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[\s_-]+/g, "");
  if (["heavy", "heavyarmor", "pesada", "pesadas"].includes(key))
    return "Pesadas";
  if (["light", "lightarmor", "leve", "leves"].includes(key)) return "Leves";
  if (["medium", "mediumarmor", "media", "medias"].includes(key))
    return "Médias";
  if (["shield", "shields", "escudo", "escudos"].includes(key))
    return "Escudos";
  return value;
};
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function normalize(
  initial: unknown,
  abilities: AbilityScores,
  derived: DerivedCharacterFeatures,
  level: number,
  automation?: CharacterRuleAutomation | null,
): ConditionData {
  const source = clean(initial);
  const proficiencies = source.proficiencies || {};
  const skillValues = Object.fromEntries(
    SKILLS.map((skill) => {
      const automatic =
        automation?.skillValues?.[skill.key] || derived.skills[skill.key] || {};
      const legacy = source.skillValues?.[skill.key] || {};
      const legacyState: SkillProficiency =
        legacy.proficiency || (legacy.proficient ? "proficient" : "none");
      const automaticState: SkillProficiency = automatic.proficiency || "none";
      // `bonus` is a legacy derived value, not a user adjustment. Reusing it here
      // applied stale racial/derived bonuses a second time after recalculation.
      const bonusAdjustment =
        typeof legacy.bonusAdjustment === "number" ? legacy.bonusAdjustment : 0;
      return [
        skill.key,
        {
          ...legacy,
          ...automatic,
          proficiency:
            automaticState === "proficient" ? "proficient" : legacyState,
          bonusAdjustment,
        },
      ];
    }),
  );
  return {
    ...source,
    armorClass: numberValue(
      source.armorClass,
      automation?.armorClass ?? 10 + abilityModifier(abilities.dexterity),
    ),
    initiative: numberValue(
      source.initiative,
      automation?.initiative ?? abilityModifier(abilities.dexterity),
    ),
    speedMeters:
      source.speedMeters ??
      automation?.speedMeters ??
      (source.speed ? Number.parseInt(source.speed, 10) : 9),
    hpMax:
      source.hpMax ??
      automation?.hpMax ??
      (level === 1
        ? Number.parseInt(derived.hitDie?.slice(1) || "0", 10) +
          abilityModifier(abilities.constitution)
        : undefined),
    hpCurrent:
      source.hpCurrent ??
      automation?.hpCurrent ??
      automation?.hpMax ??
      (level === 1
        ? Number.parseInt(derived.hitDie?.slice(1) || "0", 10) +
          abilityModifier(abilities.constitution)
        : undefined),
    proficiencyBonus: numberValue(
      source.proficiencyBonus,
      automation?.proficiencyBonus ?? derived.proficiencyBonus,
    ),
    hitDice: source.hitDice || automation?.hitDice || derived.hitDie,
    hitDiceTotal:
      source.hitDiceTotal ?? automation?.hitDiceTotal ?? derived.hitDiceTotal,
    skillValues,
    savingThrows: {
      ...(automation?.savingThrows || derived.savingThrows),
      ...(source.savingThrows || {}),
    },
    proficiencies: {
      languages: [
        ...new Set([
          ...(automation?.proficiencies.languages || []),
          ...derived.proficiencies.languages,
          ...csv(proficiencies.languages),
        ]),
      ],
      tools: [
        ...new Set([
          ...derived.proficiencies.tools,
          ...csv(proficiencies.tools),
        ]),
      ],
      weapons: [
        ...new Set([
          ...derived.proficiencies.weapons,
          ...csv(proficiencies.weapons),
        ]),
      ],
      armor: [
        ...new Set(
          [
            ...(automation?.proficiencies.armor || []),
            ...derived.proficiencies.armor,
            ...csv(proficiencies.armor),
          ].map(canonicalArmor),
        ),
      ],
    },
    conditions: Array.isArray(source.conditions)
      ? source.conditions.map((condition) => ({
          ...condition,
          id: condition.id || makeId(),
        }))
      : [],
    exhaustion: normalizeExhaustion(source.exhaustion),
    resistances: [
      ...new Set([
        ...(automation?.resistances || []),
        ...derived.resistances,
        ...csv(source.resistances),
      ]),
    ],
    immunities: csv(source.immunities),
    vulnerabilities: csv(source.vulnerabilities),
    conditionImmunities: csv(source.conditionImmunities),
    concentration: source.concentration || { active: false },
    hitDiceAvailable:
      source.hitDiceAvailable ?? source.hitDiceTotal ?? derived.hitDiceTotal,
  };
}

export function ConditionEditor({
  initial,
  abilities = {},
  level = 1,
  species,
  className,
  background,
  campaignId,
  characterId,
  initialConcentration,
  longRestResources = [],
  ruleAutomation,
}: {
  initial: unknown;
  abilities?: AbilityScores;
  level?: number;
  species?: string | null;
  className?: string | null;
  background?: string | null;
  campaignId?: string;
  characterId?: string;
  initialConcentration?: PersistedConcentration;
  longRestResources?: RestResource[];
  ruleAutomation?: CharacterRuleAutomation | null;
}) {
  const effectiveAbilities = ruleAutomation?.finalAbilities || abilities;
  const derived = useMemo(
    () =>
      deriveCharacterFeatures(
        {
          species: species || undefined,
          className: className || undefined,
          background: background || undefined,
          level,
        },
        effectiveAbilities,
      ),
    [species, className, background, level, effectiveAbilities],
  );
  const [data, setData] = useState<ConditionData>(() => ({
    ...normalize(initial, effectiveAbilities, derived, level, ruleAutomation),
    concentration: initialConcentration
      ? { active: true, effect: initialConcentration.spellName }
      : { active: false },
  }));
  useEffect(() => {
    setData((current) => ({
      ...normalize(current, effectiveAbilities, derived, level, ruleAutomation),
      concentration: current.concentration,
    }));
  }, [derived, effectiveAbilities, level, ruleAutomation]);
  const [actionAmount, setActionAmount] = useState(1);
  const [temporaryChoice, setTemporaryChoice] = useState<"keep" | "replace">(
    "replace",
  );
  const [shortRolls, setShortRolls] = useState<number[]>([]);
  const [shortRollInput, setShortRollInput] = useState<number | "">("");
  const [actionBusy, setActionBusy] = useState(false);
  const [activeVitalityAction, setActiveVitalityAction] = useState<
    "damage" | "heal" | "temp" | "short" | "long" | null
  >(null);
  const [conditionDraft, setConditionDraft] = useState({
    name: "",
    source: "",
    duration: "",
  });
  const [showConditionForm, setShowConditionForm] = useState(false);
  const [tagDraft, setTagDraft] = useState<Record<string, string>>({});
  const [tagEditor, setTagEditor] = useState<string | null>(null);
  const [restBusy, setRestBusy] = useState(false);
  const [restError, setRestError] = useState("");
  useEffect(() => {
    const onConcentration = (event: Event) => {
      const value = (event as CustomEvent<PersistedConcentration>).detail;
      setData((current) => ({
        ...current,
        concentration: value
          ? { active: true, effect: value.spellName }
          : { active: false },
        concentrationCheckPending: false,
      }));
    };
    window.addEventListener("character-concentration-changed", onConcentration);
    return () =>
      window.removeEventListener(
        "character-concentration-changed",
        onConcentration,
      );
  }, []);
  const payload = useMemo(() => {
    const { concentration: _concentration, ...persistable } = data;
    return JSON.stringify({
      ...persistable,
      speed:
        data.speedMeters === undefined ? data.speed : `${data.speedMeters} m`,
    });
  }, [data]);
  const set = <K extends keyof ConditionData>(
    key: K,
    value: ConditionData[K],
  ) => {
    setData((current) => ({ ...current, [key]: value }));
    notifySheetMutation();
  };
  const notifySheetMutation = () =>
    window.setTimeout(
      () => window.dispatchEvent(new Event("character-sheet-mutated")),
      0,
    );
  const notifyCharacterOperation = () =>
    window.dispatchEvent(new Event("character-operation-start"));
  const finishCharacterOperation = () =>
    window.dispatchEvent(new Event("character-operation-end"));
  const setSkill = (key: string, value: SkillValue) => {
    setData((current) => ({
      ...current,
      skillValues: { ...(current.skillValues || {}), [key]: value },
    }));
    notifySheetMutation();
  };
  const setProficiencyState = (key: string, value: SkillProficiency) =>
    setSkill(key, { ...(data.skillValues?.[key] || {}), proficiency: value });
  const cycleProficiency = (key: string, current: SkillProficiency) =>
    setProficiencyState(
      key,
      current === "none"
        ? "proficient"
        : current === "proficient"
          ? "expertise"
          : "none",
    );
  const hpMax = Math.max(0, numberValue(data.hpMax));
  const hpCurrent = Math.min(hpMax, Math.max(0, numberValue(data.hpCurrent)));
  const hpTemp = Math.max(0, numberValue(data.hpTemp));
  const prof = Math.max(0, numberValue(data.proficiencyBonus, 2));
  const skillBonus = (key: string, ability: AbilityKey) => {
    const value = data.skillValues?.[key] || {};
    return calculatedSkillBonus(
      effectiveAbilities[ability],
      prof,
      value.proficiency || (value.proficient ? "proficient" : "none"),
      numberValue(value.bonusAdjustment),
    );
  };
  const perception = skillBonus("perception", "wisdom");
  const passive = passivePerception(
    perception,
    numberValue(data.passivePerceptionAdjustment),
    Boolean(data.passiveAdvantage),
    Boolean(data.passiveDisadvantage),
  );
  const updateNumbers = (changes: Partial<ConditionData>) =>
    setData((current) => ({ ...current, ...changes }));
  const addCondition = () => {
    const name = conditionDraft.name.trim();
    if (!name) return;
    set("conditions", [
      ...(data.conditions || []),
      {
        id: makeId(),
        name,
        source: conditionDraft.source.trim() || undefined,
        duration: conditionDraft.duration.trim() || undefined,
      },
    ]);
    setConditionDraft({ name: "", source: "", duration: "" });
    setShowConditionForm(false);
  };
  const addTag = (
    key:
      | "languages"
      | "tools"
      | "weapons"
      | "armor"
      | "resistances"
      | "immunities"
      | "vulnerabilities"
      | "conditionImmunities",
  ) => {
    const value = tagDraft[key]?.trim();
    if (!value) return;
    const isProficiency = ["languages", "tools", "weapons", "armor"].includes(
      key,
    );
    const current = isProficiency
      ? (data.proficiencies as ProficiencyLists)?.[
          key as keyof ProficiencyLists
        ] || []
      : ((data as unknown as Record<string, unknown>)[key] as string[]) || [];
    if (current.includes(value)) return;
    if (isProficiency)
      set("proficiencies", {
        ...(data.proficiencies as ProficiencyLists),
        [key]: [...current, value],
      });
    else set(key as keyof ConditionData, [...current, value] as never);
    setTagDraft((currentDraft) => ({ ...currentDraft, [key]: "" }));
    setTagEditor(null);
    notifySheetMutation();
  };
  const removeTag = (key: string, value: string) => {
    if (["languages", "tools", "weapons", "armor"].includes(key))
      set("proficiencies", {
        ...(data.proficiencies as ProficiencyLists),
        [key]: (
          (data.proficiencies as ProficiencyLists)[
            key as keyof ProficiencyLists
          ] || []
        ).filter((item) => item !== value),
      });
    else
      set(
        key as keyof ConditionData,
        (
          ((data as unknown as Record<string, unknown>)[key] as string[]) || []
        ).filter((item) => item !== value) as never,
      );
    notifySheetMutation();
  };
  const hitDieSides = Math.max(
    1,
    Number.parseInt(data.hitDice?.replace(/^d/i, "") || "8", 10) || 8,
  );
  const constitutionModifier = abilityModifier(effectiveAbilities.constitution);
  const shortRoll = typeof shortRollInput === "number" ? shortRollInput : 0;
  const shortRestRecovery = Math.max(0, shortRoll + constitutionModifier);
  const pendingShortRecovery = shortRolls.reduce(
    (total, roll) => total + Math.max(0, roll + constitutionModifier),
    0,
  );
  const persistVitality = async (
    operation: "damage" | "heal" | "temporary" | "short-die",
    payload: Record<string, unknown> = {},
  ) => {
    if (!campaignId || !characterId)
      throw new Error("Não foi possível identificar esta ficha.");
    notifyCharacterOperation();
    try {
      const response = await fetch("/api/character-vitality", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId,
          characterId,
          operation,
          ...payload,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok)
        throw new Error(result.error || "Não foi possível aplicar a operação.");
      const next =
        result.overrides && typeof result.overrides === "object"
          ? result.overrides
          : {};
      setData((current) => ({ ...current, ...(next as ConditionData) }));
      if (operation === "short-die")
        window.dispatchEvent(
          new CustomEvent("character-rest-updated", { detail: result }),
        );
      finishCharacterOperation();
    } catch (error) {
      finishCharacterOperation();
      throw error;
    }
  };
  const stageShortDie = () => {
    if (
      !shortRoll ||
      shortRoll < 1 ||
      shortRoll > hitDieSides ||
      shortRolls.length >= (data.hitDiceAvailable || 0)
    )
      return;
    setShortRolls((current) => [...current, shortRoll]);
    setShortRollInput("");
  };
  const concludeShortRest = async () => {
    if (!campaignId || !characterId)
      throw new Error("Não foi possível identificar esta ficha.");
    notifyCharacterOperation();
    try {
      const response = await fetch("/api/character-rest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId,
          characterId,
          rest: "short",
          rolls: shortRolls,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok)
        throw new Error(
          result.error || "Não foi possível registrar o descanso.",
        );
      const next =
        result.overrides && typeof result.overrides === "object"
          ? result.overrides
          : {};
      setData((current) => ({ ...current, ...(next as ConditionData) }));
      setShortRolls([]);
      setShortRollInput("");
      setActiveVitalityAction(null);
      window.dispatchEvent(
        new CustomEvent("character-rest-updated", { detail: result }),
      );
      finishCharacterOperation();
    } catch (error) {
      finishCharacterOperation();
      throw error;
    }
  };
  const persistConcentration = async (active: boolean, spellName?: string) => {
    if (!campaignId || !characterId) return;
    const response = await fetch("/api/spellcasting", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ campaignId, characterId, active, spellName }),
    });
    const result = await response.json();
    if (!response.ok)
      throw new Error(
        result.error || "Não foi possível atualizar a concentração.",
      );
    setData((current) => ({
      ...current,
      concentration: result.concentration
        ? { active: true, effect: result.concentration.spellName }
        : { active: false },
      concentrationCheckPending: false,
    }));
    window.dispatchEvent(
      new CustomEvent("character-concentration-changed", {
        detail: result.concentration,
      }),
    );
  };
  const toggleConcentration = async () => {
    try {
      await persistConcentration(
        !data.concentration?.active,
        data.concentration?.effect?.trim() || "Concentração manual",
      );
    } catch (reason) {
      setRestError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível atualizar a concentração.",
      );
    }
  };
  const longRest = async () => {
    if (!campaignId || !characterId || restBusy) return;
    setRestBusy(true);
    setRestError("");
    notifyCharacterOperation();
    try {
      const response = await fetch("/api/character-rest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ campaignId, characterId, rest: "long" }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error || "Não foi possível registrar o descanso.",
        );
      const next =
        result.overrides && typeof result.overrides === "object"
          ? result.overrides
          : {};
      setData((current) => ({
        ...current,
        ...(next as ConditionData),
        concentration: { active: false },
        concentrationCheckPending: false,
      }));
      setActiveVitalityAction(null);
      window.dispatchEvent(
        new CustomEvent("character-rest-updated", { detail: result }),
      );
      window.dispatchEvent(
        new CustomEvent("character-concentration-changed", { detail: null }),
      );
    } catch (reason) {
      setRestError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível registrar o descanso.",
      );
    } finally {
      finishCharacterOperation();
      setRestBusy(false);
    }
  };
  const confirmVitalityAction = async () => {
    if (!activeVitalityAction || actionBusy) return;
    setActionBusy(true);
    try {
      if (activeVitalityAction === "damage") await quickDamage();
      if (activeVitalityAction === "heal") await quickHealing();
      if (activeVitalityAction === "temp") await addTemporaryHp();
      if (activeVitalityAction === "short") await concludeShortRest();
      if (activeVitalityAction === "long") await longRest();
      if (activeVitalityAction !== "short") setActiveVitalityAction(null);
    } catch (reason) {
      setRestError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível aplicar a operação. Tente novamente.",
      );
    } finally {
      setActionBusy(false);
    }
  };
  const renderTags = (key: "languages" | "tools" | "weapons" | "armor") =>
    ((data.proficiencies as ProficiencyLists)?.[key] || []).map((item) => (
      <button
        type="button"
        className="condition-tag"
        key={item}
        onClick={() => removeTag(key, item)}
        title="Remover"
      >
        {item} ×
      </button>
    ));
  const renderDefenseTags = (
    key:
      "resistances" | "immunities" | "vulnerabilities" | "conditionImmunities",
  ) =>
    (data[key] || []).length ? (
      (data[key] || []).map((item) => (
        <button
          type="button"
          className="condition-tag"
          key={item}
          onClick={() => removeTag(key, item)}
          title="Remover"
        >
          {item} ×
        </button>
      ))
    ) : (
      <span className="empty-defense">Nenhuma</span>
    );
  const quickDamage = async () => {
    await persistVitality("damage", { amount: actionAmount });
    setData((current) => ({
      ...current,
      concentrationCheckPending: Boolean(
        current.concentration?.active && actionAmount > 0,
      ),
    }));
  };
  const quickHealing = async () => {
    await persistVitality("heal", { amount: actionAmount });
  };
  const addTemporaryHp = async () => {
    await persistVitality("temporary", {
      amount: actionAmount,
      temporaryChoice,
    });
  };
  return (
    <section className="sheet-details condition-panel" data-mode="condition">
      <input type="hidden" name="sheetJson" value={payload} />
      <div className="condition-metrics condition-metrics-primary">
        <label>
          Classe de armadura
          <input
            type="number"
            min="0"
            max="99"
            value={data.armorClass ?? ""}
            onChange={(event) =>
              set(
                "armorClass",
                event.target.value === ""
                  ? undefined
                  : Number(event.target.value),
              )
            }
          />
        </label>
        <label>
          Iniciativa
          <span className="value-with-prefix">
            <b>+</b>
            <input
              aria-label="Bônus de iniciativa"
              type="number"
              min="-20"
              max="30"
              value={data.initiative ?? ""}
              onChange={(event) =>
                set(
                  "initiative",
                  event.target.value === ""
                    ? undefined
                    : Number(event.target.value),
                )
              }
            />
          </span>
        </label>
        <label>
          Deslocamento
          <span className="unit-input">
            <input
              type="number"
              min="0"
              max="999"
              value={data.speedMeters ?? ""}
              onChange={(event) =>
                set(
                  "speedMeters",
                  event.target.value === ""
                    ? undefined
                    : Number(event.target.value),
                )
              }
            />
            <b>m</b>
          </span>
        </label>
        <label>
          Proficiência
          <span className="value-with-prefix">
            <b>+</b>
            <input
              aria-label="Bônus de proficiência"
              type="number"
              min="0"
              max="12"
              value={data.proficiencyBonus ?? ""}
              onChange={(event) =>
                set(
                  "proficiencyBonus",
                  event.target.value === ""
                    ? undefined
                    : Number(event.target.value),
                )
              }
            />
          </span>
        </label>
        <label>
          Percepção passiva
          <strong className="condition-stat-value">{passive}</strong>
        </label>
      </div>
      <div className="condition-top-grid">
        <section className="condition-card vitality-card">
          <div className="condition-block-heading">
            <div>
              <h2>Vitalidade</h2>
              <p>
                <strong>
                  {hpCurrent} / {hpMax}
                </strong>{" "}
                pontos de vida
              </p>
            </div>
          </div>
          <div
            className={`health-bar health-bar--${hpCurrent === 0 ? "zero" : hpCurrent / Math.max(1, hpMax) < 0.25 ? "critical" : hpCurrent / Math.max(1, hpMax) < 0.6 ? "hurt" : "healthy"}`}
            aria-label={`${hpCurrent} de ${hpMax} pontos de vida`}
          >
            <span
              style={{
                width: `${hpMax ? Math.min(100, (hpCurrent / hpMax) * 100) : 0}%`,
              }}
            />
          </div>
          <div className="vitality-meta">
            <span>
              PV temporários: <b>{hpTemp}</b>
            </span>
            <span>
              Dados de vida:{" "}
              <b>
                {data.hitDiceAvailable || 0} / {data.hitDiceTotal || 0}
              </b>{" "}
              {data.hitDice && `· ${data.hitDice}`}
            </span>
          </div>
          <div className="quick-actions">
            <div className="vitality-action-group" aria-label="Combate">
              <span>Combate</span>
              <div>
                <button
                  type="button"
                  onClick={() => setActiveVitalityAction("damage")}
                >
                  Aplicar dano
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVitalityAction("heal")}
                >
                  Curar
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVitalityAction("temp")}
                >
                  PV temporários
                </button>
              </div>
            </div>
            <div
              className="vitality-action-group vitality-action-group--recovery"
              aria-label="Recuperação"
            >
              <span>Recuperação</span>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setShortRolls([]);
                    setShortRollInput("");
                    setRestError("");
                    setActiveVitalityAction("short");
                  }}
                >
                  Descanso curto
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVitalityAction("long")}
                >
                  Descanso longo
                </button>
              </div>
            </div>
          </div>
          {activeVitalityAction && (
            <div
              className="personal-feature-modal-backdrop vitality-modal-backdrop"
              role="presentation"
            >
              <section
                className={`personal-feature-detail-modal vitality-modal vitality-modal--${activeVitalityAction}`}
                role="dialog"
                aria-modal="true"
                aria-label="Ação de vitalidade"
              >
                <header>
                  <div>
                    <p className="library-rubric">
                      {activeVitalityAction === "long" ||
                      activeVitalityAction === "short"
                        ? "RECUPERAÇÃO"
                        : "VITALIDADE"}
                    </p>
                    <h2>
                      {activeVitalityAction === "damage"
                        ? "Aplicar dano"
                        : activeVitalityAction === "heal"
                          ? "Curar"
                          : activeVitalityAction === "temp"
                            ? "PV temporários"
                            : activeVitalityAction === "short"
                              ? "Descanso curto"
                              : "Descanso longo"}
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="personal-feature-close"
                    onClick={() => {
                      setShortRolls([]);
                      setShortRollInput("");
                      setActiveVitalityAction(null);
                    }}
                    aria-label="Fechar"
                  >
                    ×
                  </button>
                </header>
                <div className="feature-detail-body">
                  {activeVitalityAction === "long" ? (
                    <div className="vitality-long-confirm">
                      <span aria-hidden="true">☾</span>
                      <p>Confirmar descanso longo?</p>
                    </div>
                  ) : activeVitalityAction === "short" ? (
                    <>
                      <p className="vitality-rest-available">
                        Pontos de vida:{" "}
                        <b>
                          {hpCurrent} / {hpMax}
                        </b>
                      </p>
                      <p className="vitality-rest-available">
                        Dados de vida:{" "}
                        <b>
                          {Math.max(
                            0,
                            (data.hitDiceAvailable || 0) - shortRolls.length,
                          )}
                          /{data.hitDiceTotal || 0} disponíveis ·{" "}
                          {data.hitDice || "d8"}
                        </b>
                      </p>
                      <label className="vitality-roll-field">
                        Resultado físico ({data.hitDice || `d${hitDieSides}`})
                        <input
                          autoFocus
                          type="number"
                          min="1"
                          max={hitDieSides}
                          value={shortRollInput}
                          onChange={(event) =>
                            setShortRollInput(
                              event.target.value === ""
                                ? ""
                                : Math.min(
                                    hitDieSides,
                                    Math.max(
                                      1,
                                      Number(event.target.value) || 1,
                                    ),
                                  ),
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className="vitality-roll-action"
                        onClick={stageShortDie}
                        disabled={
                          actionBusy ||
                          restBusy ||
                          !shortRoll ||
                          shortRolls.length >= (data.hitDiceAvailable || 0)
                        }
                      >
                        Gastar dado
                      </button>
                      {shortRoll ? (
                        <p className="vitality-preview">
                          Recuperação deste dado <b>+{shortRestRecovery} PV</b>
                        </p>
                      ) : null}
                      {shortRolls.length > 0 ? (
                        <p className="vitality-preview">
                          Recuperação pendente <b>+{pendingShortRecovery} PV</b>
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <label className="vitality-amount-field">
                        {activeVitalityAction === "damage"
                          ? "Quantidade de dano"
                          : activeVitalityAction === "heal"
                            ? "Quantidade de cura"
                            : "Quantidade de PV temporários"}
                        <div className="vitality-stepper">
                          <button
                            type="button"
                            onClick={() =>
                              setActionAmount(Math.max(0, actionAmount - 1))
                            }
                            aria-label="Diminuir"
                          >
                            −
                          </button>
                          <input
                            autoFocus
                            type="number"
                            min="0"
                            max="9999"
                            value={actionAmount}
                            onChange={(event) =>
                              setActionAmount(
                                Math.max(0, Number(event.target.value) || 0),
                              )
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setActionAmount(Math.min(9999, actionAmount + 1))
                            }
                            aria-label="Aumentar"
                          >
                            +
                          </button>
                        </div>
                      </label>
                      {activeVitalityAction === "temp" && hpTemp > 0 && (
                        <fieldset className="vitality-choice-field">
                          <legend>PV temporários atuais: {hpTemp}</legend>
                          <div className="vitality-choice-buttons">
                            <button
                              type="button"
                              className={
                                temporaryChoice === "keep" ? "selected" : ""
                              }
                              onClick={() => setTemporaryChoice("keep")}
                            >
                              Manter atuais
                            </button>
                            <button
                              type="button"
                              className={
                                temporaryChoice === "replace" ? "selected" : ""
                              }
                              onClick={() => setTemporaryChoice("replace")}
                            >
                              Substituir
                            </button>
                          </div>
                        </fieldset>
                      )}
                      <p className="vitality-preview">
                        {activeVitalityAction === "damage"
                          ? `Pontos de vida: ${hpCurrent} → ${applyDamage(hpCurrent, hpTemp, actionAmount).hpCurrent}`
                          : activeVitalityAction === "heal"
                            ? `Pontos de vida: ${hpCurrent} → ${applyHealing(hpCurrent, hpMax, actionAmount)}`
                            : `PV temporários: ${hpTemp} → ${temporaryChoice === "keep" ? hpTemp : actionAmount}`}
                      </p>
                    </>
                  )}{" "}
                  {restError && (
                    <p className="form-error" role="alert">
                      {restError}
                    </p>
                  )}
                </div>
                <footer>
                  <button
                    type="button"
                    className="personal-feature-cancel"
                    onClick={() => {
                      setShortRolls([]);
                      setShortRollInput("");
                      setActiveVitalityAction(null);
                    }}
                    disabled={actionBusy || restBusy}
                  >
                    Cancelar
                  </button>
                  {activeVitalityAction === "short" && (
                    <button
                      type="button"
                      className="personal-feature-save"
                      onClick={() => void confirmVitalityAction()}
                      disabled={actionBusy || restBusy}
                    >
                      Concluir descanso
                    </button>
                  )}
                  {activeVitalityAction !== "short" && (
                    <button
                      type="button"
                      className="personal-feature-save"
                      onClick={() => void confirmVitalityAction()}
                      disabled={actionBusy || restBusy}
                    >
                      {activeVitalityAction === "long"
                        ? "Confirmar descanso"
                        : activeVitalityAction === "damage"
                          ? "Aplicar dano"
                          : activeVitalityAction === "heal"
                            ? "Curar"
                            : "Conceder PV"}
                    </button>
                  )}
                </footer>
              </section>
            </div>
          )}
          {restError && !activeVitalityAction && (
            <p className="form-error" role="alert">
              {restError}
            </p>
          )}
          {hpCurrent === 0 && (
            <div className="death-inline">
              <b>Testes contra a morte</b>
              <div>
                <span>Sucessos</span>
                {[0, 1, 2].map((index) => (
                  <button
                    type="button"
                    className={
                      index < (data.deathSuccesses || 0) ? "marked success" : ""
                    }
                    key={`v-success-${index}`}
                    onClick={() =>
                      set(
                        "deathSuccesses",
                        index < (data.deathSuccesses || 0) ? index : index + 1,
                      )
                    }
                  >
                    ✓
                  </button>
                ))}
                <span>Falhas</span>
                {[0, 1, 2].map((index) => (
                  <button
                    type="button"
                    className={
                      index < (data.deathFailures || 0) ? "marked failure" : ""
                    }
                    key={`v-failure-${index}`}
                    onClick={() =>
                      set(
                        "deathFailures",
                        index < (data.deathFailures || 0) ? index : index + 1,
                      )
                    }
                  >
                    ×
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
        <section className="condition-card active-condition-card">
          <div className="condition-block-heading">
            <div>
              <h2>Estado atual</h2>
              <p>
                {(data.conditions || []).length
                  ? `${data.conditions?.length} condição(ões) ativa(s)`
                  : "Sem condições ativas"}
              </p>
            </div>
            <button
              type="button"
              className="compact-action"
              onClick={() => setShowConditionForm((current) => !current)}
            >
              {showConditionForm ? "Fechar" : "+ Condição"}
            </button>
          </div>
          {showConditionForm && (
            <div className="condition-add-panel">
              <select
                value={conditionDraft.name}
                onChange={(event) =>
                  setConditionDraft((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              >
                <option value="">Condição oficial</option>
                {conditionOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <input
                placeholder="Origem"
                value={conditionDraft.source}
                onChange={(event) =>
                  setConditionDraft((current) => ({
                    ...current,
                    source: event.target.value,
                  }))
                }
              />
              <input
                placeholder="Duração"
                value={conditionDraft.duration}
                onChange={(event) =>
                  setConditionDraft((current) => ({
                    ...current,
                    duration: event.target.value,
                  }))
                }
              />
              <button type="button" onClick={addCondition}>
                Adicionar
              </button>
            </div>
          )}
          <div className="active-condition-list">
            {(data.conditions || []).map((condition) => (
              <article key={condition.id} className="active-condition">
                <div>
                  <b>{condition.name}</b>
                  <small>
                    {[condition.source, condition.duration]
                      .filter(Boolean)
                      .join(" · ") || "Sem duração/origem registrada"}
                  </small>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    set(
                      "conditions",
                      (data.conditions || []).filter(
                        (item) => item.id !== condition.id,
                      ),
                    )
                  }
                  aria-label={`Remover condição ${condition.name}`}
                >
                  ×
                </button>
              </article>
            ))}
          </div>
          <div className="status-lines">
            <div className="status-line">
              <span>Exaustão</span>
              <b>
                {data.exhaustion === 0
                  ? "Inativa"
                  : data.exhaustion === 6
                    ? "Mortal"
                    : "Ativa"}
              </b>
              <div
                className="exhaustion-stepper"
                role="group"
                aria-label="Nível de exaustão"
              >
                <button
                  type="button"
                  onClick={() =>
                    set("exhaustion", Math.max(0, (data.exhaustion || 0) - 1))
                  }
                  aria-label="Reduzir exaustão"
                  disabled={(data.exhaustion || 0) === 0}
                >
                  −
                </button>
                <output aria-live="polite">{data.exhaustion || 0}</output>
                <button
                  type="button"
                  onClick={() =>
                    set("exhaustion", Math.min(6, (data.exhaustion || 0) + 1))
                  }
                  aria-label="Aumentar exaustão"
                  disabled={(data.exhaustion || 0) === 6}
                >
                  +
                </button>
              </div>
            </div>
            <div className="status-line">
              <span>Inspiração</span>
              <b>{data.inspiration ? "Disponível" : "Indisponível"}</b>
              <button
                type="button"
                className="compact-action"
                onClick={() => set("inspiration", !data.inspiration)}
                aria-pressed={Boolean(data.inspiration)}
              >
                {data.inspiration ? "Usar" : "Conceder"}
              </button>
            </div>
            <div className="status-line">
              <span>Concentração</span>
              <b>
                {data.concentration?.active
                  ? data.concentration.effect || "Ativa"
                  : "Inativa"}
              </b>
              <button
                type="button"
                className="compact-action"
                onClick={() => void toggleConcentration()}
              >
                {data.concentration?.active ? "Encerrar" : "Iniciar"}
              </button>
            </div>
          </div>
          {data.concentration?.active && (
            <div className="condition-mini-fields">
              <input
                placeholder="Magia ou efeito"
                value={data.concentration.effect || ""}
                onChange={(event) =>
                  set("concentration", {
                    ...(data.concentration || { active: true }),
                    effect: event.target.value,
                  })
                }
                onBlur={() =>
                  void persistConcentration(
                    true,
                    data.concentration?.effect || "Concentração manual",
                  )
                }
              />
              <input
                placeholder="Duração"
                value={data.concentration.duration || ""}
                onChange={(event) =>
                  set("concentration", {
                    ...(data.concentration || { active: true }),
                    duration: event.target.value,
                  })
                }
              />
              <button
                type="button"
                className="text-button"
                onClick={() => void persistConcentration(false)}
              >
                Encerrar
              </button>
            </div>
          )}
          {data.concentrationCheckPending && (
            <p className="concentration-alert" role="alert">
              Dano recebido: avaliar teste de Constituição para manter
              concentração.
            </p>
          )}
        </section>
      </div>
      <section className="condition-card saving-throws-card">
        <div className="condition-block-heading">
          <div>
            <h2>Testes de resistência</h2>
            <p>Indicadores calculados pelos atributos e proficiências.</p>
          </div>
        </div>
        <div className="saving-throws-grid">
          {SAVING_THROWS.map((save) => {
            const value = data.savingThrows?.[save.key] || {};
            const total = calculatedSavingThrow(
              effectiveAbilities[save.key],
              prof,
              Boolean(value.proficient),
              numberValue(value.adjustment),
            );
            return (
              <label key={save.key} title={save.label}>
                <input
                  type="checkbox"
                  checked={Boolean(value.proficient)}
                  onChange={(event) =>
                    set("savingThrows", {
                      ...(data.savingThrows || {}),
                      [save.key]: {
                        ...value,
                        proficient: event.target.checked,
                      },
                    })
                  }
                  aria-label={`${save.label}: proficiência`}
                />
                <span>
                  <b>{save.short}</b>
                </span>
                <strong>
                  {total >= 0 ? "+" : ""}
                  {total}
                </strong>
              </label>
            );
          })}
        </div>
      </section>
      <div className="condition-columns">
        <section className="condition-card">
          <div className="condition-block-heading">
            <div>
              <h2>Perícias</h2>
              <p>
                Valores recalculados pelos atributos, proficiência,
                especialização e ajustes.
              </p>
            </div>
          </div>
          <div className="skills-columns">
            {[SKILLS.slice(0, 9), SKILLS.slice(9)].map(
              (column, columnIndex) => (
                <div
                  className="skills-table"
                  role="table"
                  aria-label={`Perícias ${columnIndex + 1}`}
                  key={columnIndex}
                >
                  <div className="skills-row skills-header" role="row">
                    <span>Perícia</span>
                    <span>Bônus</span>
                  </div>
                  {column.map((skill) => {
                    const value = data.skillValues?.[skill.key] || {};
                    const state =
                      value.proficiency ||
                      (value.proficient ? "proficient" : "none");
                    const total = skillBonus(skill.key, skill.ability);
                    return (
                      <div className="skills-row" role="row" key={skill.key}>
                        <span>
                          <b>{skill.label}</b>
                          <small>{skill.abilityLabel}</small>
                        </span>
                        <button
                          type="button"
                          className={`proficiency-indicator proficiency-indicator--${state}`}
                          onClick={() => cycleProficiency(skill.key, state)}
                          aria-label={`${skill.label}: ${state === "none" ? "sem proficiência" : state === "proficient" ? "proficiente" : "especialização"}`}
                          title="Alternar proficiência"
                        >
                          {state === "expertise"
                            ? "◆"
                            : state === "proficient"
                              ? "•"
                              : ""}
                        </button>
                        <strong>
                          {total >= 0 ? "+" : ""}
                          {total}
                        </strong>
                        <input
                          aria-label={`${skill.label}: ajuste adicional`}
                          type="number"
                          value={value.bonusAdjustment ?? 0}
                          onChange={(event) =>
                            setSkill(skill.key, {
                              ...value,
                              bonusAdjustment: Number(event.target.value) || 0,
                            })
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              ),
            )}
          </div>
          <div className="passive-adjustments">
            <label>
              Ajuste passivo Percepção
              <input
                type="number"
                value={data.passivePerceptionAdjustment || 0}
                onChange={(event) =>
                  set(
                    "passivePerceptionAdjustment",
                    Number(event.target.value) || 0,
                  )
                }
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={Boolean(data.passiveAdvantage)}
                onChange={(event) =>
                  set("passiveAdvantage", event.target.checked)
                }
              />{" "}
              Vantagem
            </label>
            <label>
              <input
                type="checkbox"
                checked={Boolean(data.passiveDisadvantage)}
                onChange={(event) =>
                  set("passiveDisadvantage", event.target.checked)
                }
              />{" "}
              Desvantagem
            </label>
          </div>
          <div className="skills-legend" aria-label="Legenda de proficiência">
            <span>
              <i className="legend-dot" />
              Sem proficiência
            </span>
            <span>
              <i className="legend-dot legend-dot--filled" />
              Proficiente
            </span>
            <span>
              <i className="legend-dot legend-dot--expertise" />
              Especialização
            </span>
          </div>
        </section>
        <div className="condition-side-column">
          <section className="condition-card proficiencies-card">
            <div className="condition-block-heading">
              <div>
                <h2>Proficiências e idiomas</h2>
                <p>Registros derivados e personalizados em tags compactas.</p>
              </div>
            </div>
            {(["languages", "tools", "weapons", "armor"] as const).map(
              (key) => (
                <div className="tag-field" key={key}>
                  <label>
                    {
                      (
                        {
                          languages: "Idiomas",
                          tools: "Ferramentas",
                          weapons: "Armas",
                          armor: "Armaduras",
                        } as const
                      )[key]
                    }
                    <button
                      type="button"
                      className="tag-add-button"
                      onClick={() =>
                        setTagEditor(tagEditor === key ? null : key)
                      }
                      aria-label={`Adicionar ${key}`}
                    >
                      +
                    </button>
                  </label>
                  <div className="condition-tags">{renderTags(key)}</div>
                  {tagEditor === key && (
                    <div className="tag-add">
                      <input
                        autoFocus
                        value={tagDraft[key] || ""}
                        onChange={(event) =>
                          setTagDraft((current) => ({
                            ...current,
                            [key]: event.target.value,
                          }))
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            addTag(key);
                          }
                        }}
                        placeholder="Adicionar registro"
                      />
                      <button type="button" onClick={() => addTag(key)}>
                        +
                      </button>
                    </div>
                  )}
                </div>
              ),
            )}
          </section>
          <section className="condition-card defense-card">
            <div className="condition-block-heading">
              <div>
                <h2>Defesas e características</h2>
                <p>Registros compactos de dano e condições.</p>
              </div>
              <button
                type="button"
                className="compact-action"
                onClick={() =>
                  setTagEditor(tagEditor === "defenses" ? null : "defenses")
                }
              >
                {tagEditor === "defenses" ? "Fechar" : "+ Gerenciar"}
              </button>
            </div>
            <div className="defense-grid">
              {(
                [
                  "resistances",
                  "immunities",
                  "vulnerabilities",
                  "conditionImmunities",
                ] as const
              ).map((key) => (
                <div className="tag-field" key={key}>
                  <label>
                    {
                      (
                        {
                          resistances: "Resistências a dano",
                          immunities: "Imunidades a dano",
                          vulnerabilities: "Vulnerabilidades",
                          conditionImmunities: "Imunidades a condições",
                        } as const
                      )[key]
                    }
                  </label>
                  <div className="condition-tags">{renderDefenseTags(key)}</div>
                  {tagEditor === "defenses" && (
                    <div className="tag-add">
                      <input
                        list={
                          key === "conditionImmunities"
                            ? "condition-list"
                            : "damage-list"
                        }
                        value={tagDraft[key] || ""}
                        onChange={(event) =>
                          setTagDraft((current) => ({
                            ...current,
                            [key]: event.target.value,
                          }))
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            addTag(key);
                          }
                        }}
                        placeholder="Tipo e origem (opcional)"
                      />
                      <button type="button" onClick={() => addTag(key)}>
                        +
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <datalist id="damage-list">
              {damageTypes.map((type) => (
                <option key={type} value={type} />
              ))}
            </datalist>
            <datalist id="condition-list">
              {conditionOptions.map((type) => (
                <option key={type} value={type} />
              ))}
            </datalist>
          </section>
        </div>
      </div>
    </section>
  );
}
