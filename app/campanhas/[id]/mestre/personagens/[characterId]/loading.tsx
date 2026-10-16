import Link from "next/link";

export default function LoadingCharacterSheet() {
  return <div className="sheet-loading-shell" aria-live="polite" aria-busy="true">
    <aside className="sheet-loading-rail" aria-hidden="true">
      <div className="sheet-loading-brand">✦ O GRIMÓRIO</div>
      <span>DO MESTRE</span>
      <div className="sheet-loading-nav">{Array.from({ length: 7 }, (_, index) => <i key={index} />)}</div>
    </aside>
    <main className="sheet-loading-main">
      <div className="sheet-loading-kicker">ARQUIVO DOS AVENTUREIROS</div>
      <section className="sheet-loading-card">
        <div className="sheet-loading-sigil" aria-hidden="true"><i /><i /><span>✦</span></div>
        <div className="sheet-loading-copy">
          <p>ACESSO PROTEGIDO</p>
          <h1>Abrindo a ficha</h1>
          <strong>Conferindo sua permissão antes de revelar os registros do aventureiro.</strong>
          <div className="sheet-loading-steps" aria-label="Carregando ficha com segurança">
            <span><i /> Validando acesso</span>
            <span><i /> Preparando identidade</span>
            <span><i /> Organizando acervo</span>
          </div>
        </div>
      </section>
      <div className="sheet-loading-preview" aria-hidden="true"><i /><i /><i /><i /></div>
      <Link className="sheet-loading-exit" href="/painel">← Voltar à biblioteca</Link>
    </main>
  </div>;
}
