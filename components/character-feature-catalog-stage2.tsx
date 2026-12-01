"use client";
import { useEffect, useMemo, useState } from "react";
import {
  normalizeSpellSlots,
  ritualAllowed,
  spellCastEffect,
} from "@/lib/spellcasting-engine";
import { summarizeSpellAssignments } from "@/lib/spell-preparation";

type Kind = "ABILITY" | "SPELL" | "RESOURCE";
type Mode = "ABILITY" | "CANTRIP" | "SPELL" | "RESOURCE";
type Rules = Record<string, string>;
type Entry = {
  id: string;
  ownerCharacterId: string | null;
  kind: Kind;
  name: string;
  description: string | null;
  source: string | null;
  level: number | null;
  school: string | null;
  activation: string | null;
  range: string | null;
  duration: string | null;
  concentration: boolean;
  ritual: boolean;
  maxUses: number | null;
  recoveryRule: string | null;
  rules: unknown;
};
type Assignment = {
  id: string;
  prepared: boolean;
  currentUses: number | null;
  catalogEntry: Entry;
};
type Resource = { id: string; kind: string; current: number; maximum: number };
type SpellSlot = {
  id: string;
  kind: string;
  level: number;
  current: number;
  maximum: number;
  pact: boolean;
};
type AutomaticFeature = {
  id: string;
  name: string;
  description: string | null;
  source: string;
  level: number | null;
  acquisitionLevel?: number | null;
  mechanics: unknown;
  category: "ABILITY" | "SPELL" | "CANTRIP";
};
type AutomaticFeatureWithUsage = AutomaticFeature & {
  usage?: { current: number; maximum: number; recoveryRule: unknown } | null;
};
type Concentration = {
  id: string;
  spellName: string;
  startedAt: string;
} | null;
type SpellcastingSummary = {
  ability: string | null;
  modifier: number | null;
  proficiencyBonus: number;
  saveDc: number | null;
  attackBonus: number | null;
  preparedLimit: number | null;
  selectedPrepared?: number;
  selectedCantrips?: number;
  alwaysPrepared?: number;
  cantripsKnown?: number | null;
};
type Draft = {
  mode: Mode;
  name: string;
  source: string;
  description: string;
  activation: string;
  level: number;
  school: string;
  range: string;
  duration: string;
  verbal: boolean;
  somatic: boolean;
  material: boolean;
  materialDescription: string;
  materialCost: string;
  materialConsumed: boolean;
  reactionTrigger: string;
  save: string;
  effect: string;
  scaling: string;
  concentration: boolean;
  ritual: boolean;
  prepared: boolean;
  limitedUses: boolean;
  maxUses: string;
  currentUses: string;
  recoveryRule: string;
};
const empty: Draft = {
  mode: "ABILITY",
  name: "",
  source: "",
  description: "",
  activation: "Passiva",
  level: 1,
  school: "",
  range: "",
  duration: "",
  verbal: false,
  somatic: false,
  material: false,
  materialDescription: "",
  materialCost: "",
  materialConsumed: false,
  reactionTrigger: "",
  save: "",
  effect: "",
  scaling: "",
  concentration: false,
  ritual: false,
  prepared: false,
  limitedUses: false,
  maxUses: "",
  currentUses: "",
  recoveryRule: "",
};
const rulesOf = (entry: Entry): Rules =>
  entry.rules && typeof entry.rules === "object" && !Array.isArray(entry.rules)
    ? (entry.rules as Rules)
    : {};
const damageLabels: Record<string, string> = {
  acid: "ácido",
  cold: "frio",
  fire: "fogo",
  lightning: "elétrico",
  poison: "veneno",
  thunder: "trovejante",
  necrotic: "necrótico",
  radiant: "radiante",
};
const formatDamage = (dice: unknown, type: unknown) =>
  typeof dice === "string" && typeof type === "string"
    ? `${dice} de ${damageLabels[type] || type}`
    : null;
const formatDuration = (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) return null;
  return value
    .replace(
      /(concentração,\s*)?até\s*1\s*minuto/i,
      (_, prefix = "") => `${prefix}até 10 rodadas (1 minuto)`,
    )
    .replace(
      /(concentração,\s*)?até\s*10\s*minutos/i,
      (_, prefix = "") => `${prefix}até 100 rodadas (10 minutos)`,
    )
    .replace(
      /(concentração,\s*)?até\s*1\s*hora/i,
      (_, prefix = "") => `${prefix}até 600 rodadas (1 hora)`,
    );
};
const formatRange = (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) return null;
  return value
    .replace(/30\s*p[eé]s/gi, "9 metros (30 pés)")
    .replace(/60\s*p[eé]s/gi, "18 metros (60 pés)")
    .replace(/120\s*p[eé]s/gi, "36 metros (120 pés)")
    .replace(/15\s*p[eé]s/gi, "4,5 metros (15 pés)")
    .replace(/10\s*p[eé]s/gi, "3 metros (10 pés)")
    .replace(/5\s*p[eé]s/gi, "1,5 metro (5 pés)");
};
const formatComponents = (rules: Rules) => {
  const values: string[] = [];
  if (rules.componentVerbal === "true" || rules.components?.includes("V"))
    values.push("Verbal");
  if (rules.componentSomatic === "true" || rules.components?.includes("S"))
    values.push("Somático");
  if (rules.componentMaterial === "true" || rules.components?.includes("M"))
    values.push(
      `Material${rules.materialDescription ? `: ${rules.materialDescription}` : ""}`,
    );
  return values.join(" · ") || null;
};
const nullable = (value: string) => value.trim() || null;
const numberOrNull = (value: string) =>
  value.trim() === "" ? null : Number(value);
const resourceLevel = (kind: string) =>
  Number(kind.match(/SPELL_SLOT_(\d+)/)?.[1] || 0);
const draftFrom = (assignment: Assignment): Draft => {
  const entry = assignment.catalogEntry,
    rules = rulesOf(entry);
  return {
    mode:
      entry.kind === "SPELL"
        ? entry.level === 0
          ? "CANTRIP"
          : "SPELL"
        : entry.kind,
    name: entry.name,
    source: entry.source || "",
    description: entry.description || "",
    activation: entry.activation || "",
    level: entry.level || 0,
    school: entry.school || "",
    range: entry.range || "",
    duration: entry.duration || "",
    verbal: rules.componentVerbal === "true",
    somatic: rules.componentSomatic === "true",
    material: rules.componentMaterial === "true",
    materialDescription: rules.materialDescription || rules.components || "",
    materialCost: rules.materialCost || "",
    materialConsumed: rules.materialConsumed === "true",
    reactionTrigger: rules.reactionTrigger || "",
    save: rules.save || "",
    effect: rules.effect || "",
    scaling: rules.scaling || "",
    concentration: entry.concentration,
    ritual: entry.ritual,
    prepared: assignment.prepared,
    limitedUses: entry.maxUses !== null,
    maxUses: entry.maxUses?.toString() || "",
    currentUses: assignment.currentUses?.toString() || "",
    recoveryRule: entry.recoveryRule || "",
  };
};

