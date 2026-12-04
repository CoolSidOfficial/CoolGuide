import { API_BASE } from "./site";
import { getCategory } from "./categories";

// ── API ──────────────────────────────────────────────────────────────────────
// Contract (FastAPI, see /openapi.json):
//   POST /recommend  { category: string, filters: { [question]: answer } }
//   200 → { recommendations: RawProduct[] }   400 → { detail: string }
// RawProduct shape varies per category: `id`, `name` and `product_link` are
// present for most categories but not all; the remaining keys are the
// product's attribute values, using the same question labels as the Glider.

export class RecommenderError extends Error {}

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
  return dedupe(list.map((raw) => normalizeProduct(raw, categorySlug)));
}

// ── Normalisation ────────────────────────────────────────────────────────────

const META_KEYS = new Set(["id", "name", "product_link", "category", "Category"]);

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

  const brand =
    BRAND_KEYS.map((k) => formatValue(raw?.[k])).find(Boolean) || null;
  const name = formatValue(raw?.name) || null;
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
 * @returns {{ checked: Array<{question, answer, value, matched}>, matched: number, total: number }}
 * `total` counts only answers the product has catalogue data for.
 */
export function matchAgainst(product, answers) {
  const checked = [];
  for (const [question, answer] of Object.entries(answers || {})) {
    const attr = attributeFor(product, question);
    if (!attr) continue;
    checked.push({
      question,
      label: prettifyKey(question),
      answer,
      value: attr.value,
      matched: normVal(attr.value) === normVal(answer),
    });
  }
  return {
    checked,
    matched: checked.filter((c) => c.matched).length,
    total: checked.length,
  };
}
