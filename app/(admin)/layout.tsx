import type { Metadata } from "next";
import { AdminShell } from "@/components/shell/admin-shell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · 9ja Fantasy" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
