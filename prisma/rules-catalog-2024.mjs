const SOURCE_ID = "dnd-srd-5.2.1";

const species = [
  ["aasimar", "Aasimar"], ["dragonborn", "Draconato"], ["dwarf", "Anão"],
  ["elf", "Elfo"], ["gnome", "Gnomo"], ["goliath", "Golias"],
  ["halfling", "Halfling"], ["human", "Humano"], ["orc", "Orc"],
];

const classes = [
  ["barbarian", "Bárbaro", 12, "NONE", null],
  ["bard", "Bardo", 8, "FULL", "charisma"],
  ["cleric", "Clérigo", 8, "FULL", "wisdom"],
  ["druid", "Druida", 8, "FULL", "wisdom"],
  ["fighter", "Guerreiro", 10, "NONE", null],
  ["monk", "Monge", 8, "NONE", null],
  ["paladin", "Paladino", 10, "HALF", "charisma"],
  ["ranger", "Patrulheiro", 10, "HALF", "wisdom"],
  ["rogue", "Ladino", 8, "NONE", null],
  ["sorcerer", "Feiticeiro", 6, "FULL", "charisma"],
  ["warlock", "Bruxo", 8, "PACT", "charisma"],
  ["wizard", "Mago", 6, "FULL", "intelligence"],
];

const backgrounds = ["acolyte", "criminal", "sage", "soldier"];
const backgroundNames = { acolyte: "Acólito", criminal: "Criminoso", sage: "Sábio", soldier: "Soldado" };
const alignments = [
  ["lawful-good", "Leal e Bom"], ["neutral-good", "Neutro e Bom"], ["chaotic-good", "Caótico e Bom"],
  ["lawful-neutral", "Leal e Neutro"], ["neutral", "Neutro"], ["chaotic-neutral", "Caótico e Neutro"],
  ["lawful-evil", "Leal e Mau"], ["neutral-evil", "Neutro e Mau"], ["chaotic-evil", "Caótico e Mau"],
];
const abilities = ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"];
const skills = [
  ["acrobatics", "Acrobacia", "dexterity"], ["animal-handling", "Lidar com Animais", "wisdom"],
  ["arcana", "Arcanismo", "intelligence"], ["athletics", "Atletismo", "strength"],
  ["deception", "Enganação", "charisma"], ["history", "História", "intelligence"],
  ["insight", "Intuição", "wisdom"], ["intimidation", "Intimidação", "charisma"],
  ["investigation", "Investigação", "intelligence"], ["medicine", "Medicina", "wisdom"],
  ["nature", "Natureza", "intelligence"], ["perception", "Percepção", "wisdom"],
  ["performance", "Atuação", "charisma"], ["persuasion", "Persuasão", "charisma"],
  ["religion", "Religião", "intelligence"], ["sleight-of-hand", "Prestidigitação", "dexterity"],
  ["stealth", "Furtividade", "dexterity"], ["survival", "Sobrevivência", "wisdom"],
];

export async function seedRulesCatalog2024(prisma) {
  await prisma.ruleSource.upsert({
    where: { id: SOURCE_ID },
    create: {
      id: SOURCE_ID,
      edition: "DND_2024",
      kind: "OFFICIAL_SRD",
      name: "D&D SRD 5.2.1",
      referenceUrl: "https://www.dndbeyond.com/srd",
      attribution: "Conteúdo derivado do System Reference Document v5.2.1, Creative Commons Attribution 4.0 International.",
    },
    update: { edition: "DND_2024", kind: "OFFICIAL_SRD", name: "D&D SRD 5.2.1", referenceUrl: "https://www.dndbeyond.com/srd" },
  });

  for (const [id, name] of species) {
    await prisma.ruleSpecies.upsert({
      where: { id },
      create: { id, sourceId: SOURCE_ID, name, summary: "Opção de espécie do catálogo 2024." },
      update: { sourceId: SOURCE_ID, name },
    });
  }

  for (const [id, name, hitDie, spellcasting, castingAbility] of classes) {
    await prisma.ruleClass.upsert({
      where: { id },
      create: { id, sourceId: SOURCE_ID, name, hitDie, subclassLevel: 3, spellcasting, castingAbility, summary: "Classe do catálogo 2024." },
      update: { sourceId: SOURCE_ID, name, hitDie, subclassLevel: 3, spellcasting, castingAbility },
    });
    for (let level = 1; level <= 20; level += 1) {
      await prisma.ruleClassProgression.upsert({
        where: { classId_level: { classId: id, level } },
        create: { classId: id, level, proficiencyBonus: 2 + Math.floor((level - 1) / 4) },
        update: { proficiencyBonus: 2 + Math.floor((level - 1) / 4) },
      });
    }
    if (spellcasting !== "NONE") {
      await prisma.ruleSpellcastingProfile.upsert({
        where: { id: `${id}-spellcasting` },
        create: { id: `${id}-spellcasting`, classId: id, abilityKey: castingAbility, startLevel: 1, progression: spellcasting, acquisitionMode: spellcasting === "PACT" ? "KNOWN" : "PREPARED", pactSlots: spellcasting === "PACT" },
        update: { classId: id, abilityKey: castingAbility, progression: spellcasting, acquisitionMode: spellcasting === "PACT" ? "KNOWN" : "PREPARED", pactSlots: spellcasting === "PACT" },
      });
    }
  }

  for (const id of backgrounds) {
    await prisma.ruleBackground.upsert({
      where: { id },
      create: { id, sourceId: SOURCE_ID, name: backgroundNames[id], summary: "Antecedente do catálogo 2024 disponível no SRD." },
      update: { sourceId: SOURCE_ID, name: backgroundNames[id] },
    });
  }

  for (const [id, name] of alignments) {
    await prisma.ruleAlignment.upsert({
      where: { id },
      create: { id, sourceId: SOURCE_ID, name, summary: "Tendência descritiva; não concede modificador automático." },
      update: { sourceId: SOURCE_ID, name },
    });
  }

  for (const key of abilities) {
    await prisma.ruleProficiency.upsert({
      where: { id: `ability-${key}` },
      create: { id: `ability-${key}`, sourceId: SOURCE_ID, kind: "ABILITY", name: key, abilityKey: key },
      update: { sourceId: SOURCE_ID, kind: "ABILITY", name: key, abilityKey: key },
    });
    await prisma.ruleProficiency.upsert({
      where: { id: `saving-throw-${key}` },
      create: { id: `saving-throw-${key}`, sourceId: SOURCE_ID, kind: "SAVING_THROW", name: `Teste de resistência: ${key}`, abilityKey: key },
      update: { sourceId: SOURCE_ID, kind: "SAVING_THROW", name: `Teste de resistência: ${key}`, abilityKey: key },
    });
  }
  for (const [id, name, abilityKey] of skills) {
    await prisma.ruleProficiency.upsert({
      where: { id: `skill-${id}` },
      create: { id: `skill-${id}`, sourceId: SOURCE_ID, kind: "SKILL", name, abilityKey },
      update: { sourceId: SOURCE_ID, kind: "SKILL", name, abilityKey },
    });
  }
}

export const rulesCatalogCounts2024 = { species: species.length, classes: classes.length, backgrounds: backgrounds.length, alignments: alignments.length, skills: skills.length };
