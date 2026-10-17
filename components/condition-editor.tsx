"use client";

import { useMemo, useState } from "react";

type Skill = { key: string; label: string; ability: string };
type SkillValue = { proficient?: boolean; bonus?: number };
type ConditionData = {
  armorClass?: number;
  initiative?: number;
  speed?: string;
  speedMeters?: number;
  hpMax?: number;
  hpCurrent?: number;
  hpTemp?: number;
  proficiencyBonus?: number;
  inspiration?: boolean;
  hitDice?: string;
  deathSuccesses?: number;
  deathFailures?: number;
  skillValues?: Record<string, SkillValue>;
  proficiencies?: { languages?: string; tools?: string; weapons?: string; armor?: string };
};

const skills: Skill[] = [
  ["acrobatics", "Acrobacia", "DES"], ["animalHandling", "Adestrar Animais", "SAB"], ["arcana", "Arcanismo", "INT"],
  ["athletics", "Atletismo", "FOR"], ["deception", "Enganação", "CAR"], ["history", "História", "INT"],
  ["insight", "Intuição", "SAB"], ["intimidation", "Intimidação", "CAR"], ["investigation", "Investigação", "INT"],
  ["medicine", "Medicina", "SAB"], ["nature", "Natureza", "INT"], ["perception", "Percepção", "SAB"],
  ["performance", "Atuação", "CAR"], ["persuasion", "Persuasão", "CAR"], ["religion", "Religião", "INT"],
  ["sleightOfHand", "Prestidigitação", "DES"], ["stealth", "Furtividade", "DES"], ["survival", "Sobrevivência", "SAB"]
].map(([key, label, ability]) => ({ key, label, ability }));

const clean = (value: unknown): ConditionData => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const { skills: _skills, ...condition } = value as ConditionData & { skills?: unknown };
  return condition;
};
const numberValue = (value: unknown, fallback = 0) => typeof value === "number" && Number.isFinite(value) ? value : fallback;

