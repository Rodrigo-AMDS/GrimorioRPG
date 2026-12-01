"use client";

import { useMemo, useState } from "react";

type Kind = "ABILITY" | "SPELL" | "RESOURCE";
type Sort = "name" | "level" | "kind";
type Rules = Record<string, string>;
type Entry = {
  id: string;
  ownerCharacterId: string | null;
  ownerCharacterName?: string | null;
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
  tags: string[];
  rules: Rules;
  assignmentCount: number;
};
type Draft = {
  kind: Kind; name: string; description: string; source: string; level: number | null; school: string; activation: string; range: string; duration: string;
  concentration: boolean; ritual: boolean; maxUses: number | null; recoveryRule: string; tags: string[]; rules: Rules;
};

const labels: Record<Kind, string> = { ABILITY: "Habilidade", SPELL: "Magia", RESOURCE: "Recurso" };
const schools = ["Abjuração", "Adivinhação", "Conjuração", "Encantamento", "Evocação", "Ilusão", "Necromancia", "Transmutação"];
const recoveryOptions = [["", "Não se aplica"], ["short", "Descanso curto"], ["long", "Descanso longo"], ["short_or_long", "Descanso curto ou longo"], ["custom", "Personalizada"]] as const;
const emptyDraft = (): Draft => ({ kind: "ABILITY", name: "", description: "", source: "", level: null, school: "", activation: "", range: "", duration: "", concentration: false, ritual: false, maxUses: null, recoveryRule: "", tags: [], rules: {} });
const draftOf = (entry: Entry): Draft => ({ kind: entry.kind, name: entry.name, description: entry.description || "", source: entry.source || "", level: entry.level, school: entry.school || "", activation: entry.activation || "", range: entry.range || "", duration: entry.duration || "", concentration: entry.concentration, ritual: entry.ritual, maxUses: entry.maxUses, recoveryRule: entry.recoveryRule || "", tags: [...entry.tags], rules: { ...entry.rules } });
const ruleValue = (draft: Draft, key: string) => draft.rules[key] || "";
const updateRuleValue = (draft: Draft, key: string, value: string) => {
  const rules = { ...draft.rules };
  if (value) rules[key] = value;
  else delete rules[key];
  return rules;
};

