import "server-only";
import { and, eq, notInArray } from "drizzle-orm";
import { coupons, db, orders, type Coupon } from "./db";
import { usd } from "./format";

/** Codes advertised as "your first order": refused once the email has an earlier order. */
const FIRST_ORDER_CODES = ["WELCOME10"];

/** `email` (the buyer's, at checkout) turns on the first-order check; the cart preview has no email yet. */
export async function findCoupon(rawCode: string, subtotal: number, email?: string): Promise<{ ok: true; coupon: Coupon } | { ok: false; message: string }> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, message: "Enter a promo code." };
  const [c] = await db.select().from(coupons).where(eq(coupons.code, code)).limit(1);
  const now = new Date();
  if (!c || !c.active) return { ok: false, message: "That promo code isn't valid." };
  if (c.startsAt && c.startsAt > now) return { ok: false, message: "That promo code isn't active yet." };
  if (c.endsAt && c.endsAt < now) return { ok: false, message: "That promo code has expired." };
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { ok: false, message: "That promo code has reached its limit." };
  if (subtotal < c.minSubtotal) return { ok: false, message: `This code requires a subtotal of ${usd(c.minSubtotal)} or more.` };
  if (email && FIRST_ORDER_CODES.includes(code)) {
    // Abandoned (pending_payment) and cancelled checkouts don't count as an order.
    const [earlier] = await db.select({ id: orders.id }).from(orders).where(and(eq(orders.senderEmail, email), notInArray(orders.status, ["pending_payment", "cancelled"]))).limit(1);
    if (earlier) return { ok: false, message: "This code is for first orders only." };
  }
  return { ok: true, coupon: c };
}
