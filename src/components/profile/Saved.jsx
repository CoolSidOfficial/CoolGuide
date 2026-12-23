"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, GitCompareArrows, Pencil, Play, SlidersHorizontal, Trash2 } from "lucide-react";
import { useCompare, useSavedAnswers, useSavedComparisons, useShortlist } from "@/lib/profile";
import { getCategory, gliderHref, shortLabel } from "@/lib/categories";
import { plainAnswer, plainQuestion } from "@/lib/plain";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import ProductCard from "@/components/product/ProductCard";
import StatePanel from "@/components/ui/StatePanel";
import { Section, fmtDate } from "./parts";

export function Shortlist() {
  const { list: shortlist } = useShortlist();
  const { all: answers } = useSavedAnswers();
  return (
    <Section title="Shortlist" description="Products you're thinking about.">
      {shortlist.length ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {shortlist.map((p) => (
            <ProductCard key={p.uid} product={p} answers={answers[p.category]?.answers} />
          ))}
        </div>
      ) : (
        <StatePanel icon={Bookmark} title="Your shortlist is empty" description="Tap the bookmark on any product to keep it here while you decide.">
          <Link href="/glider" className="btn btn-primary">Find something</Link>
        </StatePanel>
      )}
    </Section>
  );
}

export function Comparisons() {
  const router = useRouter();
  const { list: comparisons, remove: removeComparison } = useSavedComparisons();
  const { replace: replaceCompare } = useCompare();
  return (
    <Section title="Comparisons" description="Open one to pick up where you left off.">
      {comparisons.length ? (
        <ul className="grid gap-3">
          {comparisons.map((c) => {
            const cat = getCategory(c.category);
            return (
              <li key={c.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <CategoryTile icon={cat?.icon} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-fg">
                    {c.products.map((p) => p.shortTitle || p.title).join("  vs  ")}
                  </p>
                  <p className="text-xs text-subtle">
                    {shortLabel(cat)} · saved {fmtDate(c.savedAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      replaceCompare(c.products);
                      router.push("/compare");
                    }}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => removeComparison(c.id)}
                    className="btn btn-ghost btn-sm"
                    aria-label="Delete saved comparison"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <StatePanel icon={GitCompareArrows} title="No saved comparisons" description="Put products side by side, then choose Save comparison.">
          <Link href="/compare" className="btn btn-primary">Compare products</Link>
        </StatePanel>
      )}
    </Section>
  );
}

export function SavedAnswers() {
  const { all: answers, remove: removeAnswers } = useSavedAnswers();
  const answerEntries = Object.entries(answers)
    .map(([slug, v]) => ({ slug, category: getCategory(slug), ...v }))
    .filter((e) => e.category)
    .sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <Section title="Saved answers" description="What you told Discover, ready to use again.">
      {answerEntries.length ? (
        <ul className="grid gap-4 lg:grid-cols-2">
          {answerEntries.map((e) => (
            <li key={e.slug} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <CategoryTile icon={e.category.icon} size="sm" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-fg">{e.category.label}</h3>
                  <p className="text-xs text-subtle">Updated {fmtDate(e.updatedAt)}</p>
                </div>
              </div>
              <dl className="mt-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                {Object.entries(e.answers).filter(([k]) => plainQuestion(e.slug, k)).map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-xs text-subtle">{plainQuestion(e.slug, k)}</dt>
                    <dd className="text-fg/90">
                      {plainAnswer(e.slug, k, v).label}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-line/[0.06] pt-4">
                <Link href={`${gliderHref(e.category)}?use=saved`} className="btn btn-primary btn-sm">
                  <Play className="h-3.5 w-3.5" aria-hidden /> See recommendations
                </Link>
                <Link href={`${gliderHref(e.category)}?use=saved&edit=1`} className="btn btn-secondary btn-sm">
                  <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => removeAnswers(e.slug)}
                  className="btn btn-ghost btn-sm ml-auto"
                  aria-label={`Delete saved preferences for ${e.category.plural}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <StatePanel icon={SlidersHorizontal} title="No saved answers yet" description="Answer a few questions in Discover, then choose Save answers on the results page.">
          <Link href="/glider" className="btn btn-primary">Start Discover</Link>
        </StatePanel>
      )}
    </Section>
  );
}
