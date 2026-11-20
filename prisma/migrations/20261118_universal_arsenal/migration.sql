-- Arsenal universal: campos novos são aditivos e preservam os modelos/instâncias legados.
CREATE TYPE "ItemCategory" AS ENUM (
  'WEAPON', 'ARMOR', 'SHIELD', 'AMMUNITION', 'POTION', 'SCROLL',
  'DOCUMENT', 'TOOL', 'EQUIPMENT', 'CLOTHING_ACCESSORY', 'FOOD_DRINK',
  'MATERIAL_COMPONENT', 'TREASURE', 'KEY', 'MISCELLANEOUS'
);

CREATE TYPE "ItemFeature" AS ENUM (
  'MAGICAL', 'CONSUMABLE', 'EQUIPPABLE', 'STACKABLE',
  'ATTUNEMENT_REQUIRED', 'CURSED', 'HAS_CHARGES', 'LINKED_ABILITIES',
  'HIDDEN_INFORMATION', 'NARRATIVE_OBJECT'
);

ALTER TABLE "item_templates"
  ADD COLUMN "category" "ItemCategory" NOT NULL DEFAULT 'EQUIPMENT',
  ADD COLUMN "weight" DOUBLE PRECISION,
  ADD COLUMN "valueInCopper" INTEGER;

UPDATE "item_templates"
SET "category" = CASE "kind"::text
  WHEN 'WEAPON' THEN 'WEAPON'::"ItemCategory"
  WHEN 'ARMOR' THEN 'ARMOR'::"ItemCategory"
  WHEN 'CONSUMABLE' THEN CASE
    WHEN "effectsConfig" ?| ARRAY['damage', 'damageType', 'rangeNormal', 'rangeMax', 'ammunition']
      OR COALESCE("effectsConfig"->>'properties', '') ILIKE ANY (ARRAY['%munição%', '%flecha%', '%virote%', '%projétil%'])
      THEN 'AMMUNITION'::"ItemCategory"
    WHEN "effectsConfig" ?| ARRAY['useEffect', 'charges', 'effectDescription']
      THEN 'POTION'::"ItemCategory"
    ELSE 'MISCELLANEOUS'::"ItemCategory"
  END
  WHEN 'DOCUMENT' THEN 'DOCUMENT'::"ItemCategory"
  WHEN 'TREASURE' THEN 'TREASURE'::"ItemCategory"
  ELSE 'EQUIPMENT'::"ItemCategory"
END,
"weight" = CASE
  WHEN jsonb_typeof("effectsConfig"->'weight') = 'number'
    THEN ("effectsConfig"->>'weight')::double precision
  ELSE NULL
END;

CREATE TABLE "item_template_features" (
  "itemTemplateId" UUID NOT NULL,
  "feature" "ItemFeature" NOT NULL,
  CONSTRAINT "item_template_features_pkey" PRIMARY KEY ("itemTemplateId", "feature"),
  CONSTRAINT "item_template_features_itemTemplateId_fkey"
    FOREIGN KEY ("itemTemplateId") REFERENCES "item_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "item_template_features_feature_idx" ON "item_template_features"("feature");
