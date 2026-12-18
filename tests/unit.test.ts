/* Unit tests (Phase 8) — pure logic only: status workflow, Zod
 * schemas, price formatting. Runs on Node's built-in test runner:
 *   npm test   →   node --import tsx --test tests/unit.test.ts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TRANSITIONS,
  STATUS_LABEL,
  STATUS_BADGE,
  PAYMENT_LABEL,
  canTransition,
} from "../src/lib/orderStatus";
import {
  reviewSchema,
  checkoutSchema,
  orderStatusSchema,
  addToCartSchema,
  registerSchema,
} from "../src/lib/validation";
import { formatPrice } from "../src/lib/format";

/* ---------- order workflow ---------- */

test("terminal states have no outgoing transitions", () => {
  assert.deepEqual(TRANSITIONS.CANCELLED, []);
  assert.deepEqual(TRANSITIONS.REFUNDED, []);
});

test("PENDING is never a transition target", () => {
  for (const targets of Object.values(TRANSITIONS)) {
    assert.ok(!targets.includes("PENDING"), `PENDING in ${targets}`);
  }
});

test("canonical happy path + cancellations are allowed", () => {
  assert.ok(canTransition("PENDING", "CONFIRMED"));
  assert.ok(canTransition("CONFIRMED", "PROCESSING"));
  assert.ok(canTransition("PROCESSING", "SHIPPED"));
  assert.ok(canTransition("SHIPPED", "DELIVERED"));
  assert.ok(canTransition("CONFIRMED", "CANCELLED"));
  assert.ok(canTransition("SHIPPED", "REFUNDED"));
});

test("invalid transitions are rejected", () => {
  assert.ok(!canTransition("DELIVERED", "SHIPPED"));
  assert.ok(!canTransition("CANCELLED", "CONFIRMED"));
  assert.ok(!canTransition("PENDING", "SHIPPED"));
  assert.ok(!canTransition("SHIPPED", "CANCELLED"));
  assert.ok(!canTransition("NOPE", "CONFIRMED"));
});

test("every workflow status has bilingual labels + a badge class", () => {
  for (const status of Object.keys(TRANSITIONS)) {
    const label = STATUS_LABEL[status];
    assert.ok(label, `missing label for ${status}`);
    assert.ok(label.en.trim().length > 0, `empty en label for ${status}`);
    assert.ok(label.ar.trim().length > 0, `empty ar label for ${status}`);
    assert.ok(STATUS_BADGE[status], `missing badge for ${status}`);
  }
});

test("payment labels are bilingual", () => {
  for (const [key, label] of Object.entries(PAYMENT_LABEL)) {
    assert.ok(label.en.trim().length > 0, `${key} en`);
    assert.ok(label.ar.trim().length > 0, `${key} ar`);
  }
});

/* ---------- review schema ---------- */

test("reviewSchema accepts a valid submission", () => {
  const parsed = reviewSchema.safeParse({
    productId: "cmx001",
    rating: 5,
    title: "Great",
    body: "Really holds up daily.",
  });
  assert.ok(parsed.success);
});

test("reviewSchema rejects out-of-range or sloppy input", () => {
  const base = { productId: "cmx001", body: "Nice bag overall" };
  assert.ok(!reviewSchema.safeParse({ ...base, rating: 0 }).success);
  assert.ok(!reviewSchema.safeParse({ ...base, rating: 6 }).success);
  assert.ok(!reviewSchema.safeParse({ ...base, rating: 4.5 }).success);
  assert.ok(!reviewSchema.safeParse({ ...base, rating: 5, body: "hi" }).success);
  assert.ok(!reviewSchema.safeParse({ ...base, rating: 5, productId: "" }).success);
});

/* ---------- checkout schema ---------- */

const validCheckout = {
  customerName: "E2E Buyer",
  email: "buyer@example.com",
  phone: "+966501234567",
  address: {
    line1: "12 King Fahd Road",
    city: "Riyadh",
    region: "Riyadh",
    postal: "11111",
    country: "SA",
  },
  paymentMethod: "cod",
  items: [{ productId: "cmx001", qty: 2, color: "Black", size: "One Size" }],
};

test("checkoutSchema accepts a valid COD order", () => {
  assert.ok(checkoutSchema.safeParse(validCheckout).success);
});

test("checkoutSchema rejects bad phone, empty bag, long country", () => {
  assert.ok(!checkoutSchema.safeParse({ ...validCheckout, phone: "call me" }).success);
  assert.ok(!checkoutSchema.safeParse({ ...validCheckout, items: [] }).success);
  assert.ok(
    !checkoutSchema.safeParse({
      ...validCheckout,
      address: { ...validCheckout.address, country: "SAU" },
    }).success,
  );
  assert.ok(!checkoutSchema.safeParse({ ...validCheckout, paymentMethod: "bitcoin" }).success);
});

/* ---------- admin status schema ---------- */

test("orderStatusSchema accepts known statuses only", () => {
  assert.ok(orderStatusSchema.safeParse({ status: "SHIPPED", note: "on the way" }).success);
  assert.ok(!orderStatusSchema.safeParse({ status: "TELEPORTED" }).success);
  assert.ok(!orderStatusSchema.safeParse({}).success);
  assert.ok(
    !orderStatusSchema.safeParse({ status: "SHIPPED", note: "x".repeat(301) }).success,
  );
});

/* ---------- cart + auth schemas ---------- */

test("addToCartSchema accepts line and bulk forms, rejects qty0", () => {
  assert.ok(addToCartSchema.safeParse({ productId: "cmx001", qty: 1 }).success);
  assert.ok(
    addToCartSchema.safeParse({ lines: [{ productId: "cmx001", qty: 3 }] }).success,
  );
  assert.ok(!addToCartSchema.safeParse({ productId: "cmx001", qty: 0 }).success);
  assert.ok(!addToCartSchema.safeParse({ productId: "" }).success);
});

test("registerSchema enforces name + password policy", () => {
  const base = {
    name: "Test User",
    email: "unit@example.com",
    phone: "+966500000001",
  };
  assert.ok(registerSchema.safeParse({ ...base, password: "Password123!" }).success);
  assert.ok(!registerSchema.safeParse({ ...base, password: "short" }).success);
  assert.ok(!registerSchema.safeParse({ ...base, name: "A" }).success);
  assert.ok(!registerSchema.safeParse({ ...base, email: "not-an-email" }).success);
});

/* ---------- money formatting ---------- */

test("formatPrice renders minor units as major-unit currency", () => {
  const sar = formatPrice(12345, "SAR", "en");
  assert.ok(sar.includes("123.45"), `got ${sar}`);
  const whole = formatPrice(99950, "SAR", "en");
  assert.ok(whole.includes("999.5"), `got ${whole}`);
});
