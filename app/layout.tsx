import type { Metadata, Viewport } from "next";
import { Geist, Poppins } from "next/font/google";
import { Providers } from "@/components/providers";
import { cn } from "@/lib/utils";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
// The logo's wordmark is set in a geometric sans; Poppins matches it for headings and numbers.
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700", "800", "900"], variable: "--font-display" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "9ja Fantasy: play your FPL team for real prizes", template: "%s · 9ja Fantasy" },
  description:
    "Link your Fantasy Premier League team, join a gameweek room from ₦500, and compete for the prize pool. Rookie, Amateur, Pro, Elite and Legend rooms.",
  openGraph: { siteName: "9ja Fantasy", type: "website", locale: "en_NG" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#060908" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // next-themes sets the theme class before hydration.
    <html lang="en" className={cn("font-sans", geist.variable, poppins.variable)} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
