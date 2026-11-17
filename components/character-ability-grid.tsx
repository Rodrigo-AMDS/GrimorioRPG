const abilityKeys = [["strength", "Força"], ["dexterity", "Destreza"], ["constitution", "Constituição"], ["intelligence", "Inteligência"], ["wisdom", "Sabedoria"], ["charisma", "Carisma"]] as const;

import { abilityModifier } from "@/lib/condition-rules";

export function CharacterAbilityGrid({ stats, onStatChange }: { stats: Record<string, unknown>; onStatChange?: (key: string, value: number) => void }) {
  return <div className="ability-grid sheet-abilities" aria-label="Atributos do personagem">{abilityKeys.map(([key, label]) => { const value = typeof stats[key] === "number" ? stats[key] as number : 10; const modifier = abilityModifier(value); return <label key={key} title={label} aria-label={label}><b>{label.slice(0, 3).toUpperCase()}</b><input aria-label={`Valor de ${label}`} name={key} type="number" min="1" max="30" value={onStatChange ? value : undefined} defaultValue={onStatChange ? undefined : value} onChange={onStatChange ? (event) => onStatChange(key, Number(event.target.value)) : undefined} required /><small aria-label={`Modificador de ${label}`}>{modifier >= 0 ? `+${modifier}` : modifier}</small></label>; })}</div>;
}
