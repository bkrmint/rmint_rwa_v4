import { Metadata } from "next";
import { SocialShareDemo } from "@/app/(public)/campaign/components/social-share/social-share-demo";

export const metadata: Metadata = {
  title: "Social Share Demo | RMint",
  description: "Demo of social sharing functionality for restaurant campaigns",
};

export default function SocialShareDemoPage() {
  return (
    <div className="container mx-auto py-12">
      <SocialShareDemo />
    </div>
  );
}
