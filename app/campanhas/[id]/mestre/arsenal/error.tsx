"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="grimorio-error" role="alert"><div><span aria-hidden="true">⚠</span><h1>O Arsenal não pôde ser carregado</h1><p>O acervo não foi alterado. Tente novamente ou volte à campanha.</p><button className="button" type="button" onClick={() => reset()}>Tentar novamente</button></div></main>;
}
