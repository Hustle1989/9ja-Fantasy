import type { Metadata } from "next";
import { SignInForm } from "@/components/auth-ui/forms";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return <SignInForm />;
}
