const abilityKeys = [["strength", "Força"], ["dexterity", "Destreza"], ["constitution", "Constituição"], ["intelligence", "Inteligência"], ["wisdom", "Sabedoria"], ["charisma", "Carisma"]] as const;

export function CharacterAbilityGrid({ stats }: { stats: Record<string, unknown> }) {
  return <div className="ability-grid sheet-abilities" aria-label="Atributos do personagem">{abilityKeys.map(([key, label]) => { const value = typeof stats[key] === "number" ? stats[key] as number : 10; const modifier = Math.floor((value - 10) / 2); return <label key={key} title={label}><b>{label.slice(0, 3).toUpperCase()}</b><input aria-label={label} name={key} type="number" min="1" max="30" defaultValue={value} required /><small>{modifier >= 0 ? `+${modifier}` : modifier}</small></label>; })}</div>;
}
