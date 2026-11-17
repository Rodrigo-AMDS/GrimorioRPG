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
  "2014-dragonborn-blue": { damageType: "lightning", breathShape: "line", resistance: "lightning" },
  "2014-dragonborn-white": { damageType: "cold", breathShape: "cone", resistance: "cold" },
  "2014-dragonborn-black": { damageType: "acid", breathShape: "line", resistance: "acid" },
  "2014-dragonborn-green": { damageType: "poison", breathShape: "cone", resistance: "poison" },
  "2014-dragonborn-red": { damageType: "fire", breathShape: "cone", resistance: "fire" },
  "2014-dragonborn-bronze": { damageType: "lightning", breathShape: "line", resistance: "lightning" },
  "2014-dragonborn-copper": { damageType: "acid", breathShape: "line", resistance: "acid" },
  "2014-dragonborn-brass": { damageType: "fire", breathShape: "line", resistance: "fire" },
  "2014-dragonborn-gold": { damageType: "fire", breathShape: "cone", resistance: "fire" },
  "2014-dragonborn-silver": { damageType: "cold", breathShape: "cone", resistance: "cold" },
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

export async function seedRulesCatalog2014(prisma) {
  await prisma.ruleSource.upsert({
    where: { id: SOURCE_ID },
    create: { id: SOURCE_ID, edition: "DND_2014", kind: "LICENSED", name: "D&D 5e — Livro do Jogador (2014)", attribution: "Catálogo estruturado autorizado do projeto." },
    update: { edition: "DND_2014", kind: "LICENSED", name: "D&D 5e — Livro do Jogador (2014)" },
  });
  for (const [id, name] of species) await prisma.ruleSpecies.upsert({ where: { id }, create: { id, sourceId: SOURCE_ID, name, summary: "Raça do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, name } });
  for (const [speciesId, kind, id, name] of speciesOptions) await prisma.ruleSpeciesOption.upsert({ where: { id }, create: { id, speciesId, kind, name, summary: "Escolha complementar do catálogo D&D 5e 2014.", mechanics: ancestryMechanics[id] || {} }, update: { speciesId, kind, name, mechanics: ancestryMechanics[id] || {} } });
  for (const [id, name, subclassLevel, specializationLabel, hitDie, spellcasting, castingAbility] of classes) {
    await prisma.ruleClass.upsert({ where: { id }, create: { id, sourceId: SOURCE_ID, name, subclassLevel, specializationLabel, hitDie, spellcasting, castingAbility, summary: "Classe do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, name, subclassLevel, specializationLabel, hitDie, spellcasting, castingAbility } });
    for (const [key, name] of subclasses.find(([classId]) => classId === id)?.[1] || []) {
      await prisma.ruleSubclass.upsert({ where: { id: `2014-${id}-${key}` }, create: { id: `2014-${id}-${key}`, sourceId: SOURCE_ID, classId: id, name, summary: "Subclasse do catálogo D&D 5e 2014.", acquisitionLevel: subclassLevel }, update: { sourceId: SOURCE_ID, classId: id, name, acquisitionLevel: subclassLevel } });
    }
  }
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
    const featureId = `2014-background-feature-${background.id}`;
    await prisma.ruleFeature.upsert({ where: { id: featureId }, create: { id: featureId, sourceId: SOURCE_ID, kind: "BACKGROUND", name: background.feature, summary: "Característica de antecedente do catálogo D&D 5e 2014.", mechanics: { skills: background.skills, tools: background.tools || [], languages: background.languages || 0, equipment: background.equipment, variantOf: background.variantOf || null } }, update: { sourceId: SOURCE_ID, kind: "BACKGROUND", name: background.feature, summary: "Característica de antecedente do catálogo D&D 5e 2014.", mechanics: { skills: background.skills, tools: background.tools || [], languages: background.languages || 0, equipment: background.equipment, variantOf: background.variantOf || null } } });
    await prisma.ruleBackgroundFeature.upsert({ where: { backgroundId_featureId: { backgroundId: id, featureId } }, create: { backgroundId: id, featureId }, update: {} });
    if (background.choice) {
      const groupId = `2014-background-choice-${background.choice.id}`;
      await prisma.ruleChoiceGroup.upsert({ where: { id: groupId }, create: { id: groupId, scope: "BACKGROUND", backgroundId: id, name: background.choice.name, minSelections: background.choice.min, maxSelections: background.choice.max }, update: { scope: "BACKGROUND", backgroundId: id, name: background.choice.name, minSelections: background.choice.min, maxSelections: background.choice.max } });
      for (const option of background.choice.options) await prisma.ruleChoiceOption.upsert({ where: { id: `${groupId}-${option}` }, create: { id: `${groupId}-${option}`, groupId, key: option, name: toolNames[option] || option }, update: { groupId, key: option, name: toolNames[option] || option } });
    }
  }
  for (const [id, name] of alignments) await prisma.ruleAlignment.upsert({ where: { id: `2014-${id}` }, create: { id: `2014-${id}`, sourceId: SOURCE_ID, name, summary: "Tendência do catálogo D&D 5e 2014." }, update: { sourceId: SOURCE_ID, name } });
}

export const rulesCatalogCounts2014 = { species: species.length, speciesOptions: speciesOptions.length, classes: classes.length, subclasses: subclasses.reduce((sum, [, values]) => sum + values.length, 0), backgrounds: backgroundCatalog.length, principalBackgrounds: backgroundCatalog.filter((background) => !background.variant).length, variants: backgroundCatalog.filter((background) => background.variant).length, alignments: alignments.length };