export function FeatureCatalogAdmin({ campaignId, initialEntries }: { campaignId: string; initialEntries: Entry[] }) {
  const [entries, setEntries] = useState(initialEntries);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind | "ALL">("ALL");
  const [level, setLevel] = useState("ALL");
  const [sort, setSort] = useState<Sort>("name");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [detail, setDetail] = useState<Entry | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const visible = useMemo(() => entries.filter((entry) => {
    const text = `${entry.name} ${entry.description || ""} ${entry.source || ""}`.toLocaleLowerCase("pt-BR");
    return (kind === "ALL" || entry.kind === kind) && (level === "ALL" || String(entry.level ?? "") === level) && text.includes(query.toLocaleLowerCase("pt-BR"));
  }).sort((a, b) => sort === "name" ? a.name.localeCompare(b.name, "pt-BR") : sort === "kind" ? labels[a.kind].localeCompare(labels[b.kind], "pt-BR") || a.name.localeCompare(b.name, "pt-BR") : (a.level ?? 99) - (b.level ?? 99) || a.name.localeCompare(b.name, "pt-BR")), [entries, kind, level, query, sort]);
  const levels = [...new Set(entries.map((entry) => entry.level).filter((item): item is number => item !== null))].sort((a, b) => a - b);

  function openNew() { setError(""); setEditing(null); setDraft(emptyDraft()); }
  function openEdit(entry: Entry) { setError(""); setDetail(null); setEditing(entry); setDraft(draftOf(entry)); }
  async function save() {
    if (!draft || !draft.name.trim()) { setError("Informe o nome da definição."); return; }
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/feature-catalog", { method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...draft, entryId: editing?.id, campaignId, name: draft.name.trim(), description: draft.description.trim() || null, source: draft.source.trim() || null, school: draft.school.trim() || null, activation: draft.activation.trim() || null, range: draft.range.trim() || null, duration: draft.duration.trim() || null, recoveryRule: draft.recoveryRule.trim() || null, rules: Object.fromEntries(Object.entries(draft.rules).filter(([, value]) => value.trim())) }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Não foi possível salvar a definição.");
      setEntries((current) => editing ? current.map((entry) => entry.id === body.entry.id ? body.entry : entry) : [...current, body.entry]);
      setDraft(null); setEditing(null);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível salvar a definição."); } finally { setBusy(false); }
  }
  async function remove(entry: Entry) {
    if (entry.assignmentCount > 0) { setError("Esta definição está vinculada a personagens e não pode ser excluída."); return; }
    if (!window.confirm(`Excluir a definição ${entry.name}?`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/feature-catalog", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId, entryId: entry.id }) });
      const body = await response.json(); if (!response.ok) throw new Error(body.error || "Não foi possível excluir a definição.");
      setEntries((current) => current.filter((item) => item.id !== entry.id)); setDetail(null);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível excluir a definição."); } finally { setBusy(false); }
  }

  return <section className="feature-library" aria-labelledby="feature-library-title">
    <header className="feature-library-heading"><div><h1 id="feature-library-title">Habilidades</h1><p>Biblioteca de magias, talentos e habilidades da campanha.</p></div><div className="feature-library-heading-actions"><span className="feature-library-count">{entries.length} {entries.length === 1 ? "definição" : "definições"}</span><button className="feature-library-primary" type="button" onClick={openNew}>+ Nova habilidade</button></div></header>
    <div className="feature-library-toolbar"><label className="feature-library-search"><span>⌕</span><input aria-label="Pesquisar habilidades" placeholder="Pesquisar por nome ou descrição" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select aria-label="Filtrar tipo" value={kind} onChange={(event) => setKind(event.target.value as Kind | "ALL")}><option value="ALL">Todos os tipos</option><option value="SPELL">Magias</option><option value="ABILITY">Habilidades de classe</option><option value="RESOURCE">Recursos</option></select><select aria-label="Filtrar nível" value={level} onChange={(event) => setLevel(event.target.value)}><option value="ALL">Todos os níveis</option>{levels.map((item) => <option value={item} key={item}>{item === 0 ? "Truques" : `Nível ${item}`}</option>)}</select><select aria-label="Ordenar catálogo" value={sort} onChange={(event) => setSort(event.target.value as Sort)}><option value="name">Ordenar: nome</option><option value="level">Ordenar: nível</option><option value="kind">Ordenar: categoria</option></select><div className="feature-library-view" aria-label="Visualização"><button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>▦</button><button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>☷</button></div></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {!visible.length ? <div className="feature-library-empty"><span>✦</span><h3>Nenhuma definição encontrada</h3><p>Ajuste os filtros ou crie a primeira habilidade compartilhada.</p></div> : <div className={`feature-library-results feature-library-results--${view}`}>{visible.map((entry) => <article className={`feature-library-card ${entry.ownerCharacterId ? "feature-library-card--legacy" : ""}`} key={entry.id}><button type="button" className="feature-library-card-main" onClick={() => setDetail(entry)}><span className={`feature-library-icon feature-library-icon--${entry.kind.toLowerCase()}`}>{entry.kind === "SPELL" ? "✧" : entry.kind === "RESOURCE" ? "◈" : "✦"}</span><span className="feature-library-card-content"><span className="feature-library-card-meta">{labels[entry.kind]}{entry.level !== null ? ` · ${entry.level === 0 ? "Truque" : `Nível ${entry.level}`}` : ""}{entry.school ? ` · ${entry.school}` : ""}</span><strong>{entry.name}</strong><span className="feature-library-card-description">{entry.description || "Sem descrição."}</span><small>{[entry.school, entry.activation, entry.range, entry.duration, entry.source].filter(Boolean).join(" · ")}</small></span></button><div className="feature-library-card-actions"><span>{entry.assignmentCount} {entry.assignmentCount === 1 ? "ficha" : "fichas"}</span><button type="button" className="feature-library-more" aria-label={`Abrir ações de ${entry.name}`} onClick={() => setDetail(entry)}>···</button></div></article>)}</div>}
    {draft && <CatalogForm draft={draft} editing={Boolean(editing)} busy={busy} error={error} setDraft={setDraft} close={() => { setDraft(null); setEditing(null); setError(""); }} save={() => void save()} />}
    {detail && <CatalogDetail entry={detail} close={() => setDetail(null)} edit={() => openEdit(detail)} remove={() => void remove(detail)} busy={busy} />}
  </section>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <fieldset className="feature-library-form-section"><legend>{title}</legend><div className="feature-library-form-section-grid">{children}</div></fieldset>; }
function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) { return <label className={wide ? "feature-library-field-wide" : undefined}>{label}{children}</label>; }
function TextInput({ value, onChange, placeholder, type = "text", min, max }: { value: string; onChange: (value: string) => void; placeholder?: string; type?: string; min?: number; max?: number }) { return <input type={type} min={min} max={max} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />; }

