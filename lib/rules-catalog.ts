import { prisma } from "@/lib/prisma";

const sourceSelect = { id: true, edition: true, kind: true, name: true, referenceUrl: true, attribution: true } as const;

export async function listRuleCatalog(kind: string | null) {
  const source = { select: sourceSelect };
  if (kind === "species") return prisma.ruleSpecies.findMany({ include: { options: true, source }, orderBy: { name: "asc" } });
  if (kind === "classes") return prisma.ruleClass.findMany({ include: { subclasses: true, source }, orderBy: { name: "asc" } });
  if (kind === "backgrounds") return prisma.ruleBackground.findMany({ include: { source }, orderBy: { name: "asc" } });
  if (kind === "alignments") return prisma.ruleAlignment.findMany({ include: { source }, orderBy: { name: "asc" } });
  if (kind === "proficiencies") return prisma.ruleProficiency.findMany({ include: { source }, orderBy: [{ kind: "asc" }, { name: "asc" }] });
  return {
    species: await prisma.ruleSpecies.findMany({ select: { id: true, name: true, source: { select: sourceSelect } }, orderBy: { name: "asc" } }),
    classes: await prisma.ruleClass.findMany({ select: { id: true, name: true, hitDie: true, subclassLevel: true, spellcasting: true, castingAbility: true, source: { select: sourceSelect } }, orderBy: { name: "asc" } }),
    backgrounds: await prisma.ruleBackground.findMany({ select: { id: true, name: true, source: { select: sourceSelect } }, orderBy: { name: "asc" } }),
    alignments: await prisma.ruleAlignment.findMany({ select: { id: true, name: true, source: { select: sourceSelect } }, orderBy: { name: "asc" } }),
  };
}

export async function getRuleDetail(kind: string, id: string) {
  const source = { select: sourceSelect } as const;
  if (kind === "species") return prisma.ruleSpecies.findUnique({ where: { id }, include: { options: { include: { features: { include: { feature: true } } } }, features: { include: { feature: true } }, source } });
  if (kind === "class") return prisma.ruleClass.findUnique({ where: { id }, include: { subclasses: true, features: { include: { feature: true } }, progressions: { orderBy: { level: "asc" } }, spellSlotProgressions: true, spellcastingProfiles: true, choiceGroups: { include: { options: true } }, source } });
  if (kind === "background") return prisma.ruleBackground.findUnique({ where: { id }, include: { proficiencies: { include: { proficiency: true } }, features: { include: { feature: true } }, choiceGroups: { include: { options: true } }, source } });
  if (kind === "alignment") return prisma.ruleAlignment.findUnique({ where: { id }, include: { source } });
  return null;
}
