import type { Metadata } from "next";
import { FplLinkFlow } from "@/components/onboarding/fpl-link-flow";

export const metadata: Metadata = { title: "Link your FPL team" };

export default function OnboardingFplPage() {
  return <FplLinkFlow />;
}