function CatalogForm({ draft, editing, busy, error, setDraft, close, save }: { draft: Draft; editing: boolean; busy: boolean; error: string; setDraft: (draft: Draft) => void; close: () => void; save: () => void }) {
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft({ ...draft, [key]: value });
  const updateRule = (key: string, value: string) => update("rules", updateRuleValue(draft, key, value));
  const changeKind = (value: Kind) => {
    if (value === draft.kind) return;
    const hasTypeData = draft.kind === "SPELL"
      ? [draft.level, draft.school, draft.range, draft.duration, draft.concentration, draft.ritual, ruleValue(draft, "componentVerbal"), ruleValue(draft, "componentSomatic"), ruleValue(draft, "componentMaterial"), ruleValue(draft, "classes")].some(Boolean)
      : [draft.activation, draft.maxUses, draft.recoveryRule, ruleValue(draft, "usageCondition"), ruleValue(draft, "requirements"), ruleValue(draft, "effect")].some(Boolean);
    if (hasTypeData && !window.confirm("Trocar o tipo não apaga os campos atuais, mas pode ocultá-los. Deseja continuar?")) return;
    update("kind", value);
  };
  const isSpell = draft.kind === "SPELL";
  return <div className="feature-library-backdrop"><section className="feature-library-modal feature-library-modal--form" role="dialog" aria-modal="true" aria-labelledby="feature-library-form-title">
    <header><div><p className="library-rubric">{editing ? "EDITAR DEFINIÇÃO" : "NOVA DEFINIÇÃO"}</p><h2 id="feature-library-form-title">{editing ? `Editar ${labels[draft.kind].toLocaleLowerCase("pt-BR")}` : `Nova ${labels[draft.kind].toLocaleLowerCase("pt-BR")}`}</h2></div><button type="button" className="feature-library-close" onClick={close} aria-label="Fechar">×</button></header>
    <div className="feature-library-form-scroll"><div className="feature-library-form">
      <Section title="Identificação"><Field label="Tipo"><select value={draft.kind} onChange={(event) => changeKind(event.target.value as Kind)}><option value="ABILITY">Habilidade</option><option value="SPELL">Magia</option><option value="RESOURCE">Recurso</option></select></Field><Field label="Nome"><TextInput value={draft.name} onChange={(value) => update("name", value)} /></Field><Field label="Fonte ou origem"><TextInput value={draft.source} onChange={(value) => update("source", value)} placeholder="Ex.: livro, classe ou campanha" /></Field><Field label="Tags"><TextInput value={draft.tags.join(", ")} onChange={(value) => update("tags", value.split(",").map((tag) => tag.trim()).filter(Boolean))} placeholder="Separe por vírgulas" /></Field></Section>
      {isSpell ? <SpellFields draft={draft} update={update} updateRule={updateRule} /> : <NonSpellFields draft={draft} update={update} updateRule={updateRule} />}
      <Section title="Descrição e efeitos"><Field label="Descrição completa" wide><textarea rows={7} value={draft.description} onChange={(event) => update("description", event.target.value)} /></Field>{isSpell && <><Field label="Efeito" wide><textarea rows={4} value={ruleValue(draft, "effect")} onChange={(event) => updateRule("effect", event.target.value)} /></Field><Field label="Efeito em níveis superiores" wide><textarea rows={4} value={ruleValue(draft, "scaling")} onChange={(event) => updateRule("scaling", event.target.value)} /></Field></>}</Section>
      <Section title="Requisitos e limitações"><Field label="Requisitos" wide><textarea rows={3} value={ruleValue(draft, "requirements")} onChange={(event) => updateRule("requirements", event.target.value)} placeholder="Opcional" /></Field>{isSpell ? <Field label="Teste ou resistência"><TextInput value={ruleValue(draft, "save")} onChange={(value) => updateRule("save", value)} placeholder="Ex.: Destreza" /></Field> : <Field label="Observações mecânicas" wide><textarea rows={3} value={ruleValue(draft, "effect")} onChange={(event) => updateRule("effect", event.target.value)} /></Field>}</Section>
    </div></div>
    {error && <p className="form-error" role="alert">{error}</p>}<footer><button type="button" className="personal-feature-cancel" onClick={close} disabled={busy}>Cancelar</button><button type="button" className="personal-feature-save" onClick={save} disabled={busy}>{busy ? "Salvando…" : editing ? "Salvar alterações" : `Criar ${labels[draft.kind].toLocaleLowerCase("pt-BR")}`}</button></footer>
  </section></div>;
}

