import assert from "node:assert/strict";
import { test } from "node:test";
import { migrate, monthSummary, open, seed } from "../src/db.js";

test("migrations apply once", () => {
  const db = open(":memory:");
  assert.deepEqual(migrate(db), ["001_create_transactions.sql", "002_add_categories.sql"]);
  assert.deepEqual(migrate(db), []);
});

test("summary totals this month's spending per category", () => {
  const db = open(":memory:");
  migrate(db);
  assert.equal(seed(db), true);
  assert.equal(seed(db), false);
  const summary = Object.fromEntries(monthSummary(db, new Date().toISOString().slice(0, 7)).map((r) => [r.name, r]));
  assert.equal(summary.Groceries.spentCents, 10760);
  assert.equal(summary.Transport.spentCents, 14150);
  assert.ok(summary.Transport.spentCents > summary.Transport.limitCents);
});
