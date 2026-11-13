import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createCharacter } from "@/lib/campaign-service";
import { requireCampaignAccess } from "@/lib/authorization";
import { currentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { createCharacterSchema } from "@/lib/validation";
import { CampaignSidebar as MasterSidebar } from "@/components/campaign-sidebar";

export default async function NewCharacterPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ownerUserId?: string }> }) {
  const session = await currentSession(); if (!session) redirect("/entrar");
  const { id } = await params; const query = await searchParams;
  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { members: { where: { isActive: true }, select: { userId: true, role: true, isActive: true, user: { select: { username: true, status: true } } }, orderBy: { joinedAt: "asc" } } } });
  if (!campaign) notFound();
  const membership = campaign.members.find((member) => member.userId === session.userId);
  requireCampaignAccess({ campaignId: id, userId: session.userId, ownerId: campaign.ownerId, membership }, "manage");
  const users = campaign.members.filter((member) => member.role === "PLAYER" && member.user.status === "ACTIVE").map((member) => ({ id: member.userId, username: member.user.username }));
  async function save(formData: FormData) { "use server"; const actor = await currentSession(); if (!actor) redirect("/entrar"); const parsed = createCharacterSchema.safeParse({ ownerUserId: formData.get("ownerUserId"), name: formData.get("name"), species: formData.get("species") || undefined, className: formData.get("className") || undefined, background: formData.get("background") || undefined, level: formData.get("level") }); if (!parsed.success) return; await createCharacter(actor.userId, id, parsed.data); redirect(`/campanhas/${id}/mestre/personagens`); }
  return <div className="campaign-archive"><MasterSidebar campaignId={id} campaignName={campaign.name} active="personagens" /><main className="archive-main"><header className="archive-header"><div><p className="library-rubric">ARQUIVO DE AVENTUREIROS / NOVA FICHA</p><h1>Forjar ficha</h1><p>Defina o personagem e o jogador responsável por esta ficha.</p></div><Link className="button secondary" href={`/campanhas/${id}`}>VOLTAR À CAMPANHA</Link></header><section className="new-character-archive"><form action={save}><div className="new-character-intro"><span>✦</span><div><h2>Identidade do aventureiro</h2><p>O jogador selecionado será o responsável por acessar esta ficha.</p></div></div><div className="form-grid"><label>Nome do personagem<input name="name" maxLength={120} required placeholder="Ex.: Krev Zektra" /></label><label>Jogador responsável<select name="ownerUserId" required defaultValue={query.ownerUserId || ""}><option value="" disabled>Selecione um jogador da campanha</option>{users.map((user) => <option value={user.id} key={user.id}>{user.username}</option>)}</select></label><label>Espécie<input name="species" maxLength={120} /></label><label>Classe<input name="className" maxLength={120} /></label><label>Antecedente<input name="background" maxLength={120} /></label><label>Nível<input name="level" type="number" min="1" max="20" defaultValue="1" required /></label></div><div className="form-actions"><Link className="button secondary" href={`/campanhas/${id}`}>CANCELAR</Link><button className="button" type="submit">CRIAR FICHA</button></div></form></section></main></div>;
}