function SpellFields({ draft, update, updateRule }: { draft: Draft; update: <K extends keyof Draft>(key: K, value: Draft[K]) => void; updateRule: (key: string, value: string) => void }) {
  return <Section title="Propriedades e funcionamento"><Field label="Nível"><select value={draft.level ?? 0} onChange={(event) => update("level", Number(event.target.value))}>{Array.from({ length: 10 }, (_, item) => <option value={item} key={item}>{item === 0 ? "Truque (nível 0)" : `Nível ${item}`}</option>)}</select></Field><Field label="Escola de magia"><select value={draft.school} onChange={(event) => update("school", event.target.value)}><option value="">Não informada</option>{schools.map((school) => <option value={school} key={school}>{school}</option>)}</select></Field><Field label="Tempo de conjuração"><TextInput value={draft.activation} onChange={(value) => update("activation", value)} placeholder="Ex.: 1 ação" /></Field><Field label="Alcance"><TextInput value={draft.range} onChange={(value) => update("range", value)} placeholder="Ex.: 18 metros" /></Field><Field label="Duração"><TextInput value={draft.duration} onChange={(value) => update("duration", value)} placeholder="Ex.: Instantânea" /></Field><Field label="Classes que podem utilizar" wide><TextInput value={ruleValue(draft, "classes")} onChange={(value) => updateRule("classes", value)} placeholder="Ex.: Clérigo, Paladino" /></Field><div className="feature-library-checks feature-library-field-wide"><label><input type="checkbox" checked={ruleValue(draft, "componentVerbal") === "true"} onChange={(event) => updateRule("componentVerbal", String(event.target.checked))} /> Verbal</label><label><input type="checkbox" checked={ruleValue(draft, "componentSomatic") === "true"} onChange={(event) => updateRule("componentSomatic", String(event.target.checked))} /> Somático</label><label><input type="checkbox" checked={ruleValue(draft, "componentMaterial") === "true"} onChange={(event) => updateRule("componentMaterial", String(event.target.checked))} /> Material</label><label><input type="checkbox" checked={draft.concentration} onChange={(event) => update("concentration", event.target.checked)} /> Concentração</label><label><input type="checkbox" checked={draft.ritual} onChange={(event) => update("ritual", event.target.checked)} /> Ritual</label></div>{ruleValue(draft, "componentMaterial") === "true" && <div className="feature-library-subsection feature-library-field-wide"><Field label="Material necessário"><TextInput value={ruleValue(draft, "materialDescription")} onChange={(value) => updateRule("materialDescription", value)} /></Field><Field label="Custo opcional"><TextInput value={ruleValue(draft, "materialCost")} onChange={(value) => updateRule("materialCost", value)} /></Field><label className="feature-library-inline-check"><input type="checkbox" checked={ruleValue(draft, "materialConsumed") === "true"} onChange={(event) => updateRule("materialConsumed", String(event.target.checked))} /> Material é consumido</label></div>}</Section>;
}