export function CharacterFeatureCatalog({
  campaignId,
  characterId,
  characterClass,
  initialAssignments,
  initialResources,
  automaticFeatures = [],
}: {
  campaignId: string;
  characterId: string;
  characterClass: string | null;
  initialAssignments: Assignment[];
  initialResources: Resource[];
  automaticFeatures?: AutomaticFeature[];
}) {
  const [assignments, setAssignments] = useState(initialAssignments),
    [query, setQuery] = useState(""),
    [mode, setMode] = useState<"ALL" | Mode>("ALL"),
    [draft, setDraft] = useState<Draft | null>(null),
    [editing, setEditing] = useState<Assignment | null>(null),
    [detail, setDetail] = useState<Assignment | null>(null),
    [automaticDetail, setAutomaticDetail] =
      useState<AutomaticFeatureWithUsage | null>(null),
    [removeTarget, setRemoveTarget] = useState<Assignment | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [operationError, setOperationError] = useState(""),
    [spellSlots, setSpellSlots] = useState<SpellSlot[]>(
      normalizeSpellSlots(initialResources),
    ),
    [summary, setSummary] = useState<SpellcastingSummary | null>(null),
    [concentration, setConcentration] = useState<Concentration>(null),
    [castTarget, setCastTarget] = useState<Assignment | null>(null),
    [castType, setCastType] = useState<"NORMAL" | "RITUAL">("NORMAL"),
    [selectedSlotId, setSelectedSlotId] = useState<string | null>(null),
    [replaceConcentration, setReplaceConcentration] = useState(false),
    [automaticEntries, setAutomaticEntries] =
      useState<AutomaticFeatureWithUsage[]>(automaticFeatures),
    [automaticCastId, setAutomaticCastId] = useState<string | null>(null),
    [abilityUseTarget, setAbilityUseTarget] =
      useState<AutomaticFeatureWithUsage | null>(null),
    [libraryOpen, setLibraryOpen] = useState(false),
    [libraryEntries, setLibraryEntries] = useState<Entry[]>([]),
    [libraryQuery, setLibraryQuery] = useState(""),
    [libraryBusy, setLibraryBusy] = useState(false),
    [libraryError, setLibraryError] = useState("");
  const spells = assignments.filter(
    (item) => item.catalogEntry.kind === "SPELL",
  );
  const slots = initialResources
    .filter((item) => item.kind.startsWith("SPELL_SLOT_"))
    .sort((a, b) => resourceLevel(a.kind) - resourceLevel(b.kind));
  async function refreshSpellcasting() {
    const response = await fetch(
      `/api/spellcasting?campaignId=${campaignId}&characterId=${characterId}`,
      { cache: "no-store" },
    );
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    setSpellSlots(result.slots);
    setSummary(result.summary);
    setConcentration(result.concentration);
    setAutomaticEntries(result.automaticFeatures || automaticEntries);
    window.dispatchEvent(
      new CustomEvent("character-concentration-changed", {
        detail: result.concentration,
      }),
    );
  }
  useEffect(() => {
    void refreshSpellcasting().catch((reason) =>
      setError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível carregar a conjuração.",
      ),
    );
  }, [campaignId, characterId]);
  useEffect(() => {
    const onRest = () => {
      void refreshSpellcasting().catch((reason) =>
        setError(
          reason instanceof Error
            ? reason.message
            : "Não foi possível atualizar a conjuração após o descanso.",
        ),
      );
    };
    window.addEventListener("character-rest-updated", onRest);
    return () => window.removeEventListener("character-rest-updated", onRest);
  }, [campaignId, characterId]);
  function openCast(assignment: Assignment) {
    const first = assignment.catalogEntry.level
      ? spellSlots.find(
          (slot) =>
            !slot.pact &&
            slot.level >= (assignment.catalogEntry.level || 0) &&
            slot.current > 0,
        )
      : undefined;
    setOperationError("");
    setCastTarget(assignment);
    setCastType("NORMAL");
    setSelectedSlotId(first?.id || null);
    setReplaceConcentration(false);
  }
  async function adjustSlot(slot: SpellSlot, current: number) {
    const previous = spellSlots;
    setSpellSlots((items) =>
      items.map((item) => (item.id === slot.id ? { ...item, current } : item)),
    );
    try {
      const response = await fetch("/api/spellcasting", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId,
          characterId,
          resourceId: slot.id,
          current,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
    } catch (reason) {
      setSpellSlots(previous);
      setError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível ajustar os espaços.",
      );
    }
  }
  async function cast() {
    if (!castTarget) return;
    setBusy(true);
    setOperationError("");
    try {
      const response = await fetch("/api/spellcasting", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId,
          characterId,
          assignmentId: automaticCastId ? null : castTarget.id,
          automaticFeatureId: automaticCastId,
          slotId: castType === "NORMAL" ? selectedSlotId : null,
          castType,
          replaceConcentration,
          idempotencyKey: `${automaticCastId || castTarget.id}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        }),
      });
      const result = await response.json();
      if (response.status === 409) {
        setOperationError(
          result.error || "Confirme a substituição da concentração ativa.",
        );
        setReplaceConcentration(true);
        return;
      }
      if (!response.ok)
        throw new Error(
          result.error || "Não foi possível executar a conjuração.",
        );
      setCastTarget(null);
      setAutomaticCastId(null);
      setReplaceConcentration(false);
      setOperationError("");
      try {
        await refreshSpellcasting();
      } catch {
        setError(
          "Conjuração registrada, mas não foi possível atualizar a ficha. Recarregue a página.",
        );
      }
    } catch (reason) {
      setOperationError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível executar a conjuração.",
      );
    } finally {
      setBusy(false);
    }
  }
  function openAutomaticCast(feature: AutomaticFeatureWithUsage) {
    if (feature.category === "ABILITY") {
      setAbilityUseTarget(feature);
      setOperationError("");
      return;
    }
    const rules =
      feature.mechanics &&
      typeof feature.mechanics === "object" &&
      !Array.isArray(feature.mechanics)
        ? (feature.mechanics as Record<string, unknown>)
        : {};
    const synthetic: Assignment = {
      id: `automatic:${feature.id}`,
      prepared: true,
      currentUses: null,
      catalogEntry: {
        id: feature.id,
        ownerCharacterId: null,
        kind: "SPELL",
        name: feature.name,
        description: feature.description,
        source: feature.source,
        level: feature.level,
        school: null,
        activation:
          typeof rules.activation === "string" ? rules.activation : null,
        range: typeof rules.range === "string" ? rules.range : null,
        duration: typeof rules.duration === "string" ? rules.duration : null,
        concentration: Boolean(rules.concentration),
        ritual: Boolean(rules.ritual),
        maxUses: null,
        recoveryRule: null,
        rules,
      },
    };
    setAutomaticCastId(feature.id);
    openCast(synthetic);
  }
  async function useAutomaticAbility() {
    if (!abilityUseTarget) return;
    setBusy(true);
    setOperationError("");
    try {
      const response = await fetch("/api/spellcasting", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId,
          characterId,
          operation: "USE_ABILITY",
          automaticFeatureId: abilityUseTarget.id,
          idempotencyKey: `${abilityUseTarget.id}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error || "Não foi possível utilizar a habilidade.",
        );
      setAbilityUseTarget(null);
      await refreshSpellcasting();
    } catch (reason) {
      setOperationError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível utilizar a habilidade.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function endConcentration() {
    setBusy(true);
    try {
      const response = await fetch("/api/spellcasting", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ campaignId, characterId }),
      });
      if (!response.ok)
        throw new Error("Não foi possível encerrar a concentração.");
      setConcentration(null);
      window.dispatchEvent(
        new CustomEvent("character-concentration-changed", { detail: null }),
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível encerrar a concentração.",
      );
    } finally {
      setBusy(false);
    }
  }
  const visibleAutomatic = useMemo(
    () =>
      automaticEntries.filter((feature) => {
        const itemMode = feature.category;
        return (
          (mode === "ALL" || mode === itemMode) &&
          [feature.name, feature.source, feature.description]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase())
        );
      }),
    [automaticEntries, mode, query],
  );
  const visible = useMemo(
    () =>
      assignments.filter((item) => {
        const e = item.catalogEntry;
        const itemMode: Mode =
          e.kind === "SPELL" ? (e.level === 0 ? "CANTRIP" : "SPELL") : e.kind;
        return (
          (mode === "ALL" || mode === itemMode) &&
          [e.name, e.source, e.description, rulesOf(e).effect]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase())
        );
      }),
    [assignments, query, mode],
  );
  const groups = useMemo(
    () =>
      [
        {
          title: "Habilidades",
          items: visible.filter((item) => item.catalogEntry.kind === "ABILITY"),
        },
        {
          title: "Truques",
          items: visible.filter(
            (item) =>
              item.catalogEntry.kind === "SPELL" &&
              item.catalogEntry.level === 0,
          ),
        },
        ...[
          ...new Set(
            visible
              .filter(
                (item) =>
                  item.catalogEntry.kind === "SPELL" &&
                  (item.catalogEntry.level || 0) > 0,
              )
              .map((item) => item.catalogEntry.level || 0),
          ),
        ]
          .sort((a, b) => a - b)
          .map((level) => ({
            title: `Magias · nível ${level}`,
            items: visible.filter((item) => item.catalogEntry.level === level),
          })),
        {
          title: "Recursos",
          items: visible.filter(
            (item) => item.catalogEntry.kind === "RESOURCE",
          ),
        },
      ].filter((group) => group.items.length),
    [visible],
  );
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        setDraft(null);
        setDetail(null);
        setRemoveTarget(null);
        setCastTarget(null);
        setAutomaticCastId(null);
        setAbilityUseTarget(null);
        setOperationError("");
        setReplaceConcentration(false);
        setSelectedSlotId(null);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [busy]);
  useEffect(() => {
    const toggle = (event: Event) => {
      const detail = (
        event as CustomEvent<{ assignmentId: string; prepared: boolean }>
      ).detail;
      const assignment = assignments.find(
        (item) => item.id === detail.assignmentId,
      );
      if (!assignment) return;
      void (async () => {
        const optimisticAssignments = assignments.map((item) =>
          item.id === assignment.id
            ? { ...item, prepared: detail.prepared }
            : item,
        );
        setAssignments(optimisticAssignments);
        setSummary((current) =>
          current
            ? {
                ...current,
                ...summarizeSpellAssignments(optimisticAssignments),
              }
            : current,
        );
        try {
          const response = await fetch("/api/character-features", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              campaignId,
              characterId,
              assignmentId: assignment.id,
              prepared: detail.prepared,
            }),
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          setAssignments((current) =>
            current.map((item) =>
              item.id === assignment.id ? result.assignment : item,
            ),
          );
          await refreshSpellcasting();
        } catch (reason) {
          setAssignments((current) =>
            current.map((item) =>
              item.id === assignment.id ? assignment : item,
            ),
          );
          setError(
            reason instanceof Error
              ? reason.message
              : "Não foi possível atualizar a preparação.",
          );
        }
      })();
    };
    window.addEventListener("feature-preparation", toggle);
    return () => window.removeEventListener("feature-preparation", toggle);
  }, [assignments, campaignId, characterId]);
  const payload = (value: Draft) => ({
    campaignId,
    characterId,
    kind:
      value.mode === "CANTRIP" || value.mode === "SPELL" ? "SPELL" : value.mode,
    name: value.name,
    description: value.description,
    source: nullable(value.source),
    level:
      value.mode === "CANTRIP"
        ? 0
        : value.mode === "SPELL"
          ? value.level
          : null,
    school:
      value.mode === "ABILITY" || value.mode === "RESOURCE"
        ? null
        : nullable(value.school),
    activation: value.mode === "RESOURCE" ? null : nullable(value.activation),
    range:
      value.mode === "ABILITY" || value.mode === "RESOURCE"
        ? null
        : nullable(value.range),
    duration:
      value.mode === "ABILITY" || value.mode === "RESOURCE"
        ? null
        : nullable(value.duration),
    concentration: value.mode === "RESOURCE" ? false : value.concentration,
    ritual: value.mode === "SPELL" ? value.ritual : false,
    prepared: value.mode === "SPELL" ? value.prepared : false,
    maxUses:
      value.mode === "RESOURCE" ||
      (value.mode === "ABILITY" && value.limitedUses)
        ? numberOrNull(value.maxUses)
        : null,
    currentUses:
      value.mode === "RESOURCE" ||
      (value.mode === "ABILITY" && value.limitedUses)
        ? numberOrNull(value.currentUses)
        : null,
    recoveryRule:
      value.mode === "RESOURCE" ||
      (value.mode === "ABILITY" && value.limitedUses)
        ? nullable(value.recoveryRule)
        : null,
    rules: {
      components:
        [value.verbal && "V", value.somatic && "S", value.material && "M"]
          .filter(Boolean)
          .join(", ") +
        (value.material && value.materialDescription.trim()
          ? ` (${value.materialDescription.trim()})`
          : ""),
      componentVerbal: String(value.verbal),
      componentSomatic: String(value.somatic),
      componentMaterial: String(value.material),
      materialDescription: value.material
        ? value.materialDescription.trim()
        : "",
      materialCost: value.material ? value.materialCost.trim() : "",
      materialConsumed: String(value.material && value.materialConsumed),
      reactionTrigger:
        value.activation === "1 reação" ? value.reactionTrigger.trim() : "",
      effect: value.effect.trim(),
      scaling: value.scaling.trim(),
      save: value.save.trim(),
    },
  });
  async function save(value: Draft) {
    setError("");
    if (!value.name.trim() || !value.description.trim())
      return setError("Nome e descrição são obrigatórios.");
    setBusy(true);
    try {
      const body = editing
        ? { ...payload(value), entryId: editing.catalogEntry.id }
        : payload(value);
      const response = await fetch("/api/character-features", {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const nextAssignments = editing
        ? assignments.map((item) =>
            item.id === editing.id ? result.assignment : item,
          )
        : [...assignments, result.assignment];
      setAssignments(nextAssignments);
      setSummary((current) =>
        current
          ? { ...current, ...summarizeSpellAssignments(nextAssignments) }
          : current,
      );
      await refreshSpellcasting();
      setDraft(null);
      setEditing(null);
      setDetail(null);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Não foi possível salvar.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function openLibrary() {
    setLibraryOpen(true);
    setLibraryError("");
    if (libraryEntries.length > 0) return;
    setLibraryBusy(true);
    try {
      const response = await fetch(
        `/api/feature-catalog?campaignId=${campaignId}&scope=library`,
        { cache: "no-store" },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setLibraryEntries(result.entries || []);
    } catch (reason) {
      setLibraryError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível carregar a biblioteca.",
      );
    } finally {
      setLibraryBusy(false);
    }
  }
  async function linkLibraryEntry(entry: Entry) {
    setLibraryBusy(true);
    setLibraryError("");
    try {
      const response = await fetch("/api/feature-assignment", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ campaignId, characterId, catalogEntryId: entry.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setAssignments((current) =>
        current.some((item) => item.catalogEntry.id === entry.id)
          ? current
          : [...current, result.assignment],
      );
      setLibraryOpen(false);
    } catch (reason) {
      setLibraryError(
        reason instanceof Error ? reason.message : "Não foi possível vincular.",
      );
    } finally {
      setLibraryBusy(false);
    }
  }
  async function remove() {
    if (!removeTarget) return;
    setBusy(true);
    const personal = removeTarget.catalogEntry.ownerCharacterId === characterId;
    try {
      const response = await fetch(
        personal ? "/api/character-features" : "/api/feature-assignment",
        {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(
            personal
              ? {
                  campaignId,
                  characterId,
                  entryId: removeTarget.catalogEntry.id,
                }
              : {
                  campaignId,
                  characterId,
                  catalogEntryId: removeTarget.catalogEntry.id,
                },
          ),
        },
      );
      if (!response.ok) throw new Error("Não foi possível remover.");
      const remainingAssignments = assignments.filter(
        (item) => item.id !== removeTarget.id,
      );
      setAssignments(remainingAssignments);
      setSummary((current) =>
        current
          ? { ...current, ...summarizeSpellAssignments(remainingAssignments) }
          : current,
      );
      await refreshSpellcasting();
      setRemoveTarget(null);
      setDetail(null);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Não foi possível remover.",
      );
    } finally {
      setBusy(false);
    }
  }
  const hasCategory = (value: "ABILITY" | "CANTRIP" | "SPELL" | "RESOURCE") =>
    automaticFeatures.some((feature) => feature.category === value) ||
    assignments.some((item) => {
      const entry = item.catalogEntry;
      return value === "CANTRIP"
        ? entry.kind === "SPELL" && entry.level === 0
        : value === "SPELL"
          ? entry.kind === "SPELL" && entry.level !== 0
          : entry.kind === value;
    });
  return (
    <section
      className="personal-features"
      aria-labelledby="personal-features-title"
    >
      <header className="personal-features-hero">
        <h2 id="personal-features-title">Habilidades & magia</h2>
        <div className="feature-header-actions">
          <button
            className="personal-feature-secondary"
            type="button"
            onClick={() => void openLibrary()}
          >
            Biblioteca
          </button>
          <button
            className="personal-feature-create"
            type="button"
            onClick={() => {
              setEditing(null);
              setDraft(empty);
            }}
          >
            + Adicionar
          </button>
        </div>
      </header>
      {(spellSlots.length > 0 || summary) && (
        <section className="spellcasting-summary">
          <div className="spellcasting-summary-title">
            <h3>Resumo de conjuração</h3>
            {concentration && (
              <span className="concentration-indicator">
                Concentração: {concentration.spellName}{" "}
                <button
                  type="button"
                  onClick={() => void endConcentration()}
                  disabled={busy}
                >
                  Encerrar
                </button>
              </span>
            )}
          </div>
          {summary && (
            <div className="spellcasting-stats">
              <span>
                <small>Atributo</small>
                <b>{summary.ability || "—"}</b>
              </span>
              <span>
                <small>Modificador</small>
                <b>
                  {summary.modifier === null
                    ? "—"
                    : `${summary.modifier >= 0 ? "+" : ""}${summary.modifier}`}
                </b>
              </span>
              <span>
                <small>CD</small>
                <b>{summary.saveDc || "—"}</b>
              </span>
              <span>
                <small>Ataque mágico</small>
                <b>
                  {summary.attackBonus === null
                    ? "—"
                    : `+${summary.attackBonus}`}
                </b>
              </span>
              {summary.cantripsKnown !== null &&
                summary.cantripsKnown !== undefined && (
                  <span>
                    <small>Truques</small>
                    <b>
                      {summary.selectedCantrips ?? 0}/{summary.cantripsKnown}
                    </b>
                  </span>
                )}
              <span>
                <small>Preparadas</small>
                <b>
                  {summary.selectedPrepared ?? 0}/{summary.preparedLimit ?? "—"}
                </b>
              </span>
              {summary.alwaysPrepared ? (
                <span>
                  <small>Sempre preparadas</small>
                  <b>{summary.alwaysPrepared}</b>
                </span>
              ) : null}
            </div>
          )}
          <div className="spell-slots">
            {spellSlots.map((slot) => (
              <span key={slot.id}>
                <b>{slot.pact ? "Pacto" : `${slot.level}º círculo`}</b>
                {Array.from({ length: slot.maximum }, (_, index) => (
                  <button
                    type="button"
                    aria-label={`${slot.pact ? "Pacto" : `${slot.level}º círculo`} espaço ${index + 1}`}
                    className={`slot ${index < slot.current ? "available" : "spent"}`}
                    onClick={() =>
                      void adjustSlot(
                        slot,
                        index < slot.current ? index : index + 1,
                      )
                    }
                    key={index}
                  />
                ))}
                <em>
                  {slot.current}/{slot.maximum}
                </em>
              </span>
            ))}
          </div>
        </section>
      )}
      <div className="personal-feature-toolbar">
        <label className="personal-feature-search">
          <span>⌕</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar na ficha"
          />
        </label>
        <div className="personal-feature-filter-tabs">
          {(["ALL", "ABILITY", "CANTRIP", "SPELL", "RESOURCE"] as const)
            .filter((value) => value === "ALL" || hasCategory(value))
            .map((value) => (
              <button
                type="button"
                className={mode === value ? "active" : ""}
                onClick={() => setMode(value)}
                key={value}
              >
                {value === "ALL"
                  ? "Todas"
                  : value === "ABILITY"
                    ? "Habilidades"
                    : value === "CANTRIP"
                      ? "Truques"
                      : value === "SPELL"
                        ? "Magias"
                        : "Recursos"}
              </button>
            ))}
        </div>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {groups.length || visibleAutomatic.length ? (
        <div className="personal-feature-groups">
          {(["ABILITY", "CANTRIP", "SPELL"] as const).map((category) => {
            const features = visibleAutomatic.filter(
              (feature) => feature.category === category,
            );
            return features.length ? (
              <AutomaticFeatureGroup
                key={category}
                title={
                  category === "SPELL"
                    ? "Magias"
                    : category === "CANTRIP"
                      ? "Truques"
                      : "Habilidades"
                }
                features={features}
                onDetail={setAutomaticDetail}
                onCast={openAutomaticCast}
              />
            ) : null;
          })}
          {groups.map((group) => (
            <FeatureGroup
              title={group.title}
              items={group.items}
              detail={setDetail}
              cast={openCast}
              key={group.title}
            />
          ))}
        </div>
      ) : (
        <div className="personal-feature-empty">
          <h3>Nenhum registro encontrado</h3>
          <p>Ajuste a busca ou adicione uma entrada à ficha.</p>
        </div>
      )}
      {draft && (
        <RecordForm
          draft={draft}
          editing={Boolean(editing)}
          busy={busy}
          error={error}
          close={() => {
            setDraft(null);
            setEditing(null);
          }}
          save={save}
        />
      )}
      {libraryOpen && (
        <LibraryPicker
          entries={libraryEntries}
          query={libraryQuery}
          setQuery={setLibraryQuery}
          busy={libraryBusy}
          error={libraryError}
          assignments={assignments}
          close={() => setLibraryOpen(false)}
          link={(entry) => void linkLibraryEntry(entry)}
        />
      )}
      {detail && (
        <Detail
          assignment={detail}
          close={() => setDetail(null)}
          edit={() => {
            setDraft(draftFrom(detail));
            setEditing(detail);
          }}
          remove={() => setRemoveTarget(detail)}
        />
      )}
      {removeTarget && (
        <Confirm
          target={removeTarget}
          busy={busy}
          close={() => setRemoveTarget(null)}
          remove={remove}
        />
      )}
      {castTarget && (
        <CastModal
          assignment={castTarget}
          slots={spellSlots}
          castType={castType}
          setCastType={setCastType}
          selectedSlotId={selectedSlotId}
          setSelectedSlotId={setSelectedSlotId}
          replaceConcentration={replaceConcentration}
          concentration={concentration}
          busy={busy}
          error={operationError}
          close={() => {
            setOperationError("");
            setCastTarget(null);
            setAutomaticCastId(null);
            setReplaceConcentration(false);
          }}
          cast={() => void cast()}
          characterClass={characterClass}
          summary={summary}
        />
      )}
      {abilityUseTarget && (
        <AbilityUseModal
          feature={abilityUseTarget}
          busy={busy}
          error={operationError}
          close={() => {
            setAbilityUseTarget(null);
            setOperationError("");
          }}
          confirm={() => void useAutomaticAbility()}
        />
      )}
      {automaticDetail && (
        <AutomaticFeatureDetail
          feature={automaticDetail}
          close={() => setAutomaticDetail(null)}
          onUse={(feature) => {
            setAutomaticDetail(null);
            openAutomaticCast(feature);
          }}
        />
      )}
    </section>
  );
}

function LibraryPicker({
  entries,
  query,
  setQuery,
  busy,
  error,
  assignments,
  close,
  link,
}: {
  entries: Entry[];
  query: string;
  setQuery: (value: string) => void;
  busy: boolean;
  error: string;
  assignments: Assignment[];
  close: () => void;
  link: (entry: Entry) => void;
}) {
  const visible = entries.filter((entry) =>
    `${entry.name} ${entry.description || ""}`
      .toLocaleLowerCase("pt-BR")
      .includes(query.toLocaleLowerCase("pt-BR")),
  );
  return (
    <div className="personal-feature-modal-backdrop">
      <section className="personal-feature-modal feature-library-picker" role="dialog" aria-modal="true" aria-labelledby="feature-library-picker-title">
        <header className="personal-feature-modal-head">
          <div>
            <p className="library-rubric">BIBLIOTECA DA CAMPANHA</p>
            <h2 id="feature-library-picker-title">Vincular habilidade</h2>
          </div>
          <button className="personal-feature-close" type="button" onClick={close} aria-label="Fechar">×</button>
        </header>
        <input className="feature-library-picker-search" aria-label="Pesquisar na biblioteca" placeholder="Pesquisar por nome" value={query} onChange={(event) => setQuery(event.target.value)} />
        {error && <p className="form-error" role="alert">{error}</p>}
        {busy && !entries.length ? <p>Carregando biblioteca…</p> : <div className="feature-library-picker-list">
          {visible.map((entry) => {
            const linked = assignments.some((item) => item.catalogEntry.id === entry.id);
            return <article key={entry.id} className="feature-library-picker-item"><div><strong>{entry.name}</strong><small>{entry.kind === "SPELL" ? "Magia" : entry.kind === "RESOURCE" ? "Recurso" : "Habilidade"}{entry.source ? ` · ${entry.source}` : ""}</small></div><button type="button" className="personal-feature-save" disabled={busy || linked} onClick={() => link(entry)}>{linked ? "Vinculada" : "Vincular"}</button></article>;
          })}
          {!visible.length && !busy && <p className="personal-feature-empty">Nenhuma definição encontrada.</p>}
        </div>}
        <footer><button type="button" className="personal-feature-cancel" onClick={close}>Fechar</button></footer>
      </section>
    </div>
  );
}

function AutomaticFeatureGroup({
  title,
  features,
  onDetail,
  onCast,
}: {
  title: string;
  features: AutomaticFeatureWithUsage[];
  onDetail: (feature: AutomaticFeatureWithUsage) => void;
  onCast: (feature: AutomaticFeatureWithUsage) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section
      className={`personal-feature-group ${open ? "is-open" : "is-closed"}`}
    >
      <header>
        <button
          className="feature-group-toggle"
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <span className="feature-group-chevron" aria-hidden="true" />
          <h3>{title}</h3>
          <span>{features.length}</span>
        </button>
      </header>
      {open && (
        <div className="personal-feature-list">
          {features.map((feature) => {
            const rules =
              feature.mechanics &&
              typeof feature.mechanics === "object" &&
              !Array.isArray(feature.mechanics)
                ? (feature.mechanics as Record<string, unknown>)
                : {};
            const damage = formatDamage(rules.damageDice, rules.damageType);
            const usage = feature.usage;
            const details = [
              feature.category === "SPELL"
                ? `${feature.level || 1}º círculo`
                : null,
              damage,
              usage ? `${usage.current}/${usage.maximum} usos` : null,
              typeof rules.activation === "string" ? rules.activation : null,
              rules.alwaysPrepared ? "Sempre preparada" : null,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <article
                className="personal-feature-card"
                key={`${feature.source}-${feature.id}`}
              >
                <button
                  className="personal-feature-card-main"
                  type="button"
                  onClick={() => onDetail(feature)}
                >
                  <span className="feature-kind-icon">✦</span>
                  <span className="personal-feature-card-body">
                    <span className="personal-feature-card-heading">
                      <b>{feature.name}</b>
                      <small>
                        {feature.source}
                        {feature.acquisitionLevel
                          ? ` · nível ${feature.acquisitionLevel}`
                          : ""}
                      </small>
                    </span>
                    <span className="personal-feature-card-meta">
                      {details || "Passiva"}
                    </span>
                  </span>
                  <span className="feature-card-chevron" aria-hidden="true" />
                </button>
                {(feature.category === "SPELL" ||
                  feature.category === "CANTRIP" ||
                  usage) && (
                  <button
                    type="button"
                    className="spell-cast-quick"
                    onClick={() => onCast(feature)}
                    disabled={Boolean(usage && usage.current <= 0)}
                  >
                    {feature.category === "ABILITY" ? "Utilizar" : "Conjurar"}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function AutomaticFeatureDetail({
  feature,
  close,
  onUse,
}: {
  feature: AutomaticFeatureWithUsage;
  close: () => void;
  onUse: (feature: AutomaticFeatureWithUsage) => void;
}) {
  const rules =
    feature.mechanics &&
    typeof feature.mechanics === "object" &&
    !Array.isArray(feature.mechanics)
      ? (feature.mechanics as Record<string, unknown>)
      : {};
  const fields: Array<[string, string | null]> = [
    ["Origem", feature.source],
    [
      feature.category === "SPELL" || feature.category === "CANTRIP"
        ? "Círculo da magia"
        : "Nível de aquisição",
      feature.category === "SPELL" || feature.category === "CANTRIP"
        ? `${feature.level || 0}º círculo`
        : feature.acquisitionLevel
          ? String(feature.acquisitionLevel)
          : null,
    ],
    [
      feature.category === "SPELL" || feature.category === "CANTRIP"
        ? "Nível de aquisição"
        : "Ativação",
      feature.category === "SPELL" || feature.category === "CANTRIP"
        ? feature.acquisitionLevel
          ? String(feature.acquisitionLevel)
          : null
        : typeof rules.activation === "string"
          ? rules.activation
          : "Passiva",
    ],
    ["Dano", formatDamage(rules.damageDice, rules.damageType)],
    ["Área", typeof rules.area === "string" ? rules.area : null],
    [
      "Teste de resistência",
      typeof rules.saveAbility === "string" ? rules.saveAbility : null,
    ],
    ["Classe de dificuldade", rules.saveDc ? String(rules.saveDc) : null],
    [
      "Usos",
      feature.usage
        ? `${feature.usage.current}/${feature.usage.maximum}`
        : typeof rules.maxUses === "number"
          ? `${rules.maxUses}/${rules.maxUses}`
          : null,
    ],
    ["Recuperação", typeof rules.recovery === "string" ? rules.recovery : null],
    ["Alcance", formatRange(rules.range)],
    ["Duração", formatDuration(rules.duration)],
    ["Componentes", formatComponents(rules as unknown as Rules)],
    ["Preparação", rules.alwaysPrepared ? "Sempre preparada" : null],
    [
      "Bônus de cura",
      typeof rules.healingBonus === "string" ? `+${rules.healingBonus}` : null,
    ],
  ];
  const usable = feature.category === "ABILITY" && Boolean(feature.usage);
  return (
    <div className="personal-feature-modal-backdrop">
      <section
        className="personal-feature-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="automatic-feature-title"
      >
        <header>
          <div>
            <p className="library-rubric">
              {feature.category === "SPELL"
                ? "MAGIA"
                : feature.category === "CANTRIP"
                  ? "TRUQUE"
                  : "HABILIDADE"}
            </p>
            <h2 id="automatic-feature-title">{feature.name}</h2>
          </div>
          <button
            className="personal-feature-close"
            type="button"
            onClick={close}
          >
            ×
          </button>
        </header>
        <div className="feature-detail-body">
          <p className="feature-detail-description">{feature.description}</p>
          <div className="feature-detail-properties">
            {fields
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <span key={label}>
                  <small>{label}</small>
                  <b>{value}</b>
                </span>
              ))}
          </div>
          {typeof rules.effect === "string" && (
            <div className="feature-detail-effect">
              <small>Efeito</small>
              <p>{rules.effect}</p>
            </div>
          )}
        </div>
        <footer>
          {(feature.category === "SPELL" ||
            feature.category === "CANTRIP" ||
            usable) && (
            <button
              className="personal-feature-save"
              type="button"
              onClick={() => onUse(feature)}
              disabled={Boolean(feature.usage && feature.usage.current <= 0)}
            >
              {feature.category === "ABILITY"
                ? "Utilizar habilidade"
                : "Conjurar"}
            </button>
          )}
          <button
            className="personal-feature-cancel"
            type="button"
            onClick={close}
          >
            Fechar
          </button>
        </footer>
      </section>
    </div>
  );
}
function FeatureGroup({
  title,
  items,
  detail,
  cast,
}: {
  title: string;
  items: Assignment[];
  detail: (item: Assignment) => void;
  cast: (item: Assignment) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section
      className={`personal-feature-group ${open ? "is-open" : "is-closed"}`}
    >
      <header>
        <button
          className="feature-group-toggle"
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <span className="feature-group-chevron" aria-hidden="true" />
          <h3>{title}</h3>
          <span>{items.length}</span>
        </button>
      </header>
      {open && (
        <div className="personal-feature-list">
          {items.map((item) => (
            <article className="personal-feature-card" key={item.id}>
              <button
                className="personal-feature-card-main"
                type="button"
                onClick={() => detail(item)}
              >
                <span className="feature-kind-icon">
                  {item.catalogEntry.kind === "RESOURCE"
                    ? "◈"
                    : item.catalogEntry.kind === "SPELL"
                      ? "✧"
                      : "✦"}
                </span>
                <span className="personal-feature-card-body">
                  <span className="personal-feature-card-heading">
                    <b>{item.catalogEntry.name}</b>
                    <small>{item.catalogEntry.source}</small>
                  </span>
                  <span className="personal-feature-card-meta">
                    {item.catalogEntry.activation || "Passiva"}
                    <strong>{rulesOf(item.catalogEntry).effect}</strong>
                    {item.catalogEntry.concentration && <i>Concentração</i>}
                    {item.catalogEntry.ritual && <i>Ritual</i>}
                  </span>
                </span>
                <span className="feature-card-chevron" aria-hidden="true" />
              </button>
              {item.catalogEntry.kind === "SPELL" &&
                item.catalogEntry.level !== 0 && (
                  <button
                    type="button"
                    className={
                      item.prepared
                        ? "prepared-toggle active"
                        : "prepared-toggle"
                    }
                    aria-pressed={item.prepared}
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("feature-preparation", {
                          detail: {
                            assignmentId: item.id,
                            prepared: !item.prepared,
                          },
                        }),
                      )
                    }
                  >
                    {item.prepared ? "Preparada" : "Preparar"}
                  </button>
                )}
              <button
                type="button"
                className="personal-feature-more"
                onClick={() => detail(item)}
              >
                ···
              </button>
              {item.catalogEntry.kind === "SPELL" && (
                <button
                  type="button"
                  className="spell-cast-quick"
                  onClick={() => cast(item)}
                >
                  Conjurar
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function CastModal({
  assignment,
  slots,
  castType,
  setCastType,
  selectedSlotId,
  setSelectedSlotId,
  replaceConcentration,
  concentration,
  busy,
  error,
  close,
  cast,
  characterClass,
  summary,
}: {
  assignment: Assignment;
  slots: SpellSlot[];
  castType: "NORMAL" | "RITUAL";
  setCastType: (value: "NORMAL" | "RITUAL") => void;
  selectedSlotId: string | null;
  setSelectedSlotId: (value: string | null) => void;
  replaceConcentration: boolean;
  concentration: Concentration;
  busy: boolean;
  error: string;
  close: () => void;
  cast: () => void;
  characterClass: string | null;
  summary: SpellcastingSummary | null;
}) {
  const entry = assignment.catalogEntry;
  const rules = rulesOf(entry);
  const ritual = ritualAllowed(characterClass, entry, rules);
  const compatible = entry.level
    ? slots.filter(
        (slot) =>
          slot.current > 0 &&
          slot.level >= (entry.level || 0) &&
          (slot.pact
            ? characterClass?.toLocaleLowerCase("pt-BR").includes("brux")
            : true),
      )
    : [];
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId);
  const effect =
    selectedSlot && entry.level
      ? spellCastEffect(
          entry,
          entry.level,
          selectedSlot.level,
          summary?.modifier ?? null,
        )
      : null;
  const hasRitualChoice = ritual && entry.level !== 0;
  return (
    <div className="personal-feature-modal-backdrop">
      <section
        className="personal-feature-detail-modal spell-cast-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="spell-cast-title"
      >
        <header>
          <div>
            <p className="library-rubric">
              {entry.level === 0 ? "TRUQUE" : `MAGIA · ${entry.level}º CÍRCULO`}
            </p>
            <h2 id="spell-cast-title">{entry.name}</h2>
          </div>
          <button
            className="personal-feature-close"
            type="button"
            onClick={close}
          >
            ×
          </button>
        </header>
        <div className="feature-detail-body">
          <p className="feature-detail-description">{entry.description}</p>
          <div className="feature-detail-properties">
            <span>
              <small>Tempo</small>
              <b>
                {entry.activation || "Não informado"}
                {castType === "RITUAL" ? " + 10 minutos" : ""}
              </b>
            </span>
            <span>
              <small>Alcance</small>
              <b>{formatRange(entry.range) || "Não informado"}</b>
            </span>
            <span>
              <small>Duração</small>
              <b>{formatDuration(entry.duration) || "Instantânea"}</b>
            </span>
            <span>
              <small>Componentes</small>
              <b>{formatComponents(rules) || "Não informado"}</b>
            </span>
          </div>
          {rules.effect && (
            <div className="feature-detail-effect">
              <small>Efeito</small>
              <p>{rules.effect}</p>
            </div>
          )}
          {effect && (
            <div className="feature-detail-effect">
              <small>Efeito no espaço selecionado</small>
              <p>{effect.text}</p>
            </div>
          )}
          {rules.materialCost && (
            <p className="casting-warning">
              Componente material com custo: {rules.materialCost}
              {rules.materialConsumed === "true" ? " · consumido" : ""}.
            </p>
          )}
          <div className="cast-options">
            {hasRitualChoice && (
              <label>
                Forma de conjuração
                <select
                  value={castType}
                  onChange={(event) =>
                    setCastType(event.target.value as "NORMAL" | "RITUAL")
                  }
                >
                  <option value="NORMAL">Normal · consome espaço</option>
                  <option value="RITUAL">
                    Ritual · sem consumo, +10 minutos
                  </option>
                </select>
              </label>
            )}
            {castType === "NORMAL" && entry.level !== 0 && (
              <label>
                Espaço
                <select
                  value={selectedSlotId || ""}
                  onChange={(event) =>
                    setSelectedSlotId(event.target.value || null)
                  }
                >
                  <option value="">Selecione</option>
                  {compatible.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.pact ? "Magia de Pacto" : `${slot.level}º círculo`}{" "}
                      · {slot.current}/{slot.maximum}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {concentration && entry.concentration && (
            <p className="casting-warning">
              Substituir concentração? A concentração atual em{" "}
              <b>{concentration.spellName}</b> será encerrada ao confirmar.
            </p>
          )}
          {replaceConcentration && (
            <p className="casting-warning">
              Confirme novamente para substituir a concentração ativa.
            </p>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <footer>
          <button
            className="personal-feature-cancel"
            type="button"
            onClick={close}
            disabled={busy}
          >
            Cancelar
          </button>
          <button
            className="personal-feature-save"
            type="button"
            onClick={cast}
            disabled={
              busy ||
              (castType === "NORMAL" && entry.level !== 0 && !selectedSlotId)
            }
          >
            {busy ? "Conjurando…" : "Confirmar conjuração"}
          </button>
        </footer>
      </section>
    </div>
  );
}

function AbilityUseModal({
  feature,
  busy,
  error,
  close,
  confirm,
}: {
  feature: AutomaticFeatureWithUsage;
  busy: boolean;
  error: string;
  close: () => void;
  confirm: () => void;
}) {
  const usage = feature.usage;
  return (
    <div className="personal-feature-modal-backdrop">
      <section
        className="personal-feature-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ability-use-title"
      >
        <header>
          <div>
            <p className="library-rubric">HABILIDADE UTILIZÁVEL</p>
            <h2 id="ability-use-title">{feature.name}</h2>
          </div>
          <button
            className="personal-feature-close"
            type="button"
            onClick={close}
          >
            ×
          </button>
        </header>
        <div className="feature-detail-body">
          <p>{feature.description}</p>
          <p className="casting-warning">
            Usos disponíveis:{" "}
            <b>
              {usage ? `${usage.current}/${usage.maximum}` : "não limitado"}
            </b>
            {usage?.recoveryRule
              ? ` · Recuperação: ${String(usage.recoveryRule)}`
              : ""}
          </p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <footer>
          <button
            className="personal-feature-cancel"
            type="button"
            onClick={close}
            disabled={busy}
          >
            Cancelar
          </button>
          <button
            className="personal-feature-save"
            type="button"
            onClick={confirm}
            disabled={busy || Boolean(usage && usage.current <= 0)}
          >
            {busy ? "Utilizando…" : "Utilizar habilidade"}
          </button>
        </footer>
      </section>
    </div>
  );
}
function Detail({
  assignment,
  close,
  edit,
  remove,
}: {
  assignment: Assignment;
  close: () => void;
  edit: () => void;
  remove: () => void;
}) {
  const e = assignment.catalogEntry,
    rules = rulesOf(e),
    personal = Boolean(e.ownerCharacterId);
  return (
    <div className="personal-feature-modal-backdrop">
      <section
        className="personal-feature-detail-modal"
        role="dialog"
        aria-modal="true"
      >
        <header>
          <div>
            <p className="library-rubric">
              {e.kind === "SPELL"
                ? e.level === 0
                  ? "TRUQUE"
                  : `MAGIA · ${e.level}º CÍRCULO`
                : e.kind}
            </p>
            <h2>{e.name}</h2>
          </div>
          <button
            className="personal-feature-close"
            type="button"
            onClick={close}
          >
            ×
          </button>
        </header>
        <div className="feature-detail-body">
          <p className="feature-detail-description">{e.description}</p>
          <div className="feature-detail-properties">
            {[
              [
                "Círculo da magia",
                e.kind === "SPELL" && e.level !== 0
                  ? `${e.level}º círculo`
                  : null,
              ],
              ["Nível de aquisição", e.kind === "SPELL" ? null : null],
              ["Escola", e.school],
              ["Ativação", e.activation],
              ["Alcance", formatRange(e.range)],
              ["Duração", formatDuration(e.duration)],
              ["Componentes", formatComponents(rules)],
              ["Teste", rules.save],
              ["Efeito", rules.effect],
              ["Escalonamento", rules.scaling],
              [
                "Usos",
                e.maxUses === null
                  ? null
                  : `${assignment.currentUses ?? e.maxUses}/${e.maxUses}`,
              ],
              ["Recuperação", e.recoveryRule],
              ["Concentração", e.concentration ? "Sim" : null],
              ["Ritual", e.ritual ? "Sim" : null],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <span key={label as string}>
                  <small>{label}</small>
                  <b>{value}</b>
                </span>
              ))}
          </div>
        </div>
        <footer>
          <button
            className="personal-feature-delete-link"
            type="button"
            onClick={remove}
          >
            Remover da ficha
          </button>
          {personal && (
            <button
              className="personal-feature-save"
              type="button"
              onClick={() => {
                close();
                edit();
              }}
            >
              Editar
            </button>
          )}
          <button
            className="personal-feature-cancel"
            type="button"
            onClick={close}
          >
            Fechar
          </button>
        </footer>
      </section>
    </div>
  );
}
function RecordForm({
  draft: initial,
  editing,
  busy,
  error,
  close,
  save,
}: {
  draft: Draft;
  editing: boolean;
  busy: boolean;
  error: string;
  close: () => void;
  save: (draft: Draft) => Promise<void>;
}) {
  const [draft, setDraft] = useState(initial);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const magic = draft.mode === "CANTRIP" || draft.mode === "SPELL";
  const uses =
    draft.mode === "RESOURCE" ||
    (draft.mode === "ABILITY" && draft.limitedUses);
  return (
    <div className="personal-feature-modal-backdrop">
      <section
        className="personal-feature-modal"
        role="dialog"
        aria-modal="true"
      >
        <header className="personal-feature-modal-head">
          <h2>{editing ? "Editar registro" : "Adicionar à ficha"}</h2>
          <button
            className="personal-feature-close"
            type="button"
            onClick={close}
          >
            ×
          </button>
        </header>
        <div className="personal-feature-types">
          {(["ABILITY", "CANTRIP", "SPELL", "RESOURCE"] as Mode[]).map(
            (mode) => (
              <button
                type="button"
                disabled={editing}
                className={draft.mode === mode ? "active" : ""}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    mode,
                    activation:
                      mode === "CANTRIP" || mode === "SPELL"
                        ? current.activation === "Passiva"
                          ? "1 ação"
                          : current.activation
                        : mode === "ABILITY"
                          ? current.activation === "1 ação"
                            ? "Passiva"
                            : current.activation
                          : "",
                  }))
                }
                key={mode}
              >
                {mode === "ABILITY"
                  ? "Habilidade"
                  : mode === "CANTRIP"
                    ? "Truque"
                    : mode === "SPELL"
                      ? "Magia"
                      : "Recurso"}
              </button>
            ),
          )}
        </div>
        <div className="personal-feature-form">
          <label className="wide">
            Nome
            <input
              autoFocus
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </label>
          <label className={draft.mode === "RESOURCE" ? "wide" : ""}>
            Origem
            <input
              value={draft.source}
              onChange={(e) => set("source", e.target.value)}
            />
          </label>
          {draft.mode === "ABILITY" && (
            <label>
              Ativação
              <select
                value={draft.activation}
                onChange={(e) => set("activation", e.target.value)}
              >
                <option>Passiva</option>
                <option>Ação</option>
                <option>Ação bônus</option>
                <option>Reação</option>
                <option>Especial</option>
                <option value="">Sem ativação aplicável</option>
              </select>
            </label>
          )}
          {magic && (
            <>
              <label>
                Tempo de conjuração
                <select
                  value={draft.activation}
                  onChange={(e) => set("activation", e.target.value)}
                >
                  <option>1 ação</option>
                  <option>1 ação bônus</option>
                  <option>1 reação</option>
                  <option>1 minuto</option>
                  <option>10 minutos</option>
                  <option>1 hora</option>
                  <option value="Personalizado">Personalizado</option>
                </select>
              </label>
              {draft.activation === "Personalizado" && (
                <label>
                  <span>Tempo personalizado</span>
                  <input
                    value={draft.duration}
                    onChange={(e) => set("duration", e.target.value)}
                  />
                </label>
              )}
              <label>
                Escola
                <select
                  value={draft.school}
                  onChange={(e) => set("school", e.target.value)}
                >
                  <option value="">Personalizada / não informada</option>
                  <option>Abjuração</option>
                  <option>Adivinhação</option>
                  <option>Conjuração</option>
                  <option>Encantamento</option>
                  <option>Evocação</option>
                  <option>Ilusão</option>
                  <option>Necromancia</option>
                  <option>Transmutação</option>
                </select>
              </label>
              {draft.mode === "SPELL" && (
                <label>
                  Nível
                  <select
                    value={draft.level}
                    onChange={(e) => set("level", Number(e.target.value))}
                  >
                    {Array.from({ length: 9 }, (_, i) => (
                      <option value={i + 1} key={i}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Alcance
                <input
                  value={draft.range}
                  onChange={(e) => set("range", e.target.value)}
                />
              </label>
              <label>
                Duração
                <input
                  value={draft.duration}
                  onChange={(e) => set("duration", e.target.value)}
                />
              </label>
              <fieldset className="wide spell-components">
                <legend>Componentes</legend>
                <div className="personal-feature-toggles">
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.verbal}
                      onChange={(e) => set("verbal", e.target.checked)}
                    />{" "}
                    Verbal (V)
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.somatic}
                      onChange={(e) => set("somatic", e.target.checked)}
                    />{" "}
                    Somático (S)
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.material}
                      onChange={(e) => set("material", e.target.checked)}
                    />{" "}
                    Material (M)
                  </label>
                </div>
                {draft.material && (
                  <div className="material-fields">
                    <label>
                      Descrição
                      <input
                        value={draft.materialDescription}
                        onChange={(e) =>
                          set("materialDescription", e.target.value)
                        }
                      />
                    </label>
                    <label>
                      Custo opcional
                      <input
                        value={draft.materialCost}
                        onChange={(e) => set("materialCost", e.target.value)}
                      />
                    </label>
                    <label className="filter-check">
                      <input
                        type="checkbox"
                        checked={draft.materialConsumed}
                        onChange={(e) =>
                          set("materialConsumed", e.target.checked)
                        }
                      />{" "}
                      Consumido na conjuração
                    </label>
                  </div>
                )}
              </fieldset>
              {draft.activation === "1 reação" && (
                <label className="wide">
                  Condição de disparo
                  <input
                    value={draft.reactionTrigger}
                    onChange={(e) => set("reactionTrigger", e.target.value)}
                  />
                </label>
              )}
              <label>
                Teste / ataque
                <input
                  value={draft.save}
                  onChange={(e) => set("save", e.target.value)}
                />
              </label>
            </>
          )}
          {draft.mode === "ABILITY" && (
            <label className="wide filter-check">
              <input
                type="checkbox"
                checked={draft.limitedUses}
                onChange={(e) => set("limitedUses", e.target.checked)}
              />{" "}
              Possui usos limitados
            </label>
          )}
          {uses && (
            <>
              <label>
                Usos máximos
                <input
                  inputMode="numeric"
                  value={draft.maxUses}
                  onChange={(e) => set("maxUses", e.target.value)}
                />
              </label>
              <label>
                Usos atuais
                <input
                  inputMode="numeric"
                  value={draft.currentUses}
                  onChange={(e) => set("currentUses", e.target.value)}
                />
              </label>
              <label className="wide">
                Recuperação
                <select
                  value={draft.recoveryRule}
                  onChange={(e) => set("recoveryRule", e.target.value)}
                >
                  <option value="">Não definida</option>
                  <option>Descanso curto</option>
                  <option>Descanso longo</option>
                  <option>Recuperação especial</option>
                  <option>Recuperação manual</option>
                </select>
              </label>
            </>
          )}
          <label className="wide">
            Descrição
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
          {draft.mode !== "RESOURCE" && (
            <label className="wide">
              Efeito mecânico
              <textarea
                rows={2}
                value={draft.effect}
                onChange={(e) => set("effect", e.target.value)}
              />
            </label>
          )}
          {magic && (
            <>
              <label className="wide">
                {draft.mode === "CANTRIP"
                  ? "Escalonamento por nível do personagem"
                  : "Escalonamento por espaço superior"}
                <textarea
                  rows={2}
                  value={draft.scaling}
                  onChange={(e) => set("scaling", e.target.value)}
                />
              </label>
              <div className="personal-feature-toggles">
                <label>
                  <input
                    type="checkbox"
                    checked={draft.concentration}
                    onChange={(e) => set("concentration", e.target.checked)}
                  />{" "}
                  Concentração
                </label>
                {draft.mode === "SPELL" && (
                  <>
                    <label>
                      <input
                        type="checkbox"
                        checked={draft.ritual}
                        onChange={(e) => set("ritual", e.target.checked)}
                      />{" "}
                      Ritual
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={draft.prepared}
                        onChange={(e) => set("prepared", e.target.checked)}
                      />{" "}
                      Preparada
                    </label>
                  </>
                )}
              </div>
            </>
          )}
        </div>
        {error && <p className="form-error">{error}</p>}
        <footer className="personal-feature-modal-actions">
          <button
            className="personal-feature-cancel"
            type="button"
            onClick={close}
          >
            Cancelar
          </button>
          <button
            className="personal-feature-save"
            type="button"
            disabled={busy}
            onClick={() => void save(draft)}
          >
            {busy
              ? "Salvando…"
              : editing
                ? "Salvar alterações"
                : "Criar registro"}
          </button>
        </footer>
      </section>
    </div>
  );
}
function Confirm({
  target,
  busy,
  close,
  remove,
}: {
  target: Assignment;
  busy: boolean;
  close: () => void;
  remove: () => Promise<void>;
}) {
  const personal = Boolean(target.catalogEntry.ownerCharacterId);
  return (
    <div className="personal-feature-modal-backdrop">
      <section className="personal-feature-remove-modal" role="alertdialog">
        <p className="library-rubric">REMOVER DA FICHA</p>
        <h2>Remover {target.catalogEntry.name}?</h2>
        <p>
          {personal
            ? "Este registro pessoal e seu vínculo serão removidos da ficha."
            : "A definição da biblioteca será preservada; somente o vínculo desta ficha será removido."}
        </p>
        <div className="personal-feature-remove-actions">
          <button
            className="personal-feature-keep"
            type="button"
            onClick={close}
          >
            Voltar
          </button>
          <button
            className="personal-feature-delete"
            type="button"
            disabled={busy}
            onClick={() => void remove()}
          >
            Remover registro
          </button>
        </div>
      </section>
    </div>
  );
}
