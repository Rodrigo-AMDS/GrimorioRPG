-- PER-008: private ability, spell, cantrip and resource records per character.
DROP INDEX "feature_catalog_entries_campaignId_kind_name_key";

ALTER TABLE "feature_catalog_entries" ADD COLUMN "ownerCharacterId" UUID;

CREATE INDEX "feature_catalog_entries_ownerCharacterId_kind_level_idx"
  ON "feature_catalog_entries"("ownerCharacterId", "kind", "level");

CREATE UNIQUE INDEX "feature_catalog_entries_campaignId_kind_name_ownerCharacter_key"
  ON "feature_catalog_entries"("campaignId", "kind", "name", "ownerCharacterId");

ALTER TABLE "feature_catalog_entries"
  ADD CONSTRAINT "feature_catalog_entries_ownerCharacterId_fkey"
  FOREIGN KEY ("ownerCharacterId") REFERENCES "characters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
