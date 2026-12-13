import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = {
  title: "Responsible play",
  description: "Keep 9ja Fantasy fun: set limits, play with money you can afford to lose, and know where to get help.",
};

export default function ResponsiblePlayPage() {
  return (
    <ProsePage
      title="Responsible play"
      intro="9ja Fantasy should be a bit of fun on top of the football. Entry fees are real stakes, so keep them in proportion."
    >
      <section>
        <h2>Ground rules</h2>
        <ul>
          <li>You must be 18 or older to play.</li>
          <li>Only use money you can afford to lose. Never borrow to play, and never use money meant for rent, food, school fees or bills.</li>
          <li>Decide your budget for the month before the season gets going, and stick to it.</li>
          <li>Don't chase losses by moving up to a bigger room. The next gameweek is a fresh start, not a way to win money back.</li>
          <li>Remember the maths: most entrants in every room win nothing, and the platform keeps 60% of entry fees.</li>
        </ul>
      </section>
      <section>
        <h2>Warning signs</h2>
        <ul>
          <li>Spending more than you planned, or hiding how much you spend.</li>
          <li>Feeling anxious, irritable or low about gameweek results.</li>
          <li>Playing to escape problems, or to pay off debts.</li>
        </ul>
        <p>If any of these sound familiar, take a break and talk to someone you trust.</p>
      </section>
      <section>
        <h2>Getting help</h2>
        <ul>
          <li>
            GamCare offers free, confidential support by phone and online chat:{" "}
            <a className="text-primary hover:underline" href="https://www.gamcare.org.uk" rel="noopener noreferrer" target="_blank">
              gamcare.org.uk
            </a>
            .
          </li>
          <li>
            Gamblers Anonymous runs meetings worldwide, including online:{" "}
            <a className="text-primary hover:underline" href="https://gamblersanonymous.org" rel="noopener noreferrer" target="_blank">
              gamblersanonymous.org
            </a>
            .
          </li>
        </ul>
        <p>Deposit limits, cooling-off periods and self-exclusion will be available in your account before real-money play opens.</p>
      </section>
    </ProsePage>
  );
}
