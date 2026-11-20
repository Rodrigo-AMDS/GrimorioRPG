import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canManageCampaign, requireCampaignAccess } from "@/lib/authorization";
import { currentSession } from "@/lib/session";
import { CampaignSidebar as MasterSidebar } from "@/components/campaign-sidebar";
import { AdventurerManagement } from "@/components/adventurer-management";

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await currentSession(); if (!session) redirect("/entrar");
  const { id } = await params;
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      ownerId: true,
      members: {
        select: {
          id: true,
          userId: true,
          role: true,
          isActive: true,
          user: {
            select: {
              username: true,
              status: true,
              characters: { where: { campaignId: id }, select: { id: true, name: true } }
            }
          }
        },
        orderBy: { joinedAt: "asc" }
      }
    }
  });
  if (!campaign) notFound();
  const membership = campaign.members.find((member) => member.userId === session.userId);
  const access = { campaignId: campaign.id, userId: session.userId, ownerId: campaign.ownerId, membership };
  requireCampaignAccess(access, "view");
  const mayManage = canManageCampaign(access);
  const players = campaign.members.filter(member => member.role === "PLAYER");
  if (!mayManage) return <main className="player-page"><p className="library-rubric">CAMPANHA</p><h1>{campaign.name}</h1><Link className="button" href="/jogador">VOLTAR ÀS JORNADAS</Link></main>;

  const adventurers = players.flatMap((member, index) => {
    const characters = member.user.characters.length ? member.user.characters : [null];
    return characters.map((character, characterIndex) => ({ memberId: member.id, userId: member.userId, username: member.user.username, character, sigil: ((index + characterIndex) % 4) + 1 }));
  });
  return <div className="campaign-archive"><MasterSidebar campaignId={id} campaignName={campaign.name} active="personagens" /><main className="archive-main"><header className="archive-header"><div><p className="library-rubric">CAMPANHA ATIVA</p><h1>{campaign.name}</h1></div><span>{adventurers.length.toString().padStart(2, "0")} AVENTUREIROS</span></header><AdventurerManagement campaignId={id} adventurers={adventurers} /></main></div>;
}
