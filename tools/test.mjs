// node tools/test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nextBlocked, plan, seat, twoLines, waited } from "../concert-hall/mods/concert-hall/seats.js";
import { CAST } from "../concert-hall/mods/concert-hall/cast.js";

// Both mods hold the same shared files.
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
for (const file of ["musicians.js", "seats.js"]) assert.equal(read(`orchestra/mods/orchestra/${file}`), read(`concert-hall/mods/concert-hall/${file}`), `${file} differs: run tools/art.py`);

const ids = CAST.map((c) => c.id);
assert.equal(ids.length, 12);

// Twelve agents get twelve instruments; the thirteenth shares one.
const addresses = Array.from({ length: 13 }, (_, i) => `t${i}`);
const full = seat({}, addresses.slice(0, 12), ids);
assert.equal(new Set(Object.values(full)).size, 12);
assert.ok(ids.includes(seat(full, addresses, ids).t12));
// An agent keeps its instrument, and the same object comes back when nobody is new (no needless write).
assert.equal(seat(full, addresses.slice(3, 6), ids), full);
assert.equal(seat({ t1: "violin" }, ["t0", "t1"], ids).t1, "violin");
assert.notEqual(seat({ t1: "violin" }, ["t0", "t1"], ids).t0, "violin");
// A saved instrument that no longer exists is replaced.
assert.ok(ids.includes(seat({ t1: "kazoo" }, ["t1"], ids).t1));

// The musicians shrink before the hall scrolls, and never overflow until the smallest size.
for (const width of [60, 130, 248, 332, 1200]) {
  for (const height of [170, 400, 520, 900]) {
    let last = Infinity;
    for (let n = 0; n <= 40; n++) {
      const p = plan(n, width, height);
      assert.ok(p.rows * p.columns >= n);
      assert.ok(p.scale <= last);
      assert.ok(p.columns * p.width <= width + 0.01);
      if (p.scale > 1) assert.ok(p.rows * p.row <= height + 0.01);
      last = p.scale;
    }
  }
}
assert.deepEqual([plan(20, 332, 405).columns, plan(20, 332, 405).rows], [5, 4]);
assert.equal(plan(5, 1200, 170).rows, 1);

assert.deepEqual(twoLines("API docs", 10), ["API docs"]);
assert.deepEqual(twoLines("Task number 12", 10), ["Task", "number 12"]);
assert.deepEqual(twoLines("Task number 12", 11), ["Task number", "12"]);
assert.deepEqual(twoLines("Investigate slow search", 8), ["Investigate", "slow search"]);
assert.deepEqual(twoLines("Internationalisation", 10), ["Internationalisation"]);

const a = (address, status, focused = false, since = null) => ({ address, status, focused, since });
assert.equal(nextBlocked([a("1", "idle")]), null);
assert.equal(nextBlocked([a("1", "blocked", true), a("2", "working"), a("3", "blocked")]).address, "3");
assert.equal(nextBlocked([a("1", "blocked"), a("2", "working", true)]).address, "1");
assert.equal(nextBlocked([a("1", "blocked", true)]).address, "1");
// The longest wait comes first, then the next longest.
assert.equal(nextBlocked([a("1", "blocked", false, 200), a("2", "blocked", false, 100), a("3", "blocked")]).address, "2");
assert.equal(nextBlocked([a("1", "blocked", false, 200), a("2", "blocked", true, 100), a("3", "blocked")]).address, "1");
assert.equal(nextBlocked([a("1", "blocked", false, 200), a("2", "blocked", false, 100), a("3", "blocked", true)]).address, "2");

assert.equal(waited(null, 1e9), "");
assert.equal(waited(0, 59_999), "");
assert.equal(waited(0, 60_000), "1 min");
assert.equal(waited(0, 3_599_999), "59 min");
assert.equal(waited(0, 7_200_000), "2 h");
console.log("ok");
