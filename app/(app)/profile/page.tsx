import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";
import { getPreview, teamInfo } from "@/lib/preview";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { viewer, world } = await getPreview();
  const { entries, wins, winningsKobo, balanceKobo } = world.stats;
  return <ProfileView team={teamInfo(viewer)} stats={{ entries, wins, winningsKobo, balanceKobo }} />;
}