function NonSpellFields({ draft, update, updateRule }: { draft: Draft; update: <K extends keyof Draft>(key: K, value: Draft[K]) => void; updateRule: (key: string, value: string) => void }) {
  const isAbility = draft.kind === "ABILITY";
  return <Section title="Propriedades e funcionamento"><Field label={isAbility ? "Tipo de ativação" : "Quantidade máxima de usos"}>{isAbility ? <TextInput value={draft.activation} onChange={(value) => update("activation", value)} placeholder="Ex.: Passiva ou 1 ação" /> : <TextInput type="number" min={0} max={999} value={draft.maxUses?.toString() || ""} onChange={(value) => update("maxUses", value === "" ? null : Number(value))} />}</Field>{isAbility && <Field label="Usos máximos (opcional)"><TextInput type="number" min={0} max={999} value={draft.maxUses?.toString() || ""} onChange={(value) => update("maxUses", value === "" ? null : Number(value))} /></Field>}<Field label="Recuperação"><select value={draft.recoveryRule} onChange={(event) => update("recoveryRule", event.target.value)}>{recoveryOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></Field>{draft.recoveryRule === "custom" && <Field label="Recuperação personalizada"><TextInput value={ruleValue(draft, "recoveryCustom")} onChange={(value) => updateRule("recoveryCustom", value)} placeholder="Descreva quando recupera" /></Field>}<Field label="Condições de utilização" wide><TextInput value={ruleValue(draft, "usageCondition")} onChange={(value) => updateRule("usageCondition", value)} placeholder="Opcional" /></Field></Section>;
}

function CatalogDetail({ entry, close, edit, remove, busy }: { entry: Entry; close: () => void; edit: () => void; remove: () => void; busy: boolean }) {
  const legacy = Boolean(entry.ownerCharacterId);
  const components = [entry.rules.componentVerbal === "true" && "Verbal", entry.rules.componentSomatic === "true" && "Somático", entry.rules.componentMaterial === "true" && `Material${entry.rules.materialDescription ? `: ${entry.rules.materialDescription}` : ""}`].filter(Boolean).join(" · ");
  const properties = [["Escola", entry.school], ["Ativação", entry.activation], ["Alcance", entry.range], ["Duração", entry.duration], ["Componentes", components], ["Classes", entry.rules.classes], ["Concentração", entry.concentration ? "Sim" : null], ["Ritual", entry.ritual ? "Sim" : null], ["Usos máximos", entry.maxUses !== null ? String(entry.maxUses) : null], ["Recuperação", entry.recoveryRule], ["Requisitos", entry.rules.requirements], ["Efeitos", entry.rules.effect], ["Escalonamento", entry.rules.scaling]];
  return <div className="feature-library-backdrop"><section className="feature-library-modal feature-library-modal--detail" role="dialog" aria-modal="true" aria-labelledby="feature-library-detail-title"><header><div><p className="library-rubric">{legacy ? "REGISTRO LEGADO" : labels[entry.kind]}{entry.level !== null ? ` · ${entry.level === 0 ? "TRUQUE" : `NÍVEL ${entry.level}`}` : ""}</p><h2 id="feature-library-detail-title">{entry.name}</h2><small>{legacy ? `Pertence à ficha de ${entry.ownerCharacterName || "personagem"}.` : entry.source || "Fonte não informada"}</small></div><button type="button" className="feature-library-close" onClick={close} aria-label="Fechar">×</button></header><div className="feature-library-detail-body"><p className="feature-library-detail-description">{entry.description || "Sem descrição."}</p><div className="feature-library-detail-properties">{properties.filter(([, value]) => value).map(([label, value]) => <span key={label as string}><small>{label}</small><b>{value}</b></span>)}</div><p className="feature-library-assignment-note">{legacy ? "Registro preservado para compatibilidade; edite-o na ficha proprietária." : entry.assignmentCount ? `Vinculada a ${entry.assignmentCount} ${entry.assignmentCount === 1 ? "ficha" : "fichas"}.` : "Ainda não vinculada a personagens."}</p></div><footer>{!legacy && <button type="button" className="feature-library-delete" disabled={busy || entry.assignmentCount > 0} onClick={remove}>Excluir definição</button>}{!legacy && <button type="button" className="personal-feature-save" onClick={edit}>Editar</button>}<button type="button" className="personal-feature-cancel" onClick={close}>Fechar</button></footer></section></div>;
}
