import Link from "next/link";
import { ArrowRight, Check, GitCompareArrows, Minus, SlidersHorizontal } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

function Meter({ value, total }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line/[0.08]">
        <div className="h-full rounded-full bg-accent" style={{ width: `${(value / total) * 100}%` }} />
      </div>
      <span className="text-[0.7rem] tabular-nums text-muted">
        {value}/{total}
      </span>
    </div>
  );
}

/** Designed preview of the Discover → Compare flow. Deliberately uses generic
 *  "Laptop A/B" labels: it illustrates the UI, it does not claim real results. */
function HeroVisual() {
  const rows = [
    { name: "Laptop A", tag: "Closest match", value: 6, checks: [true, true, true, false] },
    { name: "Laptop B", value: 4, checks: [true, false, true, false] },
  ];
  const prefs = ["Gaming", "High performance", "₹80k–1.2L", "15″ screen"];
  return (
    <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl" aria-hidden />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs font-medium text-subtle">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden /> Your answers
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {prefs.map((p) => (
              <span key={p} className="chip chip-accent">
                {p}
              </span>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {rows.map((r) => (
              <div key={r.name} className="rounded-xl border border-line/[0.08] bg-elevated/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-fg">{r.name}</span>
                    {r.tag && <span className="chip chip-accent py-0.5 text-[0.65rem]">{r.tag}</span>}
                  </div>
                  <Meter value={r.value} total={8} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[0.75rem]">
                  {["Usage", "Performance", "Budget", "Battery"].map((label, i) => (
                    <span key={label} className="flex items-center gap-1.5 text-muted">
                      {r.checks[i] ? (
                        <Check className="h-3 w-3 text-accent" aria-hidden />
                      ) : (
                        <Minus className="h-3 w-3 text-warn" aria-hidden />
                      )}
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-line/[0.12] px-4 py-3 text-xs text-muted">
            <span className="flex items-center gap-2">
              <GitCompareArrows className="h-4 w-4 text-accent" aria-hidden />
              Differ on battery life and budget
            </span>
            <span className="font-medium text-accent">Compare →</span>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-subtle">
        Illustrative preview of the Discover and Compare flow
      </figcaption>
    </figure>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line/[0.06]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.035)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_30%_20%,black,transparent_70%)]"
        aria-hidden
      />
      <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            Personal electronics buying intelligence
          </p>
          <h1 className="h-display mt-5">
            Find the right electronics.{" "}
            <span className="text-muted">Not just the highest-rated ones.</span>
          </h1>
          <p className="lead mt-6 max-w-xl">
            Compare products, discover alternatives, and get recommendations matched to your budget,
            priorities and real-world use — with every match explained.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/glider" className="btn btn-primary btn-lg">
              Find my product <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/compare" className="btn btn-secondary btn-lg">
              <GitCompareArrows className="h-4 w-4" aria-hidden /> Compare products
            </Link>
            <Link href="/buying-guide" className="btn btn-ghost btn-lg">
              Explore guides
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {[`${CATEGORIES.length} product categories`, "Free to use", "No sign-up needed"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-accent" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
