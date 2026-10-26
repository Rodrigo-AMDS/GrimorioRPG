"use client";
import { useMemo, useState } from "react";

type Kind = "ABILITY" | "SPELL" | "RESOURCE";
type Entry = { id: string; kind: Kind; name: string; description: string | null; source: string | null; level: number | null; school: string | null; activation: string | null; range: string | null; duration: string | null; concentration: boolean; ritual: boolean; maxUses: number | null; recoveryRule: string | null; tags: string[]; rules: unknown };
const labels: Record<Kind, string> = { ABILITY: "Habilidade", SPELL: "Magia", RESOURCE: "Recurso" };

export function FeatureCatalogAdmin({ campaignId, initialEntries }: { campaignId: string; initialEntries: Entry[] }) {
  const [entries, setEntries] = useState(initialEntries);
  const [kind, setKind] = useState<Kind | "ALL">("ALL");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const visible = useMemo(() => entries.filter((entry) => (kind === "ALL" || entry.kind === kind) && entry.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [entries, kind, query]);

  async function create(form: HTMLFormElement) {
    setBusy(true); setError("");
    const data = new FormData(form);
    const rules = Object.fromEntries(["effect", "prerequisite", "components", "savingThrow", "damage", "higherLevels"].map((key) => [key, String(data.get(key) || "").trim()]).filter(([, value]) => value));
    const payload = { campaignId, kind: data.get("kind"), name: data.get("name"), description: data.get("description") || null, source: data.get("source") || null, level: data.get("level") ? Number(data.get("level")) : null, school: data.get("school") || null, activation: data.get("activation") || null, range: data.get("range") || null, duration: data.get("duration") || null, concentration: data.get("concentration") === "on", ritual: data.get("ritual") === "on", maxUses: data.get("maxUses") ? Number(data.get("maxUses")) : null, recoveryRule: data.get("recoveryRule") || null, tags: String(data.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean), rules };
    const response = await fetch("/api/feature-catalog", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const body = await response.json();
    if (!response.ok) setError(body.error || "Não foi possível criar a entrada."); else { setEntries((current) => [...current, body.entry]); form.reset(); setOpen(false); }
    setBusy(false);
  }

  async function remove(entryId: string) {
    if (!window.confirm("Remover esta entrada do catálogo? Os vínculos também serão removidos.")) return;
    setBusy(true);
    const response = await fetch("/api/feature-catalog", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId, entryId }) });
    if (response.ok) setEntries((current) => current.filter((entry) => entry.id !== entryId)); else setError("Não foi possível remover a entrada.");
    setBusy(false);
  }

  return <div className={open ? "feature-catalog-layout modal-open" : "feature-catalog-layout"}>
    <section className="workspace-panel feature-catalog-form" role="dialog" aria-modal="true" aria-labelledby="feature-modal-title"><div className="toolbar"><h2 id="feature-modal-title">Nova entrada</h2><button className="modal-close" type="button" onClick={() => setOpen(false)} aria-label="Fechar criação">×</button></div>
      <form onSubmit={(event) => { event.preventDefault(); void create(event.currentTarget); }}>
        <label>Categoria<select name="kind" defaultValue="ABILITY"><option value="ABILITY">Habilidade</option><option value="SPELL">Magia</option><option value="RESOURCE">Recurso</option></select></label>
        <label>Nome<input name="name" maxLength={160} required placeholder="Ex.: Ataque furtivo" /></label>
        <label>Descrição<textarea name="description" rows={3} maxLength={10000} /></label>
        <div className="form-grid"><label>Nível<input name="level" type="number" min="0" max="20" /></label><label>Escola<input name="school" placeholder="Ex.: Evocação" /></label><label>Ativação<input name="activation" placeholder="Ação, reação..." /></label><label>Alcance<input name="range" placeholder="Ex.: 18 m" /></label><label>Duração<input name="duration" placeholder="Ex.: 1 minuto" /></label><label>Usos máximos<input name="maxUses" type="number" min="0" /></label><label>Recuperação<input name="recoveryRule" placeholder="Descanso curto" /></label><label>Fonte<input name="source" placeholder="Livro ou homebrew" /></label><label className="wide">Efeito e resolução<input name="effect" placeholder="O que acontece quando é usada?" /></label><label>Pré-requisito<input name="prerequisite" placeholder="Ex.: Destreza 13" /></label><label>Componentes<input name="components" placeholder="V, S, M" /></label><label>Teste de resistência<input name="savingThrow" placeholder="Ex.: Sabedoria" /></label><label>Dano ou benefício<input name="damage" placeholder="Ex.: 2d6 fogo" /></label><label className="wide">Em níveis superiores<input name="higherLevels" placeholder="Como escala ou evolui?" /></label></div>
        <label>Tags<input name="tags" placeholder="fogo, concentração" /></label><div className="checkbox-row"><label><input name="concentration" type="checkbox" /> Concentração</label><label><input name="ritual" type="checkbox" /> Ritual</label></div>
        {error && <p className="form-error" role="alert">{error}</p>}<button className="button" disabled={busy}>{busy ? "Salvando…" : "Adicionar ao catálogo"}</button>
      </form>
    </section>
    <section className="workspace-panel"><div className="toolbar"><h2>Catálogo ({visible.length})</h2><div className="feature-catalog-actions"><div className="feature-filters"><input aria-label="Buscar no catálogo" placeholder="Buscar" value={query} onChange={(event) => setQuery(event.target.value)} /><select aria-label="Filtrar categoria" value={kind} onChange={(event) => setKind(event.target.value as Kind | "ALL")}><option value="ALL">Todas</option><option value="ABILITY">Habilidades</option><option value="SPELL">Magias</option><option value="RESOURCE">Recursos</option></select></div><button className="button" type="button" onClick={() => { setError(""); setOpen(true); }}>Nova entrada</button></div></div>
      {visible.length ? <div className="feature-catalog-list">{visible.map((entry) => <article className="feature-catalog-card" key={entry.id}><div><span className="status">{labels[entry.kind]}{entry.level !== null ? " · Nível " + entry.level : ""}</span><h3>{entry.name}</h3><p>{entry.description || "Sem descrição."}</p><small>{[entry.school, entry.activation, entry.range, entry.duration].filter(Boolean).join(" · ") || entry.source || "Fonte não informada"}</small></div><button className="button danger" type="button" onClick={() => void remove(entry.id)} disabled={busy}>Remover</button></article>)}</div> : <p className="feature-catalog-empty">Nenhuma entrada corresponde ao filtro atual.</p>}
    </section>
  </div>;
}
