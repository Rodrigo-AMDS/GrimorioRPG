import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { updateCharacter, updateCharacterState } from "@/lib/campaign-service";
import {
  characterFeaturesSchema,
  updateCharacterSchema,
} from "@/lib/validation";

export async function POST(request: Request) {
  const actor = await currentSession();
  if (!actor)
    return NextResponse.json(
      { ok: false, message: "Sua sessão expirou. Entre novamente." },
      { status: 401 },
    );
  const payload = (await request.json()) as Record<string, unknown>;
  const campaignId =
    typeof payload.campaignId === "string" ? payload.campaignId : "";
  const characterId =
    typeof payload.characterId === "string" ? payload.characterId : "";
  const parsed = updateCharacterSchema.safeParse(payload);
  if (!campaignId || !characterId || !parsed.success) {
    if (!parsed.success)
      console.error("[character-autosave] validation failed", {
        campaignId,
        characterId,
        issues: parsed.error.issues.map(
          (issue) => issue.path.join(".") + ":" + issue.code,
        ),
      });
    return NextResponse.json(
      { ok: false, message: "Revise os campos preenchidos." },
      { status: 400 },
    );
  }

  let decoded: unknown;
  let sheet: Record<string, unknown>;
  let equipment: Record<string, unknown> = {};
  let ruleChoices: unknown;
  try {
    decoded = JSON.parse(parsed.data.featuresJson);
    sheet = JSON.parse(parsed.data.sheetJson);
    const decodedEquipment = JSON.parse(parsed.data.equipmentJson);
    equipment =
      decodedEquipment &&
      typeof decodedEquipment === "object" &&
      !Array.isArray(decodedEquipment)
        ? (decodedEquipment as Record<string, unknown>)
        : {};
    ruleChoices = JSON.parse(parsed.data.ruleChoicesJson);
  } catch {
    return NextResponse.json(
      { ok: false, message: "Os dados da ficha estão inválidos." },
      { status: 400 },
    );
  }
  const features = characterFeaturesSchema.safeParse(decoded);
  if (!sheet || typeof sheet !== "object" || Array.isArray(sheet))
    return NextResponse.json(
      { ok: false, message: "Os dados da ficha estão inválidos." },
      { status: 400 },
    );
  const existing = await prisma.character.findFirst({
    where: { id: characterId, campaignId },
    select: {
      ownerUserId: true,
      name: true,
      species: true,
      className: true,
      background: true,
      level: true,
      speciesRuleId: true,
      speciesOptionId: true,
      classRuleId: true,
      subclassRuleId: true,
      backgroundRuleId: true,
      alignmentRuleId: true,
      overrides: true,
    },
  });
  if (!existing)
    return NextResponse.json(
      { ok: false, message: "A ficha não foi encontrada nesta campanha." },
      { status: 404 },
    );
  const previous =
    existing.overrides &&
    typeof existing.overrides === "object" &&
    !Array.isArray(existing.overrides)
      ? (existing.overrides as Record<string, unknown>)
      : {};
  for (const key of ["hpCurrent", "hpTemp", "hitDiceAvailable"])
    delete sheet[key];
  sheet = { ...previous, ...sheet };
  if (Array.isArray(equipment.equipment)) sheet.equipment = equipment.equipment;
  sheet.alignment =
    String(
      payload.ruleDisplayAlignment ||
        payload.alignment ||
        previous.alignment ||
        "",
    ).trim() || null;
  sheet.originFamily =
    String(payload.originFamily || previous.originFamily || "").trim() || null;
  const currentRuleChoices = previous.ruleChoices;
  const incomingRuleChoices =
    ruleChoices &&
    typeof ruleChoices === "object" &&
    !Array.isArray(ruleChoices)
      ? ruleChoices
      : {};
  const sameJson =
    JSON.stringify(currentRuleChoices || {}) ===
    JSON.stringify(incomingRuleChoices);
  const structuralChanged =
    existing.ownerUserId !== parsed.data.ownerUserId ||
    existing.name !== parsed.data.name ||
    (existing.species || "") !== (parsed.data.species || "") ||
    (existing.className || "") !== (parsed.data.className || "") ||
    (existing.background || "") !== (parsed.data.background || "") ||
    existing.level !== parsed.data.level ||
    (existing.speciesRuleId || "") !== (parsed.data.speciesRuleId || "") ||
    (existing.speciesOptionId || "") !== (parsed.data.speciesOptionId || "") ||
    (existing.classRuleId || "") !== (parsed.data.classRuleId || "") ||
    (existing.subclassRuleId || "") !== (parsed.data.subclassRuleId || "") ||
    (existing.backgroundRuleId || "") !==
      (parsed.data.backgroundRuleId || "") ||
    (existing.alignmentRuleId || "") !== (parsed.data.alignmentRuleId || "") ||
    !sameJson;
  const persistedFeatures =
    Object.prototype.hasOwnProperty.call(payload, "featuresJson") &&
    features.success
      ? features.data
      : await prisma.characterFeature.findMany({
          where: { characterId, character: { campaignId } },
          select: {
            name: true,
            description: true,
            source: true,
            uses: true,
            maxUses: true,
          },
          orderBy: { sortOrder: "asc" },
        });

  try {
    if (!structuralChanged) {
      await updateCharacterState(actor.userId, campaignId, characterId, {
        baseStats: {
          strength: parsed.data.strength,
          dexterity: parsed.data.dexterity,
          constitution: parsed.data.constitution,
          intelligence: parsed.data.intelligence,
          wisdom: parsed.data.wisdom,
          charisma: parsed.data.charisma,
        },
        overrides: sheet as Prisma.InputJsonValue,
      });
      return NextResponse.json({ ok: true, mode: "state" });
    }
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
      baseStats: {
        strength: parsed.data.strength,
        dexterity: parsed.data.dexterity,
        constitution: parsed.data.constitution,
        intelligence: parsed.data.intelligence,
        wisdom: parsed.data.wisdom,
        charisma: parsed.data.charisma,
      },
      overrides: sheet as Prisma.InputJsonValue,
      features: persistedFeatures.map((feature) => ({
        ...feature,
        description: feature.description || "",
        source: feature.source || "",
      })),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown";
    if (reason.startsWith("INVALID_"))
      console.error("[character-autosave] structural reference rejected", {
        campaignId,
        characterId,
        reason,
        speciesRuleId: parsed.data.speciesRuleId || null,
        speciesOptionId: parsed.data.speciesOptionId || null,
        classRuleId: parsed.data.classRuleId || null,
        subclassRuleId: parsed.data.subclassRuleId || null,
        backgroundRuleId: parsed.data.backgroundRuleId || null,
        alignmentRuleId: parsed.data.alignmentRuleId || null,
      });
    console.error("[character-autosave] persistence failed", {
      campaignId,
      characterId,
      reason,
    });
    const message = reason.startsWith("INVALID_")
      ? "As referências de origem desta ficha precisam ser sincronizadas. Recarregue a ficha e tente novamente."
      : reason === "CHARACTER_OWNER_NOT_LINKED"
        ? "O jogador desta ficha não está mais vinculado à campanha."
        : "Não foi possível persistir a ficha.";
    return NextResponse.json(
      { ok: false, message },
      { status: reason.startsWith("INVALID_") ? 400 : 500 },
    );
  }
}
