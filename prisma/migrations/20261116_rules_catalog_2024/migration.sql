-- PER-057: versioned 2024 rules catalog. Not applied automatically to remote databases.
CREATE TYPE "RuleEdition" AS ENUM ('DND_2024');
CREATE TYPE "RuleSourceKind" AS ENUM ('OFFICIAL_SRD', 'LICENSED', 'CUSTOM');
CREATE TYPE "RuleSpeciesOptionKind" AS ENUM ('SUBSPECIES', 'VARIANT', 'ANCESTRY');
CREATE TYPE "RuleProficiencyKind" AS ENUM ('ABILITY', 'SKILL', 'SAVING_THROW', 'WEAPON', 'ARMOR', 'SHIELD', 'TOOL', 'LANGUAGE');
CREATE TYPE "RuleFeatureKind" AS ENUM ('SPECIES', 'CLASS', 'SUBCLASS', 'BACKGROUND', 'GENERAL');
CREATE TYPE "RuleChoiceScope" AS ENUM ('SPECIES', 'CLASS', 'SUBCLASS', 'BACKGROUND', 'GENERAL');
CREATE TYPE "SpellcastingProgression" AS ENUM ('NONE', 'FULL', 'HALF', 'THIRD', 'PACT', 'OTHER');

CREATE TABLE "rule_sources" (
  "id" TEXT NOT NULL,
  "edition" "RuleEdition" NOT NULL,
  "kind" "RuleSourceKind" NOT NULL,
  "name" VARCHAR(160) NOT NULL,
  "referenceUrl" VARCHAR(500),
  "attribution" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "rule_sources_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rule_species" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "summary" TEXT,
  "size" VARCHAR(40),
  "baseSpeed" INTEGER,
  "darkvisionRange" INTEGER,
  CONSTRAINT "rule_species_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_species_options" (
  "id" TEXT NOT NULL,
  "speciesId" TEXT NOT NULL,
  "kind" "RuleSpeciesOptionKind" NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "summary" TEXT,
  "mechanics" JSONB NOT NULL DEFAULT '{}',
  CONSTRAINT "rule_species_options_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_classes" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "summary" TEXT,
  "hitDie" INTEGER NOT NULL,
  "subclassLevel" INTEGER NOT NULL,
  "spellcasting" "SpellcastingProgression" NOT NULL DEFAULT 'NONE',
  "castingAbility" VARCHAR(30),
  CONSTRAINT "rule_classes_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_subclasses" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "classId" TEXT NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "summary" TEXT,
  "acquisitionLevel" INTEGER NOT NULL,
  CONSTRAINT "rule_subclasses_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_backgrounds" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "summary" TEXT,
  CONSTRAINT "rule_backgrounds_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_alignments" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "name" VARCHAR(80) NOT NULL,
  "summary" TEXT,
  CONSTRAINT "rule_alignments_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_proficiencies" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "kind" "RuleProficiencyKind" NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "abilityKey" VARCHAR(30),
  "summary" TEXT,
  CONSTRAINT "rule_proficiencies_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_features" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "kind" "RuleFeatureKind" NOT NULL,
  "name" VARCHAR(160) NOT NULL,
  "summary" TEXT,
  "level" INTEGER,
  "mechanics" JSONB NOT NULL DEFAULT '{}',
  CONSTRAINT "rule_features_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_species_features" (
  "speciesId" TEXT NOT NULL,
  "optionId" TEXT,
  "featureId" TEXT NOT NULL,
  "level" INTEGER,
  CONSTRAINT "rule_species_features_pkey" PRIMARY KEY ("speciesId", "featureId")
);
CREATE TABLE "rule_class_features" (
  "classId" TEXT NOT NULL,
  "featureId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  CONSTRAINT "rule_class_features_pkey" PRIMARY KEY ("classId", "featureId")
);
CREATE TABLE "rule_subclass_features" (
  "subclassId" TEXT NOT NULL,
  "featureId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  CONSTRAINT "rule_subclass_features_pkey" PRIMARY KEY ("subclassId", "featureId")
);
CREATE TABLE "rule_background_features" (
  "backgroundId" TEXT NOT NULL,
  "featureId" TEXT NOT NULL,
  CONSTRAINT "rule_background_features_pkey" PRIMARY KEY ("backgroundId", "featureId")
);
CREATE TABLE "rule_background_proficiencies" (
  "backgroundId" TEXT NOT NULL,
  "proficiencyId" TEXT NOT NULL,
  "selectable" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "rule_background_proficiencies_pkey" PRIMARY KEY ("backgroundId", "proficiencyId")
);
CREATE TABLE "rule_class_progressions" (
  "classId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  "proficiencyBonus" INTEGER NOT NULL,
  "hitPointsOnLevelUp" VARCHAR(80),
  "cantripsKnown" INTEGER,
  "spellsKnown" INTEGER,
  "preparedSpells" INTEGER,
  "extraAttacks" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "rule_class_progressions_pkey" PRIMARY KEY ("classId", "level")
);
CREATE TABLE "rule_spell_slot_progressions" (
  "classId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  "spellLevel" INTEGER NOT NULL,
  "slots" INTEGER NOT NULL,
  "pact" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "rule_spell_slot_progressions_pkey" PRIMARY KEY ("classId", "level", "spellLevel", "pact")
);
CREATE TABLE "rule_spellcasting_profiles" (
  "id" TEXT NOT NULL,
  "classId" TEXT,
  "subclassId" TEXT,
  "abilityKey" VARCHAR(30) NOT NULL,
  "startLevel" INTEGER NOT NULL,
  "progression" "SpellcastingProgression" NOT NULL,
  "acquisitionMode" VARCHAR(30) NOT NULL,
  "pactSlots" BOOLEAN NOT NULL DEFAULT false,
  "ritualCasting" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "rule_spellcasting_profiles_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_choice_groups" (
  "id" TEXT NOT NULL,
  "scope" "RuleChoiceScope" NOT NULL,
  "classId" TEXT,
  "subclassId" TEXT,
  "backgroundId" TEXT,
  "speciesId" TEXT,
  "name" VARCHAR(160) NOT NULL,
  "requiredLevel" INTEGER,
  "minSelections" INTEGER NOT NULL,
  "maxSelections" INTEGER NOT NULL,
  "prerequisites" JSONB NOT NULL DEFAULT '{}',
  CONSTRAINT "rule_choice_groups_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "rule_choice_options" (
  "id" TEXT NOT NULL,
  "groupId" TEXT NOT NULL,
  "key" VARCHAR(120) NOT NULL,
  "name" VARCHAR(160) NOT NULL,
  "prerequisites" JSONB NOT NULL DEFAULT '{}',
  "benefits" JSONB NOT NULL DEFAULT '{}',
  CONSTRAINT "rule_choice_options_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "characters" ADD COLUMN "speciesRuleId" TEXT;
ALTER TABLE "characters" ADD COLUMN "speciesOptionId" TEXT;
ALTER TABLE "characters" ADD COLUMN "classRuleId" TEXT;
ALTER TABLE "characters" ADD COLUMN "subclassRuleId" TEXT;
ALTER TABLE "characters" ADD COLUMN "backgroundRuleId" TEXT;
ALTER TABLE "characters" ADD COLUMN "alignmentRuleId" TEXT;

CREATE INDEX "rule_species_sourceId_idx" ON "rule_species"("sourceId");
CREATE INDEX "rule_species_options_speciesId_kind_idx" ON "rule_species_options"("speciesId", "kind");
CREATE INDEX "rule_classes_sourceId_idx" ON "rule_classes"("sourceId");
CREATE INDEX "rule_subclasses_classId_acquisitionLevel_idx" ON "rule_subclasses"("classId", "acquisitionLevel");
CREATE INDEX "rule_backgrounds_sourceId_idx" ON "rule_backgrounds"("sourceId");
CREATE INDEX "rule_alignments_sourceId_idx" ON "rule_alignments"("sourceId");
CREATE INDEX "rule_proficiencies_kind_abilityKey_idx" ON "rule_proficiencies"("kind", "abilityKey");
CREATE INDEX "rule_features_kind_level_idx" ON "rule_features"("kind", "level");
CREATE INDEX "rule_species_features_optionId_idx" ON "rule_species_features"("optionId");
CREATE INDEX "rule_class_features_classId_level_idx" ON "rule_class_features"("classId", "level");
CREATE INDEX "rule_subclass_features_subclassId_level_idx" ON "rule_subclass_features"("subclassId", "level");
CREATE INDEX "rule_spell_slot_progressions_classId_level_idx" ON "rule_spell_slot_progressions"("classId", "level");
CREATE INDEX "rule_spellcasting_profiles_classId_idx" ON "rule_spellcasting_profiles"("classId");
CREATE INDEX "rule_spellcasting_profiles_subclassId_idx" ON "rule_spellcasting_profiles"("subclassId");
CREATE INDEX "rule_choice_groups_scope_requiredLevel_idx" ON "rule_choice_groups"("scope", "requiredLevel");
CREATE UNIQUE INDEX "rule_choice_options_groupId_key_key" ON "rule_choice_options"("groupId", "key");

ALTER TABLE "rule_species" ADD CONSTRAINT "rule_species_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "rule_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rule_species_options" ADD CONSTRAINT "rule_species_options_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "rule_species"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_classes" ADD CONSTRAINT "rule_classes_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "rule_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rule_subclasses" ADD CONSTRAINT "rule_subclasses_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "rule_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rule_subclasses" ADD CONSTRAINT "rule_subclasses_classId_fkey" FOREIGN KEY ("classId") REFERENCES "rule_classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_backgrounds" ADD CONSTRAINT "rule_backgrounds_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "rule_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rule_alignments" ADD CONSTRAINT "rule_alignments_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "rule_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rule_proficiencies" ADD CONSTRAINT "rule_proficiencies_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "rule_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rule_features" ADD CONSTRAINT "rule_features_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "rule_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rule_species_features" ADD CONSTRAINT "rule_species_features_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "rule_species"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_species_features" ADD CONSTRAINT "rule_species_features_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "rule_species_options"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_species_features" ADD CONSTRAINT "rule_species_features_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "rule_features"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_class_features" ADD CONSTRAINT "rule_class_features_classId_fkey" FOREIGN KEY ("classId") REFERENCES "rule_classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_class_features" ADD CONSTRAINT "rule_class_features_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "rule_features"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_subclass_features" ADD CONSTRAINT "rule_subclass_features_subclassId_fkey" FOREIGN KEY ("subclassId") REFERENCES "rule_subclasses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_subclass_features" ADD CONSTRAINT "rule_subclass_features_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "rule_features"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_background_features" ADD CONSTRAINT "rule_background_features_backgroundId_fkey" FOREIGN KEY ("backgroundId") REFERENCES "rule_backgrounds"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_background_features" ADD CONSTRAINT "rule_background_features_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "rule_features"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_background_proficiencies" ADD CONSTRAINT "rule_background_proficiencies_backgroundId_fkey" FOREIGN KEY ("backgroundId") REFERENCES "rule_backgrounds"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_background_proficiencies" ADD CONSTRAINT "rule_background_proficiencies_proficiencyId_fkey" FOREIGN KEY ("proficiencyId") REFERENCES "rule_proficiencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_class_progressions" ADD CONSTRAINT "rule_class_progressions_classId_fkey" FOREIGN KEY ("classId") REFERENCES "rule_classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_spell_slot_progressions" ADD CONSTRAINT "rule_spell_slot_progressions_classId_fkey" FOREIGN KEY ("classId") REFERENCES "rule_classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_spellcasting_profiles" ADD CONSTRAINT "rule_spellcasting_profiles_classId_fkey" FOREIGN KEY ("classId") REFERENCES "rule_classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_spellcasting_profiles" ADD CONSTRAINT "rule_spellcasting_profiles_subclassId_fkey" FOREIGN KEY ("subclassId") REFERENCES "rule_subclasses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_choice_groups" ADD CONSTRAINT "rule_choice_groups_classId_fkey" FOREIGN KEY ("classId") REFERENCES "rule_classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_choice_groups" ADD CONSTRAINT "rule_choice_groups_subclassId_fkey" FOREIGN KEY ("subclassId") REFERENCES "rule_subclasses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_choice_groups" ADD CONSTRAINT "rule_choice_groups_backgroundId_fkey" FOREIGN KEY ("backgroundId") REFERENCES "rule_backgrounds"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_choice_groups" ADD CONSTRAINT "rule_choice_groups_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "rule_species"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "rule_choice_options" ADD CONSTRAINT "rule_choice_options_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "rule_choice_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "characters" ADD CONSTRAINT "characters_speciesRuleId_fkey" FOREIGN KEY ("speciesRuleId") REFERENCES "rule_species"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "characters" ADD CONSTRAINT "characters_speciesOptionId_fkey" FOREIGN KEY ("speciesOptionId") REFERENCES "rule_species_options"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "characters" ADD CONSTRAINT "characters_classRuleId_fkey" FOREIGN KEY ("classRuleId") REFERENCES "rule_classes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "characters" ADD CONSTRAINT "characters_subclassRuleId_fkey" FOREIGN KEY ("subclassRuleId") REFERENCES "rule_subclasses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "characters" ADD CONSTRAINT "characters_backgroundRuleId_fkey" FOREIGN KEY ("backgroundRuleId") REFERENCES "rule_backgrounds"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "characters" ADD CONSTRAINT "characters_alignmentRuleId_fkey" FOREIGN KEY ("alignmentRuleId") REFERENCES "rule_alignments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
