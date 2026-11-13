import Link from "next/link";

type CharacterSheetHeaderProps = {
  campaignId: string;
  campaignName: string;
  characterName: string;
  ownerUsername: string;
  species: string | null;
  className: string | null;
  level: number;
};

export function CharacterSheetHeader({ campaignId, campaignName, characterName, ownerUsername, species, className, level }: CharacterSheetHeaderProps) {
  return <>
    <div className="sheet-topline"><Link href={`/campanhas/${campaignId}/mestre/personagens`}>← AVENTUREIROS</Link><span>{campaignName}</span></div>
    <header className="sheet-title"><div><p className="library-rubric">FICHA DE PERSONAGEM · JOGADOR: {ownerUsername}</p><h1>{characterName}</h1><p>{species || "Espécie não definida"} · {className || "Classe não definida"} · Nível {level}</p></div><div className="sheet-seal" aria-hidden="true">✦</div></header>
  </>;
}
