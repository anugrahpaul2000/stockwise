// Workflow self-check: node --experimental-strip-types scripts/check.mts
import assert from "node:assert/strict";
import { seed } from "../lib/data.ts";
const s = seed();
// history must reconcile with quantities for every item
for (const i of s.items) {
  const last = s.moves.filter((m) => m.itemId === i.sku).at(-1)!;
  assert.equal(last.balance, i.qty, `${i.sku} history != qty`);
  assert.ok(i.qty >= 0, `${i.sku} negative`);
}
assert.ok(s.items.some((i) => i.qty <= i.min), "seed should include low-stock items");
console.log("ok: stock history reconciles,", s.items.filter((i) => i.qty <= i.min).length, "low-stock items");
for (const i of s.items) {
  assert.equal(Object.values(i.loc).reduce((a, b) => a + b, 0), i.qty, `${i.sku} godown split != qty`);
  assert.ok(Object.values(i.loc).every((n) => n >= 0), `${i.sku} negative godown stock`);
}
console.log("ok: godown stock sums to totals");
