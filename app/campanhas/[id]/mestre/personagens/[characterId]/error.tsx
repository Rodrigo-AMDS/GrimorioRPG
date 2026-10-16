"use client";

import Link from "next/link";

export default function CharacterSheetError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="sheet-route-error">
    <div className="sheet-error-seal" aria-hidden="true">!</div>
    <p>O ARQUIVO NÃO RESPONDEU</p>
    <h1>Não foi possível abrir a ficha</h1>
    <span>Nenhum dado foi alterado. Tente novamente ou retorne à biblioteca para continuar navegando.</span>
    <div><button type="button" className="button" onClick={reset}>TENTAR NOVAMENTE</button><Link className="button secondary" href="/painel">VOLTAR À BIBLIOTECA</Link></div>
  </main>;
}
