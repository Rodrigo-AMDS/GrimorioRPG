import { describe, expect, it } from "vitest";
import { featureRecordSchema, normalizeFeatureRecord } from "../lib/feature-record-validation";

const ids = { campaignId: "11111111-1111-4111-8111-111111111111", characterId: "22222222-2222-4222-8222-222222222222" };
const base = { ...ids, kind: "SPELL" as const, name: "Luz", description: "Uma luz simples.", level: 0, concentration: false, ritual: true, prepared: true, maxUses: null, currentUses: null };

describe("integridade de registros pessoais", () => {
  it("normaliza truque para nível zero, sem ritual ou preparação", () => {
    const result = normalizeFeatureRecord(featureRecordSchema.parse(base));
    expect(result).toMatchObject({ level: 0, ritual: false, prepared: false });
  });

  it("rejeita usos atuais acima do máximo", () => {
    const input = featureRecordSchema.parse({ ...base, kind: "ABILITY", level: null, maxUses: 1, currentUses: 2 });
    expect(() => normalizeFeatureRecord(input)).toThrow("USES_EXCEED_MAXIMUM");
  });

  it("rejeita magia sem nível de 1 a 9", () => {
    const input = featureRecordSchema.parse({ ...base, level: null });
    expect(() => normalizeFeatureRecord(input)).toThrow("SPELL_LEVEL_INVALID");
  });
});
