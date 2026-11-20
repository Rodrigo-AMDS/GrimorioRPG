"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type DeleteItemResult = { ok: true } | { ok: false; reason: "linked" | "missing" | "error" };
type DeleteAction = (itemId: string) => Promise<DeleteItemResult>;

function DeleteDialog({ name, itemId, action, onClose, onDeleted }: { name: string; itemId: string; action: DeleteAction; onClose: () => void; onDeleted: () => void }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (pending) return;
    setPending(true); setError("");
    try {
      const result = await action(itemId);
      if (result.ok) { onDeleted(); return; }
      setError(result.reason === "linked" ? "Este item não pode ser excluído porque já está vinculado a inventários ou anexos." : result.reason === "missing" ? "Este item não está mais disponível." : "Não foi possível excluir o item. Tente novamente.");
    } catch { setError("Não foi possível excluir o item. Tente novamente."); }
    setPending(false);
  }
  return <div className="arsenal-delete-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !pending) onClose(); }}><section className="arsenal-delete-modal" role="dialog" aria-modal="true" aria-labelledby="arsenal-delete-title"><p className="library-rubric">AÇÃO IRREVERSÍVEL</p><h2 id="arsenal-delete-title">Excluir item</h2><p>Tem certeza de que deseja excluir o item <strong>“{name}”</strong> do Arsenal? Esta ação não poderá ser desfeita.</p>{error && <p className="arsenal-delete-error" role="alert">{error}</p>}<footer><button type="button" className="arsenal-delete-cancel" onClick={onClose} disabled={pending}>Cancelar</button><button type="button" className="arsenal-delete-confirm" onClick={remove} disabled={pending}>{pending ? "Excluindo…" : "Excluir definitivamente"}</button></footer></section></div>;
}

export function ArsenalItemMenu({ campaignId, itemId, name, deleteAction, onDeleted }: { campaignId: string; itemId: string; name: string; deleteAction: DeleteAction; onDeleted: () => void }) {
  const [open, setOpen] = useState(false); const [confirming, setConfirming] = useState(false);
  return <span className="arsenal-item-menu"><button type="button" className="arsenal-menu-trigger" aria-label={`Ações para ${name}`} aria-expanded={open} onClick={() => setOpen(value => !value)}>•••</button>{open && <span className="arsenal-menu-popover"><Link href={`/campanhas/${campaignId}/mestre/arsenal/${itemId}`}>Editar item</Link><button type="button" onClick={() => { setOpen(false); setConfirming(true); }}>Excluir item</button></span>}{confirming && <DeleteDialog name={name} itemId={itemId} action={deleteAction} onClose={() => setConfirming(false)} onDeleted={() => { setConfirming(false); onDeleted(); }} />}</span>;
}

export function ArsenalEditorDelete({ campaignId, itemId, name, deleteAction }: { campaignId: string; itemId: string; name: string; deleteAction: DeleteAction }) {
  const [confirming, setConfirming] = useState(false); const router = useRouter();
  return <section className="arsenal-editor-delete"><div><p className="library-rubric">ZONA DE PERIGO</p><h2>Excluir item</h2><p>Remova esta definição do Arsenal somente se ela não estiver vinculada a inventários ou anexos.</p></div><button type="button" className="arsenal-editor-delete-button" onClick={() => setConfirming(true)}>Excluir item</button>{confirming && <DeleteDialog name={name} itemId={itemId} action={deleteAction} onClose={() => setConfirming(false)} onDeleted={() => { setConfirming(false); router.push(`/campanhas/${campaignId}/mestre/arsenal`); router.refresh(); }} />}</section>;
}
