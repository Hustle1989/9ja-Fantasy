import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = { title: "Privacy", description: "What 9ja Fantasy collects, why, and who it's shared with." };

export default function PrivacyPage() {
  return (
    <ProsePage title="Privacy" intro="What we collect, why we need it, and who helps us run the service." draft>
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>Account details: your name, email address, and how you sign in (password or Google).</li>
          <li>Your date of birth, to confirm you are 18 or older.</li>
          <li>Your FPL team ID and team name, and your FPL gameweek picks and points while you're in a contest.</li>
          <li>Your wallet history: top-ups, entry fees, prizes, refunds and withdrawals.</li>
          <li>Payment references from Paystack. We never see or store your card details.</li>
        </ul>
      </section>
      <section>
        <h2>Who sees what</h2>
        <ul>
          <li>Leaderboards show your FPL team name and points. They never show your name or email.</li>
          <li>Paystack processes payments. Neon hosts our database and sign-in. Sentry receives error reports to help us fix problems, with what you type masked.</li>
          <li>We don't sell your data.</li>
        </ul>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>
          Under the Nigeria Data Protection Act 2023, you can ask for a copy of your data, ask us to correct it, or ask
          us to delete your account. Wallet and payment records are kept as long as the law requires, even after an
          account is closed. Contact details for privacy requests will be published here before launch.
        </p>
      </section>
    </ProsePage>
  );
}