export function ConditionEditor({ initial }: { initial: unknown }) {
  const source = clean(initial);
  const initialSpeed = source.speedMeters ?? (source.speed ? Number.parseInt(source.speed, 10) : undefined);
  const normalizedHitDice = source.hitDice?.match(/d(?:4|6|8|10|12)$/)?.[0] || source.hitDice;
  const [data, setData] = useState<ConditionData>({ ...source, hitDice: normalizedHitDice, speedMeters: Number.isFinite(initialSpeed) ? initialSpeed : undefined, skillValues: source.skillValues || {}, proficiencies: source.proficiencies || {} });
  const payload = useMemo(() => JSON.stringify({ ...data, speed: data.speedMeters === undefined ? data.speed : String(data.speedMeters) }), [data]);
  const set = <K extends keyof ConditionData>(key: K, value: ConditionData[K]) => setData(current => ({ ...current, [key]: value }));
  const setSkill = (key: string, value: SkillValue) => setData(current => ({ ...current, skillValues: { ...(current.skillValues || {}), [key]: value } }));
  const setProficiency = (key: "languages" | "tools" | "weapons" | "armor", value: string) => setData(current => ({ ...current, proficiencies: { ...(current.proficiencies || {}), [key]: value } }));
  const bonus = data.proficiencyBonus;
  return <section className="sheet-details condition-panel" data-mode="condition">
    <input type="hidden" name="sheetJson" value={payload} />
    <div className="condition-summary">
      <div className="condition-metrics">
        <label>Classe de Armadura<input type="number" min="0" max="99" value={data.armorClass ?? ""} onChange={event => set("armorClass", event.target.value === "" ? undefined : Number(event.target.value))} /></label>
        <label>Iniciativa<input type="number" min="-20" max="30" value={data.initiative ?? ""} onChange={event => set("initiative", event.target.value === "" ? undefined : Number(event.target.value))} /></label>
        <label>Deslocamento<span className="unit-input"><input type="number" min="0" max="999" value={data.speedMeters ?? ""} onChange={event => set("speedMeters", event.target.value === "" ? undefined : Number(event.target.value))} /><b>m</b></span></label>
        <label>Bônus de proficiência<span className="unit-input"><b>+</b><input aria-label="Valor do bônus de proficiência" type="number" min="0" max="12" value={bonus ?? ""} onChange={event => set("proficiencyBonus", event.target.value === "" ? undefined : Number(event.target.value))} /></span></label>
        <label>PV máximos<input type="number" min="0" max="9999" value={data.hpMax ?? ""} onChange={event => set("hpMax", event.target.value === "" ? undefined : Number(event.target.value))} /></label>
        <label>PV atuais<input type="number" min="0" max="9999" value={data.hpCurrent ?? ""} onChange={event => set("hpCurrent", event.target.value === "" ? undefined : Number(event.target.value))} /></label>
        <label>PV temporários<input type="number" min="0" max="9999" value={data.hpTemp ?? ""} onChange={event => set("hpTemp", event.target.value === "" ? undefined : Number(event.target.value))} /></label>
        <label>Dado de Vida<select value={data.hitDice || ""} onChange={event => set("hitDice", event.target.value || undefined)}><option value="">Não definido</option>{["d4", "d6", "d8", "d10", "d12"].map(die => <option key={die} value={die}>{die}</option>)}</select></label>
      </div>
      <div className="condition-death"><div className="condition-block-heading"><h2>Inspiração e morte</h2><span title="Inspiração heroica é um recurso concedido pelo Mestre para favorecer uma tentativa importante.">?</span></div><label className="inspiration-toggle"><input type="checkbox" checked={data.inspiration || false} onChange={event => set("inspiration", event.target.checked)} /> Inspiração heroica</label><div className="death-counters"><label>Sucessos contra a morte<input type="number" min="0" max="3" value={data.deathSuccesses ?? 0} onChange={event => set("deathSuccesses", Number(event.target.value))} /></label><label>Falhas contra a morte<input type="number" min="0" max="3" value={data.deathFailures ?? 0} onChange={event => set("deathFailures", Number(event.target.value))} /></label></div></div>
    </div>
    <div className="condition-columns"><section className="condition-card"><div className="condition-block-heading"><div><h2>Perícias</h2><p>Marque as proficiências e ajuste o bônus de cada perícia.</p></div></div><div className="skills-table" role="table" aria-label="Perícias do personagem"><div className="skills-row skills-header" role="row"><span>Perícia</span><span>Atributo</span><span>Prof.</span><span>Bônus</span></div>{skills.map(skill => { const value = data.skillValues?.[skill.key] || {}; return <div className="skills-row" role="row" key={skill.key}><span>{skill.label}</span><small>{skill.ability}</small><input aria-label={`${skill.label}: proficiência`} type="checkbox" checked={value.proficient || false} onChange={event => setSkill(skill.key, { ...value, proficient: event.target.checked })} /><input aria-label={`${skill.label}: bônus`} type="number" min="-20" max="30" value={value.bonus ?? ""} onChange={event => setSkill(skill.key, { ...value, bonus: event.target.value === "" ? undefined : Number(event.target.value) })} /></div>; })}</div></section><section className="condition-card proficiencies-card"><div className="condition-block-heading"><div><h2>Proficiências</h2><p>Separe idiomas, ferramentas, armas e armaduras.</p></div></div><label>Idiomas<textarea value={data.proficiencies?.languages || ""} onChange={event => setProficiency("languages", event.target.value)} rows={3} placeholder="Ex.: Comum, Élfico" /></label><label>Ferramentas<textarea value={data.proficiencies?.tools || ""} onChange={event => setProficiency("tools", event.target.value)} rows={3} placeholder="Ex.: Ferramentas de ladrão" /></label><label>Armas<textarea value={data.proficiencies?.weapons || ""} onChange={event => setProficiency("weapons", event.target.value)} rows={3} placeholder="Ex.: Armas simples" /></label><label>Armaduras<textarea value={data.proficiencies?.armor || ""} onChange={event => setProficiency("armor", event.target.value)} rows={3} placeholder="Ex.: Leves" /></label></section></div>
  </section>;
}
