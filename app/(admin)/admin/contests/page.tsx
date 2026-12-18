import type { Metadata } from "next";
import { ContestsTable } from "@/components/admin/contests-table";
import { getPublicPreview } from "@/lib/preview";

export const metadata: Metadata = { title: "Contests" };

export default async function AdminContestsPage() {
  const { world } = await getPublicPreview();
  return <ContestsTable contests={world.adminContests} />;
}
