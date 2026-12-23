// Refreshes the catalogue snapshot behind /best-value from the live recommender.
// It returns five products per request, so ask one answer at a time until every
// product has been seen. Fails without writing if any are missing.
//   npm run sync-value
import { readFileSync, writeFileSync } from "node:fs";
import { RANKED } from "../src/lib/value/config.js";

const API = process.env.RECOMMENDER_URL ?? "https://recommender.20.219.12.237.nip.io";
const { categories } = JSON.parse(readFileSync(new URL("../src/lib/schema/categories.json", import.meta.url)));

async function snapshot(slug) {
  const seen = new Map();
  let size = Infinity;
  for (const f of categories[slug].features.filter((x) => x.type !== "text")) {
    for (const value of f.options) {
      if (seen.size >= size) break;
      const res = await fetch(`${API}/recommend`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ category: slug, filters: { [f.key]: value } }) });
      if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
      const data = await res.json();
      size = data.meta?.catalogue_size ?? size;
      for (const p of data.recommendations) seen.set(p.id, p);
    }
  }
  if (seen.size !== size) throw new Error(`${slug}: saw ${seen.size} of ${size} products`);
  return [...seen.values()].sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

const slugs = Object.keys(RANKED);
const lists = await Promise.all(slugs.map(snapshot));
const out = { updated: new Date().toISOString().slice(0, 10), categories: Object.fromEntries(slugs.map((s, i) => [s, lists[i]])) };
writeFileSync(new URL("../src/lib/value/catalogue.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(slugs.map((s, i) => `${s}: ${lists[i].length}`).join(", "));
