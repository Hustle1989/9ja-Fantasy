"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

// Design preview: no auth or data providers. The parked Neon Auth provider lives in
// components/auth/auth-provider.tsx and wraps the tree again when the backend is wired back in.
export function Providers({ children }: { children: ReactNode }) {
  return (
    // Light/dark follows the device setting.
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <TooltipProvider>{children}</TooltipProvider>
      <Toaster richColors position="top-center" />
    </ThemeProvider>
  );
}
