import type { Metadata } from "next";
import { WithdrawalsView } from "@/components/admin/withdrawals-view";

export const metadata: Metadata = { title: "Withdrawals" };

export default function AdminWithdrawalsPage() {
  return <WithdrawalsView />;
}
