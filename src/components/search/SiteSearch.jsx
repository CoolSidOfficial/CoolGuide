"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, BookOpen, Sparkles, CornerDownLeft } from "lucide-react";
import { CATEGORIES, gliderHref } from "@/lib/categories";
import { GUIDES } from "@/lib/guides";
import CategoryIcon from "@/components/ui/CategoryIcon";

// Synonyms people actually type. Searching is local: CoolGuide has no product
// search API, so this finds categories and guides — and says so.
const SYNONYMS = {
  laptop: ["laptop", "notebook", "macbook", "ultrabook", "computer", "pc"],
  earphones: ["earphone", "headphone", "earbud", "tws", "buds", "neckband", "airpods", "audio", "headset"],
  "tv-(television)": ["tv", "television", "oled", "qled", "smart tv", "led tv"],
  "air-purifier": ["air purifier", "purifier", "hepa", "aqi", "pollution", "allergy"],
  "air-conditioner": ["ac", "air conditioner", "aircon", "split", "inverter", "cooling"],
  fridge: ["fridge", "refrigerator", "freezer"],
  drones: ["drone", "quadcopter", "dji", "fpv"],
  printer: ["printer", "printing", "inkjet", "laser", "scanner"],
  powerbanks: ["power bank", "powerbank", "battery pack", "portable charger", "charger"],
};

function score(category, q) {
  const words = [category.label, category.shortLabel, category.singular, ...(SYNONYMS[category.slug] || [])]
    .filter(Boolean)
    .map((w) => w.toLowerCase());
  let best = 0;
  for (const w of words) {
    if (w === q) best = Math.max(best, 3);
    else if (w.startsWith(q) || q.split(/\s+/).some((t) => t.length > 1 && (w === t || w.startsWith(t))))
      best = Math.max(best, 2);
    else if (q.includes(w) && w.length > 2) best = Math.max(best, 2);
    else if (q.length > 2 && w.includes(q)) best = Math.max(best, 1);
  }
  return best;
}

function buildResults(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const cats = CATEGORIES.map((c) => ({ c, s: score(c, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 4)
    .map((x) => x.c);
  const out = [];
  for (const c of cats) {
    out.push({
      id: `d-${c.slug}`,
      kind: "discover",
      href: gliderHref(c),
      title: `Find the right ${c.singular}`,
      meta: "Guided recommendations",
      icon: c.icon,
    });
    const g = GUIDES.find((x) => x.slug === c.guide);
    if (g) out.push({ id: `g-${g.slug}`, kind: "guide", href: `/buying-guide/${g.slug}`, title: g.title, meta: "Buying guide" });
  }
  return out;
}

export default function SiteSearch({ size = "lg", placeholder = "Search a category — e.g. laptop, earbuds, air purifier", autoFocus = false }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const inputRef = useRef(null);
  const results = useMemo(() => buildResults(query), [query]);
  const showPanel = open && query.trim().length > 0;

  const go = (r) => {
    if (!r) return;
    setOpen(false);
    router.push(r.href);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (results.length) go(results[active] ?? results[0]);
    else setOpen(true);
  };

  const big = size === "lg";

  return (
    <form role="search" onSubmit={onSubmit} className="relative w-full">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search CoolGuide categories and buying guides
      </label>
      <div
        className={`flex items-center gap-2 rounded-2xl border border-line/[0.1] bg-elevated transition-colors focus-within:border-accent/50 focus-within:ring-4 focus-within:ring-accent/10 ${
          big ? "p-1.5 pl-4" : "p-1 pl-3"
        }`}
      >
        <Search className="h-5 w-5 shrink-0 text-subtle" aria-hidden />
        <input
          ref={inputRef}
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && results[active] ? `${listId}-${results[active].id}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          className={`min-w-0 flex-1 bg-transparent text-fg placeholder:text-subtle focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden ${
            big ? "py-2.5 text-[0.95rem]" : "py-2 text-sm"
          }`}
        />
        <button type="submit" className={`btn btn-primary ${big ? "" : "btn-sm"}`}>
          Search
        </button>
      </div>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line/[0.1] bg-elevated text-left shadow-pop">
          {results.length ? (
            <ul id={listId} role="listbox" className="max-h-80 overflow-y-auto p-1.5">
              {results.map((r, i) => (
                <li
                  key={r.id}
                  id={`${listId}-${r.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(r)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${
                    i === active ? "bg-line/[0.06]" : ""
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    {r.kind === "guide" ? (
                      <BookOpen className="h-4 w-4" aria-hidden />
                    ) : r.icon ? (
                      <CategoryIcon icon={r.icon} className="h-4 w-4" />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-fg">{r.title}</span>
                    <span className="block text-xs text-subtle">{r.meta}</span>
                  </span>
                  {i === active && <CornerDownLeft className="h-4 w-4 text-subtle" aria-hidden />}
                </li>
              ))}
            </ul>
          ) : (
            <div id={listId} className="p-4 text-sm text-muted" role="status">
              No category matches “{query.trim()}”. CoolGuide currently covers{" "}
              {CATEGORIES.map((c) => c.plural).join(", ")}.
            </div>
          )}
        </div>
      )}
    </form>
  );
}
