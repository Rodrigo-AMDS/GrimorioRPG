import { CampaignSidebar } from "@/components/campaign-sidebar";
import { masterSections } from "@/lib/master-navigation";

type MasterShellProps = { campaignId: string; campaignName: string; active: string; children: React.ReactNode };

export function MasterShell({ campaignId, campaignName, active, children }: MasterShellProps) {
  return <div className="shell"><CampaignSidebar campaignId={campaignId} campaignName={campaignName} active={active} />{children}</div>;
}
