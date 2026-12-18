import type { Metadata } from "next";
import { WalletView } from "@/components/wallet/wallet-view";
import { getPreview } from "@/lib/preview";

export const metadata: Metadata = { title: "Wallet" };

export default async function WalletPage() {
  const { world } = await getPreview();
  return <WalletView balanceKobo={world.stats.balanceKobo} transactions={world.transactions} />;
}
