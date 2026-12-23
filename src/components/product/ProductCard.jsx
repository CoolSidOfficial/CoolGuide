"use client";

import { useId, useState } from "react";
import { ArrowUpRight, Bookmark, BookmarkCheck, Check, ChevronDown, CircleDot, GitCompareArrows, Minus } from "lucide-react";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import { getCategory, shortLabel } from "@/lib/categories";
import { matchAgainst } from "@/lib/recommender";
import { useCompare, useShortlist } from "@/lib/profile";

const BRAND_KEYS = new Set(["Brand Preference", "Machine-Brand", "Brand"]);

/**
 * Product card used in recommendations, featured picks, shortlist and comparison.
 * Every value shown comes from the catalogue record; nothing is inferred.
 *
 * @param product  normalized product (lib/recommender → normalizeProduct)
 * @param answers  optional Glider answers to show a transparent match breakdown
 * @param label    optional badge, e.g. "Closest match" — callers must only pass
 *                 one when it is backed by data
 */
export default function ProductCard({ product, answers, label, maxSpecs = 4, className = "" }) {
  const category = getCategory(product.category);
  const { inCompare, toggle: toggleCompare } = useCompare();
  const { isSaved, toggle: toggleSave } = useShortlist();
  const [showMatch, setShowMatch] = useState(false);
  const matchId = useId();

  const comparing = inCompare(product.uid);
  const saved = isSaved(product.uid);
  const match = answers ? matchAgainst(product, answers) : null;
  const specs = product.attributes.filter((a) => !BRAND_KEYS.has(a.key)).slice(0, maxSpecs);
  const pct = match?.total ? Math.round(match.fit * 100) : 0;

  return (
    <article
      className={`card group flex h-full flex-col p-5 transition-colors duration-200 hover:border-line/[0.14] ${
        comparing ? "border-accent/40 ring-1 ring-accent/20" : ""
      } ${className}`}
    >
      {/* Top */}
      <div className="flex items-start justify-between gap-3">
        <CategoryTile icon={category?.icon} />
        <div className="flex flex-wrap justify-end gap-1.5">
          {label && <span className="chip chip-accent">{label}</span>}
          {category && <span className="chip">{shortLabel(category)}</span>}
        </div>
      </div>

      {/* Identity */}
      <div className="mt-4">
        {product.brand && (
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-subtle">{product.brand}</p>
        )}
        <h3 className="mt-1 text-base font-semibold leading-snug tracking-tight text-fg" title={product.title}>
          {product.shortTitle || product.title}
        </h3>
        {product.hasName && product.shortTitle !== product.title && (
          <details className="mt-1.5 text-xs text-subtle">
            <summary className="cursor-pointer select-none hover:text-muted">Full listing name</summary>
            <p className="mt-1 leading-relaxed text-muted">{product.title}</p>
          </details>
        )}
        {!product.hasName && (
          <p className="mt-1 text-xs text-subtle">Model name not listed in our catalogue.</p>
        )}
      </div>

      {/* Specs */}
      {specs.length > 0 && (
        <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2.5 border-t border-line/[0.06] pt-4 text-sm">
          {specs.map((a) => (
            <div key={a.key} className="flex items-baseline justify-between gap-3">
              <dt className="shrink-0 text-subtle">{a.label}</dt>
              <dd className="text-right font-medium text-fg/90">{a.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Personal fit */}
      {match && match.total > 0 && (
        <div className="mt-4 rounded-xl border border-line/[0.06] bg-elevated/60 p-3">
          <button
            type="button"
            onClick={() => setShowMatch((v) => !v)}
            aria-expanded={showMatch}
            aria-controls={matchId}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <span className="text-sm">
              <span className="font-semibold text-fg">
                Matches {match.matched} of {match.total}
              </span>{" "}
              <span className="text-muted">
                of your answers{match.partial ? `, close on ${match.partial}` : ""}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-subtle transition-transform ${showMatch ? "rotate-180" : ""}`}
              aria-hidden
            />
          </button>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/[0.06]" aria-hidden>
            <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          {showMatch && (
            <ul id={matchId} className="mt-3 space-y-2 text-xs">
              {match.checked.map((c) => (
                <li key={c.question} className="flex items-start gap-2">
                  {c.matched ? (
                    <Check className="mt-px h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
                  ) : c.partial ? (
                    <CircleDot className="mt-px h-3.5 w-3.5 shrink-0 text-accent/60" aria-hidden />
                  ) : (
                    <Minus className="mt-px h-3.5 w-3.5 shrink-0 text-warn" aria-hidden />
                  )}
                  <span className="text-muted">
                    <span className="sr-only">{c.matched ? "Matches: " : c.partial ? "Close: " : "Differs: "}</span>
                    <span className="text-fg/90">{c.label}:</span>{" "}
                    {c.matched || c.partial ? (
                      <>
                        {c.value}
                        {c.note && <span className="text-subtle"> — {c.note}</span>}
                      </>
                    ) : (
                      <>you said “{c.said}”; this is {c.value}</>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto flex items-center gap-2 pt-5">
        {product.link ? (
          <a
            href={product.link}
            data-product={product.shortTitle || product.title}
            data-category={product.category}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="btn btn-primary flex-1"
          >
            View product
            <ArrowUpRight className="h-4 w-4" aria-hidden />
            <span className="sr-only">(opens retailer site in a new tab)</span>
          </a>
        ) : (
          <span className="btn btn-secondary flex-1 cursor-default text-subtle" aria-disabled="true">
            No retailer link yet
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleCompare(product)}
          aria-pressed={comparing}
          className={`btn ${comparing ? "btn-selected" : "btn-secondary"} px-3`}
          title={comparing ? "Remove from comparison" : "Add to comparison"}
        >
          <GitCompareArrows className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">{comparing ? "Comparing" : "Compare"}</span>
          <span className="sr-only sm:hidden">{comparing ? "Remove from comparison" : "Add to comparison"}</span>
        </button>
        <button
          type="button"
          onClick={() => toggleSave(product)}
          aria-pressed={saved}
          className={`btn ${saved ? "btn-selected" : "btn-secondary"} px-3`}
          title={saved ? "Remove from shortlist" : "Save to shortlist"}
        >
          {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
          <span className="sr-only">{saved ? "Remove from shortlist" : "Save to shortlist"}</span>
        </button>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card flex h-full flex-col p-5" aria-hidden>
      <div className="flex justify-between">
        <div className="skeleton h-12 w-12 rounded-xl" />
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>
      <div className="skeleton mt-5 h-3 w-16" />
      <div className="skeleton mt-2 h-5 w-4/5" />
      <div className="mt-5 space-y-3 border-t border-line/[0.06] pt-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between">
            <div className="skeleton h-3.5 w-20" />
            <div className="skeleton h-3.5 w-24" />
          </div>
        ))}
      </div>
      <div className="mt-6 flex gap-2">
        <div className="skeleton h-10 flex-1 rounded-xl" />
        <div className="skeleton h-10 w-12 rounded-xl" />
        <div className="skeleton h-10 w-12 rounded-xl" />
      </div>
    </div>
  );
}
