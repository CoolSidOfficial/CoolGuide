import { API_BASE } from "./site";
import { getCategory } from "./categories";
import { explainProduct, isBudget } from "./schema";
import { plainAnswer } from "./plain";

// ── API ──────────────────────────────────────────────────────────────────────
// Contract (FastAPI, see /openapi.json):
//   POST /recommend  { category: string, filters: { [question]: answer } }
//   200 → { recommendations: RawProduct[], explanations?: [], meta?: { notice?, ignored_answers?, … } }
//   400 → { detail: string }
// RawProduct shape varies per category: `id`, `name` and `product_link` are
// present for most categories but not all; the remaining keys are the
// product's attribute values, using the same question labels as the Glider.

export class RecommenderError extends Error {}

/** @returns {Promise<{ products: Product[], meta: object }>} */
export async function fetchRecommendations(categorySlug, filters, { signal } = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: categorySlug, filters }),
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new RecommenderError(
      "We couldn't reach the recommendation service. Check your connection and try again."
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON body */
  }

  if (!res.ok) {
    const detail = typeof data?.detail === "string" ? data.detail : null;
    throw new RecommenderError(
      detail
        ? `The recommendation service declined the request: ${detail}.`
        : `The recommendation service returned an error (${res.status}).`
    );
  }

  const list = Array.isArray(data?.recommendations) ? data.recommendations : [];
  const meta = data?.meta && typeof data.meta === "object" ? data.meta : {};
  // Marked in the admin panel. Older recommenders still send these.
  const inStock = list.filter((raw) => raw?.out_of_stock !== true);
  return { products: dedupe(inStock.map((raw) => normalizeProduct(raw, categorySlug))), meta };
}

// ── Normalisation ────────────────────────────────────────────────────────────

const META_KEYS = new Set(["id", "name", "product_link", "category", "Category", "extras", "out_of_stock"]);

// Attribute keys that identify the maker, across categories' naming schemes.
const BRAND_KEYS = ["Brand Preference", "Machine-Brand", "Brand"];

export function prettifyKey(key) {
  return String(key)
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^by /i, "")
    .replace(/\bpreference\b/i, "")
    .replace(/\bneeded\b/i, "")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());
}

