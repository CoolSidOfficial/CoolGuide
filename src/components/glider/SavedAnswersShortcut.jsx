"use client";

import Link from "next/link";
import { History } from "lucide-react";
import { useSavedAnswers } from "@/lib/profile";
import { getCategory, gliderHref, shortLabel } from "@/lib/categories";
import { useHydrated } from "@/lib/storage";

/** "Pick up where you left off" — only renders when the user saved answers. */
export default function SavedAnswersShortcut() {
  const hydrated = useHydrated();
  const { all } = useSavedAnswers();
  const entries = Object.entries(all)
    .map(([slug, v]) => ({ category: getCategory(slug), ...v }))
    .filter((e) => e.category)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  if (!hydrated || !entries.length) return null;

  return (
    <section aria-label="Your saved answers" className="card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <History className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold text-fg">From your buying profile</p>
          <p className="text-xs text-muted">Re-run recommendations with answers you saved.</p>
        </div>
      </div>
      <ul className="flex flex-wrap gap-2 sm:ml-auto">
        {entries.map((e) => (
          <li key={e.category.slug}>
            <Link href={`${gliderHref(e.category)}?use=saved`} className="btn btn-secondary btn-sm">
              {shortLabel(e.category)}
              <span className="text-subtle">· {Object.keys(e.answers).length} answers</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
