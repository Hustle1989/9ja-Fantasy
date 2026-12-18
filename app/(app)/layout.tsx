import type { Metadata } from "next";
import { AppShell } from "@/components/shell/app-shell";
import { getShellInfo } from "@/lib/preview";

// Signed-in pages are never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell shell={await getShellInfo()}>{children}</AppShell>;
}
