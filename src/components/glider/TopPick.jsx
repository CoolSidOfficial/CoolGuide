"use client";

import { ArrowUpRight, Bookmark, BookmarkCheck, Check, CircleDot, GitCompareArrows, Minus } from "lucide-react";
import { isBudget } from "@/lib/schema";
import { plainAnswer, plainBudget } from "@/lib/plain";
import { useCompare, useShortlist } from "@/lib/profile";

const KINDS = {
  yes: [Check, "bg-accent text-accent-ink", "Fits"],
  close: [CircleDot, "bg-accent/15 text-accent", "Close"],
  no: [Minus, "bg-warn text-canvas", "Doesn't fit"],
};

/** The one clear recommendation, explained with the person's own answers. */
export default function TopPick({ product, match, implied, category }) {
  const { inCompare, toggle: toggleCompare } = useCompare();
  const { isSaved, toggle: toggleSave } = useShortlist();
  const saved = isSaved(product.uid);
  const comparing = inCompare(product.uid);
  const order = { yes: 0, close: 1, no: 2 };
  const reasons = match.checked
    .map((c) => ({ ...c, kind: c.matched ? "yes" : c.partial ? "close" : "no" }))
    .sort((a, b) => order[a.kind] - order[b.kind]);

  return (
    <article className="overflow-hidden rounded-[2rem] bg-elevated lg:grid lg:grid-cols-[1fr_1.15fr]">
      <div className="flex flex-col p-7 sm:p-9">
        <p className="font-medium text-accent">Our pick for you</p>
        <h2 className="mt-3 break-words font-display text-[clamp(1.7rem,3vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-fg">{product.shortTitle || product.title}</h2>
        {product.shortTitle !== product.title && (
          <details className="mt-3 text-sm text-subtle">
            <summary className="cursor-pointer hover:text-muted">Full listing name</summary>
            <p className="mt-1 break-words text-muted">{product.title}</p>
          </details>
        )}
        <p className="mt-4 text-lg leading-relaxed text-muted">
          {match.matched === match.total ? "It fits everything you told us that we could check." : `It fits ${match.matched} of the ${match.total} things we could check.`}
        </p>
        <div className="mt-8 flex flex-wrap gap-2 lg:mt-auto lg:pt-10">
          {product.link ? (
            <a href={product.link} data-product={product.shortTitle || product.title} data-category={product.category} target="_blank" rel="noopener noreferrer sponsored" className="btn btn-primary btn-lg">
              See it in the shop <ArrowUpRight className="h-4 w-4" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            <span className="btn btn-secondary btn-lg cursor-default text-subtle">No shop link yet</span>
          )}
          <button type="button" onClick={() => toggleSave(product)} aria-pressed={saved} className={`btn ${saved ? "btn-selected" : "btn-secondary"}`}>
            {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />} {saved ? "Saved" : "Save"}
          </button>
          <button type="button" onClick={() => toggleCompare(product)} aria-pressed={comparing} className={`btn ${comparing ? "btn-selected" : "btn-secondary"}`}>
            <GitCompareArrows className="h-4 w-4" aria-hidden /> {comparing ? "Comparing" : "Compare"}
          </button>
        </div>
      </div>
      <div className="bg-canvas/50 p-7 sm:p-9">
        <h3 className="font-display text-xl font-semibold tracking-tight">Why this {category.singular}</h3>
        <ul className="mt-5 space-y-4">
          {reasons.map((c) => {
            const [Icon, cls, word] = KINDS[c.kind];
            const value = isBudget(product.category, c.question) ? plainBudget(c.value) : c.value;
            return (
              <li key={c.question} className="flex gap-3">
                <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${cls}`}><Icon className="h-3.5 w-3.5" aria-hidden /><span className="sr-only">{word}: </span></span>
                <span className="min-w-0">
                  <span className="block text-sm text-muted">
                    {implied.has(c.question) ? "Worked out from how you'll use it" : <>You said “{plainAnswer(product.category, c.question, c.answer).label}”</>}
                  </span>
                  <span className="block break-words font-medium text-fg">{c.label}: {value}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