function formatValue(value) {
  if (Array.isArray(value)) return value.filter(Boolean).join(", ");
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function stableHash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function normalizeProduct(raw, categorySlug) {
  const category = getCategory(categorySlug);
  const attributes = [];
  for (const [key, value] of Object.entries(raw || {})) {
    if (META_KEYS.has(key)) continue;
    const v = formatValue(value);
    if (!v) continue;
    attributes.push({ key, label: prettifyKey(key), value: v });
  }
  // Details the team typed in the admin panel, after the standard ones.
  for (const extra of Array.isArray(raw?.extras) ? raw.extras : []) {
    const [label, value] = [formatValue(extra?.label), formatValue(extra?.value)];
    if (label && value) attributes.push({ key: `extra:${label.toLowerCase()}`, label, value });
  }

  const brand =
    BRAND_KEYS.map((k) => formatValue(raw?.[k])).find(Boolean) || null;
  const name = formatValue(raw?.name).normalize("NFKC") || null; // some sellers use styled letters
  const link = /^https?:\/\//i.test(raw?.product_link || "") ? raw.product_link : null;

  // Some catalogue entries have no name. Build a descriptive title from real
  // attributes instead of inventing a model name.
  // e.g. "LG TV · 32" · LED" — brand, category and the first two listed values.
  const detail = attributes
    .filter((a) => !BRAND_KEYS.includes(a.key))
    .slice(0, 2)
    .map((a) => a.value);
  const fallbackTitle = [
    [brand, category?.singular].filter(Boolean).join(" ").replace(/^\w/, (c) => c.toUpperCase()),
    ...detail,
  ]
    .filter(Boolean)
    .join(" · ");

  const uid = `${categorySlug}:${raw?.id ?? stableHash(JSON.stringify(raw))}`;

  return {
    uid,
    category: categorySlug,
    name,
    title: name || fallbackTitle || "Unnamed listing",
    shortTitle: name ? shortenName(name) : fallbackTitle || "Unnamed listing",
    hasName: Boolean(name),
    brand,
    link,
    attributes,
    // Scored attributes in canonical form, used for the match breakdown.
    raw: Object.fromEntries(Object.entries(raw || {}).filter(([k, v]) => !META_KEYS.has(k) && (typeof v === "string" || typeof v === "number"))),
  };
}

// Retail listing titles are often 150+ characters. Keep the leading model name
// for headings; the full title is still shown on the card.
export function shortenName(name) {
  if (name.length <= 64) return name;
  const cut = name.slice(18).search(/\s[(|–-]\s?|,|\//);
  const short = cut >= 0 ? name.slice(0, cut + 18) : name.slice(0, 60);
  return short.replace(/[\s,(|–-]+$/, "").trim() + (short.length < name.length ? "…" : "");
}

function dedupe(products) {
  const seen = new Set();
  return products.filter((p) => {
    const key = p.hasName ? `${p.category}:${p.name.toLowerCase()}` : p.uid;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ── Matching ─────────────────────────────────────────────────────────────────
// Compares a user's Glider answers with a product's catalogue attributes.
// This is a transparent, literal comparison — no hidden scoring.

const KEY_ALIASES = { machinebrand: "brand", brandpreference: "brand" };

function normKey(k) {
  const n = String(k).toLowerCase().replace(/[^a-z0-9]/g, "");
  return KEY_ALIASES[n] ?? n;
}

function normVal(v) {
  return String(v).toLowerCase().replace(/\s+/g, " ").trim();
}

export function attributeFor(product, questionKey) {
  const target = normKey(questionKey);
  return product.attributes.find((a) => normKey(a.key) === target) ?? null;
}

/**
 * How a product compares with each answer, using the recommender's own rules
 * (exact, "or better", one step away, price-range overlap).
 * @returns {{ checked: Array<{question, label, answer, value, matched, partial, note}>, matched, partial, total, score }}
 * `total` counts only answers the product has catalogue data for.
 */
export function matchAgainst(product, answers) {
  const ex = explainProduct(product, answers);
  if (!ex) return literalMatch(product, answers);
  const checked = ex.checks
    .filter((c) => c.status !== "unknown")
    .map((c) => {
      const matched = c.status === "matched";
      const partial = c.status === "partial";
      const said = plainAnswer(product.category, c.key, c.answer).label;
      let note = null;
      if (matched && c.value !== c.answer) note = `fits “${said}”`;
      // Budget partial credit: 0.6 = cheaper than the range, 0.4 = up to 10% over (see schema).
      else if (partial) note = isBudget(product.category, c.key) ? (c.similarity >= 0.5 ? "under your budget" : "slightly over your budget") : `close to “${said}”`;
      return { question: c.key, label: c.label, answer: c.answer, said, value: String(c.value), matched, partial, note, similarity: c.similarity };
    });
  const total = checked.length;
  return {
    checked,
    matched: checked.filter((c) => c.matched).length,
    partial: checked.filter((c) => c.partial).length,
    total,
    // Share of comparable answers satisfied, with partial credit.
    fit: total ? checked.reduce((a, c) => a + c.similarity, 0) / total : 0,
    score: ex.score,
  };
}

function literalMatch(product, answers) {
  const checked = [];
  for (const [question, answer] of Object.entries(answers || {})) {
    const attr = attributeFor(product, question);
    if (!attr) continue;
    const matched = normVal(attr.value) === normVal(answer);
    checked.push({ question, label: prettifyKey(question), answer, said: answer, value: attr.value, matched, partial: false, note: null, similarity: matched ? 1 : 0 });
  }
  const matched = checked.filter((c) => c.matched).length;
  return { checked, matched, partial: 0, total: checked.length, fit: checked.length ? matched / checked.length : 0, score: 0 };
}
