import { currentSession } from "@/lib/session";
import { MasterSidebar } from "@/components/master-sidebar";

export async function CampaignSidebar({ campaignId, campaignName, active }: { campaignId: string; campaignName: string; active: string }) {
  const session = await currentSession();
  if (!session) return null;
  return <MasterSidebar campaignId={campaignId} campaignName={campaignName} username={session.username} active={active} />;
}
