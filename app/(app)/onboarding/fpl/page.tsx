import type { Metadata } from "next";
import { FplLinkFlow } from "@/components/onboarding/fpl-link-flow";
import { getPreview } from "@/lib/preview";

export const metadata: Metadata = { title: "Link your FPL team" };

export default async function OnboardingFplPage() {
  const { viewer, world } = await getPreview();
  const current = viewer.linked && viewer.teamId ? { teamId: viewer.teamId, teamName: viewer.teamName, verified: viewer.verified } : null;
  return <FplLinkFlow current={current} status={viewer.status} liveEvent={world.live.event} />;
}
