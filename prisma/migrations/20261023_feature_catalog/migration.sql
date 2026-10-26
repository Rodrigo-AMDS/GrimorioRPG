-- PER-008: catalog models and character assignments.
CREATE TYPE "FeatureCatalogKind" AS ENUM ('ABILITY', 'SPELL', 'RESOURCE');

CREATE TABLE "feature_catalog_entries" (
    "id" UUID NOT NULL,
    "campaignId" UUID NOT NULL,
    "kind" "FeatureCatalogKind" NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "source" VARCHAR(160),
    "level" INTEGER,
    "school" VARCHAR(80),
    "activation" VARCHAR(80),
    "range" VARCHAR(120),
    "duration" VARCHAR(120),
    "concentration" BOOLEAN NOT NULL DEFAULT false,
    "ritual" BOOLEAN NOT NULL DEFAULT false,
    "maxUses" INTEGER,
    "recoveryRule" VARCHAR(120),
    "tags" JSONB NOT NULL DEFAULT '[]',
    "rules" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "feature_catalog_entries_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "character_feature_assignments" (
    "id" UUID NOT NULL,
    "characterId" UUID NOT NULL,
    "catalogEntryId" UUID NOT NULL,
    "currentUses" INTEGER,
    "maxUsesOverride" INTEGER,
    "prepared" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "character_feature_assignments_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "feature_catalog_entries_campaignId_kind_level_idx" ON "feature_catalog_entries"("campaignId", "kind", "level");
CREATE UNIQUE INDEX "feature_catalog_entries_campaignId_kind_name_key" ON "feature_catalog_entries"("campaignId", "kind", "name");
CREATE INDEX "character_feature_assignments_characterId_sortOrder_idx" ON "character_feature_assignments"("characterId", "sortOrder");
CREATE UNIQUE INDEX "character_feature_assignments_characterId_catalogEntryId_key" ON "character_feature_assignments"("characterId", "catalogEntryId");

ALTER TABLE "feature_catalog_entries" ADD CONSTRAINT "feature_catalog_entries_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "character_feature_assignments" ADD CONSTRAINT "character_feature_assignments_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "character_feature_assignments" ADD CONSTRAINT "character_feature_assignments_catalogEntryId_fkey" FOREIGN KEY ("catalogEntryId") REFERENCES "feature_catalog_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
