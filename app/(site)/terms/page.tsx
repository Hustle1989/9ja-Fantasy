import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = { title: "Terms", description: "The rules of 9ja Fantasy rooms, wallets and prizes." };

export default function TermsPage() {
  return (
    <ProsePage title="Terms" intro="The rules of the game, in plain language." draft>
      <section>
        <h2>Who can play</h2>
        <ul>
          <li>You must be 18 or older and allowed to take part in fantasy sports contests where you live.</li>
          <li>One 9ja Fantasy account per person, and one Fantasy Premier League (FPL) team per account.</li>
          <li>You must prove the FPL team is yours by adding a code we give you to its team name.</li>
        </ul>
      </section>
      <section>
        <h2>Rooms and contests</h2>
        <ul>
          <li>There are five rooms, each with an entry fee shown on the room page. Each room runs one contest per Premier League gameweek.</li>
          <li>You can enter each room once per gameweek, and as many rooms as you like. Entries close at the FPL deadline for that gameweek and can't be cancelled once made.</li>
          <li>Your score is your official FPL points for that gameweek, minus any transfer hits, as published by FPL once it has checked the gameweek's data. Live scores shown during the gameweek are estimates only.</li>
          <li>If your FPL team has no picks for the gameweek, it scores 0.</li>
        </ul>
      </section>
      <section>
        <h2>Prizes</h2>
        <ul>
          <li>40% of a contest's entry fees forms the prize pool. 9ja Fantasy keeps the other 60%.</li>
          <li>The prize pool is shared equally by the top 30% of entrants, with at least 1 and at most 10 winning places. Entrants tied across the cut-off share the places they occupy equally.</li>
          <li>Prizes are paid in whole kobo; any fraction left over from rounding is kept by 9ja Fantasy.</li>
          <li>If fewer than 3 people enter a contest by the deadline, it is cancelled and every entry fee is returned to your wallet.</li>
          <li>If FPL data for a gameweek is unavailable or materially wrong, we may delay settlement, or cancel the contest and refund all entry fees.</li>
        </ul>
      </section>
      <section>
        <h2>Your wallet</h2>
        <ul>
          <li>You add money with Paystack. Entry fees come out of your wallet; prizes and refunds go back in.</li>
          <li>Withdrawals go only to a Nigerian bank account in your name, with a minimum of ₦1,000, after a review.</li>
          <li>We may suspend an account and hold its balance while we investigate fraud, multiple accounts, or misuse of someone else's FPL team or payment details.</li>
        </ul>
      </section>
      <section>
        <h2>Not affiliated with the Premier League</h2>
        <p>
          9ja Fantasy is independent and is not endorsed by the Premier League or Fantasy Premier League. If FPL stops
          providing the data we rely on, contests may be paused or cancelled and refunded.
        </p>
        <p>
          Please also read our <Link className="text-primary hover:underline" href="/privacy">privacy notice</Link> and{" "}
          <Link className="text-primary hover:underline" href="/responsible-play">responsible play</Link> page.
        </p>
      </section>
    </ProsePage>
  );
}
