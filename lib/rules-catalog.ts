import { prisma } from "@/lib/prisma";
import { revalidateTag, unstable_cache } from "next/cache";

const sourceSelect = { id: true, edition: true, kind: true, name: true, referenceUrl: true, attribution: true } as const;
const edition = "DND_2014" as const;
const sourceWhere = { source: { edition } };

const loadRuleCatalog = unstable_cache(
  async () => {
    const source = { select: sourceSelect };
    const [species, classes, backgrounds, alignments, proficiencies] = await Promise.all([
      prisma.ruleSpecies.findMany({ where: sourceWhere, include: { options: true, features: { include: { feature: true } }, choiceGroups: { include: { options: true } }, source }, orderBy: { name: "asc" } }),
      prisma.ruleClass.findMany({ where: sourceWhere, include: { subclasses: true, features: { include: { feature: true } }, progressions: true, spellSlotProgressions: true, spellcastingProfiles: true, choiceGroups: { include: { options: true } }, source }, orderBy: { name: "asc" } }),
      prisma.ruleBackground.findMany({ where: sourceWhere, include: { proficiencies: { include: { proficiency: true } }, features: { include: { feature: true } }, choiceGroups: { include: { options: true } }, source }, orderBy: { name: "asc" } }),
      prisma.ruleAlignment.findMany({ where: sourceWhere, include: { source }, orderBy: { name: "asc" } }),
      prisma.ruleProficiency.findMany({ where: sourceWhere, include: { source }, orderBy: [{ kind: "asc" }, { name: "asc" }] }),
    ]);
    return { species, classes, backgrounds, alignments, proficiencies };
  },
  ["rules-catalog-2014"],
  { revalidate: 3600, tags: ["rules-catalog"] },
);

export function invalidateRuleCatalogCache() {
  revalidateTag("rules-catalog", "max");
}

export async function listRuleCatalog(kind: string | null) {
  const catalog = await loadRuleCatalog();
  if (kind === "species" || kind === "classes" || kind === "backgrounds" || kind === "alignments" || kind === "proficiencies") return catalog[kind];
  return catalog;
}

export async function getRuleDetail(kind: string, id: string) {
  const catalog = await loadRuleCatalog();
  if (kind === "species") return catalog.species.find((item) => item.id === id) || null;
  if (kind === "class") return catalog.classes.find((item) => item.id === id) || null;
  if (kind === "background") return catalog.backgrounds.find((item) => item.id === id) || null;
  if (kind === "alignment") return catalog.alignments.find((item) => item.id === id) || null;
  return null;
}
