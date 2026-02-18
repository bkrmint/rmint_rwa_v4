import { Metadata } from "next";
import { CampaignView } from "@/app/(public)/campaign/components/campaign-view";
import { sampleCampaignData } from "../data/campaign-data";

export const metadata: Metadata = {
  title: "Restaurant Campaign Demo | RMint",
  description: "Demo of a restaurant campaign with social sharing functionality",
};

export default function CampaignDemoPage() {
  return (
    <div className="container mx-auto">
      <CampaignView campaign={sampleCampaignData} />
    </div>
  );
}
