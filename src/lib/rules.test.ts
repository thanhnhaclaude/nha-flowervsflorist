/** Money and delivery-date rules. Run with `npm test`. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeTotals, unitPrice } from "./pricing";
import { earliestDate, isValidDeliveryDate } from "./delivery";
import { formatDate } from "./format";

const et = (s: string) => new Date(`${s}-05:00`); // Eastern Standard Time

test("shipping is charged below $79 and free from $79", () => {
  assert.deepEqual(computeTotals(7899), { subtotal: 7899, deliveryFee: 1299, discount: 0, total: 9198 });
  assert.deepEqual(computeTotals(7900), { subtotal: 7900, deliveryFee: 0, discount: 0, total: 7900 });
});

test("coupons: percent rounds to the cent, fixed never exceeds the subtotal, minimum is enforced", () => {
  assert.equal(computeTotals(5995, { coupon: { type: "percent", value: 10, minSubtotal: 0 } }).discount, 600);
  assert.equal(computeTotals(3000, { coupon: { type: "fixed", value: 5000, minSubtotal: 0 } }).total, 1299);
  assert.equal(computeTotals(5000, { coupon: { type: "free_delivery", value: 0, minSubtotal: 5000 } }).total, 5000);
  assert.equal(computeTotals(4999, { coupon: { type: "free_delivery", value: 0, minSubtotal: 5000 } }).total, 4999 + 1299);
});

test("unit price adds the size upgrade and add-ons; one-size products ignore the size", () => {
  assert.equal(unitPrice({ price: 5000, hasSizes: true }, "deluxe", ["vase"]), 5000 + 1500 + 1499);
  assert.equal(unitPrice({ price: 5000, hasSizes: false }, "premium", []), 5000);
});

test("earliest delivery date follows the 2 PM ET cut-off and the Mon–Fri ship days", () => {
  assert.equal(earliestDate(true, et("2026-12-02T10:00:00")), "2026-12-03"); // Wed morning -> Thu
  assert.equal(earliestDate(true, et("2026-12-02T14:00:00")), "2026-12-04"); // Wed after cut-off -> Fri
  assert.equal(earliestDate(true, et("2026-12-04T15:00:00")), "2026-12-08"); // Fri after cut-off -> ships Mon -> Tue
  assert.equal(earliestDate(true, et("2026-12-05T09:00:00")), "2026-12-08"); // Sat -> ships Mon -> Tue
  assert.equal(earliestDate(false, et("2026-12-02T10:00:00")), "2026-12-04"); // needs one prep day
});

test("no delivery on a carrier holiday or the day after it", () => {
  const now = et("2026-12-02T10:00:00");
  assert.equal(isValidDeliveryDate("2026-12-24", true, now), true);
  assert.equal(isValidDeliveryDate("2026-12-25", true, now), false); // Christmas (a Friday)
  assert.equal(isValidDeliveryDate("2026-12-26", true, now), false); // nothing ships on Christmas
  assert.equal(isValidDeliveryDate("2027-01-01", true, now), false);
  assert.equal(earliestDate(true, et("2026-12-24T10:00:00")), "2026-12-29"); // Thu before Christmas -> Tue
});

test("delivery date must be Tue–Sat, not in the past and within 90 days", () => {
  const now = et("2026-12-02T10:00:00");
  assert.equal(isValidDeliveryDate("2026-12-06", true, now), false); // Sunday
  assert.equal(isValidDeliveryDate("2026-12-07", true, now), false); // Monday
  assert.equal(isValidDeliveryDate("2026-12-02", true, now), false); // today
  assert.equal(isValidDeliveryDate("2027-03-02", true, now), true); // day 90
  assert.equal(isValidDeliveryDate("2027-03-03", true, now), false); // day 91
});

test("dates are shown in Eastern Time", () => {
  assert.equal(formatDate("2026-12-25"), "December 25, 2026");
  assert.equal(formatDate(new Date("2026-12-02T02:00:00Z")), "December 1, 2026"); // 9 PM ET the day before
});
