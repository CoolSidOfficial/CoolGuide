"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  CircleDot,
  GitCompareArrows,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useCompare, useSavedAnswers, useSavedComparisons, useShortlist } from "@/lib/profile";
import { COMPARE_LIMIT, useHydrated } from "@/lib/storage";
import { getCategory, gliderHref, shortLabel } from "@/lib/categories";
import { attributeFor, matchAgainst } from "@/lib/recommender";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import StatePanel from "@/components/ui/StatePanel";

const norm = (v) => String(v ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** Build the comparison model from catalogue attributes only. */
function buildModel(products, answers) {
  const keys = [];
  const labels = {};
  for (const p of products) {
    for (const a of p.attributes) {
      if (!labels[a.key]) {
        keys.push(a.key);
        labels[a.key] = a.label;
      }
    }
  }

  const rows = keys.map((key) => {
    const values = products.map((p) => p.attributes.find((a) => a.key === key)?.value ?? null);
    const present = values.filter((v) => v !== null);
    const differs = new Set(values.map(norm)).size > 1;
    return { key, label: labels[key], values, differs, missing: present.length < values.length };
  });

  // Attributes where a product's value is not shared by any other product.
  const distinctive = products.map((p, i) =>
    rows
      .filter((r) => r.values[i] !== null && r.values.filter((v, j) => j !== i && norm(v) === norm(r.values[i])).length === 0 && r.differs)
      .map((r) => ({ label: r.label, value: r.values[i] }))
  );

  // Per-product answer matching, keyed by attribute key.
  let fit = null;
  if (answers && Object.keys(answers).length) {
    fit = products.map((p) => {
      const m = matchAgainst(p, answers);
      const byKey = {};
      for (const c of m.checked) {
        const attr = attributeFor(p, c.question);
        if (attr) byKey[attr.key] = c;
      }
      return { ...m, byKey };
    });
  }

  return { rows, distinctive, fit, differCount: rows.filter((r) => r.differs).length };
}

function Verdict({ products, model, answers, category }) {
  const { fit, differCount, rows } = model;
  let personal = null;
  if (fit) {
    // Rank by the recommender's score (partial credit included), then exact matches.
    const rank = (f) => f.score * 100 + f.matched / 100;
    const top = Math.max(...fit.map(rank));
    const leaders = fit.map((f, i) => ({ f, i })).filter((x) => rank(x.f) === top);
    if (top > 0 && leaders.length === 1) {
      const { f, i } = leaders[0];
      personal = (
        <>
          Based on your saved answers, <strong className="text-fg">{products[i].shortTitle || products[i].title}</strong>{" "}
          fits them best ({f.matched} of {f.total} comparable answers match{f.partial ? `, ${f.partial} close` : ""}).
        </>
      );
    } else if (top > 0) {
      personal = <>These products fit your saved answers equally well. Look at the differences below to decide.</>;
    } else {
      personal = <>None of these products match your saved answers on the attributes we have data for.</>;
    }
  }

  return (
    <section aria-labelledby="verdict-h" className="card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-accent" aria-hidden />
        <h2 id="verdict-h" className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          At a glance
        </h2>
      </div>
      <p className="mt-3 text-base leading-relaxed text-muted">
        {differCount === 0 ? (
          <>These products have identical catalogue attributes. The deciding factors will be price, reviews and availability on the retailer&apos;s page.</>
        ) : (
          <>
            They differ on <strong className="text-fg">{differCount}</strong> of {rows.length} listed attributes.
            {model.distinctive.some((d) => d.length) && " Here is what sets each one apart:"}
          </>
        )}
      </p>

      {differCount > 0 && (
        <div className={`mt-5 grid gap-3 ${products.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}>
          {products.map((p, i) => (
            <div key={p.uid} className="min-w-0 rounded-xl border border-line/[0.08] bg-elevated/50 p-4">
              <p className="truncate text-sm font-semibold text-fg" title={p.title}>
                {p.shortTitle || p.title}
              </p>
              {model.distinctive[i].length ? (
                <ul className="mt-2 space-y-1 text-sm">
                  {model.distinctive[i].slice(0, 5).map((d) => (
                    <li key={d.label} className="text-muted">
                      <span className="text-subtle">{d.label}:</span> <span className="text-fg/90">{d.value}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-subtle">Shares its values with another product here.</p>
              )}
              {model.fit && (
                <p className="mt-3 border-t border-line/[0.06] pt-3 text-xs text-muted">
                  Matches <span className="font-semibold text-fg">{model.fit[i].matched}</span> of {model.fit[i].total} of
                  your saved answers
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 rounded-xl border border-dashed border-line/[0.12] p-4 text-sm leading-relaxed text-muted">
        {personal ?? (
          <>
            Want a personal verdict?{" "}
            <Link href={gliderHref(category)} className="font-medium text-accent hover:underline">
              Answer a few questions about your {category.singular}
            </Link>{" "}
            and save them to your profile — comparisons will then check every product against your answers.
          </>
        )}
      </div>
    </section>
  );
}

function ProductPicker({ category, exclude, onAdd, disabled }) {
  const { list } = useShortlist();
  const [q, setQ] = useState("");
  const pool = list.filter(
    (p) => (!category || p.category === category.slug) && !exclude.has(p.uid)
  );
  const shown = q.trim()
    ? pool.filter((p) => `${p.title} ${p.brand ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()))
    : pool;

  if (!pool.length) return null;

  return (
    <section aria-labelledby="picker-h" className="card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="picker-h" className="text-sm font-semibold text-fg">
            Add from your shortlist
          </h2>
          <p className="text-xs text-muted">
            {category ? `Saved ${category.plural}` : "Products you've saved"} that aren&apos;t in this comparison.
          </p>
        </div>
        {pool.length > 4 && (
          <label className="relative block sm:w-64">
            <span className="sr-only">Filter your shortlist by name, brand or model</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, brand or model" className="input py-2 pl-9" />
          </label>
        )}
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {shown.map((p) => (
          <li key={p.uid} className="flex items-center gap-3 rounded-xl border border-line/[0.08] p-3">
            <CategoryTile icon={getCategory(p.category)?.icon} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-fg" title={p.title}>
                {p.shortTitle || p.title}
              </span>
              {p.brand && <span className="block text-xs text-subtle">{p.brand}</span>}
            </span>
            <button
              type="button"
              onClick={() => onAdd(p)}
              disabled={disabled}
              className="btn btn-secondary btn-sm"
              aria-label={`Add ${p.shortTitle || p.title} to comparison`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> Add
            </button>
          </li>
        ))}
        {!shown.length && <li className="text-sm text-muted">No saved products match “{q}”.</li>}
      </ul>
      {disabled && <p className="mt-3 text-xs text-subtle">Comparison is full ({COMPARE_LIMIT} products). Remove one to add another.</p>}
    </section>
  );
}

export default function CompareView() {
  const hydrated = useHydrated();
  const { items, remove, clear, toggle } = useCompare();
  const { all: savedAnswers } = useSavedAnswers();
  const { save } = useSavedComparisons();
  const [onlyDiff, setOnlyDiff] = useState(false);

  const category = items.length ? getCategory(items[0].category) : null;
  const answers = category ? savedAnswers[category.slug]?.answers : null;
  const model = useMemo(() => (items.length >= 2 ? buildModel(items, answers) : null), [items, answers]);
  const exclude = useMemo(() => new Set(items.map((p) => p.uid)), [items]);

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <h1 className="h-section mt-3">Compare products side by side</h1>
        <div className="skeleton h-96 w-full rounded-card" aria-hidden />
      </div>
    );
  }

  // ── Not enough products yet ───────────────────────────────────────────────
  if (!model) {
    return (
      <div className="space-y-6">
        <header>
          <p className="eyebrow">Compare</p>
          <h1 className="h-section mt-3">Compare products side by side</h1>
        </header>
        <StatePanel
          icon={GitCompareArrows}
          title={items.length ? `Add one more ${category?.singular ?? "product"} to compare` : "Pick products to compare"}
          description={
            items.length
              ? `“${items[0].shortTitle || items[0].title}” is waiting. Add another product from the same category — from Discover results or your shortlist.`
              : "Use Compare on any product card in your Discover results or shortlist. You can compare up to three products from the same category."
          }
        >
          <Link href={category ? gliderHref(category) : "/glider"} className="btn btn-primary">
            {category ? `Find ${category.plural}` : "Start discovering"} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/profile#shortlist" className="btn btn-secondary">
            <Bookmark className="h-4 w-4" aria-hidden /> My shortlist
          </Link>
        </StatePanel>
        {items.length === 1 && (
          <div className="card flex items-center gap-3 p-4">
            <CategoryTile icon={category?.icon} size="sm" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{items[0].shortTitle || items[0].title}</span>
            <button type="button" onClick={() => remove(items[0].uid)} className="btn btn-ghost btn-sm">
              Remove
            </button>
          </div>
        )}
        <ProductPicker category={category} exclude={exclude} onAdd={toggle} disabled={items.length >= COMPARE_LIMIT} />
      </div>
    );
  }

  const rows = onlyDiff ? model.rows.filter((r) => r.differs) : model.rows;
  const cols = items.length;
  const gridCols = cols === 3 ? "grid-cols-[minmax(8rem,1fr)_repeat(3,minmax(11rem,1fr))]" : "grid-cols-[minmax(8rem,1fr)_repeat(2,minmax(11rem,1fr))]";

  return (
    <div className="space-y-8">
      {/* Title */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">Compare · {shortLabel(category)}</p>
          <h1 className="mt-3 text-balance text-xl font-semibold leading-snug tracking-tight text-fg sm:text-2xl lg:text-3xl">
            {items.map((p, i) => (
              <span key={p.uid}>
                {i > 0 && <span className="px-2 text-subtle">vs</span>}
                <span className="break-words">{p.shortTitle || p.title}</span>
              </span>
            ))}
          </h1>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" onClick={() => save(items)} className="btn btn-secondary">
            <Bookmark className="h-4 w-4" aria-hidden /> Save comparison
          </button>
          {items.length < COMPARE_LIMIT && (
            <Link href={gliderHref(category)} className="btn btn-secondary">
              <Plus className="h-4 w-4" aria-hidden /> Add a product
            </Link>
          )}
          <button type="button" onClick={clear} className="btn btn-ghost">
            Clear
          </button>
        </div>
      </header>

      <Verdict products={items} model={model} answers={answers} category={category} />

      {/* Table */}
      <section aria-labelledby="specs-h">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="specs-h" className="text-lg font-semibold text-fg">
            Full comparison
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-muted">
            <span>Only show differences</span>
            <button
              type="button"
              role="switch"
              aria-checked={onlyDiff}
              onClick={() => setOnlyDiff((v) => !v)}
              className={`relative h-6 w-11 rounded-full border transition-colors ${
                onlyDiff ? "border-accent bg-accent" : "border-line/[0.15] bg-elevated"
              }`}
            >
              <span
                className={`absolute left-0 top-0.5 h-[1.125rem] w-[1.125rem] rounded-full bg-fg transition-transform ${
                  onlyDiff ? "translate-x-[1.3rem] bg-accent-ink" : "translate-x-0.5"
                }`}
              />
            </button>
          </label>
        </div>

        <div className="card relative overflow-x-auto">
          <div role="table" aria-label="Product comparison" className={cols === 3 ? "min-w-[44rem]" : "min-w-[32rem]"}>
            {/* Header row */}
            <div role="row" className={`grid ${gridCols} border-b border-line/[0.08]`}>
              <div role="columnheader" className="sticky left-0 z-10 bg-surface p-4 text-xs font-medium uppercase tracking-[0.12em] text-subtle">
                Attribute
              </div>
              {items.map((p) => (
                <div role="columnheader" key={p.uid} className="flex flex-col gap-3 border-l border-line/[0.06] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <CategoryTile icon={category.icon} size="sm" />
                    <button
                      type="button"
                      onClick={() => remove(p.uid)}
                      className="rounded-lg p-1 text-subtle hover:bg-line/[0.06] hover:text-fg"
                      aria-label={`Remove ${p.shortTitle || p.title} from comparison`}
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                  <div>
                    {p.brand && <p className="text-xs uppercase tracking-[0.12em] text-subtle">{p.brand}</p>}
                    <p className="mt-0.5 text-sm font-semibold leading-snug text-fg" title={p.title}>
                      {p.shortTitle || p.title}
                    </p>
                  </div>
                  {p.link ? (
                    <a href={p.link} data-product={p.shortTitle || p.title} data-category={p.category} target="_blank" rel="noopener noreferrer sponsored" className="btn btn-primary btn-sm mt-auto w-fit">
                      View product <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : (
                    <span className="mt-auto text-xs text-subtle">No retailer link yet</span>
                  )}
                </div>
              ))}
            </div>

            {rows.map((r) => (
              <div role="row" key={r.key} className={`grid ${gridCols} border-b border-line/[0.05] last:border-0`}>
                <div role="rowheader" className="sticky left-0 z-10 flex items-start gap-2 bg-surface p-4 text-sm text-subtle">
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${r.differs ? "bg-accent" : "bg-line/20"}`}
                    aria-hidden
                  />
                  <span>
                    {r.label}
                    {r.differs && <span className="sr-only"> (differs)</span>}
                  </span>
                </div>
                {r.values.map((v, i) => {
                  const fit = model.fit?.[i]?.byKey[r.key];
                  return (
                    <div role="cell" key={i} className={`border-l border-line/[0.06] p-4 text-sm ${r.differs ? "bg-accent/[0.03]" : ""}`}>
                      {v === null ? (
                        <span className="italic text-subtle">Not listed</span>
                      ) : (
                        <span className={`inline-flex items-start gap-1.5 ${r.differs ? "text-fg" : "text-muted"}`}>
                          {fit?.matched && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />}
                          {fit?.partial && <CircleDot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/60" aria-hidden />}
                          <span>
                            {v}
                            {fit?.matched && <span className="sr-only"> (matches your answer)</span>}
                            {fit?.partial && <span className="sr-only"> (close to your answer)</span>}
                          </span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            {!rows.length && (
              <p className="p-6 text-center text-sm text-muted">No differences in the listed attributes.</p>
            )}
          </div>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Values differ
          </span>
          {model.fit && (
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3 w-3 text-accent" aria-hidden /> Matches your saved answer
            </span>
          )}
          {model.fit && (
            <span className="inline-flex items-center gap-1.5">
              <CircleDot className="h-3 w-3 text-accent/60" aria-hidden /> Close to it
            </span>
          )}
          <span>“Not listed” means our catalogue has no value — we don&apos;t guess.</span>
        </p>
      </section>

      <ProductPicker category={category} exclude={exclude} onAdd={toggle} disabled={items.length >= COMPARE_LIMIT} />
    </div>
  );
}
