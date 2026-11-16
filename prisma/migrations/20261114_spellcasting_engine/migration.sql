-- PER-050: persistent concentration state and idempotent spellcasting audit.
CREATE TABLE "character_concentrations" (
    "id" UUID NOT NULL,
    "characterId" UUID NOT NULL,
    "assignmentId" UUID,
    "spellName" VARCHAR(160) NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "character_concentrations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "spellcasting_history" (
    "id" UUID NOT NULL,
    "characterId" UUID NOT NULL,
    "assignmentId" UUID,
    "entryName" VARCHAR(160) NOT NULL,
    "origin" VARCHAR(120),
    "originalLevel" INTEGER NOT NULL,
    "slotLevel" INTEGER,
    "castType" VARCHAR(30) NOT NULL,
    "consumed" BOOLEAN NOT NULL DEFAULT false,
    "concentrationChanged" BOOLEAN NOT NULL DEFAULT false,
    "idempotencyKey" VARCHAR(80) NOT NULL,
    "details" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "spellcasting_history_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "character_concentrations_characterId_key" ON "character_concentrations"("characterId");
CREATE UNIQUE INDEX "spellcasting_history_idempotencyKey_key" ON "spellcasting_history"("idempotencyKey");
CREATE INDEX "spellcasting_history_characterId_createdAt_idx" ON "spellcasting_history"("characterId", "createdAt");

ALTER TABLE "character_concentrations"
  ADD CONSTRAINT "character_concentrations_characterId_fkey"
  FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "character_concentrations"
  ADD CONSTRAINT "character_concentrations_assignmentId_fkey"
  FOREIGN KEY ("assignmentId") REFERENCES "character_feature_assignments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "spellcasting_history"
  ADD CONSTRAINT "spellcasting_history_characterId_fkey"
  FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "spellcasting_history"
  ADD CONSTRAINT "spellcasting_history_assignmentId_fkey"
  FOREIGN KEY ("assignmentId") REFERENCES "character_feature_assignments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
