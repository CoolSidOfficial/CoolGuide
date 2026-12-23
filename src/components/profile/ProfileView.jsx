"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bookmark, GitCompareArrows, HardDrive, Pencil, Play, SlidersHorizontal, Trash2 } from "lucide-react";
import { useCompare, useSavedAnswers, useSavedComparisons, useShortlist } from "@/lib/profile";
import { clearProfile, useHydrated } from "@/lib/storage";
import { getCategory, gliderHref, shortLabel } from "@/lib/categories";
import { prettifyKey } from "@/lib/recommender";
import { plainAnswer } from "@/lib/plain";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import ProductCard from "@/components/product/ProductCard";
import StatePanel from "@/components/ui/StatePanel";

function SectionTitle({ id, icon: Icon, title, count, description }) {
  return (
    <div className="mb-5">
      <h2 id={id} className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-fg">
        <Icon className="h-5 w-5 text-accent" aria-hidden />
        {title}
        {count > 0 && <span className="chip py-0.5">{count}</span>}
      </h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
  );
}

const fmtDate = (t) =>
  new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function ProfileView() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { all: answers, remove: removeAnswers } = useSavedAnswers();
  const { list: shortlist } = useShortlist();
  const { list: comparisons, remove: removeComparison } = useSavedComparisons();
  const { replace: replaceCompare } = useCompare();
  const [confirmClear, setConfirmClear] = useState(false);

  const answerEntries = Object.entries(answers)
    .map(([slug, v]) => ({ slug, category: getCategory(slug), ...v }))
    .filter((e) => e.category)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const isEmpty = !answerEntries.length && !shortlist.length && !comparisons.length;

  if (!hydrated) return <div className="skeleton h-96 rounded-card" aria-hidden />;

  return (
    <div className="space-y-14">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">My profile</p>
          <h1 className="h-section mt-3">Your buying profile</h1>
          <p className="lead mt-3">
            Your saved answers, shortlist and comparisons in one place. Saved answers let you re-run
            recommendations and get personal comparison verdicts.
          </p>
        </div>
        {!isEmpty && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <span className="text-sm text-muted">Delete everything?</span>
                <button
                  type="button"
                  className="btn btn-sm border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20"
                  onClick={() => {
                    clearProfile();
                    setConfirmClear(false);
                  }}
                >
                  Yes, delete
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(true)}>
                <Trash2 className="h-4 w-4" aria-hidden /> Delete all profile data
              </button>
            )}
          </div>
        )}
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-line/[0.08] bg-surface/60 p-4 text-sm text-muted">
        <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
        <p>
          Stored only in this browser on this device — nothing here is sent to CoolGuide&apos;s servers, and it
          isn&apos;t linked to your community sign-in. Clearing your browser data removes it.
        </p>
      </div>

      {isEmpty && (
        <StatePanel
          title="Your profile is empty"
          description="Run Discover for any category, then save your answers, shortlist products with the bookmark button, or save a comparison. Everything will appear here."
        >
          <Link href="/glider" className="btn btn-primary">
            Start discovering <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </StatePanel>
      )}

      {/* Saved answers */}
      {!isEmpty && (
        <section aria-labelledby="prefs-h" id="preferences" className="scroll-mt-24">
          <SectionTitle
            id="prefs-h"
            icon={SlidersHorizontal}
            title="Saved preferences"
            count={answerEntries.length}
            description="The answers you chose to save, per category. For laptops, we also work out how powerful it should be from how you'll use it."
          />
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
                    {Object.entries(e.answers).map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-xs text-subtle">{prettifyKey(k)}</dt>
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
            <p className="rounded-xl border border-dashed border-line/[0.12] p-5 text-sm text-muted">
              No saved preferences yet. After answering Discover questions, choose{" "}
              <span className="text-fg">Save answers</span> on the results page.
            </p>
          )}
        </section>
      )}

      {/* Shortlist */}
      {!isEmpty && (
        <section aria-labelledby="shortlist-h" id="shortlist" className="scroll-mt-24">
          <SectionTitle id="shortlist-h" icon={Bookmark} title="Shortlist" count={shortlist.length} />
          {shortlist.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shortlist.map((p) => (
                <ProductCard key={p.uid} product={p} answers={answers[p.category]?.answers} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-line/[0.12] p-5 text-sm text-muted">
              Nothing shortlisted yet. Use the bookmark button on any product card.
            </p>
          )}
        </section>
      )}

      {/* Comparisons */}
      {!isEmpty && (
        <section aria-labelledby="comparisons-h" id="comparisons" className="scroll-mt-24">
          <SectionTitle id="comparisons-h" icon={GitCompareArrows} title="Saved comparisons" count={comparisons.length} />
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
            <p className="rounded-xl border border-dashed border-line/[0.12] p-5 text-sm text-muted">
              No saved comparisons. Use <span className="text-fg">Save comparison</span> on the Compare page.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
