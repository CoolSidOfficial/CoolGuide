import { parseBudget } from "../schema/catalog.js";

export const FEATURE_SHARE = 0.6;
export const PRICE_SHARE = 0.4;

const low = (band) => band[0];

/** New, distinct products only: used ones aren't comparable on price, and repeats would take two places. */
export function eligible(products) {
  const names = new Set();
  return products.filter((p) => {
    const name = String(p.name ?? "").normalize("NFKC").trim().toLowerCase();
    if (!name || names.has(name) || /pre-?owned|refurbished|renewed|\bused\b/.test(name)) return false;
    names.add(name);
    return true;
  });
}

/**
 * Value for money = listed features (60%) + low price (40%), out of 10.
 * Missing features earn nothing. Products without a price are left out. When all
 * products share one price band, price can't separate them and only features count.
 * Equal scores share a rank.
 */
export function rankByValue(products, features, limit = 10) {
  const priced = products.map((p) => ({ p, band: parseBudget(p["Budget-Range"]) })).filter((x) => x.band);
  const steps = [...new Set(priced.map((x) => low(x.band)))].sort((a, b) => a - b);
  const weights = features.reduce((a, f) => a + (f.weight ?? 1), 0);

  const scored = priced.map(({ p, band }) => {
    let points = 0;
    const strengths = [];
    for (const f of features) {
      const i = f.best.indexOf(String(p[f.key] ?? ""));
      if (i < 0) continue;
      points += (f.weight ?? 1) * (i / (f.best.length - 1));
      if (i >= (f.from ?? f.best.length - 1)) strengths.push(f.unless && p[f.unless.key] === f.unless.is ? f.unless.say : f.say);
    }
    const quality = points / weights;
    const cheapness = steps.length > 1 ? 1 - steps.indexOf(low(band)) / (steps.length - 1) : null;
    const value = cheapness === null ? quality : FEATURE_SHARE * quality + PRICE_SHARE * cheapness;
    return { product: p, score: Math.round(value * 100) / 10, strengths, priceLow: low(band) };
  });

  scored.sort((a, b) => b.score - a.score || a.priceLow - b.priceLow || String(a.product.name).localeCompare(String(b.product.name)));
  return scored.slice(0, limit).map((x) => ({ ...x, rank: scored.findIndex((y) => y.score === x.score) + 1, tied: scored.filter((y) => y.score === x.score).length > 1 }));
}
