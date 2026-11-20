import { prisma } from "@/lib/prisma";
import {
  abilityModifier,
  type AbilityKey,
  type AbilityScores,
  type SkillProficiency,
} from "@/lib/condition-rules";
import { proficiencyBonusForLevel } from "@/lib/character-proficiencies";
import { effectiveAbilityScores } from "@/lib/ability-scores";

export type AutomaticRuleFeature = {
  id: string;
  name: string;
  description: string | null;
  source: string;
  level: number | null;
  acquisitionLevel?: number | null;
  mechanics: unknown;
  category: "ABILITY" | "SPELL" | "CANTRIP";
};

export type CharacterRuleAutomation = {
  baseAbilities: Record<AbilityKey, number>;
  finalAbilities: Record<AbilityKey, number>;
  armorClass: number | null;
  initiative: number;
  speedMeters: number;
  proficiencyBonus: number;
  hpMax: number | null;
  hpCurrent: number | null;
  hitDice: string | null;
  hitDiceTotal: number;
  hitDiceAvailable: number;
  savingThrows: Partial<Record<AbilityKey, { proficient: boolean }>>;
  skillValues: Record<string, { proficiency: SkillProficiency }>;
  proficiencies: {
    languages: string[];
    tools: string[];
    weapons: string[];
    armor: string[];
  };
  resistances: string[];
  carryingCapacity: number;
  spellcasting: {
    ability: string | null;
    abilityKey: AbilityKey | null;
    modifier: number | null;
    saveDc: number | null;
    attackBonus: number | null;
    preparedLimit: number | null;
    cantripsKnown: number | null;
    spellSlots: Array<{ level: number; slots: number; pact: boolean }>;
  };
  automaticFeatures: AutomaticRuleFeature[];
};

const classSavingThrows: Record<string, AbilityKey[]> = {
  barbarian: ["strength", "constitution"],
  bard: ["dexterity", "charisma"],
  warlock: ["wisdom", "charisma"],
  cleric: ["wisdom", "charisma"],
  druid: ["intelligence", "wisdom"],
  sorcerer: ["constitution", "charisma"],
  fighter: ["strength", "constitution"],
  rogue: ["dexterity", "intelligence"],
  wizard: ["intelligence", "wisdom"],
  monk: ["strength", "dexterity"],
  paladin: ["wisdom", "charisma"],
  ranger: ["strength", "dexterity"],
};

const skillNames: Record<string, string> = {
  insight: "Intuição",
  religion: "Religião",
  persuasion: "Persuasão",
  acrobatics: "Acrobacia",
  performance: "Atuação",
  deception: "Enganação",
  "sleight-of-hand": "Prestidigitação",
  stealth: "Furtividade",
  medicine: "Medicina",
  athletics: "Atletismo",
  survival: "Sobrevivência",
  "animal-handling": "Adestrar Animais",
  perception: "Percepção",
  history: "História",
  arcana: "Arcanismo",
  intimidation: "Intimidação",
};

const abilityLabels: Record<string, string> = {
  strength: "Força",
  dexterity: "Destreza",
  constitution: "Constituição",
  intelligence: "Inteligência",
  wisdom: "Sabedoria",
  charisma: "Carisma",
};
const damageLabels: Record<string, string> = {
  acid: "Ácido",
  cold: "Frio",
  fire: "Fogo",
  lightning: "Elétrico",
  poison: "Veneno",
  thunder: "Trovejante",
  necrotic: "Necrótico",
  radiant: "Radiante",
  psychic: "Psíquico",
  force: "Força",
};
const legacyGrantedSpellRules: Record<string, Record<string, unknown>> = {
  "2014-life-bless": {
    concentration: true,
    scaling: { kind: "targets", base: 3, perSlot: 1 },
  },
  "2014-life-cure-wounds": {
    scaling: { kind: "dice", base: "1d8", perSlot: "1d8" },
    healingBonus: "2 + círculo da magia",
  },
};
const skillAbility: Record<string, AbilityKey> = {
  insight: "wisdom",
  religion: "intelligence",
  persuasion: "charisma",
  acrobatics: "dexterity",
  performance: "charisma",
  deception: "charisma",
  "sleight-of-hand": "dexterity",
  stealth: "dexterity",
  medicine: "wisdom",
  athletics: "strength",
  survival: "wisdom",
  "animal-handling": "wisdom",
  perception: "wisdom",
  history: "intelligence",
  arcana: "intelligence",
  intimidation: "charisma",
};

