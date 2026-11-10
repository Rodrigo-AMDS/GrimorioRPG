type GrimorioLoadingProps = {
  label?: string;
  description?: string;
};

export function GrimorioLoading({
  label = "ABRINDO O GRIMÓRIO",
  description = "Os selos do arquivo estão sendo consultados com segurança.",
}: GrimorioLoadingProps) {
  return <main className="grimorio-loading" aria-live="polite" aria-busy="true">
    <div className="grimorio-loading__portal" aria-hidden="true"><span /><span /><span /></div>
    <section className="grimorio-loading__card">
      <div className="grimorio-loading__sigil" aria-hidden="true"><i /><i /><span>✦</span></div>
      <div>
        <p className="grimorio-loading__kicker">ARQUIVO DAS CAMPANHAS</p>
        <h1>{label}</h1>
        <p className="grimorio-loading__description">{description}</p>
        <div className="grimorio-loading__progress" aria-hidden="true"><span /></div>
        <p className="grimorio-loading__status">Aguarde um instante…</p>
      </div>
    </section>
  </main>;
}
