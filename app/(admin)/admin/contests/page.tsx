import type { Metadata } from "next";
import { ContestsTable } from "@/components/admin/contests-table";

export const metadata: Metadata = { title: "Contests" };

export default function AdminContestsPage() {
  return <ContestsTable />;
}
