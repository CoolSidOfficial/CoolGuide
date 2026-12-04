// The shared recommender schema (synced from ml_backend by `npm run sync-schema`).
// Discover's questions, the allowed answers and the match breakdown all come
// from here, so the website, the recommender and the admin panel agree.
import SCHEMA from "./schema/categories.json";
import { canonicalizeProduct, explain, featuresOf, uiOptions } from "./schema/catalog.js";

export { SCHEMA };

export function hasSchema(slug) {
  return Boolean(SCHEMA.categories[slug]);
}

/** Questions Discover asks for a category, in schema order. */
export function questionsFor(slug) {
  if (!hasSchema(slug)) return [];
  return featuresOf(SCHEMA, slug)
    .filter((f) => f.ask && f.type !== "text")
    .map((f) => ({ key: f.key, label: f.label ?? f.key, question: f.question ?? `${f.label ?? f.key}?`, options: uiOptions(f), noPreference: f.no_preference ?? null }));
}

/** Drop answers the current questions can't use (e.g. answers saved before an option was renamed). */
export function sanitizeAnswers(slug, answers) {
  const allowed = Object.fromEntries(questionsFor(slug).map((q) => [q.key, new Set(q.options)]));
  const out = {};
  for (const [k, v] of Object.entries(answers || {})) if (allowed[k]?.has(v)) out[k] = v;
  return out;
}

/** The product's attribute record in canonical schema form. */
function canonicalRecord(product) {
  const raw = product.raw ?? Object.fromEntries((product.attributes ?? []).map((a) => [a.key, a.value]));
  return canonicalizeProduct(SCHEMA, raw, product.category).product;
}

/** Per-answer breakdown using the recommender's own scoring rules. */
export function explainProduct(product, answers) {
  if (!hasSchema(product.category)) return null;
  return explain(SCHEMA, product.category, canonicalRecord(product), answers || {});
}

export function isBudget(slug, key) {
  return featuresOf(SCHEMA, slug).some((f) => f.key === key && f.type === "budget");
}
