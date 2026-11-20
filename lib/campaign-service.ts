import { prisma } from "@/lib/prisma";
import { requireCampaignAccess } from "@/lib/authorization";
import { Prisma } from "@prisma/client";
import { applyOriginAbilityBonuses } from "@/lib/ability-scores";

type CharacterRuleRefs = {
  speciesRuleId?: string;
  speciesOptionId?: string;
  classRuleId?: string;
  subclassRuleId?: string;
  backgroundRuleId?: string;
  alignmentRuleId?: string;
  ruleChoices?: Prisma.InputJsonValue;
};

const legacyRuleIdCandidates = (value: string) => [
  value,
  `2014-${value.replace(/^2014[-_]/, "")}`,
];

async function validateCharacterRuleRefs(
  input: CharacterRuleRefs,
  level: number,
): Promise<CharacterRuleRefs> {
  const source = { source: { edition: "DND_2014" as const } };
  const [species, option, ruleClass, subclass, background, alignment] =
    await Promise.all([
      input.speciesRuleId
        ? prisma.ruleSpecies.findFirst({
            where: {
              id: { in: legacyRuleIdCandidates(input.speciesRuleId) },
              ...source,
            },
            select: { id: true },
          })
        : null,
      input.speciesOptionId
        ? prisma.ruleSpeciesOption.findFirst({
            where: {
              id: { in: legacyRuleIdCandidates(input.speciesOptionId) },
              species: source,
            },
            select: { id: true, speciesId: true },
          })
        : null,
      input.classRuleId
        ? prisma.ruleClass.findFirst({
            where: {
              id: { in: legacyRuleIdCandidates(input.classRuleId) },
              ...source,
            },
            select: { id: true },
          })
        : null,
      input.subclassRuleId
        ? prisma.ruleSubclass.findFirst({
            where: {
              id: { in: legacyRuleIdCandidates(input.subclassRuleId) },
              ...source,
            },
            select: { id: true, classId: true, acquisitionLevel: true },
          })
        : null,
      input.backgroundRuleId
        ? prisma.ruleBackground.findFirst({
            where: {
              id: { in: legacyRuleIdCandidates(input.backgroundRuleId) },
              ...source,
            },
            select: { id: true },
          })
        : null,
      input.alignmentRuleId
        ? prisma.ruleAlignment.findFirst({
            where: {
              id: { in: legacyRuleIdCandidates(input.alignmentRuleId) },
              ...source,
            },
            select: { id: true },
          })
        : null,
    ]);
  if (input.speciesRuleId && !species) throw new Error("INVALID_SPECIES_RULE");
  if (input.speciesOptionId && (!option || option.speciesId !== species?.id))
    throw new Error("INVALID_SPECIES_OPTION");
  if (input.classRuleId && !ruleClass) throw new Error("INVALID_CLASS_RULE");
  if (
    input.subclassRuleId &&
    (!subclass ||
      subclass.classId !== ruleClass?.id ||
      subclass.acquisitionLevel > level)
  )
    throw new Error("INVALID_SUBCLASS_RULE");
  if (input.backgroundRuleId && !background)
    throw new Error("INVALID_BACKGROUND_RULE");
  if (input.alignmentRuleId && !alignment)
    throw new Error("INVALID_ALIGNMENT_RULE");
  if (
    input.ruleChoices &&
    typeof input.ruleChoices === "object" &&
    !Array.isArray(input.ruleChoices)
  ) {
    const choices = input.ruleChoices as Record<string, unknown>;
    const groupIds = Object.keys(choices);
    const groups = await prisma.ruleChoiceGroup.findMany({
      where: { id: { in: groupIds } },
      select: {
        id: true,
        minSelections: true,
        maxSelections: true,
        requiredLevel: true,
        classId: true,
        subclassId: true,
        backgroundId: true,
        speciesId: true,
        options: { select: { id: true } },
      },
    });
    if (groups.length !== groupIds.length)
      throw new Error("INVALID_RULE_CHOICE_GROUP");
    for (const group of groups) {
      const selected = Array.isArray(choices[group.id])
        ? (choices[group.id] as unknown[])
        : [];
      if (
        selected.length < group.minSelections ||
        selected.length > group.maxSelections ||
        new Set(selected).size !== selected.length
      )
        throw new Error("INVALID_RULE_CHOICE_COUNT");
      if (group.requiredLevel && group.requiredLevel > level)
        throw new Error("INVALID_RULE_CHOICE_LEVEL");
      const validOptionIds = new Set(group.options.map((option) => option.id));
      if (
        selected.some(
          (optionId) =>
            typeof optionId !== "string" || !validOptionIds.has(optionId),
        )
      )
        throw new Error("INVALID_RULE_CHOICE_OPTION");
      const related =
        group.classId === ruleClass?.id ||
        group.subclassId === subclass?.id ||
        group.backgroundId === background?.id ||
        group.speciesId === species?.id;
      if (!related) throw new Error("INVALID_RULE_CHOICE_SCOPE");
    }
  }
  return {
    ...input,
    speciesRuleId: species?.id,
    speciesOptionId: option?.id,
    classRuleId: ruleClass?.id,
    subclassRuleId: subclass?.id,
    backgroundRuleId: background?.id,
    alignmentRuleId: alignment?.id,
  };
}

