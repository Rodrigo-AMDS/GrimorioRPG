import { z } from "zod";

export const featureRecordSchema = z.object({
  campaignId: z.string().uuid(),
  characterId: z.string().uuid(),
  kind: z.enum(["ABILITY", "SPELL", "RESOURCE"]),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(10_000),
  source: z.string().trim().max(160).nullable().optional(),
  level: z.number().int().min(0).max(9).nullable().optional(),
  school: z.string().trim().max(80).nullable().optional(),
  activation: z.string().trim().max(80).nullable().optional(),
  range: z.string().trim().max(120).nullable().optional(),
  duration: z.string().trim().max(120).nullable().optional(),
  concentration: z.boolean().default(false),
  ritual: z.boolean().default(false),
  maxUses: z.number().int().min(0).max(999).nullable().optional(),
  currentUses: z.number().int().min(0).max(999).nullable().optional(),
  recoveryRule: z.string().trim().max(120).nullable().optional(),
  prepared: z.boolean().default(false),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  rules: z.record(z.string(), z.string().trim().max(2000)).default({}),
});

export type FeatureRecordInput = z.infer<typeof featureRecordSchema>;

export function normalizeFeatureRecord(input: FeatureRecordInput) {
  if (input.maxUses === null || input.maxUses === undefined) {
    if (input.currentUses !== null && input.currentUses !== undefined) throw new Error("USES_REQUIRE_MAXIMUM");
  } else if (input.currentUses !== null && input.currentUses !== undefined && input.currentUses > input.maxUses) {
    throw new Error("USES_EXCEED_MAXIMUM");
  }

  if (input.kind !== "SPELL") return { ...input, level: null, school: null, concentration: false, ritual: false, prepared: false };
  if (input.level === 0) return { ...input, level: 0, ritual: false, prepared: false };
  if (input.level === null || input.level === undefined || input.level < 1 || input.level > 9) throw new Error("SPELL_LEVEL_INVALID");
  return input;
}
