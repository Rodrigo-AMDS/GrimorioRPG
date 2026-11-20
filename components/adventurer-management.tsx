"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Adventurer = { memberId: string; userId: string; username: string; character: { id: string; name: string } | null; sigil: number };

export function AdventurerManagement({ campaignId, adventurers }: { campaignId: string; adventurers: Adventurer[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"existing" | "new">("existing");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ id: string; name: string } | null>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);
  const deleteModalRef = useRef<HTMLElement | null>(null);

  function close() { if (!busy) { setOpen(false); setFeedback(null); setUsername(""); setPassword(""); } }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return; setBusy(true); setFeedback(null);
    try {
      const response = await fetch("/api/campaign-members", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId, mode, username, password: mode === "new" ? password : undefined }) });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error || "Não foi possível concluir a operação.");
      setFeedback({ kind: "success", text: result.message || "Operação concluída." });
      setUsername(""); setPassword(""); router.refresh();
    } catch (error) { setFeedback({ kind: "error", text: error instanceof Error ? error.message : "Não foi possível concluir a operação." }); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!removeTarget || busy) return; setBusy(true); setFeedback(null);
    try {
      const response = await fetch(`/api/characters/${removeTarget.id}`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Não foi possível excluir o personagem.");
      setRemoveTarget(null); setFeedback({ kind: "success", text: `A ficha de ${removeTarget.name} foi excluída. A conta do jogador foi preservada.` }); router.refresh();
    } catch (error) { setFeedback({ kind: "error", text: error instanceof Error ? error.message : "Não foi possível excluir o personagem." }); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    if (!removeTarget) return;
    deleteModalRef.current?.querySelector<HTMLElement>("button")?.focus();
    function onKeyDown(event: KeyboardEvent) { if (event.key === "Escape" && !busy) { setRemoveTarget(null); deleteTriggerRef.current?.focus(); } }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, removeTarget]);
  return <>
    {feedback && <p className={`adventurer-feedback ${feedback.kind}`} role="status">{feedback.text}</p>}
    <div className="adventurer-grid" aria-label="Personagens da campanha">
      {adventurers.map((adventurer) => <article className="adventurer-card" key={`${adventurer.memberId}-${adventurer.character?.id || "new"}`}>
        <div className={`adventurer-sigil sigil-${adventurer.sigil}`}>{adventurer.username.slice(0, 1).toUpperCase()}</div>
        <div><span>AVENTUREIRO</span><h2>{adventurer.username}</h2><p>{adventurer.character ? adventurer.character.name : "Ficha ainda não forjada"}</p></div>
        <div className="adventurer-card-actions">{adventurer.character ? <><Link href={`/campanhas/${campaignId}/mestre/personagens/${adventurer.character.id}`} prefetch>Ver ficha →</Link><button type="button" onClick={(event) => { deleteTriggerRef.current = event.currentTarget; setRemoveTarget(adventurer.character); }} disabled={busy}>Excluir</button></> : <Link href={`/campanhas/${campaignId}/mestre/personagens/novo?ownerUserId=${adventurer.userId}`}>Criar ficha →</Link>}</div>
      </article>)}
      <button type="button" className="adventurer-add" onClick={() => { setOpen(true); setFeedback(null); }}><span>+</span><b>Vincular aventureiro</b><small>Conta existente ou novo jogador</small></button>
    </div>
    {open && <div className="adventurer-modal-backdrop" role="presentation"><section className="adventurer-modal" role="dialog" aria-modal="true" aria-labelledby="adventurer-modal-title"><header className="adventurer-modal-head"><h2 id="adventurer-modal-title">Vincular aventureiro</h2><button type="button" className="personal-feature-close adventurer-modal-close" onClick={close} aria-label="Fechar" disabled={busy}>×</button></header><div className="adventurer-mode-tabs" role="tablist" aria-label="Modalidade de vinculação"><button type="button" role="tab" aria-selected={mode === "existing"} className={mode === "existing" ? "active" : ""} onClick={() => { setMode("existing"); setFeedback(null); }}>Conta já existente</button><button type="button" role="tab" aria-selected={mode === "new"} className={mode === "new" ? "active" : ""} onClick={() => { setMode("new"); setFeedback(null); }}>Novo aventureiro</button></div><form className="adventurer-modal-form" onSubmit={submit}><label className="adventurer-modal-field">Nome de usuário<input value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} maxLength={64} required autoFocus /></label>{mode === "new" && <label className="adventurer-modal-field">Senha inicial<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={12} maxLength={128} required /><small>Mínimo de 12 caracteres.</small></label>}{feedback && <p className={`form-error ${feedback.kind === "success" ? "success" : ""}`} role="alert">{feedback.text}</p>}<footer className="personal-feature-modal-actions"><button type="button" className="personal-feature-cancel" onClick={close} disabled={busy}>Cancelar</button><button className="personal-feature-save" type="submit" disabled={busy}>{busy ? "Processando…" : mode === "existing" ? "Vincular" : "Cadastrar e vincular"}</button></footer></form></section></div>}
    {removeTarget && <div className="adventurer-modal-backdrop" role="presentation"><section ref={deleteModalRef} className="adventurer-modal adventurer-confirm" role="alertdialog" aria-modal="true" aria-labelledby="delete-character-title" aria-describedby="delete-character-description"><header className="adventurer-modal-head"><div><p className="library-rubric">EXCLUSÃO DE FICHA</p><h2 id="delete-character-title">Excluir {removeTarget.name}?</h2></div><button type="button" className="personal-feature-close adventurer-modal-close" onClick={() => { if (!busy) { setRemoveTarget(null); deleteTriggerRef.current?.focus(); } }} aria-label="Fechar" disabled={busy}>×</button></header><div className="adventurer-confirm-body"><p id="delete-character-description">Esta ficha e seus dados exclusivos serão removidos. A conta do jogador permanecerá vinculada à campanha.</p><small>A ação é irreversível.</small>{feedback?.kind === "error" && <p className="form-error" role="alert">{feedback.text}</p>}</div><footer className="adventurer-modal-actions"><button type="button" className="personal-feature-cancel" onClick={() => { setRemoveTarget(null); deleteTriggerRef.current?.focus(); }} disabled={busy}>Cancelar</button><button type="button" className="adventurer-delete-button" onClick={() => void remove()} disabled={busy}>{busy ? "Excluindo…" : "Excluir ficha"}</button></footer></section></div>}
  </>;
}
