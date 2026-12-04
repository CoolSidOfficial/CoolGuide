"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitCompareArrows, X } from "lucide-react";
import { useCompare } from "@/lib/profile";
import { COMPARE_LIMIT } from "@/lib/storage";
import { getCategory, shortLabel } from "@/lib/categories";

/** Persistent bottom bar showing the products queued for comparison. */
export default function CompareTray() {
  const pathname = usePathname();
  const { items, remove, clear } = useCompare();

  if (!items.length || pathname === "/compare") return null;

  const category = getCategory(items[0].category);
  const ready = items.length >= 2;

  return (
    <aside
      aria-label="Comparison tray"
      className="fixed inset-x-0 bottom-0 z-40 animate-fade-up border-t border-line/[0.08] bg-elevated/95 shadow-pop backdrop-blur-xl"
    >
      <div className="container-page flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <GitCompareArrows className="hidden h-5 w-5 shrink-0 text-accent sm:block" aria-hidden />
          <p className="shrink-0 text-sm text-muted">
            <span className="font-medium text-fg">{shortLabel(category)}</span> · {items.length}/{COMPARE_LIMIT}
          </p>
          <ul className="scrollbar-none flex min-w-0 gap-2 overflow-x-auto">
            {items.map((p) => (
              <li key={p.uid} className="chip shrink-0 py-1 pl-3 pr-1 text-fg/90">
                <span className="max-w-[11rem] truncate">{p.shortTitle || p.title}</span>
                <button
                  type="button"
                  onClick={() => remove(p.uid)}
                  className="rounded-full p-0.5 text-subtle hover:bg-line/[0.08] hover:text-fg"
                  aria-label={`Remove ${p.shortTitle || p.title} from comparison`}
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={clear} className="btn btn-ghost btn-sm">
            Clear
          </button>
          {ready ? (
            <Link href="/compare" className="btn btn-primary btn-sm flex-1 sm:flex-none">
              Compare {items.length} products
            </Link>
          ) : (
            <span className="text-xs text-subtle">Add one more {category?.singular ?? "product"} to compare</span>
          )}
        </div>
      </div>
    </aside>
  );
}

/** Keeps page content clear of the fixed tray. */
export function CompareTraySpacer() {
  const pathname = usePathname();
  const { items } = useCompare();
  if (!items.length || pathname === "/compare") return null;
  return <div aria-hidden className="h-28 sm:h-16" />;
}
