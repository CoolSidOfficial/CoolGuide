import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES, getCategory, gliderHref } from "@/lib/categories";
import { plainBudget } from "@/lib/plain";
import { normalizeProduct } from "@/lib/recommender";
import { NOT_READY, RANKED } from "@/lib/value/config";
import { FEATURE_SHARE, PRICE_SHARE, eligible, rankByValue } from "@/lib/value/rank";
import DATA from "@/lib/value/catalogue.json";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Best value electronics in India: top 10 lists",
  description: "The ten products in each category that give you the most for the price, with our scoring explained. No brand can pay to be on the list.",
  path: "/best-value",
});

const updated = new Date(`${DATA.updated}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const sentence = (parts) => {
  const s = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
  return s ? s[0].toUpperCase() + s.slice(1) : "Mainly here for its low price";
};

function Row({ entry, slug, fullName }) {
  const p = normalizeProduct(entry.product, slug);
  return (
    <li className="grid grid-cols-[3rem_1fr] gap-x-4 gap-y-3 py-6 sm:grid-cols-[4.5rem_1fr_auto] sm:items-center sm:gap-x-6">
      <p className={`font-display text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl ${entry.rank === 1 ? "text-accent" : "text-subtle"}`}>
        {entry.rank}{entry.tied && <span className="sr-only"> (tied)</span>}
      </p>
      <div className="min-w-0">
        <h3 className="break-words font-display text-xl font-semibold leading-tight tracking-tight sm:text-2xl" title={p.title}><span className={fullName ? "line-clamp-3 text-lg sm:text-xl" : ""}>{fullName ? p.title : p.shortTitle}</span></h3>
        <p className="mt-1.5 leading-relaxed text-muted">{sentence(entry.strengths)}.</p>
        <p className="mt-1 text-sm text-subtle">{plainBudget(entry.product["Budget-Range"])}</p>
      </div>
      <div className="col-start-2 flex items-center gap-5 sm:col-start-3">
        <p className="whitespace-nowrap"><span className="font-display text-2xl font-semibold tabular-nums">{entry.score.toFixed(1)}</span><span className="text-sm text-subtle"> / 10</span></p>
        {p.link && <a href={p.link} data-product={p.shortTitle} data-category={slug} target="_blank" rel="noopener noreferrer sponsored" className="btn btn-secondary btn-sm">Shop <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /><span className="sr-only">for {p.shortTitle} (opens in a new tab)</span></a>}
      </div>
    </li>
  );
}

export default function BestValuePage() {
  const ranked = Object.keys(RANKED).map(getCategory);
  const waiting = CATEGORIES.filter((c) => NOT_READY[c.slug]);
  return (
    <div className="container-page py-12 sm:py-20">
      <h1 className="h-display max-w-4xl">The most for your money.</h1>
      <p className="lead mt-6 max-w-2xl">Ten products in each category that give you the most for the price. No brand can pay to be on this list.</p>
      <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
        {ranked.map((c) => <a key={c.slug} href={`#${c.slug}`} className="btn btn-secondary">{c.label}</a>)}
      </nav>

      <section aria-labelledby="how-h" className="mt-12 rounded-[2rem] bg-accent p-7 text-accent-ink sm:p-10">
        <h2 id="how-h" className="font-display text-3xl font-semibold tracking-tight">How we score</h2>
        <div className="mt-4 grid gap-5 leading-relaxed md:grid-cols-3">
          <p><strong>{FEATURE_SHARE * 100}% is what you get.</strong> Useful things such as battery life and warranty earn points.</p>
          <p><strong>{PRICE_SHARE * 100}% is what you pay.</strong> The lower the price range, the more points.</p>
          <p><strong>What it can&apos;t tell you.</strong> We use listed details and price ranges. We haven&apos;t tested these ourselves, and shop prices change.</p>
        </div>
      </section>

      {ranked.map((c) => {
        const all = eligible(DATA.categories[c.slug]);
        const top = rankByValue(all, RANKED[c.slug]);
        // When shortened names collide, show the full ones so people can tell them apart.
        const short = top.map((e) => normalizeProduct(e.product, c.slug).shortTitle);
        const onePrice = new Set(all.map((p) => p["Budget-Range"])).size === 1;
        return (
          <section key={c.slug} id={c.slug} aria-labelledby={`${c.slug}-h`} className="mt-20 scroll-mt-20">
            <h2 id={`${c.slug}-h`} className="h-section">{c.label}</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Top 10 of the {all.length} new ones we list.{onePrice && ` They are all in the same price range (${plainBudget(all[0]["Budget-Range"]).toLowerCase()}), so this order is based only on what you get.`}
            </p>
            <ol className="mt-6 divide-y divide-line/[0.1] border-y border-line/[0.1]">
              {top.map((e, i) => <Row key={e.product.id} entry={e} slug={c.slug} fullName={short.filter((s) => s === short[i]).length > 1} />)}
            </ol>
            <p className="mt-6 text-muted">Best value isn&apos;t always best for you. <Link href={gliderHref(c)} className="font-medium text-accent underline underline-offset-4">Find the one that fits you</Link></p>
          </section>
        );
      })}

      <section aria-labelledby="soon-h" className="mt-20">
        <h2 id="soon-h" className="h-section">Coming soon</h2>
        <p className="mt-3 max-w-2xl text-muted">We only publish a top 10 when we have enough to rank it fairly.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {waiting.map((c) => <li key={c.slug} className="card p-6"><h3 className="font-display text-xl font-semibold tracking-tight">{c.label}</h3><p className="mt-1.5 text-sm text-muted">{NOT_READY[c.slug]}</p></li>)}
        </ul>
      </section>
      <p className="mt-10 text-sm text-subtle">Product details last updated {updated}. Some shop links may earn us a commission. <Link href="/affiliate" className="underline underline-offset-4">How that works</Link></p>
    </div>
  );
}
