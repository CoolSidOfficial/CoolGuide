// CoolGuide category schema helpers — JavaScript mirror of catalog.py / scoring.py.
// Dependency-free ES module, copied verbatim into coolguide-admin and the
// CoolGuide website by their `sync-schema` scripts. Edit it here only.
// Behaviour is pinned by schema/fixtures/cases.json, tested in Python and Node.

const MULT = { k: 1e3, l: 1e5, lakh: 1e5, lac: 1e5 };

export function featuresOf(schema, category) {
  return schema.categories[category]?.features ?? [];
}

export function featureMap(schema, category) {
  return Object.fromEntries(featuresOf(schema, category).map((f) => [f.key, f]));
}

export function uiOptions(feature) {
  const opts = (feature.options ?? []).filter((o) => !(feature.ui_exclude ?? []).includes(o));
  return feature.no_preference ? [...opts, feature.no_preference] : opts;
}

/** "30k-50k" | "Below 50k INR" | "1.2L+" | "2000+" → [low, high] (high may be Infinity) or null */
export function parseBudget(text) {
  if (text === null || text === undefined) return null;
  const s = String(text).toLowerCase().replace(/,/g, "").replace(/₹/g, "").replace(/inr/g, "").trim();
  const nums = [...s.matchAll(/(\d+(?:\.\d+)?)\s*(k|l|lakh|lac)?\b/gi)].map(
    (m) => parseFloat(m[1]) * (MULT[(m[2] || "").toLowerCase()] ?? 1)
  );
  if (!nums.length) return null;
  if (/\b(below|under|upto|up to)\b|</.test(s)) return [0, nums[0]];
  if (/\+|\b(above|over|plus)\b/.test(s)) return [nums[0], Infinity];
  if (nums.length >= 2) return [Math.min(nums[0], nums[1]), Math.max(nums[0], nums[1])];
  return [nums[0], nums[0]];
}

const blank = (v) => v === null || v === undefined || (typeof v === "string" && !v.trim());

export function canonicalValue(feature, value) {
  if (blank(value)) return null;
  const s = String(value).trim();
  const aliases = feature.aliases ?? {};
  return Object.prototype.hasOwnProperty.call(aliases, s) ? aliases[s] : s;
}

function derive(feature, product) {
  const spec = feature.derive_from;
  if (!spec) return null;
  const m = String(product[spec.key] ?? "").match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = parseFloat(m[0]);
  for (const [lo, hi, label] of spec.bands) if (n >= lo && (hi === null || n < hi)) return label;
  return null;
}

/** Problem description for a stored value, or null if valid. */
export function validateValue(feature, value) {
  if (feature.type === "budget") return parseBudget(value) ? null : `unrecognised price range '${value}'`;
  if (feature.type === "text") {
    if (!feature.pattern || new RegExp(feature.pattern).test(String(value))) return null;
    return `'${value}' doesn't match ${feature.placeholder ?? feature.pattern}`;
  }
  return feature.options.includes(value) ? null : `'${value}' is not one of the allowed options`;
}

/** Map a stored product onto the schema → { product, issues }. */
export function canonicalizeProduct(schema, raw, category) {
  const product = { ...raw };
  const issues = [];
  for (const f of featuresOf(schema, category)) {
    let value = product[f.key];
    if (blank(value)) {
      for (const legacy of f.legacy_keys ?? []) {
        if (!blank(raw[legacy])) {
          value = raw[legacy];
          delete product[legacy];
          break;
        }
      }
    }
    value = canonicalValue(f, value);
    if (value === null) value = derive(f, product);
    if (value === null) {
      delete product[f.key];
      if (f.required) issues.push(`${f.key}: missing`);
      continue;
    }
    product[f.key] = value;
    const problem = validateValue(f, value);
    if (problem) issues.push(`${f.key}: ${problem}`);
  }
  return { product, issues };
}

/** Admin-side check for a record being saved: canonical values only. */
export function validateProductData(schema, category, data) {
  const errors = {};
  for (const f of featuresOf(schema, category)) {
    const v = data?.[f.key];
    if (blank(v)) {
      if (f.required) errors[f.key] = "Required";
      continue;
    }
    const problem = validateValue(f, String(v).trim());
    if (problem) errors[f.key] = problem;
  }
  const link = data?.product_link;
  if (!blank(link) && !/^https:\/\/\S+$/i.test(String(link))) errors.product_link = "Must be an https:// link";
  return errors;
}

// ── Scoring ──────────────────────────────────────────────────────────────────

export function resolveAnswers(schema, category, answers) {
  const fmap = featureMap(schema, category);
  const used = [];
  const ignored = [];
  for (const [key, raw] of Object.entries(answers ?? {})) {
    const f = fmap[key];
    let value = raw === null || raw === undefined ? "" : String(raw).trim();
    if (!f || f.type === "text") {
      ignored.push({ key, value, reason: "unknown question" });
      continue;
    }
    if (!value || value === f.no_preference) continue;
    const aliases = f.aliases ?? {};
    if (Object.prototype.hasOwnProperty.call(aliases, value)) value = aliases[value] ?? "";
    if (f.type === "budget") {
      if (!parseBudget(value)) {
        ignored.push({ key, value, reason: "unrecognised price range" });
        continue;
      }
    } else if (!f.options.includes(value)) {
      ignored.push({ key, value, reason: "not an allowed option" });
      continue;
    }
    used.push([f, value]);
  }
  return { used, ignored };
}

/** Similarity in [0, 1], or null when the product has no usable value. */
export function similarity(f, answer, value) {
  if (value === null || value === undefined) return null;
  if (f.type === "budget") {
    const want = parseBudget(answer);
    const have = parseBudget(value);
    if (!want || !have) return null;
    const [ulo, uhi] = want;
    const [plo, phi] = have;
    if (Math.min(uhi, phi) - Math.max(ulo, plo) > 0 || (ulo === plo && uhi === phi)) return 1;
    if (phi <= ulo) return 0.6;
    return 0.4;
  }
  if (f.type === "choice") {
    if (value === answer || (f.wildcard ?? []).includes(value) || (f.also_matches?.[answer] ?? []).includes(value)) return 1;
    return 0;
  }
  const ui = f.options.indexOf(answer);
  const pi = f.options.indexOf(value);
  if (ui < 0 || pi < 0) return null;
  if (f.type === "ordered") return ({ 0: 1, 1: 0.5 })[Math.abs(ui - pi)] ?? 0;
  if (f.type === "at_least") {
    const gap = f.better === "first" ? ui - pi : pi - ui;
    return gap >= 0 ? 1 : gap === -1 ? 0.5 : 0;
  }
  return null;
}

/** Per-answer breakdown used by the website's match display. */
export function explain(schema, category, product, answers) {
  const { used } = resolveAnswers(schema, category, answers);
  const checks = used.map(([f, answer]) => {
    const s = similarity(f, answer, product[f.key] ?? null);
    const status = s === null ? "unknown" : s >= 1 ? "matched" : s > 0 ? "partial" : "unmatched";
    return { key: f.key, label: f.label ?? f.key, answer, value: product[f.key] ?? null, similarity: s, status, weight: f.weight ?? 1 };
  });
  const totalW = checks.reduce((a, c) => a + c.weight, 0) || 1;
  const score = checks.reduce((a, c) => a + c.weight * (c.similarity ?? 0), 0) / totalW;
  return { score: Math.round(score * 1e4) / 1e4, checks };
}
