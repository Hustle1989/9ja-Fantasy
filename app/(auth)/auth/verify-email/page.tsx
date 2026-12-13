import type { Metadata } from "next";
import { VerifyEmailForm } from "@/components/auth-ui/forms";

export const metadata: Metadata = { title: "Verify your email" };

export default function Page() {
  return <VerifyEmailForm />;
}
