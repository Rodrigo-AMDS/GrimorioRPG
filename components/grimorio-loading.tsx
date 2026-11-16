type GrimorioLoadingProps = {
  label?: string;
};

export function GrimorioLoading({ label = "Abrindo o Grimório..." }: GrimorioLoadingProps) {
  return <main className="grimorio-loading" aria-label={label} aria-live="polite" aria-busy="true">
    <div className="grimorio-loading__content">
      <div className="grimorio-loading__sigil" aria-hidden="true">
        <span className="grimorio-loading__orbit" />
        <span className="grimorio-loading__orb" />
        <span className="grimorio-loading__star">✦</span>
      </div>
      <h1>{label}</h1>
      <div className="grimorio-loading__progress" aria-hidden="true"><span /></div>
    </div>
  </main>;
}
