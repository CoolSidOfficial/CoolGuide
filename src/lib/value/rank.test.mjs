import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { eligible, rankByValue } from "./rank.js";
import { NOT_READY, RANKED } from "./config.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const SCHEMA = read("../schema/categories.json");
const DATA = read("./catalogue.json");
const F = [{ key: "Battery", best: ["low", "high"], say: "long battery" }];

test("same features: cheaper ranks higher; same price: better features rank higher", () => {
  const r = rankByValue([
    { name: "dear", Battery: "high", "Budget-Range": "10k+ INR" },
    { name: "cheap", Battery: "high", "Budget-Range": "Below 2k INR" },
    { name: "cheap-weak", Battery: "low", "Budget-Range": "Below 2k INR" },
  ], F);
  assert.deepEqual(r.map((x) => [x.product.name, x.score]), [["cheap", 10], ["dear", 6], ["cheap-weak", 4]]);
});

test("no price is excluded, missing features earn nothing, ties share a rank", () => {
  const b = "2k-5k INR";
  const r = rankByValue([{ name: "none", Battery: "high" }, { name: "a", Battery: "high", "Budget-Range": b }, { name: "b", Battery: "high", "Budget-Range": b }, { name: "c", "Budget-Range": b }], F);
  assert.deepEqual(r.map((x) => [x.product.name, x.rank, x.tied, x.score]), [["a", 1, true, 10], ["b", 1, true, 10], ["c", 3, false, 0]]);
});

test("used and repeated products are left out; wired earphones aren't praised for a battery", () => {
  assert.deepEqual(eligible([{ name: "X1" }, { name: "x1 " }, { name: "X2 (Pre-Owned & Tested)" }, { name: "X3 Renewed" }, {}]).map((p) => p.name), ["X1"]);
  for (const e of rankByValue(eligible(DATA.categories.earphones), RANKED.earphones, 99)) if (e.product.Type === "Wired") assert.ok(!e.strengths.includes("long battery life"));
});

test("config matches the schema and the snapshot supports a real top 10", () => {
  for (const [slug, features] of Object.entries(RANKED)) {
    const map = Object.fromEntries(SCHEMA.categories[slug].features.map((f) => [f.key, f]));
    for (const f of features) for (const v of f.best) assert.ok(map[f.key]?.options.includes(v), `${slug} ${f.key}: ${v}`);
    for (const p of DATA.categories[slug]) for (const f of features) if (p[f.key]) assert.ok(f.best.includes(p[f.key]), `${p.name}: ${p[f.key]}`);
    assert.equal(rankByValue(eligible(DATA.categories[slug]), features).length, 10);
  }
  assert.deepEqual([...Object.keys(RANKED), ...Object.keys(NOT_READY)].sort(), Object.keys(SCHEMA.categories).sort());
});
