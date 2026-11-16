"use client";

import { useActionState, useState } from "react";
import { CharacterSheetHeader } from "@/components/character-sheet-header";
import { CharacterAbilityGrid } from "@/components/character-ability-grid";
import { SheetDetailsEditor } from "@/components/sheet-details-editor";
import { SheetTabShell } from "@/components/sheet-tab-shell";

export type NewCharacterActionState = { error: string };
type CreateCharacterAction = (state: NewCharacterActionState, formData: FormData) => Promise<NewCharacterActionState>;
type AbilityState = Record<"strength" | "dexterity" | "constitution" | "intelligence" | "wisdom" | "charisma", number>;

const initialAbilities: AbilityState = { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 };

export function NewCharacterForm({ campaignId, campaignName, ownerUsername, action }: { campaignId: string; campaignName: string; ownerUsername: string; action: CreateCharacterAction }) {
  const [state, formAction, pending] = useActionState(action, { error: "" });
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [className, setClassName] = useState("");
  const [background, setBackground] = useState("");
  const [alignment, setAlignment] = useState("");
  const [futureArchetype, setFutureArchetype] = useState("");
  const [originFamily, setOriginFamily] = useState("");
  const [level, setLevel] = useState(1);
  const [abilities, setAbilities] = useState<AbilityState>(initialAbilities);
  const setAbility = (key: string, value: number) => { if (key in abilities) setAbilities((current) => ({ ...current, [key]: value })); };
  return <><CharacterSheetHeader campaignId={campaignId} campaignName={campaignName} characterName={name || "Novo personagem"} ownerUsername={ownerUsername} species={species || null} className={className || null} level={level} /><section className="character-sheet character-sheet--new"><form action={formAction}><input type="hidden" name="featuresJson" value="[]" /><SheetTabShell autosave={false}><div data-sheet-tab="identity"><div className="identity-layout"><div className="identity-list"><h2>Identidade do personagem</h2><div className="identity-fields-grid"><label>Nome do personagem<input name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required autoFocus placeholder="Ex.: Blanca" /></label><label>Raça<input name="species" value={species} onChange={(event) => setSpecies(event.target.value)} maxLength={120} placeholder="Ex.: Draconato Azul" /></label><label>Classe<input name="className" value={className} onChange={(event) => setClassName(event.target.value)} maxLength={120} placeholder="Ex.: Clérigo" /></label><label>Antecedente<input name="background" value={background} onChange={(event) => setBackground(event.target.value)} maxLength={120} placeholder="Ex.: Acólito" /></label><label>Tendência<select name="alignment" value={alignment} onChange={(event) => setAlignment(event.target.value)}><option value="">Não definida</option><option>Leal e Bom</option><option>Neutro e Bom</option><option>Caótico e Bom</option><option>Leal e Neutro</option><option>Neutro</option><option>Caótico e Neutro</option><option>Leal e Mau</option><option>Neutro e Mau</option><option>Caótico e Mau</option></select></label><label>Nível<input name="level" type="number" min="1" max="20" value={level} onChange={(event) => setLevel(Number(event.target.value) || 1)} required /></label><label>Arquétipo futuro<input name="futureArchetype" value={futureArchetype} onChange={(event) => setFutureArchetype(event.target.value)} placeholder="Ex.: Assassino" /></label><label>Família de origem<input name="originFamily" value={originFamily} onChange={(event) => setOriginFamily(event.target.value)} placeholder="Ex.: Casa Valen" /></label></div><input type="hidden" name="ownerUserId" value="context" /></div><div className="identity-right"><CharacterAbilityGrid stats={abilities} onStatChange={setAbility} /></div></div></div><div data-sheet-tab="condition"><SheetDetailsEditor initial={{}} mode="condition" abilities={abilities} level={level} species={species || undefined} className={className || undefined} background={background || undefined} /></div><div data-sheet-tab="equipment"><div className="sheet-deferred"><span aria-hidden="true">✦</span><div><b>Equipamento após criar a ficha</b><small>Salve a identidade para abrir o inventário completo do personagem.</small></div></div></div><div data-sheet-tab="features"><div className="sheet-deferred"><span aria-hidden="true">✦</span><div><b>Habilidades após criar a ficha</b><small>Salve a identidade para abrir habilidades, truques, magias e recursos.</small></div></div></div></SheetTabShell>{state.error && <p className="new-character-error" role="alert">{state.error}</p>}<div className="form-actions"><a className="button secondary" href={`/campanhas/${campaignId}`}>Cancelar</a><button className="save-button" type="submit" disabled={pending}>{pending ? "Salvando…" : "Criar ficha"}</button></div></form></section></>;
}
