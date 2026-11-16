"use client";
import { useEffect, useMemo, useState } from "react";
import { normalizeSpellSlots, ritualAllowed } from "@/lib/spellcasting-engine";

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
type SpellSlot = { id: string; kind: string; level: number; current: number; maximum: number; pact: boolean };
type Concentration = { id: string; spellName: string; startedAt: string } | null;
type SpellcastingSummary = { ability: string | null; modifier: number | null; proficiencyBonus: number; saveDc: number | null; attackBonus: number | null; preparedLimit: number | null };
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
}: {
  campaignId: string;
  characterId: string;
  characterClass: string | null;
  initialAssignments: Assignment[];
  initialResources: Resource[];
}) {
  const [assignments, setAssignments] = useState(initialAssignments),
    [query, setQuery] = useState(""),
    [mode, setMode] = useState<"ALL" | Mode>("ALL"),
    [draft, setDraft] = useState<Draft | null>(null),
    [editing, setEditing] = useState<Assignment | null>(null),
    [detail, setDetail] = useState<Assignment | null>(null),
    [removeTarget, setRemoveTarget] = useState<Assignment | null>(null),
    [library, setLibrary] = useState<Entry[] | null>(null),
    [libraryQuery, setLibraryQuery] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [operationError, setOperationError] = useState(""),
    [spellSlots, setSpellSlots] = useState<SpellSlot[]>(normalizeSpellSlots(initialResources)),
    [summary, setSummary] = useState<SpellcastingSummary | null>(null),
    [concentration, setConcentration] = useState<Concentration>(null),
    [castTarget, setCastTarget] = useState<Assignment | null>(null),
    [castType, setCastType] = useState<"NORMAL" | "RITUAL">("NORMAL"),
    [selectedSlotId, setSelectedSlotId] = useState<string | null>(null),
    [replaceConcentration, setReplaceConcentration] = useState(false);
  const spells = assignments.filter(
    (item) => item.catalogEntry.kind === "SPELL",
  );
  const slots = initialResources
    .filter((item) => item.kind.startsWith("SPELL_SLOT_"))
    .sort((a, b) => resourceLevel(a.kind) - resourceLevel(b.kind));
  async function refreshSpellcasting() {
    const response = await fetch(`/api/spellcasting?campaignId=${campaignId}&characterId=${characterId}`, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    setSpellSlots(result.slots); setSummary(result.summary); setConcentration(result.concentration); window.dispatchEvent(new CustomEvent("character-concentration-changed", { detail: result.concentration }));
  }
  useEffect(() => { void refreshSpellcasting().catch((reason) => setError(reason instanceof Error ? reason.message : "Não foi possível carregar a conjuração.")); }, [campaignId, characterId]);
  useEffect(() => { const onRest = () => { void refreshSpellcasting().catch((reason) => setError(reason instanceof Error ? reason.message : "Não foi possível atualizar a conjuração após o descanso.")); }; window.addEventListener("character-rest-updated", onRest); return () => window.removeEventListener("character-rest-updated", onRest); }, [campaignId, characterId]);
  function openCast(assignment: Assignment) {
    const first = assignment.catalogEntry.level ? spellSlots.find((slot) => !slot.pact && slot.level >= (assignment.catalogEntry.level || 0) && slot.current > 0) : undefined;
    setOperationError(""); setCastTarget(assignment); setCastType("NORMAL"); setSelectedSlotId(first?.id || null); setReplaceConcentration(false);
  }
  async function adjustSlot(slot: SpellSlot, current: number) {
    const previous = spellSlots; setSpellSlots((items) => items.map((item) => item.id === slot.id ? { ...item, current } : item));
    try { const response = await fetch("/api/spellcasting", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId, characterId, resourceId: slot.id, current }) }); if (!response.ok) throw new Error((await response.json()).error); }
    catch (reason) { setSpellSlots(previous); setError(reason instanceof Error ? reason.message : "Não foi possível ajustar os espaços."); }
  }
  async function cast() {
    if (!castTarget) return; setBusy(true); setOperationError("");
    try {
      const response = await fetch("/api/spellcasting", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId, characterId, assignmentId: castTarget.id, slotId: castType === "NORMAL" ? selectedSlotId : null, castType, replaceConcentration, idempotencyKey: `${castTarget.id}-${Date.now()}-${Math.random().toString(36).slice(2)}` }) });
      const result = await response.json();
      if (response.status === 409) { setOperationError(result.error || "Confirme a substituição da concentração ativa."); setReplaceConcentration(true); return; }
      if (!response.ok) throw new Error(result.error || "Não foi possível executar a conjuração.");
      setCastTarget(null); setReplaceConcentration(false); setOperationError("");
      try { await refreshSpellcasting(); } catch { setError("Conjuração registrada, mas não foi possível atualizar a ficha. Recarregue a página."); }
    } catch (reason) { setOperationError(reason instanceof Error ? reason.message : "Não foi possível executar a conjuração."); }
    finally { setBusy(false); }
  }
  async function endConcentration() {
    setBusy(true);
    try { const response = await fetch("/api/spellcasting", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId, characterId }) }); if (!response.ok) throw new Error("Não foi possível encerrar a concentração."); setConcentration(null); window.dispatchEvent(new CustomEvent("character-concentration-changed", { detail: null })); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível encerrar a concentração."); }
    finally { setBusy(false); }
  }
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
        setLibrary(null);
        setCastTarget(null);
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
        setAssignments((current) =>
          current.map((item) =>
            item.id === assignment.id
              ? { ...item, prepared: detail.prepared }
              : item,
          ),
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
      components: [value.verbal && "V", value.somatic && "S", value.material && "M"].filter(Boolean).join(", ") + (value.material && value.materialDescription.trim() ? ` (${value.materialDescription.trim()})` : ""),
      componentVerbal: String(value.verbal),
      componentSomatic: String(value.somatic),
      componentMaterial: String(value.material),
      materialDescription: value.material ? value.materialDescription.trim() : "",
      materialCost: value.material ? value.materialCost.trim() : "",
      materialConsumed: String(value.material && value.materialConsumed),
      reactionTrigger: value.activation === "1 reação" ? value.reactionTrigger.trim() : "",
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
      setAssignments((current) =>
        editing
          ? current.map((item) =>
              item.id === editing.id ? result.assignment : item,
            )
          : [...current, result.assignment],
      );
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
  async function link(entry: Entry) {
    setBusy(true);
    try {
      const response = await fetch("/api/feature-assignment", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId,
          characterId,
          catalogEntryId: entry.id,
        }),
      });
      if (!response.ok)
        throw new Error("Não foi possível vincular o registro.");
      const result = await response.json();
      setAssignments((current) =>
        current.some((item) => item.catalogEntry.id === entry.id)
          ? current
          : [...current, { ...result.assignment, catalogEntry: entry }],
      );
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Não foi possível vincular.",
      );
    } finally {
      setBusy(false);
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
      setAssignments((current) =>
        current.filter((item) => item.id !== removeTarget.id),
      );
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
  async function openLibrary() {
    setError("");
    setLibrary([]);
    try {
      const response = await fetch(
        `/api/feature-catalog?campaignId=${campaignId}&scope=library`,
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setLibrary(result.entries);
    } catch (reason) {
      setLibrary(null);
      setError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível abrir a biblioteca.",
      );
    }
  }
  return (
    <section
      className="personal-features"
      aria-labelledby="personal-features-title"
    >
      <header className="personal-features-hero">
        <h2 id="personal-features-title">Habilidades & magia</h2>
        <div className="feature-header-actions">
          <button
            type="button"
            className="personal-feature-library"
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
            {concentration && <span className="concentration-indicator">Concentração: {concentration.spellName} <button type="button" onClick={() => void endConcentration()} disabled={busy}>Encerrar</button></span>}
          </div>
          {summary && <div className="spellcasting-stats"><span><small>Atributo</small><b>{summary.ability || "—"}</b></span><span><small>Modificador</small><b>{summary.modifier === null ? "—" : `${summary.modifier >= 0 ? "+" : ""}${summary.modifier}`}</b></span><span><small>CD</small><b>{summary.saveDc || "—"}</b></span><span><small>Ataque mágico</small><b>{summary.attackBonus === null ? "—" : `+${summary.attackBonus}`}</b></span><span><small>Preparadas</small><b>{summary.preparedLimit ?? "—"}</b></span></div>}
          <div className="spell-slots">
            {spellSlots.map((slot) => (
              <span key={slot.id}>
                <b>{slot.pact ? "Pacto" : `${slot.level}º nível`}</b>
                {Array.from({ length: slot.maximum }, (_, index) => (
                  <button
                    type="button"
                    aria-label={`${slot.pact ? "Pacto" : `${slot.level}º nível`} espaço ${index + 1}`}
                    className={`slot ${index < slot.current ? "available" : "spent"}`}
                    onClick={() => void adjustSlot(slot, index < slot.current ? index : index + 1)}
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
            .filter(
              (value) =>
                value === "ALL" ||
                assignments.some((item) =>
                  value === "CANTRIP"
                    ? item.catalogEntry.kind === "SPELL" &&
                      item.catalogEntry.level === 0
                    : value === "SPELL"
                      ? item.catalogEntry.kind === "SPELL" &&
                        item.catalogEntry.level !== 0
                      : item.catalogEntry.kind === value,
                ),
            )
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
      {groups.length ? (
        <div className="personal-feature-groups">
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
      {library !== null && (
        <Library
          entries={library}
          query={libraryQuery}
          setQuery={setLibraryQuery}
          assignments={assignments}
          busy={busy}
          close={() => setLibrary(null)}
          link={link}
        />
      )}
      {castTarget && <CastModal assignment={castTarget} slots={spellSlots} castType={castType} setCastType={setCastType} selectedSlotId={selectedSlotId} setSelectedSlotId={setSelectedSlotId} replaceConcentration={replaceConcentration} concentration={concentration} busy={busy} error={operationError} close={() => { setOperationError(""); setCastTarget(null); setReplaceConcentration(false); }} cast={() => void cast()} characterClass={characterClass} />}
    </section>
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
    <section className="personal-feature-group">
      <header>
        <button
          className="feature-group-toggle"
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <span>{open ? "⌄" : "›"}</span>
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
              {item.catalogEntry.kind === "SPELL" && <button type="button" className="spell-cast-quick" onClick={() => cast(item)}>Conjurar</button>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function CastModal({ assignment, slots, castType, setCastType, selectedSlotId, setSelectedSlotId, replaceConcentration, concentration, busy, error, close, cast, characterClass }: { assignment: Assignment; slots: SpellSlot[]; castType: "NORMAL" | "RITUAL"; setCastType: (value: "NORMAL" | "RITUAL") => void; selectedSlotId: string | null; setSelectedSlotId: (value: string | null) => void; replaceConcentration: boolean; concentration: Concentration; busy: boolean; error: string; close: () => void; cast: () => void; characterClass: string | null }) {
  const entry = assignment.catalogEntry;
  const rules = rulesOf(entry);
  const ritual = ritualAllowed(characterClass, entry, rules);
  const compatible = entry.level ? slots.filter((slot) => slot.current > 0 && slot.level >= (entry.level || 0) && (slot.pact ? characterClass?.toLocaleLowerCase("pt-BR").includes("brux") : true)) : [];
  return <div className="personal-feature-modal-backdrop"><section className="personal-feature-detail-modal spell-cast-modal" role="dialog" aria-modal="true" aria-labelledby="spell-cast-title"><header><div><p className="library-rubric">{entry.level === 0 ? "TRUQUE" : `MAGIA · NÍVEL ${entry.level}`}</p><h2 id="spell-cast-title">{entry.name}</h2><small>{entry.school || "Conjuração"}</small></div><button className="personal-feature-close" type="button" onClick={close}>×</button></header><div className="feature-detail-body"><p className="feature-detail-description">{entry.description}</p><div className="feature-detail-properties"><span><small>Tempo</small><b>{entry.activation || "Não informado"}{castType === "RITUAL" ? " + 10 minutos" : ""}</b></span><span><small>Alcance</small><b>{entry.range || "Não informado"}</b></span><span><small>Duração</small><b>{entry.duration || "Instantânea"}</b></span><span><small>Componentes</small><b>{rules.components || "Não informado"}</b></span></div>{rules.effect && <div className="feature-detail-effect"><small>Efeito</small><p>{rules.effect}</p></div>}{rules.materialCost && <p className="casting-warning">Componente material com custo: {rules.materialCost}{rules.materialConsumed === "true" ? " · consumido" : ""}.</p>}<div className="cast-options"><label>Forma de conjuração<select value={castType} onChange={(event) => setCastType(event.target.value as "NORMAL" | "RITUAL")}><option value="NORMAL">Normal{entry.level ? " · consome espaço" : ""}</option>{ritual && entry.level !== 0 && <option value="RITUAL">Ritual · sem consumo, +10 minutos</option>}</select></label>{castType === "NORMAL" && entry.level !== 0 && <label>Espaço<select value={selectedSlotId || ""} onChange={(event) => setSelectedSlotId(event.target.value || null)}><option value="">Selecione</option>{compatible.map((slot) => <option key={slot.id} value={slot.id}>{slot.pact ? "Magia de Pacto" : `${slot.level}º nível`} · {slot.current}/{slot.maximum}</option>)}</select></label>}</div>{concentration && entry.concentration && <p className="casting-warning">Substituir concentração? A concentração atual em <b>{concentration.spellName}</b> será encerrada ao confirmar.</p>}{replaceConcentration && <p className="casting-warning">Confirme novamente para substituir a concentração ativa.</p>}{error && <p className="form-error" role="alert">{error}</p>}</div><footer><button className="personal-feature-cancel" type="button" onClick={close} disabled={busy}>Cancelar</button><button className="personal-feature-save" type="button" onClick={cast} disabled={busy || (castType === "NORMAL" && entry.level !== 0 && !selectedSlotId)}>{busy ? "Conjurando…" : "Confirmar conjuração"}</button></footer></section></div>;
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
                  : `MAGIA · NÍVEL ${e.level}`
                : e.kind}
            </p>
            <h2>{e.name}</h2>
            <small>{e.source}</small>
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
              ["Escola", e.school],
              ["Ativação", e.activation],
              ["Alcance", e.range],
              ["Duração", e.duration],
              ["Componentes", rules.components],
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
                onClick={() => setDraft((current) => ({ ...current, mode, activation: mode === "CANTRIP" || mode === "SPELL" ? (current.activation === "Passiva" ? "1 ação" : current.activation) : mode === "ABILITY" ? (current.activation === "1 ação" ? "Passiva" : current.activation) : "" }))}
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
                <select value={draft.activation} onChange={(e) => set("activation", e.target.value)}>
                  <option>1 ação</option><option>1 ação bônus</option><option>1 reação</option><option>1 minuto</option><option>10 minutos</option><option>1 hora</option><option value="Personalizado">Personalizado</option>
                </select>
              </label>
              {draft.activation === "Personalizado" && <label><span>Tempo personalizado</span><input value={draft.duration} onChange={(e) => set("duration", e.target.value)} /></label>}
              <label>
                Escola
                <select value={draft.school} onChange={(e) => set("school", e.target.value)}><option value="">Personalizada / não informada</option><option>Abjuração</option><option>Adivinhação</option><option>Conjuração</option><option>Encantamento</option><option>Evocação</option><option>Ilusão</option><option>Necromancia</option><option>Transmutação</option></select>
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
              <fieldset className="wide spell-components"><legend>Componentes</legend><div className="personal-feature-toggles"><label><input type="checkbox" checked={draft.verbal} onChange={(e) => set("verbal", e.target.checked)} /> Verbal (V)</label><label><input type="checkbox" checked={draft.somatic} onChange={(e) => set("somatic", e.target.checked)} /> Somático (S)</label><label><input type="checkbox" checked={draft.material} onChange={(e) => set("material", e.target.checked)} /> Material (M)</label></div>{draft.material && <div className="material-fields"><label>Descrição<input value={draft.materialDescription} onChange={(e) => set("materialDescription", e.target.value)} /></label><label>Custo opcional<input value={draft.materialCost} onChange={(e) => set("materialCost", e.target.value)} /></label><label className="filter-check"><input type="checkbox" checked={draft.materialConsumed} onChange={(e) => set("materialConsumed", e.target.checked)} /> Consumido na conjuração</label></div>}</fieldset>
              {draft.activation === "1 reação" && <label className="wide">Condição de disparo<input value={draft.reactionTrigger} onChange={(e) => set("reactionTrigger", e.target.value)} /></label>}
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
                <select value={draft.recoveryRule} onChange={(e) => set("recoveryRule", e.target.value)}><option value="">Não definida</option><option>Descanso curto</option><option>Descanso longo</option><option>Recuperação especial</option><option>Recuperação manual</option></select>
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
          {draft.mode !== "RESOURCE" && <label className="wide">
            Efeito mecânico
            <textarea
              rows={2}
              value={draft.effect}
              onChange={(e) => set("effect", e.target.value)}
            />
          </label>}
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
function Library({
  entries,
  query,
  setQuery,
  assignments,
  busy,
  close,
  link,
}: {
  entries: Entry[];
  query: string;
  setQuery: (value: string) => void;
  assignments: Assignment[];
  busy: boolean;
  close: () => void;
  link: (entry: Entry) => Promise<void>;
}) {
  const visible = entries.filter((entry) =>
    entry.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="personal-feature-modal-backdrop">
      <section
        className="personal-feature-detail-modal library-picker"
        role="dialog"
        aria-modal="true"
      >
        <header>
          <div>
            <p className="library-rubric">CATÁLOGO DA CAMPANHA</p>
            <h2>Adicionar da biblioteca</h2>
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
          <label className="personal-feature-search">
            <span>⌕</span>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome"
            />
          </label>
          {visible.length ? (
            visible.map((entry) => (
              <article className="library-picker-row" key={entry.id}>
                <div>
                  <b>{entry.name}</b>
                  <small>
                    {entry.kind === "SPELL"
                      ? entry.level === 0
                        ? "Truque"
                        : `Magia · nível ${entry.level}`
                      : entry.kind}
                  </small>
                </div>
                <button
                  className="personal-feature-save"
                  type="button"
                  disabled={
                    busy ||
                    assignments.some(
                      (item) => item.catalogEntry.id === entry.id,
                    )
                  }
                  onClick={() => void link(entry)}
                >
                  {assignments.some((item) => item.catalogEntry.id === entry.id)
                    ? "Já vinculada"
                    : "Adicionar"}
                </button>
              </article>
            ))
          ) : (
            <p>Nenhuma entrada disponível.</p>
          )}
        </div>
        <footer>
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
