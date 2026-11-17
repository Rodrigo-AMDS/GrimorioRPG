import { notFound, redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { MasterShell } from "@/components/master-shell";
import { NewCharacterForm, type NewCharacterActionState } from "@/components/new-character-form";
import { createCharacter } from "@/lib/campaign-service";
import { requireCampaignAccess } from "@/lib/authorization";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { characterFeaturesSchema, updateCharacterSchema } from "@/lib/validation";

export default async function NewCharacterPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ownerUserId?: string }> }) {
  const session = await currentSession(); if (!session) redirect("/entrar");
  const { id } = await params; const query = await searchParams; const ownerUserId = query.ownerUserId || "";
  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { members: { where: { isActive: true }, select: { userId: true, role: true, isActive: true, user: { select: { username: true, status: true } } }, orderBy: { joinedAt: "asc" } } } });
  if (!campaign) notFound();
  const membership = campaign.members.find((member) => member.userId === session.userId);
  requireCampaignAccess({ campaignId: id, userId: session.userId, ownerId: campaign.ownerId, membership }, "manage");
  const owner = campaign.members.find((member) => member.userId === ownerUserId && member.role === "PLAYER" && member.user.status === "ACTIVE");
  if (!owner) redirect(`/campanhas/${id}`);

  async function save(_state: NewCharacterActionState, formData: FormData): Promise<NewCharacterActionState> {
    "use server";
    const actor = await currentSession(); if (!actor) redirect("/entrar");
    const parsed = updateCharacterSchema.safeParse({ ownerUserId, name: formData.get("name"), species: formData.get("species") || undefined, className: formData.get("className") || undefined, background: formData.get("background") || undefined, level: formData.get("level"), speciesRuleId: formData.get("speciesRuleId") || undefined, speciesOptionId: formData.get("speciesOptionId") || undefined, classRuleId: formData.get("classRuleId") || undefined, subclassRuleId: formData.get("subclassRuleId") || undefined, backgroundRuleId: formData.get("backgroundRuleId") || undefined, alignmentRuleId: formData.get("alignmentRuleId") || undefined, ruleChoicesJson: formData.get("ruleChoicesJson") || "{}", featuresJson: formData.get("featuresJson") || "[]", sheetJson: formData.get("sheetJson") || "{}", strength: formData.get("strength"), dexterity: formData.get("dexterity"), constitution: formData.get("constitution"), intelligence: formData.get("intelligence"), wisdom: formData.get("wisdom"), charisma: formData.get("charisma") });
    if (!parsed.success) return { error: "Confira o nome, o nível e os valores dos atributos." };
    let sheet: Record<string, unknown>; let featuresPayload: unknown; let ruleChoices: unknown;
    try { sheet = JSON.parse(parsed.data.sheetJson) as Record<string, unknown>; featuresPayload = JSON.parse(parsed.data.featuresJson); ruleChoices = JSON.parse(parsed.data.ruleChoicesJson); } catch { return { error: "Os dados da ficha estão inválidos. Revise os campos e tente novamente." }; }
    const features = characterFeaturesSchema.safeParse(featuresPayload);
    if (!features.success || !sheet || typeof sheet !== "object" || Array.isArray(sheet)) return { error: "Os dados da ficha estão inválidos. Revise os campos e tente novamente." };
    sheet.alignment = String(formData.get("alignment") || "").trim() || null;
    sheet.originFamily = String(formData.get("originFamily") || "").trim() || null;
    let character;
    try {
      character = await createCharacter(actor.userId, id, { ownerUserId, name: parsed.data.name, species: parsed.data.species, className: parsed.data.className, background: parsed.data.background, level: parsed.data.level, speciesRuleId: parsed.data.speciesRuleId || undefined, speciesOptionId: parsed.data.speciesOptionId || undefined, classRuleId: parsed.data.classRuleId || undefined, subclassRuleId: parsed.data.subclassRuleId || undefined, backgroundRuleId: parsed.data.backgroundRuleId || undefined, alignmentRuleId: parsed.data.alignmentRuleId || undefined, ruleChoices: ruleChoices as Prisma.InputJsonValue, baseStats: { strength: parsed.data.strength, dexterity: parsed.data.dexterity, constitution: parsed.data.constitution, intelligence: parsed.data.intelligence, wisdom: parsed.data.wisdom, charisma: parsed.data.charisma }, overrides: sheet as Prisma.InputJsonValue, features: features.data });
    } catch (error) {
      if (error instanceof Error && error.message === "CHARACTER_OWNER_NOT_LINKED") return { error: "O jogador não está mais vinculado a esta campanha. Volte à listagem e tente novamente." };
      if (error instanceof Error && error.message.startsWith("INVALID_")) return { error: "Uma das escolhas do catálogo não é compatível com esta ficha. Revise raça, classe, subclasse e antecedente." };
      return { error: "Não foi possível salvar a ficha. Nenhum registro foi criado; tente novamente." };
    }
    redirect(`/campanhas/${id}/mestre/personagens/${character.id}`);
  }

  return <MasterShell campaignId={id} campaignName={campaign.name} active="personagens"><main className="main master-main"><NewCharacterForm campaignId={id} campaignName={campaign.name} ownerUsername={owner.user.username} action={save} /></main></MasterShell>;
}
