import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { updateCharacter } from "@/lib/campaign-service";
import { characterFeaturesSchema, updateCharacterSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const actor = await currentSession();
  if (!actor) return NextResponse.json({ ok: false, message: "Sua sessão expirou. Entre novamente." }, { status: 401 });
  const payload = await request.json() as Record<string, unknown>;
  const campaignId = typeof payload.campaignId === "string" ? payload.campaignId : "";
  const characterId = typeof payload.characterId === "string" ? payload.characterId : "";
  const parsed = updateCharacterSchema.safeParse(payload);
  if (!campaignId || !characterId || !parsed.success) return NextResponse.json({ ok: false, message: "Revise os campos preenchidos." }, { status: 400 });

  let decoded: unknown;
  let sheet: Record<string, unknown>;
  let ruleChoices: unknown;
  try {
    decoded = JSON.parse(parsed.data.featuresJson);
    sheet = JSON.parse(parsed.data.sheetJson);
    ruleChoices = JSON.parse(parsed.data.ruleChoicesJson);
  } catch {
    return NextResponse.json({ ok: false, message: "Os dados da ficha estão inválidos." }, { status: 400 });
  }
  const features = characterFeaturesSchema.safeParse(decoded);
  if (!sheet || typeof sheet !== "object" || Array.isArray(sheet)) return NextResponse.json({ ok: false, message: "Os dados da ficha estão inválidos." }, { status: 400 });
  sheet.alignment = String(payload.alignment || "").trim() || null;
  sheet.originFamily = String(payload.originFamily || "").trim() || null;
  const persistedFeatures = Object.prototype.hasOwnProperty.call(payload, "featuresJson") && features.success
    ? features.data
    : await prisma.characterFeature.findMany({ where: { characterId, character: { campaignId } }, select: { name: true, description: true, source: true, uses: true, maxUses: true }, orderBy: { sortOrder: "asc" } });

  try {
    await updateCharacter(actor.userId, campaignId, characterId, {
      ownerUserId: parsed.data.ownerUserId,
      name: parsed.data.name,
      species: parsed.data.species,
      className: parsed.data.className,
      background: parsed.data.background,
      level: parsed.data.level,
      speciesRuleId: parsed.data.speciesRuleId || undefined,
      speciesOptionId: parsed.data.speciesOptionId || undefined,
      classRuleId: parsed.data.classRuleId || undefined,
      subclassRuleId: parsed.data.subclassRuleId || undefined,
      backgroundRuleId: parsed.data.backgroundRuleId || undefined,
      alignmentRuleId: parsed.data.alignmentRuleId || undefined,
      ruleChoices: ruleChoices as Prisma.InputJsonValue,
      baseStats: { strength: parsed.data.strength, dexterity: parsed.data.dexterity, constitution: parsed.data.constitution, intelligence: parsed.data.intelligence, wisdom: parsed.data.wisdom, charisma: parsed.data.charisma },
      overrides: sheet as Prisma.InputJsonValue,
      features: persistedFeatures.map((feature) => ({ ...feature, description: feature.description || "", source: feature.source || "" }))
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Não foi possível persistir a ficha." }, { status: 500 });
  }
}
