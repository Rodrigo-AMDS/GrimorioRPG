const SOURCE_ID = "dnd-phb-2014";

const species = [
  ["2014-dwarf", "Anão"], ["2014-elf", "Elfo"], ["2014-halfling", "Halfling"],
  ["2014-human", "Humano"], ["2014-dragonborn", "Draconato"], ["2014-gnome", "Gnomo"],
  ["2014-half-elf", "Meio-Elfo"], ["2014-half-orc", "Meio-Orc"], ["2014-tiefling", "Tiefling"],
];

const speciesOptions = [
  ["2014-dwarf", "SUBSPECIES", "2014-dwarf-hill", "Anão da Colina"],
  ["2014-dwarf", "SUBSPECIES", "2014-dwarf-mountain", "Anão da Montanha"],
  ["2014-elf", "SUBSPECIES", "2014-elf-high", "Alto Elfo"],
  ["2014-elf", "SUBSPECIES", "2014-elf-wood", "Elfo da Floresta"],
  ["2014-elf", "SUBSPECIES", "2014-elf-dark", "Elfo Negro"],
  ["2014-halfling", "SUBSPECIES", "2014-halfling-lightfoot", "Pés-Leves"],
  ["2014-halfling", "SUBSPECIES", "2014-halfling-stout", "Robusto"],
  ["2014-gnome", "SUBSPECIES", "2014-gnome-forest", "Gnomo da Floresta"],
  ["2014-gnome", "SUBSPECIES", "2014-gnome-rock", "Gnomo das Rochas"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-blue", "Azul"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-white", "Branco"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-black", "Negro"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-green", "Verde"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-red", "Vermelho"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-bronze", "Bronze"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-copper", "Cobre"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-brass", "Latão"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-gold", "Ouro"],
  ["2014-dragonborn", "ANCESTRY", "2014-dragonborn-silver", "Prata"],
];

const ancestryMechanics = {
  "2014-dragonborn-blue": { damageType: "lightning", breathShape: "line", resistance: "lightning", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-white": { damageType: "cold", breathShape: "cone", resistance: "cold", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-black": { damageType: "acid", breathShape: "line", resistance: "acid", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-green": { damageType: "poison", breathShape: "cone", resistance: "poison", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-red": { damageType: "fire", breathShape: "cone", resistance: "fire", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-bronze": { damageType: "lightning", breathShape: "line", resistance: "lightning", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-copper": { damageType: "acid", breathShape: "line", resistance: "acid", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-brass": { damageType: "fire", breathShape: "line", resistance: "fire", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-gold": { damageType: "fire", breathShape: "cone", resistance: "fire", abilityBonuses: { strength: 2, charisma: 1 } },
  "2014-dragonborn-silver": { damageType: "cold", breathShape: "cone", resistance: "cold", abilityBonuses: { strength: 2, charisma: 1 } },
};

const classes = [
  ["barbarian", "Bárbaro", 3, "Caminho Primitivo", 12, "NONE", null],
  ["bard", "Bardo", 3, "Colégio de Bardo", 8, "FULL", "charisma"],
  ["warlock", "Bruxo", 1, "Patrono Transcendental", 8, "PACT", "charisma"],
  ["cleric", "Clérigo", 1, "Domínio Divino", 8, "FULL", "wisdom"],
  ["druid", "Druida", 2, "Círculo Druídico", 8, "FULL", "wisdom"],
  ["sorcerer", "Feiticeiro", 1, "Origem da Feitiçaria", 6, "FULL", "charisma"],
  ["fighter", "Guerreiro", 3, "Arquétipo Marcial", 10, "NONE", null],
  ["rogue", "Ladino", 3, "Arquétipo Ladino", 8, "NONE", null],
  ["wizard", "Mago", 2, "Tradição Arcana", 6, "FULL", "intelligence"],
  ["monk", "Monge", 3, "Tradição Monástica", 8, "NONE", null],
  ["paladin", "Paladino", 3, "Juramento Sagrado", 10, "HALF", "charisma"],
  ["ranger", "Patrulheiro", 3, "Arquétipo de Patrulheiro", 10, "HALF", "wisdom"],
];

const classProficiencyMechanics = {
  barbarian: { savingThrows: ["strength", "constitution"], armor: ["Leves", "Médias", "Escudos"], weapons: ["Simples", "Marciais"] },
  bard: { savingThrows: ["dexterity", "charisma"], armor: ["Leves"], weapons: ["Simples", "Bestas de mão", "Espadas longas", "Espadas curtas", "Rapieiras"], tools: ["Três instrumentos musicais"] },
  warlock: { savingThrows: ["wisdom", "charisma"], armor: ["Leves"], weapons: ["Simples"] },
  cleric: { savingThrows: ["wisdom", "charisma"], armor: ["Leves", "Médias", "Escudos"], weapons: ["Simples"] },
  druid: { savingThrows: ["intelligence", "wisdom"], armor: ["Leves", "Médias", "Escudos (não metálicos)"], weapons: ["Clavas", "Adagas", "Dardos", "Azagaias", "Maças", "Bordões", "Cimitarras", "Foices", "Fundas", "Lanças"], tools: ["Kit de herbalismo"] },
  sorcerer: { savingThrows: ["constitution", "charisma"], weapons: ["Adagas", "Dardos", "Fundas", "Bordões", "Bestas leves"] },
  fighter: { savingThrows: ["strength", "constitution"], armor: ["Todas as armaduras", "Escudos"], weapons: ["Simples", "Marciais"] },
  rogue: { savingThrows: ["dexterity", "intelligence"], armor: ["Leves"], weapons: ["Simples", "Bestas de mão", "Espadas longas", "Espadas curtas", "Rapieiras"], tools: ["Ferramentas de ladrão"] },
  wizard: { savingThrows: ["intelligence", "wisdom"], weapons: ["Adagas", "Dardos", "Fundas", "Bordões", "Bestas leves"] },
  monk: { savingThrows: ["strength", "dexterity"], weapons: ["Armas simples", "Espadas curtas"] },
  paladin: { savingThrows: ["wisdom", "charisma"], armor: ["Todas as armaduras", "Escudos"], weapons: ["Simples", "Marciais"] },
  ranger: { savingThrows: ["strength", "dexterity"], armor: ["Leves", "Médias", "Escudos"], weapons: ["Simples", "Marciais"] },
};

const subclasses = [
  ["barbarian", [["berserker", "Fúria Berserker"], ["totem-warrior", "Guerreiro Totêmico"]]],
  ["bard", [["lore", "Colégio do Conhecimento"], ["valor", "Colégio da Bravura"]]],
  ["warlock", [["archfey", "Arquifada"], ["fiend", "Infernal"], ["great-old-one", "Grande Antigo"]]],
  ["cleric", [["knowledge", "Conhecimento"], ["trickery", "Enganação"], ["war", "Guerra"], ["light", "Luz"], ["nature", "Natureza"], ["tempest", "Tempestade"], ["life", "Vida"]]],
  ["druid", [["land", "Círculo da Terra"], ["moon", "Círculo da Lua"]]],
  ["sorcerer", [["draconic", "Linhagem Dracônica"], ["wild-magic", "Magia Selvagem"]]],
  ["fighter", [["champion", "Campeão"], ["battle-master", "Mestre de Batalha"], ["eldritch-knight", "Cavaleiro Arcano"]]],
  ["rogue", [["thief", "Ladrão"], ["assassin", "Assassino"], ["arcane-trickster", "Trapaceiro Arcano"]]],
  ["wizard", [["abjuration", "Abjuração"], ["conjuration", "Conjuração"], ["divination", "Adivinhação"], ["enchantment", "Encantamento"], ["evocation", "Evocação"], ["illusion", "Ilusão"], ["necromancy", "Necromancia"], ["transmutation", "Transmutação"]]],
  ["monk", [["open-hand", "Mão Aberta"], ["shadow", "Sombra"], ["four-elements", "Quatro Elementos"]]],
  ["paladin", [["devotion", "Devoção"], ["ancients", "Anciões"], ["vengeance", "Vingança"]]],
  ["ranger", [["hunter", "Caçador"], ["beast-master", "Mestre das Feras"]]],
];

const backgroundCatalog = [
  { id: "acolyte", name: "Acólito", skills: ["insight", "religion"], languages: 2, tools: [], equipment: ["holy-symbol", "prayer-book", "incense", "vestments", "common-clothes", "pouch"], feature: "Abrigo dos Fiéis" },
  { id: "guild-artisan", name: "Artesão de Guilda", skills: ["insight", "persuasion"], languages: 1, tools: ["artisan-tools"], equipment: ["artisan-tools", "letter-of-introduction", "traveler-clothes", "pouch"], feature: "Membro da Guilda", choice: { id: "guild-artisan-tools", name: "Ferramenta de artesão", min: 1, max: 1, options: ["alchemist-supplies", "brewer-supplies", "calligrapher-supplies", "carpenter-tools", "cartographer-tools", "cobbler-tools", "cook-utensils", "glassblower-tools", "jeweler-tools", "leatherworker-tools", "mason-tools", "painter-supplies", "potter-tools", "smith-tools", "tinker-tools", "weaver-tools", "woodcarver-tools"] } },
  { id: "entertainer", name: "Artista", skills: ["acrobatics", "performance"], tools: ["disguise-kit", "musical-instrument"], equipment: ["musical-instrument", "favor-costume", "costume", "pouch"], feature: "Pela Aclamação Popular", choice: { id: "entertainer-instrument", name: "Instrumento musical", min: 1, max: 1, options: ["bagpipes", "drum", "dulcimer", "flute", "lute", "lyre", "horn", "pan-flute", "shawm", "viol"] } },
  { id: "charlatan", name: "Charlatão", skills: ["deception", "sleight-of-hand"], tools: ["disguise-kit", "forgery-kit"], equipment: ["fine-clothes", "disguise-kit", "con-tools", "pouch"], feature: "Identidade Falsa" },
  { id: "criminal", name: "Criminoso", skills: ["deception", "stealth"], tools: ["thieves-tools", "gaming-set"], equipment: ["crowbar", "dark-common-clothes", "pouch"], feature: "Contato Criminoso", choice: { id: "criminal-gaming-set", name: "Conjunto de jogos", min: 1, max: 1, options: ["dice-set", "dragonchess-set", "playing-card-set", "three-dragon-ante"] } },
  { id: "hermit", name: "Eremita", skills: ["medicine", "religion"], languages: 1, tools: ["herbalism-kit"], equipment: ["scroll-case", "winter-blanket", "common-clothes", "herbalism-kit", "pouch"], feature: "Descoberta" },
  { id: "outlander", name: "Forasteiro", skills: ["athletics", "survival"], languages: 1, tools: ["musical-instrument"], equipment: ["staff", "hunting-trap", "trophy", "traveler-clothes", "pouch"], feature: "Errante", choice: { id: "outlander-instrument", name: "Instrumento musical", min: 1, max: 1, options: ["bagpipes", "drum", "dulcimer", "flute", "lute", "lyre", "horn", "pan-flute", "shawm", "viol"] } },
  { id: "folk-hero", name: "Herói do Povo", skills: ["animal-handling", "survival"], tools: ["artisan-tools", "vehicles-land"], equipment: ["artisan-tools", "shovel", "iron-pot", "common-clothes", "pouch"], feature: "Hospitalidade Rústica", choice: { id: "folk-hero-tools", name: "Ferramenta de artesão", min: 1, max: 1, options: ["alchemist-supplies", "brewer-supplies", "carpenter-tools", "cook-utensils", "smith-tools", "woodcarver-tools"] } },
  { id: "sailor", name: "Marinheiro", skills: ["athletics", "perception"], tools: ["navigator-tools", "vehicles-water"], equipment: ["belaying-pin", "silk-rope", "lucky-charm", "common-clothes", "pouch"], feature: "Passagem de Navio" },
  { id: "noble", name: "Nobre", skills: ["history", "persuasion"], languages: 1, tools: ["gaming-set"], equipment: ["fine-clothes", "signet-ring", "scroll-of-pedigree", "pouch"], feature: "Posição de Privilégio", choice: { id: "noble-gaming-set", name: "Conjunto de jogos", min: 1, max: 1, options: ["dice-set", "dragonchess-set", "playing-card-set", "three-dragon-ante"] } },
  { id: "urchin", name: "Órfão", skills: ["sleight-of-hand", "stealth"], tools: ["disguise-kit", "thieves-tools"], equipment: ["small-knife", "city-map", "pet-mouse", "token-memory", "common-clothes", "pouch"], feature: "Segredos da Cidade" },
  { id: "sage", name: "Sábio", skills: ["arcana", "history"], languages: 2, equipment: ["ink", "quill", "small-knife", "letter-dead-colleague", "common-clothes", "pouch"], feature: "Pesquisador" },
  { id: "soldier", name: "Soldado", skills: ["athletics", "intimidation"], tools: ["gaming-set", "vehicles-land"], equipment: ["insignia-rank", "trophy-enemy", "gaming-set", "common-clothes", "pouch"], feature: "Patente Militar", choice: { id: "soldier-gaming-set", name: "Conjunto de jogos", min: 1, max: 1, options: ["dice-set", "dragonchess-set", "playing-card-set", "three-dragon-ante"] } },
  { id: "criminal-spy", name: "Espião", variantOf: "criminal", skills: ["deception", "stealth"], tools: ["thieves-tools", "gaming-set"], equipment: ["crowbar", "dark-common-clothes", "pouch"], feature: "Contato Criminoso", variant: true },
  { id: "entertainer-gladiator", name: "Gladiador", variantOf: "entertainer", skills: ["acrobatics", "performance"], tools: ["disguise-kit", "musical-instrument"], equipment: ["unusual-weapon", "favor-admirer", "costume", "pouch"], feature: "Pela Aclamação Popular", variant: true },
  { id: "guild-artisan-merchant", name: "Mercador de Guilda", variantOf: "guild-artisan", skills: ["insight", "persuasion"], languages: 1, tools: ["artisan-tools"], equipment: ["artisan-tools", "letter-of-introduction", "traveler-clothes", "pouch"], feature: "Membro da Guilda", variant: true },
  { id: "noble-knight", name: "Cavaleiro", variantOf: "noble", skills: ["history", "persuasion"], languages: 1, tools: ["gaming-set"], equipment: ["fine-clothes", "signet-ring", "scroll-of-pedigree", "pouch"], feature: "Posição de Privilégio", variant: true },
  { id: "sailor-pirate", name: "Pirata", variantOf: "sailor", skills: ["athletics", "perception"], tools: ["navigator-tools", "vehicles-water"], equipment: ["belaying-pin", "silk-rope", "lucky-charm", "common-clothes", "pouch"], feature: "Passagem de Navio", variant: true },
];

const backgroundProficiencies = new Map([
  ["insight", ["SKILL", "Intuição", "wisdom"]], ["religion", ["SKILL", "Religião", "intelligence"]], ["persuasion", ["SKILL", "Persuasão", "charisma"]], ["acrobatics", ["SKILL", "Acrobacia", "dexterity"]], ["performance", ["SKILL", "Atuação", "charisma"]], ["deception", ["SKILL", "Enganação", "charisma"]], ["sleight-of-hand", ["SKILL", "Prestidigitação", "dexterity"]], ["stealth", ["SKILL", "Furtividade", "dexterity"]], ["medicine", ["SKILL", "Medicina", "wisdom"]], ["athletics", ["SKILL", "Atletismo", "strength"]], ["survival", ["SKILL", "Sobrevivência", "wisdom"]], ["animal-handling", ["SKILL", "Lidar com Animais", "wisdom"]], ["perception", ["SKILL", "Percepção", "wisdom"]], ["history", ["SKILL", "História", "intelligence"]], ["arcana", ["SKILL", "Arcanismo", "intelligence"]], ["intimidation", ["SKILL", "Intimidação", "charisma"]],
]);

const toolNames = { "artisan-tools": "Ferramentas de artesão", "disguise-kit": "Kit de disfarce", "musical-instrument": "Instrumento musical", "forgery-kit": "Kit de falsificação", "thieves-tools": "Ferramentas de ladrão", "gaming-set": "Conjunto de jogos", "herbalism-kit": "Kit de herbalismo", "navigator-tools": "Ferramentas de navegador", "vehicles-land": "Veículos terrestres", "vehicles-water": "Veículos aquáticos" };
const alignments = [["lawful-good", "Leal e Bom"], ["neutral-good", "Neutro e Bom"], ["chaotic-good", "Caótico e Bom"], ["lawful-neutral", "Leal e Neutro"], ["neutral", "Neutro"], ["chaotic-neutral", "Caótico e Neutro"], ["lawful-evil", "Leal e Mau"], ["neutral-evil", "Neutro e Mau"], ["chaotic-evil", "Caótico e Mau"]];

const fullCasterSlots = [[], [2], [3, 2], [4, 2], [4, 3, 2], [4, 3, 2, 0], [4, 3, 3, 0], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 0], [4, 3, 3, 3, 2, 1, 0, 0], [4, 3, 3, 3, 2, 1, 0, 0, 0], [4, 3, 3, 3, 2, 1, 0, 0, 0, 0], [4, 3, 3, 3, 2, 1, 0, 0, 0, 0], [4, 3, 3, 3, 2, 1, 0, 0, 0, 0], [4, 3, 3, 3, 2, 1, 0, 0, 0, 0], [4, 3, 3, 3, 2, 1, 0, 0, 0], [4, 3, 3, 3, 2, 1, 0, 0, 0]];

const fixedAverageByDie = { 6: 4, 8: 5, 10: 6, 12: 7 };

export async function seedRulesCatalog2014(prisma) {
  await prisma.ruleSource.upsert({
    where: { id: SOURCE_ID },
    create: { id: SOURCE_ID, edition: "DND_2014", kind: "LICENSED", name: "D&D 5e — Livro do Jogador (2014)", attribution: "Catálogo estruturado autorizado do projeto." },
    update: { edition: "DND_2014", kind: "LICENSED", name: "D&D 5e — Livro do Jogador (2014)" },
  });
  for (const [id, name] of species) await prisma.ruleSpecies.upsert({ where: { id }, create: { id, sourceId: SOURCE_ID, name, summary: "Raça do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, name } });
  for (const [speciesId, kind, id, name] of speciesOptions) await prisma.ruleSpeciesOption.upsert({ where: { id }, create: { id, speciesId, kind, name, summary: "Escolha complementar do catálogo D&D 5e 2014.", mechanics: ancestryMechanics[id] || {} }, update: { speciesId, kind, name, mechanics: ancestryMechanics[id] || {} } });
  const upsertFeature = async (id, name, kind, summary, mechanics = {}) => prisma.ruleFeature.upsert({ where: { id }, create: { id, sourceId: SOURCE_ID, kind, name, summary, mechanics }, update: { sourceId: SOURCE_ID, kind, name, summary, mechanics } });
  const dragonbornFeature = await upsertFeature("2014-species-dragonborn-breath", "Arma de sopro", "SPECIES", "Como uma ação, o draconato expele energia em uma área determinada por sua ancestralidade. As criaturas na área fazem um teste de resistência de Constituição; em caso de sucesso sofrem metade do dano.", { damageDice: "2d6", saveAbility: "constitution", saveDc: "8 + proficiência + modificador de Constituição", progression: { 1: "2d6", 6: "3d6", 11: "4d6", 16: "5d6" } });
  await prisma.ruleSpeciesFeature.upsert({ where: { speciesId_featureId: { speciesId: "2014-dragonborn", featureId: dragonbornFeature.id } }, create: { speciesId: "2014-dragonborn", featureId: dragonbornFeature.id, level: 1 }, update: { level: 1 } });
  for (const [optionId, mechanics] of Object.entries(ancestryMechanics)) {
    const feature = await upsertFeature(`2014-${optionId}-ancestry`, "Ancestralidade dracônica", "SPECIES", "Determina o tipo de dano da arma de sopro e concede resistência ao mesmo tipo de dano.", { structuralOnly: true, ...mechanics });
    await prisma.ruleSpeciesFeature.upsert({ where: { speciesId_featureId: { speciesId: "2014-dragonborn", featureId: feature.id } }, create: { speciesId: "2014-dragonborn", optionId, featureId: feature.id, level: 1 }, update: { optionId, level: 1 } });
  }
  for (const [id, name, subclassLevel, specializationLabel, hitDie, spellcasting, castingAbility] of classes) {
    await prisma.ruleClass.upsert({ where: { id }, create: { id, sourceId: SOURCE_ID, name, subclassLevel, specializationLabel, hitDie, spellcasting, castingAbility, summary: "Classe do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, name, subclassLevel, specializationLabel, hitDie, spellcasting, castingAbility } });
    for (const [key, name] of subclasses.find(([classId]) => classId === id)?.[1] || []) {
      await prisma.ruleSubclass.upsert({ where: { id: `2014-${id}-${key}` }, create: { id: `2014-${id}-${key}`, sourceId: SOURCE_ID, classId: id, name, summary: "Subclasse do catálogo D&D 5e 2014.", acquisitionLevel: subclassLevel }, update: { sourceId: SOURCE_ID, classId: id, name, acquisitionLevel: subclassLevel } });
    }
    for (let level = 1; level <= 20; level += 1) {
      const proficiencyBonus = 2 + Math.floor((level - 1) / 4);
      const isFull = spellcasting === "FULL";
      const isHalf = spellcasting === "HALF";
      const cantripsKnown = isFull ? (id === "cleric" || id === "druid" ? Math.min(4, 3 + Math.floor((level - 1) / 4)) : Math.min(5, 3 + Math.floor((level - 1) / 4))) : null;
      const preparedSpells = isFull ? Math.max(1, level + 0) : isHalf ? Math.max(1, Math.floor(level / 2) + 1) : null;
      await prisma.ruleClassProgression.upsert({ where: { classId_level: { classId: id, level } }, create: { classId: id, level, proficiencyBonus, cantripsKnown, preparedSpells }, update: { proficiencyBonus, cantripsKnown, preparedSpells } });
      const slots = isFull ? fullCasterSlots[level] || [] : isHalf ? fullCasterSlots[Math.min(20, Math.ceil(level / 2))] || [] : [];
      for (let spellLevel = 1; spellLevel <= slots.length; spellLevel += 1) {
        const count = slots[spellLevel - 1];
        if (!count) continue;
        await prisma.ruleSpellSlotProgression.upsert({ where: { classId_level_spellLevel_pact: { classId: id, level, spellLevel, pact: false } }, create: { classId: id, level, spellLevel, slots: count, pact: false }, update: { slots: count } });
      }
    }
    if (spellcasting !== "NONE") await prisma.ruleSpellcastingProfile.upsert({ where: { id: `2014-${id}-spellcasting` }, create: { id: `2014-${id}-spellcasting`, classId: id, abilityKey: castingAbility, startLevel: 1, progression: spellcasting, acquisitionMode: spellcasting === "PACT" ? "KNOWN" : "PREPARED", pactSlots: spellcasting === "PACT" }, update: { classId: id, abilityKey: castingAbility, startLevel: 1, progression: spellcasting, acquisitionMode: spellcasting === "PACT" ? "KNOWN" : "PREPARED", pactSlots: spellcasting === "PACT" } });
    if (["bard", "ranger", "sorcerer", "warlock"].includes(id)) await prisma.ruleSpellcastingProfile.updateMany({ where: { classId: id }, data: { acquisitionMode: "KNOWN" } });
    const proficiencyFeature = await upsertFeature(`2014-${id}-proficiencies`, "Proficiências de classe", "CLASS", "Proficiências estruturais concedidas pela classe.", { structuralOnly: true, ...classProficiencyMechanics[id] });
    await prisma.ruleClassFeature.upsert({ where: { classId_featureId: { classId: id, featureId: proficiencyFeature.id } }, create: { classId: id, featureId: proficiencyFeature.id, level: 1 }, update: { level: 1 } });
  }
  const clericCasting = await upsertFeature("2014-cleric-spellcasting", "Conjuração", "CLASS", "O Clérigo utiliza Sabedoria como atributo de conjuração. A CD para resistir às suas magias é 8 + bônus de proficiência + modificador de Sabedoria; o ataque mágico usa bônus de proficiência + modificador de Sabedoria.", { structuralOnly: true, abilityKey: "wisdom" });
  await prisma.ruleClassFeature.upsert({ where: { classId_featureId: { classId: "cleric", featureId: clericCasting.id } }, create: { classId: "cleric", featureId: clericCasting.id, level: 1 }, update: { level: 1 } });
  const lifeFeature = await upsertFeature("2014-cleric-life-disciple", "Discípulo da Vida", "SUBCLASS", "Sempre que o Clérigo usar uma magia de 1º círculo ou superior para restaurar pontos de vida de uma criatura, a criatura recupera pontos de vida adicionais iguais a 2 + o círculo da magia.", { domain: "life", passive: true, healingBonus: "2 + círculo da magia", grantedSpells: [{ id: "2014-life-bless", name: "Bênção", level: 1, description: "Até três criaturas recebem 1d4 adicional em jogadas de ataque e testes de resistência enquanto a magia durar. Uma criatura adicional pode ser afetada para cada círculo acima do primeiro.", activation: "Ação", range: "30 pés", duration: "Concentração, até 1 minuto", concentration: true, components: "V, S, M", materialDescription: "uma borrifada de água benta", alwaysPrepared: true, scaling: { kind: "targets", base: 3, perSlot: 1 } }, { id: "2014-life-cure-wounds", name: "Curar Ferimentos", level: 1, description: "Uma criatura tocada recupera pontos de vida iguais a 1d8 + modificador do atributo de conjuração, aumentando em 1d8 para cada círculo acima do primeiro.", activation: "Ação", range: "Toque", duration: "Instantânea", components: "V, S", alwaysPrepared: true, healingBonus: "2 + círculo da magia", scaling: { kind: "dice", base: "1d8", perSlot: "1d8" } }] });
  await prisma.ruleSubclassFeature.upsert({ where: { subclassId_featureId: { subclassId: "2014-cleric-life", featureId: lifeFeature.id } }, create: { subclassId: "2014-cleric-life", featureId: lifeFeature.id, level: 1 }, update: { level: 1 } });
  const heavyArmor = await upsertFeature("2014-cleric-life-heavy-armor", "Proficiência com armaduras pesadas", "SUBCLASS", "O Domínio da Vida concede proficiência com armaduras pesadas.", { structuralOnly: true, armor: ["Pesadas"] });
  await prisma.ruleSubclassFeature.upsert({ where: { subclassId_featureId: { subclassId: "2014-cleric-life", featureId: heavyArmor.id } }, create: { subclassId: "2014-cleric-life", featureId: heavyArmor.id, level: 1 }, update: { level: 1 } });
  for (const background of backgroundCatalog) {
    const id = `2014-${background.id}`;
    await prisma.ruleBackground.upsert({ where: { id }, create: { id, sourceId: SOURCE_ID, name: background.name, summary: background.variant ? `Variante oficial de ${background.variantOf}.` : "Antecedente do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, name: background.name, summary: background.variant ? `Variante oficial de ${background.variantOf}.` : "Antecedente do catálogo D&D 5e 2014." } });
    for (const skill of background.skills) {
      const [kind, name, abilityKey] = backgroundProficiencies.get(skill);
      const proficiencyId = `2014-proficiency-${skill}`;
      await prisma.ruleProficiency.upsert({ where: { id: proficiencyId }, create: { id: proficiencyId, sourceId: SOURCE_ID, kind, name, abilityKey, summary: "Proficiência de perícia do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, kind, name, abilityKey } });
      await prisma.ruleBackgroundProficiency.upsert({ where: { backgroundId_proficiencyId: { backgroundId: id, proficiencyId } }, create: { backgroundId: id, proficiencyId }, update: {} });
    }
    for (const tool of background.tools || []) {
      const proficiencyId = `2014-proficiency-tool-${tool}`;
      await prisma.ruleProficiency.upsert({ where: { id: proficiencyId }, create: { id: proficiencyId, sourceId: SOURCE_ID, kind: "TOOL", name: toolNames[tool] || tool, summary: "Proficiência em ferramenta do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, kind: "TOOL", name: toolNames[tool] || tool } });
      await prisma.ruleBackgroundProficiency.upsert({ where: { backgroundId_proficiencyId: { backgroundId: id, proficiencyId } }, create: { backgroundId: id, proficiencyId }, update: {} });
    }
    for (let index = 0; index < (background.languages || 0); index += 1) {
      const proficiencyId = `2014-proficiency-language-${index + 1}`;
      await prisma.ruleProficiency.upsert({ where: { id: proficiencyId }, create: { id: proficiencyId, sourceId: SOURCE_ID, kind: "LANGUAGE", name: "Idioma adicional", summary: "Idioma escolhido pelo jogador." }, update: { sourceId: SOURCE_ID, kind: "LANGUAGE", name: "Idioma adicional" } });
      await prisma.ruleBackgroundProficiency.upsert({ where: { backgroundId_proficiencyId: { backgroundId: id, proficiencyId } }, create: { backgroundId: id, proficiencyId, selectable: true }, update: { selectable: true } });
    }
    if (background.id === "acolyte") {
      const groupId = "2014-background-choice-acolyte-languages";
      await prisma.ruleChoiceGroup.upsert({ where: { id: groupId }, create: { id: groupId, scope: "BACKGROUND", backgroundId: id, name: "Idiomas adicionais", minSelections: 2, maxSelections: 2 }, update: { scope: "BACKGROUND", backgroundId: id, name: "Idiomas adicionais", minSelections: 2, maxSelections: 2 } });
      for (const [key, name] of [["dwarvish", "Anão"], ["elvish", "Élfico"], ["giant", "Gigante"], ["gnomish", "Gnômico"], ["goblin", "Goblin"], ["halfling", "Halfling"], ["orc", "Orc"], ["draconic", "Dracônico"]]) await prisma.ruleChoiceOption.upsert({ where: { id: `${groupId}-${key}` }, create: { id: `${groupId}-${key}`, groupId, key, name }, update: { groupId, key, name } });
    }
    const featureId = `2014-background-feature-${background.id}`;
    const backgroundSummary = background.id === "acolyte" ? "Você recebe respeito e assistência de templos e santuários da sua fé. Pode solicitar cerimônias religiosas, cura, cuidados e sustento modesto; os sacerdotes podem fornecer componentes materiais para suas magias, desde que você cubra os custos e não coloque a instituição em perigo. Também pode pedir ajuda aos sacerdotes, dentro dos recursos e limites da comunidade." : `${background.feature}: característica narrativa utilizável durante a campanha.`;
    await prisma.ruleFeature.upsert({ where: { id: featureId }, create: { id: featureId, sourceId: SOURCE_ID, kind: "BACKGROUND", name: background.feature, summary: backgroundSummary, mechanics: { skills: background.skills, tools: background.tools || [], languages: background.languages || 0, equipment: background.equipment, variantOf: background.variantOf || null } }, update: { sourceId: SOURCE_ID, kind: "BACKGROUND", name: background.feature, summary: backgroundSummary, mechanics: { skills: background.skills, tools: background.tools || [], languages: background.languages || 0, equipment: background.equipment, variantOf: background.variantOf || null } } });
    await prisma.ruleBackgroundFeature.upsert({ where: { backgroundId_featureId: { backgroundId: id, featureId } }, create: { backgroundId: id, featureId }, update: {} });
    if (background.choice) {
      const groupId = `2014-background-choice-${background.choice.id}`;
      await prisma.ruleChoiceGroup.upsert({ where: { id: groupId }, create: { id: groupId, scope: "BACKGROUND", backgroundId: id, name: background.choice.name, minSelections: background.choice.min, maxSelections: background.choice.max }, update: { scope: "BACKGROUND", backgroundId: id, name: background.choice.name, minSelections: background.choice.min, maxSelections: background.choice.max } });
      for (const option of background.choice.options) await prisma.ruleChoiceOption.upsert({ where: { id: `${groupId}-${option}` }, create: { id: `${groupId}-${option}`, groupId, key: option, name: toolNames[option] || option }, update: { groupId, key: option, name: toolNames[option] || option } });
    }
  }
  const clericChoices = await prisma.ruleChoiceGroup.upsert({ where: { id: "2014-class-choice-cleric-skills" }, create: { id: "2014-class-choice-cleric-skills", scope: "CLASS", classId: "cleric", name: "Perícias de classe", requiredLevel: 1, minSelections: 2, maxSelections: 2 }, update: { scope: "CLASS", classId: "cleric", name: "Perícias de classe", requiredLevel: 1, minSelections: 2, maxSelections: 2 } });
  for (const [key, name] of [["history", "História"], ["insight", "Intuição"], ["medicine", "Medicina"], ["persuasion", "Persuasão"], ["religion", "Religião"]]) await prisma.ruleChoiceOption.upsert({ where: { id: `${clericChoices.id}-${key}` }, create: { id: `${clericChoices.id}-${key}`, groupId: clericChoices.id, key, name }, update: { groupId: clericChoices.id, key, name } });
  for (const [id, name] of alignments) await prisma.ruleAlignment.upsert({ where: { id: `2014-${id}` }, create: { id: `2014-${id}`, sourceId: SOURCE_ID, name, summary: "Tendência do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, name } });
}

export const rulesCatalogCounts2014 = { species: species.length, speciesOptions: speciesOptions.length, classes: classes.length, subclasses: subclasses.reduce((sum, [, values]) => sum + values.length, 0), backgrounds: backgroundCatalog.length, principalBackgrounds: backgroundCatalog.filter((background) => !background.variant).length, variants: backgroundCatalog.filter((background) => background.variant).length, alignments: alignments.length };
