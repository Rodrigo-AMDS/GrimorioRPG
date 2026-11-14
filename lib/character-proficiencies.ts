import type { AbilityKey, AbilityScores, SkillProficiency } from "@/lib/condition-rules";

export type DerivedCharacterFeatures = {
  proficiencyBonus: number;
  hitDie: string;
  hitDiceTotal: number;
  savingThrows: Partial<Record<AbilityKey, { proficient: boolean }>>;
  skills: Record<string, { proficiency: SkillProficiency; bonusAdjustment?: number; bonus?: number }>;
  proficiencies: { languages: string[]; tools: string[]; weapons: string[]; armor: string[] };
  resistances: string[];
};

const normalize = (value: string | undefined) => (value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");

export function proficiencyBonusForLevel(level: number): number {
  return Math.max(2, Math.min(6, 2 + Math.floor((Math.max(1, level) - 1) / 4)));
}

const classData: Record<string, { die: string; saves: AbilityKey[]; armor: string[]; weapons: string[]; tools: string[] }> = {
  barbaro: { die: "d12", saves: ["strength", "constitution"], armor: ["Leves", "Médias", "Escudos"], weapons: ["Simples", "Marciais"], tools: [] },
  bardo: { die: "d8", saves: ["dexterity", "charisma"], armor: ["Leves"], weapons: ["Simples", "Bestas de mão", "Espadas longas", "Espadas curtas", "Rapieiras"], tools: ["Três instrumentos musicais"] },
  bruxo: { die: "d8", saves: ["wisdom", "charisma"], armor: ["Leves"], weapons: ["Simples"], tools: [] },
  clerigo: { die: "d8", saves: ["wisdom", "charisma"], armor: ["Leves", "Médias", "Escudos"], weapons: ["Simples"], tools: [] },
  druida: { die: "d8", saves: ["intelligence", "wisdom"], armor: ["Leves", "Médias", "Escudos (não metálicos)"], weapons: ["Clavas", "Adagas", "Dardos", "Azagaias", "Maças", "Bordões", "Cimitarras", "Foices", "Fundas", "Lanças"], tools: ["Kit de herbalismo"] },
  feiticeiro: { die: "d6", saves: ["constitution", "charisma"], armor: [], weapons: ["Adagas", "Dardos", "Fundas", "Bordões", "Bestas leves"], tools: [] },
  guerreiro: { die: "d10", saves: ["strength", "constitution"], armor: ["Todas as armaduras", "Escudos"], weapons: ["Simples", "Marciais"], tools: [] },
  ladino: { die: "d8", saves: ["dexterity", "intelligence"], armor: ["Leves"], weapons: ["Simples", "Bestas de mão", "Espadas longas", "Espadas curtas", "Rapieiras"], tools: ["Ferramentas de ladrão"] },
  mago: { die: "d6", saves: ["intelligence", "wisdom"], armor: [], weapons: ["Adagas", "Dardos", "Fundas", "Bordões", "Bestas leves"], tools: [] },
  monge: { die: "d8", saves: ["strength", "dexterity"], armor: [], weapons: ["Armas simples", "Espadas curtas"], tools: [] },
  paladino: { die: "d10", saves: ["wisdom", "charisma"], armor: ["Todas as armaduras", "Escudos"], weapons: ["Simples", "Marciais"], tools: [] },
  patrulheiro: { die: "d10", saves: ["strength", "dexterity"], armor: ["Leves", "Médias", "Escudos"], weapons: ["Simples", "Marciais"], tools: [] }
};

export function deriveCharacterFeatures({ species, className, background, level }: { species?: string; className?: string; background?: string; level: number }, _abilities: AbilityScores): DerivedCharacterFeatures {
  const classKey = normalize(className);
  const backgroundKey = normalize(background);
  const speciesKey = normalize(species);
  const classInfo = classData[classKey] || { die: "d8", saves: [], armor: [], weapons: [], tools: [] };
  const skills: Record<string, { proficiency: SkillProficiency }> = {};
  const proficiencies: DerivedCharacterFeatures["proficiencies"] = { languages: [], tools: [...classInfo.tools], weapons: [...classInfo.weapons], armor: [...classInfo.armor] };
  if (backgroundKey === "criminoso" || backgroundKey === "criminoso/espiao") {
    skills.deception = { proficiency: "proficient" };
    skills.stealth = { proficiency: "proficient" };
    proficiencies.tools.push("Conjunto de jogo");
  }
  const savingThrows = Object.fromEntries(classInfo.saves.map(key => [key, { proficient: true }])) as DerivedCharacterFeatures["savingThrows"];
  if (speciesKey.includes("draconato")) {
    proficiencies.languages.push("Comum", "Dracônico");
    if (speciesKey.includes("negro")) return { proficiencyBonus: proficiencyBonusForLevel(level), hitDie: classInfo.die, hitDiceTotal: level, savingThrows, skills, proficiencies, resistances: ["Ácido — Ancestralidade dracônica"] };
  }
  return { proficiencyBonus: proficiencyBonusForLevel(level), hitDie: classInfo.die, hitDiceTotal: level, savingThrows, skills, proficiencies, resistances: [] };
}
