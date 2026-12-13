import type { Metadata } from "next";
import { PhoneSignInForm } from "@/components/auth-ui/forms";

export const metadata: Metadata = { title: "Sign in with your phone" };

export default function Page() {
  return <PhoneSignInForm />;
}
