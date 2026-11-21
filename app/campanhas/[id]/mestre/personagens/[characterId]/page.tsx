import { createHash, randomUUID } from "crypto";
import { notFound, redirect } from "next/navigation";
import { MasterShell } from "@/components/master-shell";
import { CharacterFeatureCatalog } from "@/components/character-feature-catalog-stage2";
import { SheetDetailsEditor } from "@/components/sheet-details-editor";
import { SheetTabShell } from "@/components/sheet-tab-shell";
import { EquipmentBoard } from "@/components/equipment-board";
import { ProfileImageUpload } from "@/components/profile-image-upload";
import { updateCharacter } from "@/lib/campaign-service";
import { requireCampaignAccess } from "@/lib/authorization";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { EquipmentSlot, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import {
  characterFeaturesSchema,
  updateCharacterSchema,
} from "@/lib/validation";
import { conflictingEquipmentSlots } from "@/lib/equipment-state";
import {
  canonicalEquipmentSlot,
  isCompatibleEquipmentSlot,
} from "@/lib/equipment-rules";
import { readWeight, summarizeInventoryWeight } from "@/lib/inventory-weight";
import { Suspense } from "react";
import { CharacterSheetHeader } from "@/components/character-sheet-header";
import { CharacterAbilityGrid } from "@/components/character-ability-grid";
import { CharacterRuleSelectors } from "@/components/character-rule-selectors";
import { getCharacterRuleAutomation } from "@/lib/rule-automation";
import type { AutomaticRuleFeature } from "@/lib/rule-automation";
import { calculateArmorClass } from "@/lib/armor-class";
import { isQuantityManagedItem } from "@/lib/inventory-item-rules";

export default async function CharacterEditor({
  params,
}: {
  params: Promise<{ id: string; characterId: string }>;
}) {
  const session = await currentSession();
  if (!session) redirect("/entrar");
  const { id, characterId } = await params;
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      members: {
        where: { userId: session.userId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) notFound();
  requireCampaignAccess(
    {
      campaignId: id,
      userId: session.userId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  const [character, users] = await Promise.all([
    prisma.character.findFirst({
      where: { id: characterId, campaignId: id },
      select: {
        id: true,
        ownerUserId: true,
        name: true,
        species: true,
        className: true,
        background: true,
        speciesRuleId: true,
        speciesOptionId: true,
        classRuleId: true,
        subclassRuleId: true,
        backgroundRuleId: true,
        alignmentRuleId: true,
        level: true,
        baseStats: true,
        overrides: true,
        items: {
          where: { equippedSlot: { not: null } },
          select: {
            equippedSlot: true,
            template: { select: { kind: true, effectsConfig: true } },
          },
        },
        resources: {
          select: {
            id: true,
            kind: true,
            current: true,
            maximum: true,
            recoveryRule: true,
          },
          orderBy: { kind: "asc" },
        },
        profileImage: { select: { id: true } },
      },
    }),
    prisma.user.findMany({
      where: {
        status: "ACTIVE",
        OR: [
          { id: campaign.ownerId },
          { memberships: { some: { campaignId: id, isActive: true } } },
        ],
      },
      select: { id: true, username: true },
      orderBy: { username: "asc" },
    }),
  ]);
  if (!character) notFound();
  const [ruleAutomation, concentrationRows] = await Promise.all([
    getCharacterRuleAutomation(id, characterId),
    prisma.$queryRaw<Array<{ id: string; spellName: string; startedAt: Date }>>(
      Prisma.sql`SELECT "id", "spellName", "startedAt" FROM "character_concentrations" WHERE "characterId" = CAST(${character.id} AS uuid) LIMIT 1`,
    ),
  ]);
  const initialConcentration = concentrationRows[0] || null;
  const stats = (
    character.baseStats && typeof character.baseStats === "object"
      ? character.baseStats
      : {}
  ) as Record<string, unknown>;
  const abilityScores = {
    strength: typeof stats.strength === "number" ? stats.strength : 10,
    dexterity: typeof stats.dexterity === "number" ? stats.dexterity : 10,
    constitution:
      typeof stats.constitution === "number" ? stats.constitution : 10,
    intelligence:
      typeof stats.intelligence === "number" ? stats.intelligence : 10,
    wisdom: typeof stats.wisdom === "number" ? stats.wisdom : 10,
    charisma: typeof stats.charisma === "number" ? stats.charisma : 10,
  };
  const sheetValues =
    character.overrides &&
    typeof character.overrides === "object" &&
    !Array.isArray(character.overrides)
      ? (character.overrides as Record<string, unknown>)
      : {};
  const armorClass = calculateArmorClass({
    dexterity: abilityScores.dexterity,
    override: sheetValues.armorClass,
    items: character.items.map((item) => ({
      kind: item.template?.kind || "GEAR",
      equippedSlot: item.equippedSlot,
      effectsConfig: item.template?.effectsConfig,
    })),
  });
  const portraitUrl =
    character.overrides &&
    typeof character.overrides === "object" &&
    "portraitUrl" in character.overrides &&
    typeof character.overrides.portraitUrl === "string"
      ? character.overrides.portraitUrl
      : "";
  const ownerUsername =
    users.find((user) => user.id === character.ownerUserId)?.username ||
    "Jogador não definido";
  async function save(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const featuresSubmitted = formData.has("featuresJson");
    const parsed = updateCharacterSchema.safeParse(
      Object.fromEntries(formData),
    );
    if (!parsed.success) return;
    let decoded: unknown;
    let sheet: Record<string, unknown>;
    let ruleChoices: unknown;
    try {
      decoded = JSON.parse(parsed.data.featuresJson);
      sheet = JSON.parse(parsed.data.sheetJson);
      const submittedSheets = formData
        .getAll("sheetJson")
        .filter((value): value is string => typeof value === "string")
        .map((value) => {
          try {
            return JSON.parse(value) as Record<string, unknown>;
          } catch {
            return {};
          }
        });
      const conditionSheet = submittedSheets.find(
        (value) => !Array.isArray(value.equipment),
      );
      const equipmentSheet = submittedSheets.find((value) =>
        Array.isArray(value.equipment),
      );
      if (conditionSheet) sheet = conditionSheet;
      if (equipmentSheet) sheet.equipment = equipmentSheet.equipment;
      ruleChoices = JSON.parse(parsed.data.ruleChoicesJson);
    } catch {
      return;
    }
    const features = characterFeaturesSchema.safeParse(decoded);
    if (!sheet || typeof sheet !== "object" || Array.isArray(sheet)) return;
    sheet.alignment =
      String(
        formData.get("ruleDisplayAlignment") || formData.get("alignment") || "",
      ).trim() || null;
    if (
      !("originFamily" in sheet) &&
      typeof sheetValues.originFamily === "string"
    ) {
      sheet.originFamily = sheetValues.originFamily;
    }
    const persistedFeatures =
      featuresSubmitted && features.success
        ? features.data
        : await prisma.characterFeature.findMany({
            where: { characterId, character: { campaignId: id } },
            select: {
              name: true,
              description: true,
              source: true,
              uses: true,
              maxUses: true,
            },
            orderBy: { sortOrder: "asc" },
          });
    await updateCharacter(actor.userId, id, characterId, {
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
    redirect(`/campanhas/${id}/mestre/personagens/${characterId}`);
  }
  async function saveProfileImage(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const file = formData.get("image");
    if (
      !(file instanceof File) ||
      !file.size ||
      file.size > 5_000_000 ||
      !["image/png", "image/jpeg", "image/webp"].includes(file.type)
    )
      return;
    const bytes = Buffer.from(await file.arrayBuffer());
    const asset = await prisma.asset.create({
      data: {
        campaignId: id,
        uploadedById: actor.userId,
        storageKey: `characters/${characterId}/${randomUUID()}`,
        mimeType: file.type,
        sizeBytes: BigInt(bytes.length),
        checksum: createHash("sha256").update(bytes).digest("hex"),
        originalName: file.name || null,
        data: bytes,
      },
    });
    await prisma.character.update({
      where: { id: characterId },
      data: { profileImageAssetId: asset.id },
    });
    revalidatePath(`/campanhas/${id}/mestre/personagens/${characterId}`);
  }
  async function assignFromArsenal(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const templateId = String(formData.get("templateId") || "");
    const requestedQuantity = Number(formData.get("quantity"));
    if (
      !templateId ||
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1 ||
      requestedQuantity > 999
    )
      return;
    const access = await prisma.campaign.findUnique({
      where: { id },
      include: {
        members: {
          where: { userId: actor.userId },
          select: { role: true, isActive: true },
        },
      },
    });
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    const template = await prisma.itemTemplate.findFirst({
      where: { id: templateId, campaignId: id },
      select: { id: true, kind: true, effectsConfig: true },
    });
    if (!template) return;
    if (isQuantityManagedItem(template)) {
      const existing = await prisma.itemInstance.findFirst({
        where: {
          ownerCharacterId: characterId,
          templateId: template.id,
          owner: { campaignId: id },
        },
        orderBy: { quantity: "desc" },
        select: { id: true },
      });
      if (existing)
        await prisma.itemInstance.update({
          where: { id: existing.id },
          data: { quantity: { increment: requestedQuantity } },
        });
      else
        await prisma.itemInstance.create({
          data: {
            ownerCharacterId: characterId,
            templateId: template.id,
            quantity: requestedQuantity,
          },
        });
    } else
      await prisma.itemInstance.create({
        data: {
          ownerCharacterId: characterId,
          templateId: template.id,
          quantity: 1,
        },
      });
    revalidatePath(`/campanhas/${id}/mestre/personagens/${characterId}`);
  }
  async function equipItem(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const instanceId = String(formData.get("instanceId") || "");
    const slot = String(formData.get("slot") || "") as EquipmentSlot;
    if (!Object.values(EquipmentSlot).includes(slot)) return { ok: false };
    const [access, instance] = await Promise.all([
      prisma.campaign.findUnique({
        where: { id },
        include: {
          members: {
            where: { userId: actor.userId },
            select: { role: true, isActive: true },
          },
        },
      }),
      prisma.itemInstance.findFirst({
        where: {
          id: instanceId,
          ownerCharacterId: characterId,
          owner: { campaignId: id },
        },
        select: {
          id: true,
          template: { select: { kind: true, effectsConfig: true } },
        },
      }),
    ]);
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    if (!instance?.template) return { ok: false };
    const canonicalSlot = canonicalEquipmentSlot(instance.template, slot);
    if (!isCompatibleEquipmentSlot(instance.template, slot))
      return { ok: false };
    await prisma.$transaction([
      prisma.itemInstance.updateMany({
        where: {
          ownerCharacterId: characterId,
          equippedSlot: {
            in: conflictingEquipmentSlots(canonicalSlot) as EquipmentSlot[],
          },
        },
        data: { equipped: false, equippedSlot: null },
      }),
      prisma.itemInstance.update({
        where: { id: instance.id },
        data: { equipped: true, equippedSlot: canonicalSlot as EquipmentSlot },
      }),
    ]);
    return { ok: true };
  }
  async function useConsumable(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const instanceId = String(formData.get("instanceId") || "");
    const amount = Number(formData.get("amount") || 1);
    if (!Number.isInteger(amount) || amount < 1) return { ok: false };
    const access = await prisma.campaign.findUnique({
      where: { id },
      include: {
        members: {
          where: { userId: actor.userId },
          select: { role: true, isActive: true },
        },
      },
    });
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    const instance = await prisma.itemInstance.findFirst({
      where: {
        id: instanceId,
        ownerCharacterId: characterId,
        owner: { campaignId: id },
      },
      select: {
        id: true,
        quantity: true,
        template: { select: { kind: true, effectsConfig: true } },
      },
    });
    if (
      !instance ||
      !isQuantityManagedItem(instance.template) ||
      instance.quantity < amount
    )
      return { ok: false };
    if (instance.quantity === amount)
      await prisma.itemInstance.delete({ where: { id: instance.id } });
    else
      await prisma.itemInstance.update({
        where: { id: instance.id },
        data: { quantity: { decrement: amount } },
      });
    revalidatePath(`/campanhas/${id}/mestre/personagens/${characterId}`);
    return { ok: true };
  }
  async function addItemQuantity(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const instanceId = String(formData.get("instanceId") || "");
    const amount = Number(formData.get("amount") || 0);
    if (!Number.isInteger(amount) || amount < 1 || amount > 999999)
      return { ok: false };
    const access = await prisma.campaign.findUnique({
      where: { id },
      include: {
        members: {
          where: { userId: actor.userId },
          select: { role: true, isActive: true },
        },
      },
    });
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    const instance = await prisma.itemInstance.findFirst({
      where: {
        id: instanceId,
        ownerCharacterId: characterId,
        owner: { campaignId: id },
      },
      select: {
        id: true,
        template: { select: { kind: true, effectsConfig: true } },
      },
    });
    if (!instance || !isQuantityManagedItem(instance.template))
      return { ok: false };
    const result = await prisma.itemInstance.updateMany({
      where: { id: instance.id, ownerCharacterId: characterId },
      data: { quantity: { increment: amount } },
    });
    revalidatePath(`/campanhas/${id}/mestre/personagens/${characterId}`);
    return { ok: result.count === 1 };
  }
  async function discardItem(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const instanceId = String(formData.get("instanceId") || "");
    const amount = Number(formData.get("amount") || 1);
    if (!Number.isInteger(amount) || amount < 1) return { ok: false };
    const access = await prisma.campaign.findUnique({
      where: { id },
      include: {
        members: {
          where: { userId: actor.userId },
          select: { role: true, isActive: true },
        },
      },
    });
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    const instance = await prisma.itemInstance.findFirst({
      where: {
        id: instanceId,
        ownerCharacterId: characterId,
        owner: { campaignId: id },
      },
      select: {
        id: true,
        quantity: true,
        equippedSlot: true,
        template: { select: { kind: true, effectsConfig: true } },
      },
    });
    if (
      !instance ||
      instance.quantity < amount ||
      !instance.template ||
      (!isQuantityManagedItem(instance.template) && amount !== 1)
    )
      return { ok: false };
    if (
      instance.quantity === amount ||
      !instance.template ||
      !isQuantityManagedItem(instance.template)
    )
      await prisma.itemInstance.delete({ where: { id: instance.id } });
    else
      await prisma.itemInstance.update({
        where: { id: instance.id },
        data: {
          quantity: { decrement: amount },
          ...(instance.equippedSlot
            ? { equipped: false, equippedSlot: null }
            : {}),
        },
      });
    revalidatePath(`/campanhas/${id}/mestre/personagens/${characterId}`);
    return { ok: true };
  }
  async function adjustItemQuantity(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const instanceId = String(formData.get("instanceId") || "");
    const quantity = Number(formData.get("quantity"));
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 999999)
      return { ok: false };
    const access = await prisma.campaign.findUnique({
      where: { id },
      include: {
        members: {
          where: { userId: actor.userId },
          select: { role: true, isActive: true },
        },
      },
    });
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    const instance = await prisma.itemInstance.findFirst({
      where: {
        id: instanceId,
        ownerCharacterId: characterId,
        owner: { campaignId: id },
      },
      select: {
        id: true,
        quantity: true,
        template: { select: { kind: true, effectsConfig: true } },
      },
    });
    if (
      !instance ||
      !instance.template ||
      (!isQuantityManagedItem(instance.template) && quantity !== 1)
    )
      return { ok: false };
    if (quantity === 0)
      await prisma.itemInstance.delete({ where: { id: instance.id } });
    else
      await prisma.itemInstance.update({
        where: { id: instance.id },
        data: { quantity },
      });
    revalidatePath(`/campanhas/${id}/mestre/personagens/${characterId}`);
    return { ok: true };
  }
  async function unequipItem(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const instanceId = String(formData.get("instanceId") || "");
    const [access, instance] = await Promise.all([
      prisma.campaign.findUnique({
        where: { id },
        include: {
          members: {
            where: { userId: actor.userId },
            select: { role: true, isActive: true },
          },
        },
      }),
      prisma.itemInstance.findFirst({
        where: {
          id: instanceId,
          ownerCharacterId: characterId,
          owner: { campaignId: id },
        },
        select: { id: true, equippedSlot: true },
      }),
    ]);
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    if (!instance?.equippedSlot) return { ok: false };
    await prisma.itemInstance.update({
      where: { id: instance.id },
      data: { equipped: false, equippedSlot: null },
    });
    return { ok: true };
  }
  async function saveEquipmentImage(formData: FormData) {
    "use server";
    const actor = await currentSession();
    if (!actor) redirect("/entrar");
    const access = await prisma.campaign.findUnique({
      where: { id },
      include: {
        members: {
          where: { userId: actor.userId },
          select: { role: true, isActive: true },
        },
      },
    });
    if (!access) notFound();
    requireCampaignAccess(
      {
        campaignId: id,
        userId: actor.userId,
        ownerId: access.ownerId,
        membership: access.members[0],
      },
      "manage",
    );
    const file = formData.get("image");
    if (
      !(file instanceof File) ||
      !file.size ||
      file.size > 5_000_000 ||
      !["image/png", "image/jpeg", "image/webp"].includes(file.type)
    )
      return;
    const bytes = Buffer.from(await file.arrayBuffer());
    const asset = await prisma.asset.create({
      data: {
        campaignId: id,
        uploadedById: actor.userId,
        storageKey: `characters/${characterId}/${randomUUID()}`,
        mimeType: file.type,
        sizeBytes: BigInt(bytes.length),
        checksum: createHash("sha256").update(bytes).digest("hex"),
        originalName: file.name || null,
        data: bytes,
      },
    });
    await prisma.character.update({
      where: { id: characterId },
      data: { equipmentImageAssetId: asset.id },
    });
    revalidatePath(`/campanhas/${id}/mestre/personagens/${characterId}`);
  }
  return (
    <MasterShell
      campaignId={id}
      campaignName={campaign.name}
      active="personagens"
    >
      <main className="main master-main">
        <CharacterSheetHeader
          campaignId={id}
          campaignName={campaign.name}
          characterName={character.name}
          ownerUsername={ownerUsername}
          species={character.species}
          className={character.className}
          level={character.level}
        />
        <section className="character-sheet">
          <form action={save}>
            <SheetTabShell>
              <div data-sheet-tab="identity">
                <div className="identity-layout">
                  <div className="identity-list">
                    <h2>Identidade do personagem</h2>
                    <label>
                      Nome do personagem
                      <input
                        name="name"
                        defaultValue={character.name}
                        required
                      />
                    </label>
                    <label>
                      Jogador
                      <select
                        name="ownerUserId"
                        defaultValue={character.ownerUserId || ""}
                        required
                      >
                        {users.map((user) => (
                          <option value={user.id} key={user.id}>
                            {user.username}
                          </option>
                        ))}
                      </select>
                    </label>
                    <CharacterRuleSelectors
                      includeLevelField
                      initial={{
                        species: character.species,
                        speciesRuleId: character.speciesRuleId,
                        speciesOptionId: character.speciesOptionId,
                        className: character.className,
                        classRuleId: character.classRuleId,
                        subclassRuleId: character.subclassRuleId,
                        background: character.background,
                        backgroundRuleId: character.backgroundRuleId,
                        alignment:
                          typeof sheetValues.alignment === "string"
                            ? sheetValues.alignment
                            : "",
                        alignmentRuleId: character.alignmentRuleId,
                        ruleChoices:
                          sheetValues.ruleChoices &&
                          typeof sheetValues.ruleChoices === "object" &&
                          !Array.isArray(sheetValues.ruleChoices)
                            ? (sheetValues.ruleChoices as Record<
                                string,
                                string[]
                              >)
                            : {},
                      }}
                      level={character.level}
                    />
                  </div>
                  <div className="identity-right">
                    <CharacterAbilityGrid stats={stats} />
                    <ProfileImageUpload
                      imageId={character.profileImage?.id || null}
                      name={character.name}
                      saveImage={saveProfileImage}
                    />
                  </div>
                </div>
              </div>
              <div data-sheet-tab="condition">
                <SheetDetailsEditor
                  initial={character.overrides}
                  mode="condition"
                  abilities={abilityScores}
                  level={character.level}
                  species={character.species}
                  className={character.className}
                  background={character.background}
                  campaignId={id}
                  characterId={characterId}
                  initialConcentration={initialConcentration}
                  longRestResources={character.resources}
                  ruleAutomation={ruleAutomation}
                />
              </div>
              <div data-sheet-tab="equipment">
                <Suspense
                  fallback={
                    <DeferredSheetSection label="Preparando equipamento" />
                  }
                >
                  <EquipmentSection
                    campaignId={id}
                    characterId={characterId}
                    armorClass={armorClass}
                    armorClassOverride={
                      typeof sheetValues.armorClass === "number"
                        ? sheetValues.armorClass
                        : null
                    }
                    dexterity={abilityScores.dexterity}
                    assignFromArsenal={assignFromArsenal}
                    equipItem={equipItem}
                    unequipItem={unequipItem}
                    useConsumable={useConsumable}
                    addItemQuantity={addItemQuantity}
                    discardItem={discardItem}
                    adjustItemQuantity={adjustItemQuantity}
                    saveEquipmentImage={saveEquipmentImage}
                  />
                </Suspense>
              </div>
              <div data-sheet-tab="features">
                <Suspense
                  fallback={
                    <DeferredSheetSection label="Abrindo habilidades" />
                  }
                >
                  <FeaturesSection
                    campaignId={id}
                    characterId={characterId}
                    characterClass={character.className}
                    automaticFeatures={ruleAutomation?.automaticFeatures || []}
                  />
                </Suspense>
              </div>
            </SheetTabShell>
            <div className="form-actions">
              <button className="save-button" type="submit">
                <span>✦</span> Salvar ficha
              </button>
            </div>
          </form>
        </section>
      </main>
    </MasterShell>
  );
}

type EquipmentResult = { ok: boolean };
type VoidAction = (data: FormData) => void | Promise<void>;
type EquipmentAction = (data: FormData) => Promise<EquipmentResult>;

async function EquipmentSection({
  campaignId,
  characterId,
  armorClass,
  armorClassOverride,
  dexterity,
  assignFromArsenal,
  equipItem,
  unequipItem,
  useConsumable,
  addItemQuantity,
  discardItem,
  adjustItemQuantity,
  saveEquipmentImage,
}: {
  campaignId: string;
  characterId: string;
  armorClass: number | null;
  armorClassOverride: number | null;
  dexterity: number;
  assignFromArsenal: VoidAction;
  equipItem: EquipmentAction;
  unequipItem: EquipmentAction;
  useConsumable: EquipmentAction;
  addItemQuantity: EquipmentAction;
  discardItem: EquipmentAction;
  adjustItemQuantity: EquipmentAction;
  saveEquipmentImage: VoidAction;
}) {
  const [equipment, catalog] = await Promise.all([
    prisma.character.findFirst({
      where: { id: characterId, campaignId },
      select: {
        baseStats: true,
        overrides: true,
        equipmentImage: { select: { id: true } },
        items: {
          select: {
            id: true,
            customName: true,
            customData: true,
            quantity: true,
            equippedSlot: true,
            image: { select: { id: true } },
            template: {
              select: {
                name: true,
                kind: true,
                rarity: true,
                description: true,
                effectsConfig: true,
                image: { select: { id: true } },
              },
            },
          },
          orderBy: { id: "asc" },
        },
      },
    }),
    prisma.itemTemplate.findMany({
      where: { campaignId },
      select: {
        id: true,
        name: true,
        kind: true,
        rarity: true,
        description: true,
        effectsConfig: true,
        image: { select: { id: true } },
      },
      orderBy: { name: "asc" },
    }),
  ]);
  if (!equipment)
    return <DeferredSheetSection label="Equipamento indisponível" />;
  const stats =
    equipment.baseStats && typeof equipment.baseStats === "object"
      ? (equipment.baseStats as Record<string, unknown>)
      : {};
  const overrides =
    equipment.overrides &&
    typeof equipment.overrides === "object" &&
    !Array.isArray(equipment.overrides)
      ? (equipment.overrides as Record<string, unknown>)
      : {};
  const inventory = equipment.items.map((item) => ({
    id: item.id,
    name: item.customName || item.template?.name || "Item sem nome",
    kind: item.template?.kind || "GEAR",
    rarity: item.template?.rarity || null,
    description: item.template?.description || null,
    quantity: item.quantity,
    equippedSlot: item.equippedSlot,
    imageId: item.image?.id || item.template?.image?.id || null,
    effectsConfig: item.template?.effectsConfig || null,
    weight: readWeight(
      (item.customData as Record<string, unknown> | null)?.weight,
      (item.template?.effectsConfig as Record<string, unknown> | null)?.weight,
    ),
  }));
  const weightSummary = summarizeInventoryWeight(
    inventory,
    stats.strength,
    overrides.size,
  );
  return (
    <EquipmentBoard
      catalog={catalog.map((item) => ({
        ...item,
        imageId: item.image?.id || null,
      }))}
      inventory={inventory}
      weightSummary={weightSummary}
      assignFromArsenal={assignFromArsenal}
      equipItem={equipItem}
      unequipItem={unequipItem}
      useConsumable={useConsumable}
      addItemQuantity={addItemQuantity}
      discardItem={discardItem}
      adjustItemQuantity={adjustItemQuantity}
      bodyImageId={equipment.equipmentImage?.id || null}
      saveEquipmentImage={saveEquipmentImage}
      armorClass={armorClass}
      armorClassOverride={armorClassOverride}
      dexterity={dexterity}
    />
  );
}

async function FeaturesSection({
  campaignId,
  characterId,
  characterClass,
  automaticFeatures,
}: {
  campaignId: string;
  characterId: string;
  characterClass: string | null;
  automaticFeatures: AutomaticRuleFeature[];
}) {
  const [assignments, resources] = await Promise.all([
    prisma.characterFeatureAssignment.findMany({
      where: {
        characterId,
        catalogEntry: {
          campaignId,
          OR: [{ ownerCharacterId: characterId }, { ownerCharacterId: null }],
        },
      },
      include: { catalogEntry: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.characterResource.findMany({
      where: { characterId },
      orderBy: { kind: "asc" },
    }),
  ]);
  return (
    <CharacterFeatureCatalog
      campaignId={campaignId}
      characterId={characterId}
      characterClass={characterClass}
      automaticFeatures={automaticFeatures}
      initialAssignments={assignments}
      initialResources={resources}
    />
  );
}

function DeferredSheetSection({ label }: { label: string }) {
  return (
    <div className="sheet-deferred" role="status">
      <span aria-hidden="true">✦</span>
      <div>
        <b>{label}</b>
        <small>O restante da ficha já pode ser usado.</small>
      </div>
    </div>
  );
}