export async function createCampaign(
  ownerId: string,
  input: { name: string; description?: string },
) {
  return prisma.$transaction(async (tx) => {
    const campaign = await tx.campaign.create({
      data: { ...input, ownerId, status: "DRAFT" },
    });
    await tx.campaignMember.create({
      data: { campaignId: campaign.id, userId: ownerId, role: "GM" },
    });
    await tx.auditEvent.create({
      data: {
        campaignId: campaign.id,
        actorUserId: ownerId,
        entityType: "Campaign",
        entityId: campaign.id,
        action: "CAMPAIGN_CREATED",
        afterData: { name: campaign.name },
      },
    });
    return campaign;
  });
}

export async function addPlayerToCampaign(
  actorId: string,
  campaignId: string,
  username: string,
) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      members: {
        where: { userId: actorId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) throw new Error("CAMPAIGN_NOT_FOUND");
  requireCampaignAccess(
    {
      campaignId,
      userId: actorId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  const player = await prisma.user.findUnique({
    where: { username },
    select: { id: true, status: true },
  });
  if (!player || player.status !== "ACTIVE")
    throw new Error("PLAYER_NOT_AVAILABLE");
  const existing = await prisma.campaignMember.findUnique({
    where: { campaignId_userId: { campaignId, userId: player.id } },
    select: { id: true, isActive: true },
  });
  if (existing?.isActive) throw new Error("PLAYER_ALREADY_LINKED");
  return prisma.campaignMember.upsert({
    where: { campaignId_userId: { campaignId, userId: player.id } },
    create: { campaignId, userId: player.id, role: "PLAYER" },
    update: { role: "PLAYER", isActive: true },
  });
}

export async function createCharacter(
  actorId: string,
  campaignId: string,
  input: {
    ownerUserId: string;
    name: string;
    species?: string;
    className?: string;
    background?: string;
    level: number;
    baseStats?: Prisma.InputJsonValue;
    overrides?: Prisma.InputJsonValue;
    features?: {
      name: string;
      description?: string;
      source?: string;
      uses?: number | null;
      maxUses?: number | null;
    }[];
  } & CharacterRuleRefs,
) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      members: {
        where: { userId: actorId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) throw new Error("CAMPAIGN_NOT_FOUND");
  requireCampaignAccess(
    {
      campaignId,
      userId: actorId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  const owner = await prisma.user.findUnique({
    where: { id: input.ownerUserId },
    select: { id: true, status: true },
  });
  if (!owner || owner.status !== "ACTIVE")
    throw new Error("CHARACTER_OWNER_NOT_AVAILABLE");
  const ownerMembership = await prisma.campaignMember.findUnique({
    where: { campaignId_userId: { campaignId, userId: owner.id } },
    select: { isActive: true },
  });
  if (!ownerMembership?.isActive) throw new Error("CHARACTER_OWNER_NOT_LINKED");
  const canonicalRefs = await validateCharacterRuleRefs(input, input.level);
  return prisma.$transaction(async (tx) => {
    const level = input.level;
    const {
      features = [],
      baseStats = {},
      overrides = {},
      speciesRuleId,
      speciesOptionId,
      classRuleId,
      subclassRuleId,
      backgroundRuleId,
      alignmentRuleId,
      ruleChoices,
      ...identity
    } = { ...input, ...canonicalRefs };
    const baseOverrides =
      overrides && typeof overrides === "object" && !Array.isArray(overrides)
        ? (overrides as Record<string, Prisma.InputJsonValue>)
        : {};
    const speciesOption = speciesOptionId
      ? await tx.ruleSpeciesOption.findUnique({
          where: { id: speciesOptionId },
          select: { mechanics: true },
        })
      : null;
    const effectiveBaseStats = applyOriginAbilityBonuses(
      baseStats,
      speciesOption?.mechanics &&
        typeof speciesOption.mechanics === "object" &&
        !Array.isArray(speciesOption.mechanics)
        ? (speciesOption.mechanics as Record<string, unknown>).abilityBonuses
        : undefined,
    );
    const character = await tx.character.create({
      data: {
        ...identity,
        campaignId,
        baseStats: effectiveBaseStats,
        overrides: {
          ...baseOverrides,
          ...(ruleChoices ? { ruleChoices } : {}),
        } as Prisma.InputJsonValue,
        speciesRuleId: speciesRuleId || null,
        speciesOptionId: speciesOptionId || null,
        classRuleId: classRuleId || null,
        subclassRuleId: subclassRuleId || null,
        backgroundRuleId: backgroundRuleId || null,
        alignmentRuleId: alignmentRuleId || null,
        features: {
          create: features.map((feature, sortOrder) => ({
            ...feature,
            sortOrder,
          })),
        },
      },
    });
    if (classRuleId) {
      const ruleClass = await tx.ruleClass.findUnique({
        where: { id: classRuleId },
        select: {
          spellSlotProgressions: {
            where: { level },
            select: { spellLevel: true, slots: true, pact: true },
          },
        },
      });
      const resources = (ruleClass?.spellSlotProgressions || [])
        .filter((slot) => slot.slots > 0)
        .map((slot) => ({
          kind: `SPELL_${slot.pact ? "PACT_" : ""}SLOT_${slot.spellLevel}`,
          current: slot.slots,
          maximum: slot.slots,
          recoveryRule: slot.pact
            ? (["short", "long"] as Prisma.InputJsonValue)
            : ("long" as Prisma.InputJsonValue),
        }));
      if (resources.length)
        await tx.characterResource.createMany({
          data: resources.map((resource) => ({
            ...resource,
            characterId: character.id,
          })),
        });
    }
    await tx.auditEvent.create({
      data: {
        campaignId,
        actorUserId: actorId,
        entityType: "Character",
        entityId: character.id,
        action: "CHARACTER_CREATED",
        afterData: { name: character.name, ownerUserId: character.ownerUserId },
      },
    });
    return character;
  });
}

export async function updateCharacter(
  actorId: string,
  campaignId: string,
  characterId: string,
  input: {
    ownerUserId: string;
    name: string;
    species?: string;
    className?: string;
    background?: string;
    level: number;
    baseStats: Record<string, number>;
    overrides?: Prisma.InputJsonValue;
    features: {
      name: string;
      description?: string;
      source?: string;
      uses?: number | null;
      maxUses?: number | null;
    }[];
  } & CharacterRuleRefs,
) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      members: {
        where: { userId: actorId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) throw new Error("CAMPAIGN_NOT_FOUND");
  requireCampaignAccess(
    {
      campaignId,
      userId: actorId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  const [character, owner] = await Promise.all([
    prisma.character.findFirst({
      where: { id: characterId, campaignId },
      select: { id: true },
    }),
    prisma.user.findUnique({
      where: { id: input.ownerUserId },
      select: { id: true, status: true },
    }),
  ]);
  if (!character) throw new Error("CHARACTER_NOT_FOUND");
  if (!owner || owner.status !== "ACTIVE")
    throw new Error("CHARACTER_OWNER_NOT_AVAILABLE");
  const ownerMembership = await prisma.campaignMember.findUnique({
    where: { campaignId_userId: { campaignId, userId: owner.id } },
    select: { isActive: true },
  });
  if (!ownerMembership?.isActive) throw new Error("CHARACTER_OWNER_NOT_LINKED");
  const canonicalRefs = await validateCharacterRuleRefs(input, input.level);
  return prisma.$transaction(async (tx) => {
    await tx.characterFeature.deleteMany({ where: { characterId } });
    const currentOverrides =
      input.overrides &&
      typeof input.overrides === "object" &&
      !Array.isArray(input.overrides)
        ? (input.overrides as Record<string, Prisma.InputJsonValue>)
        : {};
    const updated = await tx.character.update({
      where: { id: characterId },
      data: {
        ownerUserId: owner.id,
        name: input.name,
        species: input.species,
        className: input.className,
        background: input.background,
        level: input.level,
        baseStats: input.baseStats,
        overrides: {
          ...currentOverrides,
          ...(canonicalRefs.ruleChoices
            ? { ruleChoices: canonicalRefs.ruleChoices }
            : {}),
        } as Prisma.InputJsonValue,
        speciesRuleId: canonicalRefs.speciesRuleId || null,
        speciesOptionId: canonicalRefs.speciesOptionId || null,
        classRuleId: canonicalRefs.classRuleId || null,
        subclassRuleId: canonicalRefs.subclassRuleId || null,
        backgroundRuleId: canonicalRefs.backgroundRuleId || null,
        alignmentRuleId: canonicalRefs.alignmentRuleId || null,
        features: {
          create: input.features.map((feature, sortOrder) => ({
            ...feature,
            sortOrder,
          })),
        },
      },
    });
    await tx.auditEvent.create({
      data: {
        campaignId,
        actorUserId: actorId,
        entityType: "Character",
        entityId: characterId,
        action: "CHARACTER_UPDATED",
        afterData: { name: updated.name, ownerUserId: updated.ownerUserId },
      },
    });
    return updated;
  });
}

export async function updateCharacterState(
  actorId: string,
  campaignId: string,
  characterId: string,
  input: {
    baseStats: Record<string, number>;
    overrides: Prisma.InputJsonValue;
  },
) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      members: {
        where: { userId: actorId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) throw new Error("CAMPAIGN_NOT_FOUND");
  requireCampaignAccess(
    {
      campaignId,
      userId: actorId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  return prisma.$transaction(async (tx) => {
    const character = await tx.character.findFirst({
      where: { id: characterId, campaignId },
      select: { id: true, name: true, ownerUserId: true },
    });
    if (!character) throw new Error("CHARACTER_NOT_FOUND");
    const updated = await tx.character.update({
      where: { id: character.id },
      data: { baseStats: input.baseStats, overrides: input.overrides },
    });
    await tx.auditEvent.create({
      data: {
        campaignId,
        actorUserId: actorId,
        entityType: "Character",
        entityId: characterId,
        action: "CHARACTER_STATE_UPDATED",
        afterData: { name: character.name, ownerUserId: character.ownerUserId },
      },
    });
    return updated;
  });
}

export async function deleteCharacter(
  actorId: string,
  campaignId: string,
  characterId: string,
) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: {
      id: true,
      ownerId: true,
      members: {
        where: { userId: actorId },
        select: { role: true, isActive: true },
      },
    },
  });
  if (!campaign) throw new Error("CAMPAIGN_NOT_FOUND");
  requireCampaignAccess(
    {
      campaignId,
      userId: actorId,
      ownerId: campaign.ownerId,
      membership: campaign.members[0],
    },
    "manage",
  );
  return prisma.$transaction(
    async (tx) => {
      const characters = await tx.$queryRaw<
        Array<{ id: string; name: string; ownerUserId: string | null }>
      >(
        Prisma.sql`SELECT "id", "name", "ownerUserId" FROM "characters" WHERE "id" = CAST(${characterId} AS uuid) AND "campaignId" = CAST(${campaignId} AS uuid) LIMIT 1`,
      );
      const character = characters[0];
      if (!character) throw new Error("CHARACTER_NOT_FOUND");
      await tx.auditEvent.create({
        data: {
          campaignId,
          actorUserId: actorId,
          entityType: "Character",
          entityId: character.id,
          action: "CHARACTER_DELETED",
          beforeData: {
            name: character.name,
            ownerUserId: character.ownerUserId,
          },
        },
      });
      await tx.$executeRaw(
        Prisma.sql`DELETE FROM "item_attachments" WHERE "itemInstanceId" IN (SELECT "id" FROM "item_instances" WHERE "ownerCharacterId" = CAST(${character.id} AS uuid))`,
      );
      await tx.$executeRaw(
        Prisma.sql`DELETE FROM "item_instances" WHERE "ownerCharacterId" = CAST(${character.id} AS uuid)`,
      );
      await tx.$executeRaw(
        Prisma.sql`UPDATE "tokens" SET "characterId" = NULL WHERE "characterId" = CAST(${character.id} AS uuid)`,
      );
      const deleted = await tx.$executeRaw(
        Prisma.sql`DELETE FROM "characters" WHERE "id" = CAST(${character.id} AS uuid) AND "campaignId" = CAST(${campaignId} AS uuid)`,
      );
      if (deleted !== 1) throw new Error("CHARACTER_DELETE_NOT_CONFIRMED");
      return character;
    },
    { maxWait: 20_000, timeout: 20_000 },
  );
}