function numberFrom(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function textFrom(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}
function mechanicsOf(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
function skillKeyForProficiency(id: string, name: string): string | null {
  const keyFromId = id.match(/^2014-proficiency-(.+)$/)?.[1];
  if (keyFromId && skillNames[keyFromId]) return keyFromId;
  const normalizedName = name.toLocaleLowerCase("pt-BR");
  return (
    Object.keys(skillNames).find(
      (key) => skillNames[key].toLocaleLowerCase("pt-BR") === normalizedName,
    ) || null
  );
}
function mechanicValues(
  mechanics: Record<string, unknown>,
  key: string,
): string[] {
  const direct = mechanics[key];
  const nested =
    mechanics.proficiencies &&
    typeof mechanics.proficiencies === "object" &&
    !Array.isArray(mechanics.proficiencies)
      ? (mechanics.proficiencies as Record<string, unknown>)[key]
      : undefined;
  return [
    ...(Array.isArray(direct)
      ? direct
      : typeof direct === "string"
        ? [direct]
        : []),
    ...(Array.isArray(nested)
      ? nested
      : typeof nested === "string"
        ? [nested]
        : []),
  ].filter(
    (value): value is string =>
      typeof value === "string" && value.trim().length > 0,
  );
}

export async function getCharacterRuleAutomation(
  campaignId: string,
  characterId: string,
): Promise<CharacterRuleAutomation | null> {
  const character = await prisma.character.findFirst({
    where: { id: characterId, campaignId },
    select: {
      level: true,
      baseStats: true,
      overrides: true,
      speciesRule: {
        select: {
          id: true,
          name: true,
          size: true,
          baseSpeed: true,
          features: { include: { feature: true } },
        },
      },
      speciesOption: {
        select: {
          id: true,
          name: true,
          mechanics: true,
          features: { include: { feature: true } },
        },
      },
      classRule: {
        select: {
          id: true,
          name: true,
          hitDie: true,
          subclassLevel: true,
          spellcasting: true,
          castingAbility: true,
          progressions: true,
          spellSlotProgressions: true,
          features: { include: { feature: true } },
          spellcastingProfiles: true,
          choiceGroups: { include: { options: true } },
        },
      },
      subclassRule: {
        select: {
          id: true,
          name: true,
          features: { include: { feature: true } },
          spellcastingProfiles: true,
        },
      },
      backgroundRule: {
        select: {
          id: true,
          name: true,
          proficiencies: { include: { proficiency: true } },
          features: { include: { feature: true } },
          choiceGroups: { include: { options: true } },
        },
      },
    },
  });
  if (!character) return null;
  const stats =
    character.baseStats &&
    typeof character.baseStats === "object" &&
    !Array.isArray(character.baseStats)
      ? (character.baseStats as Record<string, unknown>)
      : {};
  const overrides =
    character.overrides &&
    typeof character.overrides === "object" &&
    !Array.isArray(character.overrides)
      ? (character.overrides as Record<string, unknown>)
      : {};
  const abilities = effectiveAbilityScores(stats);
  const speciesMechanics = mechanicsOf(character.speciesOption?.mechanics);
  const finalAbilities = abilities;
  const level = Math.max(1, character.level);
  const classId = character.classRule?.id.replace(/^2014-/, "") || "";
  const progression =
    character.classRule?.progressions.find((item) => item.level === level) ||
    character.classRule?.progressions.find(
      (item) => item.level === Math.min(level, 20),
    );
  const proficiencyBonus =
    progression?.proficiencyBonus ?? proficiencyBonusForLevel(level);
  const dexterityModifier = abilityModifier(finalAbilities.dexterity);
  const constitutionModifier = abilityModifier(finalAbilities.constitution);
  const overrideArmor = numberFrom(overrides.armorClass);
  const overrideHpMax = numberFrom(overrides.hpMax);
  const overrideHpCurrent = numberFrom(overrides.hpCurrent);
  const hitDie = character.classRule?.hitDie
    ? `d${character.classRule.hitDie}`
    : null;
  const hpMax =
    overrideHpMax ??
    (level === 1 && character.classRule
      ? character.classRule.hitDie + constitutionModifier
      : null);
  const resistance = textFrom(speciesMechanics.resistance);
  const structuralMechanics = [
    ...(character.classRule?.features || []),
    ...(character.subclassRule?.features || []),
  ].map((link) => mechanicsOf(link.feature.mechanics));
  const catalogSavingThrows = structuralMechanics.flatMap((mechanics) =>
    Array.isArray(mechanics.savingThrows)
      ? mechanics.savingThrows.filter(
          (key): key is AbilityKey =>
            typeof key === "string" && key in abilityLabels,
        )
      : [],
  );
  const classSkills = catalogSavingThrows.length
    ? catalogSavingThrows
    : classSavingThrows[classId] || [];
  const savingThrows = Object.fromEntries(
    classSkills.map((key) => [key, { proficient: true }]),
  ) as CharacterRuleAutomation["savingThrows"];
  const skillValues: CharacterRuleAutomation["skillValues"] = {};
  const backgroundSkills =
    character.backgroundRule?.proficiencies
      .filter((link) => link.proficiency.kind === "SKILL")
      .map((link) =>
        skillKeyForProficiency(link.proficiency.id, link.proficiency.name),
      )
      .filter((key): key is string => Boolean(key)) || [];
  for (const key of backgroundSkills)
    skillValues[key] = { proficiency: "proficient" };
  const proficiencies = {
    languages: ["Comum"],
    tools: [] as string[],
    weapons: [] as string[],
    armor: [] as string[],
  };
  for (const mechanics of structuralMechanics) {
    proficiencies.languages.push(...mechanicValues(mechanics, "languages"));
    proficiencies.tools.push(...mechanicValues(mechanics, "tools"));
    proficiencies.weapons.push(...mechanicValues(mechanics, "weapons"));
    proficiencies.armor.push(...mechanicValues(mechanics, "armor"));
  }
  for (const link of character.backgroundRule?.proficiencies || []) {
    const proficiency = link.proficiency;
    if (proficiency.kind === "LANGUAGE" && !link.selectable)
      proficiencies.languages.push(proficiency.name);
    if (proficiency.kind === "TOOL") proficiencies.tools.push(proficiency.name);
  }
  if (character.speciesRule?.name === "Draconato")
    proficiencies.languages.push("Dracônico");
  const selectedChoices =
    overrides.ruleChoices &&
    typeof overrides.ruleChoices === "object" &&
    !Array.isArray(overrides.ruleChoices)
      ? (overrides.ruleChoices as Record<string, unknown>)
      : {};
  for (const group of [
    ...(character.classRule?.choiceGroups || []),
    ...(character.backgroundRule?.choiceGroups || []),
  ]) {
    const rawSelected = selectedChoices[group.id];
    const selected = Array.isArray(rawSelected)
      ? rawSelected.filter(
          (value: unknown): value is string => typeof value === "string",
        )
      : [];
    const options = group.options as Array<{ id: string; name: string }>;
    for (const option of options.filter((option) =>
      selected.includes(option.id),
    )) {
      const normalized = option.name.toLocaleLowerCase("pt-BR");
      const skillKey = Object.keys(skillNames).find(
        (key) => skillNames[key].toLocaleLowerCase("pt-BR") === normalized,
      );
      if (skillKey)
        skillValues[skillKey] = {
          ...(skillValues[skillKey] || {}),
          proficiency: "proficient",
        };
      else proficiencies.languages.push(option.name);
    }
  }
  const speedMeters = character.speciesRule?.baseSpeed ?? 9;
  const carryingCapacity = Math.max(0, finalAbilities.strength * 15);
  const profile =
    character.classRule?.spellcastingProfiles.find(
      (item) => !item.subclassId,
    ) || character.subclassRule?.spellcastingProfiles[0];
  const abilityKey = (profile?.abilityKey ||
    character.classRule?.castingAbility) as AbilityKey | null;
  const spellModifier = abilityKey
    ? abilityModifier(finalAbilities[abilityKey])
    : null;
  const spellcasting = {
    ability: abilityKey ? abilityLabels[abilityKey] : null,
    abilityKey,
    modifier: spellModifier,
    saveDc:
      spellModifier === null ? null : 8 + proficiencyBonus + spellModifier,
    attackBonus:
      spellModifier === null ? null : proficiencyBonus + spellModifier,
    preparedLimit:
      profile?.acquisitionMode === "PREPARED" &&
      abilityKey &&
      spellModifier !== null
        ? Math.max(
            1,
            (character.classRule?.spellcasting === "HALF"
              ? Math.floor(level / 2)
              : level) + spellModifier,
          )
        : null,
    cantripsKnown: progression?.cantripsKnown ?? null,
    spellSlots: (character.classRule?.spellSlotProgressions || [])
      .filter((item) => item.level === level && item.slots > 0)
      .map((item) => ({
        level: item.spellLevel,
        slots: item.slots,
        pact: item.pact,
      })),
  };
  const automaticFeatures: AutomaticRuleFeature[] = [];
  const addFeatures = (
    origin: string,
    links: Array<{
      level?: number | null;
      feature: {
        id: string;
        name: string;
        summary: string | null;
        mechanics: unknown;
        level: number | null;
      };
    }>,
  ) => {
    for (const link of links) {
      const mechanics = mechanicsOf(link.feature.mechanics);
      if (
        (link.level ?? link.feature.level ?? 1) > level ||
        mechanics.structuralOnly
      )
        continue;
      const breath =
        link.feature.id === "2014-species-dragonborn-breath"
          ? {
              ...mechanics,
              ...speciesMechanics,
              activation: "Ação",
              damageDice: Object.entries(
                mechanics.progression &&
                  typeof mechanics.progression === "object" &&
                  !Array.isArray(mechanics.progression)
                  ? (mechanics.progression as Record<string, unknown>)
                  : {},
              )
                .sort(([left], [right]) => Number(left) - Number(right))
                .reduce(
                  (dice, [threshold, value]) =>
                    level >= Number(threshold) ? String(value) : dice,
                  "2d6",
                ),
              area:
                speciesMechanics.breathShape === "line"
                  ? "linha de 9 metros"
                  : "cone de 4,5 metros",
              saveAbility: "Constituição",
              saveDc: 8 + constitutionModifier + proficiencyBonus,
              halfOnSave: true,
              maxUses: 1,
              recovery: "Descanso curto ou longo",
            }
          : mechanics;
      const breathDescription =
        link.feature.id === "2014-species-dragonborn-breath"
          ? `${breath.damageDice} de ${damageLabels[String(breath.damageType)] || String(breath.damageType || "dano")} em ${breath.area}. Em caso de falha no teste de Constituição, a criatura sofre o dano integral; em caso de sucesso, sofre metade.`
          : link.feature.summary;
      automaticFeatures.push({
        id: link.feature.id,
        name: link.feature.name,
        description: breathDescription,
        source: origin,
        level: link.level ?? link.feature.level,
        acquisitionLevel: link.level ?? link.feature.level,
        mechanics: breath,
        category: "ABILITY",
      });
      const grantedSpells = Array.isArray(breath.grantedSpells)
        ? breath.grantedSpells
        : [];
      for (const spell of grantedSpells)
        if (spell && typeof spell === "object" && !Array.isArray(spell)) {
          const entry = spell as Record<string, unknown>;
          if (
            typeof entry.id === "string" &&
            typeof entry.name === "string" &&
            typeof entry.description === "string"
          ) {
            const spellMechanics = {
              ...entry,
              ...legacyGrantedSpellRules[entry.id],
              healingBonus: entry.healingBonus ?? mechanics.healingBonus,
            };
            automaticFeatures.push({
              id: entry.id,
              name: entry.name,
              description: entry.description,
              source: origin,
              level: typeof entry.level === "number" ? entry.level : 1,
              acquisitionLevel: link.level ?? link.feature.level,
              mechanics: spellMechanics,
              category:
                typeof entry.level === "number" && entry.level === 0
                  ? "CANTRIP"
                  : "SPELL",
            });
          }
        }
    }
  };
  addFeatures(
    `Raça — ${character.speciesRule?.name || ""}`,
    (character.speciesRule?.features || []).filter(
      (link) => !link.optionId || link.optionId === character.speciesOption?.id,
    ),
  );
  addFeatures(
    `Ancestralidade — ${character.speciesOption?.name || ""}`,
    character.speciesOption?.features || [],
  );
  addFeatures(
    `Classe — ${character.classRule?.name || ""}`,
    character.classRule?.features || [],
  );
  addFeatures(
    `Subclasse — ${character.subclassRule?.name || ""}`,
    character.subclassRule?.features || [],
  );
  addFeatures(
    `Antecedente — ${character.backgroundRule?.name || ""}`,
    character.backgroundRule?.features || [],
  );
  return {
    baseAbilities: abilities,
    finalAbilities,
    armorClass: overrideArmor ?? 10 + dexterityModifier,
    initiative: numberFrom(overrides.initiative) ?? dexterityModifier,
    speedMeters: numberFrom(overrides.speedMeters) ?? speedMeters,
    proficiencyBonus,
    hpMax,
    hpCurrent: overrideHpCurrent ?? hpMax,
    hitDice: hitDie,
    hitDiceTotal: level,
    hitDiceAvailable: numberFrom(overrides.hitDiceAvailable) ?? level,
    savingThrows,
    skillValues,
    proficiencies: {
      languages: [...new Set(proficiencies.languages)],
      tools: [...new Set(proficiencies.tools)],
      weapons: [...new Set(proficiencies.weapons)],
      armor: [...new Set(proficiencies.armor)],
    },
    resistances: resistance ? [damageLabels[resistance] || resistance] : [],
    carryingCapacity,
    spellcasting,
    automaticFeatures,
  };
}
