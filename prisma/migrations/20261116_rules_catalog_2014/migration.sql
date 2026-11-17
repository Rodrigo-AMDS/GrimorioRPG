ALTER TYPE "RuleEdition" ADD VALUE IF NOT EXISTS 'DND_2014';
ALTER TABLE "rule_classes" ADD COLUMN "specializationLabel" VARCHAR(120);
