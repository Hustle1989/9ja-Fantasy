import "server-only";
import { and, eq, gt, ne, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { initializeTransaction, verifyTransaction } from "@/lib/paystack";
import { postLedger } from "@/lib/wallet";

const { payments } = schema;

export const MIN_TOP_UP_KOBO = 500_00; // ₦500
export const MAX_TOP_UP_KOBO = 500_000_00; // ₦500,000
const MAX_PENDING_PER_10_MIN = 5;

export class TopUpError extends Error {}

/** Records a pending payment and returns the Paystack checkout URL. */
export async function startTopUp(user: { id: string; email: string }, amountKobo: number, callbackUrl: string) {
  if (!Number.isSafeInteger(amountKobo) || amountKobo < MIN_TOP_UP_KOBO || amountKobo > MAX_TOP_UP_KOBO) {
    throw new TopUpError("Choose an amount between ₦500 and ₦500,000.");
  }
  const db = getDb();
  const recent = await db.$count(
    payments,
    and(eq(payments.user_id, user.id), gt(payments.created_at, sql`now() - interval '10 minutes'`)),
  );
  if (recent >= MAX_PENDING_PER_10_MIN) {
    throw new TopUpError("Too many top-up attempts. Please wait a few minutes and try again.");
  }

  // Paystack allows only letters, digits, "-", "." and "=" in references.
  const reference = `ps-${crypto.randomUUID()}`;
  await db.insert(payments).values({ reference, user_id: user.id, amount_kobo: amountKobo });
  try {
    const init = await initializeTransaction({
      email: user.email,
      amountKobo,
      reference,
      callbackUrl,
      metadata: { user_id: user.id },
    });
    return init.authorization_url;
  } catch (err) {
    await db.update(payments).set({ status: "failed" }).where(eq(payments.reference, reference));
    throw err;
  }
}

export type PaymentOutcome = "success" | "failed" | "pending" | "unknown";

/**
 * Asks Paystack for the truth about a payment and credits the wallet once. Safe to
 * call any number of times, from the browser callback and the webhook at once: only
 * one caller can move the payment to "success", and the ledger reference is unique.
 */
export async function confirmPayment(reference: string): Promise<PaymentOutcome> {
  const db = getDb();
  const payment = await db.query.payments.findFirst({ where: eq(payments.reference, reference) });
  if (!payment) return "unknown";
  if (payment.status === "success") return "success";

  const tx = await verifyTransaction(reference);

  if (tx.status === "success") {
    if (tx.amount !== payment.amount_kobo || tx.currency !== "NGN") {
      // Never credit an amount we didn't ask for. Leave it for a human to look at.
      throw new Error(
        `Payment ${reference} amount mismatch: expected ${payment.amount_kobo} NGN, Paystack says ${tx.amount} ${tx.currency}`,
      );
    }
    await db.transaction(async (t) => {
      const updated = await t
        .update(payments)
        .set({ status: "success", paystack_id: String(tx.id), paid_at: new Date(tx.paid_at ?? Date.now()), raw: tx })
        .where(and(eq(payments.reference, reference), ne(payments.status, "success")))
        .returning({ user_id: payments.user_id, amount_kobo: payments.amount_kobo });
      if (updated.length === 0) return; // someone else already credited it
      await postLedger(t, {
        userId: updated[0].user_id,
        type: "deposit",
        amountKobo: updated[0].amount_kobo,
        reference: `deposit:${reference}`,
        memo: "Wallet top-up (Paystack)",
      });
    });
    return "success";
  }

  if (tx.status === "failed" || tx.status === "abandoned" || tx.status === "reversed") {
    await db
      .update(payments)
      .set({ status: tx.status === "abandoned" ? "abandoned" : "failed", raw: tx })
      .where(and(eq(payments.reference, reference), eq(payments.status, "pending")));
    return "failed";
  }
  return "pending";
}
