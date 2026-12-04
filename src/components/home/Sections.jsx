import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  GitCompareArrows,
  MessagesSquare,
  UserRoundCog,
  HelpCircle,
  PackageCheck,
  Users,
} from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import SiteSearch from "@/components/search/SiteSearch";
import { CATEGORIES, gliderHref, shortLabel } from "@/lib/categories";
import { EXTERNAL } from "@/lib/site";

// ── Pillars ─────────────────────────────────────────────────────────────────
const PILLARS = [
  {
    icon: Compass,
    title: "Personalized discovery",
    body: "Answer a few questions about budget, usage and preferences. Get products from our catalogue that fit — and see exactly which of your answers each one matches.",
    href: "/glider",
    cta: "Start discovering",
  },
  {
    icon: GitCompareArrows,
    title: "Intelligent comparison",
    body: "Put up to three products side by side. CoolGuide highlights where they actually differ, so you can skip the rows that don't change the decision.",
    href: "/compare",
    cta: "Compare products",
  },
  {
    icon: UserRoundCog,
    title: "Personal buying profile",
    body: "Save your answers per category, shortlist products and keep comparisons. Re-run recommendations later with one click. Stored on your device — you stay in control.",
    href: "/profile",
    cta: "Open my profile",
  },
];

export function Pillars() {
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading
          eyebrow="How CoolGuide helps"
          title="From “what should I buy?” to a confident decision"
          description="Three tools that work together: discover what fits, compare what's left, and keep track of what matters to you."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body, href, cta }) => (
            <Link key={title} href={href} className="card card-interactive group flex flex-col p-6 sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-fg">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{body}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                {cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Comparison showcase (illustrative) ──────────────────────────────────────
const SHOWCASE = [
  { label: "Usage", a: "Gaming", b: "Light travel / portable" },
  { label: "Performance", a: "High", b: "Medium" },
  { label: "Battery life", a: "5–8 hours", b: "10+ hours" },
  { label: "Portability", a: "Moderate (1.5–2.5 kg)", b: "Very portable (<1.5 kg)" },
  { label: "Storage", a: "SSD", b: "SSD" },
  { label: "Warranty", a: "1 year", b: "1 year" },
];

export function ComparisonShowcase() {
  const differing = SHOWCASE.filter((r) => r.a !== r.b);
  return (
    <section className="section border-y border-line/[0.06] bg-surface/40">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Compare"
            title="See the differences that change the decision"
            description="Spec sheets bury what matters. CoolGuide lines products up attribute by attribute, flags every row where they differ, and checks each one against your own answers."
          />
          <ul className="mt-8 space-y-3 text-sm text-muted">
            {[
              "Only-differences view to cut the noise",
              "Your answers checked against every product",
              "Missing data shown as missing — never guessed",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden /> {t}
              </li>
            ))}
          </ul>
          <Link href="/compare" className="btn btn-primary mt-8">
            Try a comparison <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <figure>
          <div className="card overflow-hidden">
            <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-line/[0.08] text-sm">
              <div className="p-4 text-xs font-medium uppercase tracking-[0.12em] text-subtle">Attribute</div>
              {["Laptop A", "Laptop B"].map((n) => (
                <div key={n} className="border-l border-line/[0.06] p-4 font-semibold text-fg">
                  {n}
                </div>
              ))}
            </div>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Illustrative comparison of two example laptops</caption>
              <tbody>
                {SHOWCASE.map((r) => {
                  const diff = r.a !== r.b;
                  return (
                    <tr key={r.label} className="border-b border-line/[0.05] last:border-0">
                      <th scope="row" className="w-1/3 p-4 font-normal text-subtle">
                        <span className="flex items-center gap-2">
                          {diff ? (
                            <>
                              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                              <span className="sr-only">Differs: </span>
                            </>
                          ) : (
                            <>
                              <span className="h-1.5 w-1.5 rounded-full bg-line/20" aria-hidden />
                              <span className="sr-only">Same: </span>
                            </>
                          )}
                          {r.label}
                        </span>
                      </th>
                      <td className={`w-1/3 border-l border-line/[0.06] p-4 ${diff ? "text-fg" : "text-muted"}`}>{r.a}</td>
                      <td className={`w-1/3 border-l border-line/[0.06] p-4 ${diff ? "text-fg" : "text-muted"}`}>{r.b}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="border-t border-line/[0.08] bg-elevated/60 p-5">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-accent">Summary</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                These differ on {differing.length} of {SHOWCASE.length} attributes.{" "}
                <span className="text-fg">Laptop A</span> is listed for gaming with higher performance;{" "}
                <span className="text-fg">Laptop B</span> is lighter with longer battery life.
              </p>
            </div>
          </div>
          <figcaption className="mt-3 text-center text-xs text-subtle">
            Illustrative example — not real products
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

// ── Discover preview ────────────────────────────────────────────────────────
const STEPS = [
  { n: 1, t: "Category", d: "Pick what you're shopping for" },
  { n: 2, t: "Budget & usage", d: "Tell us how you'll use it" },
  { n: 3, t: "Preferences", d: "Only questions relevant to that category" },
  { n: 4, t: "Results", d: "Products with your matches explained" },
];

export function DiscoverPreview() {
  return (
    <section className="section" id="discover">
      <div className="container-page">
        <SectionHeading
          eyebrow="Discover"
          title="Tell us what you need. We'll narrow it down."
          description="Discover walks you through the questions that matter for each category — skip any you don't care about — then returns products from our catalogue with a transparent breakdown of how each one fits."
        />

        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="flex items-start gap-3 rounded-xl border border-line/[0.06] p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
                {s.n}
              </span>
              <span>
                <span className="block text-sm font-semibold text-fg">{s.t}</span>
                <span className="block text-xs leading-relaxed text-muted">{s.d}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-10 max-w-2xl">
          <SiteSearch />
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link
                href={gliderHref(c)}
                className="card card-interactive group flex h-full items-center gap-3 p-4"
              >
                <CategoryTile icon={c.icon} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-fg">{shortLabel(c)}</span>
                  <span className="block text-xs text-subtle group-hover:text-accent">Find yours →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Featured picks ──────────────────────────────────────────────────────────
// Curated retailer links maintained by the CoolGuide team. Prices and ratings
// change constantly, so they are not hard-coded here — the retailer shows them.
const FEATURED = [
  {
    src: "/products/headphone.jpg",
    alt: "Boult Audio truly wireless earbuds with charging case",
    category: "Headphones",
    name: "Boult Audio Truly Wireless",
    highlights: ["35H playtime", "Zen™ ENC mic", "45ms low latency", "13mm bass drivers"],
    href: "https://amzn.to/3MDPA6V",
  },
  {
    src: "/products/tv.jpg",
    alt: "4K Android TV",
    category: "Television",
    name: "4K Android TV",
    highlights: ["Dolby Vision", "HDR10+", "Android TV"],
    href: "https://amzn.to/4gmYzar",
  },
];

export function Featured() {
  return (
    <section className="section border-t border-line/[0.06]">
      <div className="container-page">
        <SectionHeading
          eyebrow="Featured"
          title="Picks from the CoolGuide team"
          description="A small, hand-maintained selection. Current price and availability are shown on the retailer's page."
          action={
            <Link href="/glider" className="btn btn-secondary">
              Get personal recommendations
            </Link>
          }
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {FEATURED.map((p) => (
            <article key={p.name} className="card card-interactive flex flex-col overflow-hidden sm:flex-row">
              <div className="relative aspect-[4/3] w-full shrink-0 bg-elevated sm:aspect-auto sm:w-48">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 192px, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="chip w-fit">{p.category}</span>
                <h3 className="mt-3 text-base font-semibold tracking-tight text-fg">{p.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-accent" aria-hidden />
                      {h}
                    </li>
                  ))}
                </ul>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="btn btn-secondary mt-5 w-fit sm:mt-auto"
                >
                  Check price on Amazon <ArrowUpRight className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Community ───────────────────────────────────────────────────────────────
export function Community() {
  const items = [
    { icon: HelpCircle, t: "Ask before you buy", d: "Post a question about a product you're considering." },
    { icon: PackageCheck, t: "Ownership experiences", d: "Hear how products hold up after the unboxing." },
    { icon: MessagesSquare, t: "Product discussions", d: "Share a product link and discuss it with others." },
  ];
  return (
    <section className="section border-t border-line/[0.06] bg-surface/40">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading
          eyebrow="Community"
          title="Real questions. Real owners."
          description="Specs tell you what a product is. The CoolGuide community tells you what it's like to live with. Discussions are written by people, not generated."
          action={
            <a href={EXTERNAL.forum} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <Users className="h-4 w-4" aria-hidden /> Visit the community
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          }
          className="sm:flex-col sm:items-start"
        />
        <ul className="grid gap-3">
          {items.map(({ icon: Icon, t, d }) => (
            <li key={t} className="card flex items-start gap-4 p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-elevated text-accent">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span>
                <span className="block font-medium text-fg">{t}</span>
                <span className="mt-0.5 block text-sm text-muted">{d}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Final CTA ───────────────────────────────────────────────────────────────
export function FinalCta() {
  return (
    <section className="section">
      <div className="container-page">
        <div className="card relative overflow-hidden px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-[36rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="h-section">Make your next purchase with confidence.</h2>
            <p className="lead mt-4">
              A few questions. A short list that fits. Every recommendation explained.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/glider" className="btn btn-primary btn-lg">
                Start discovering <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/buying-guide" className="btn btn-secondary btn-lg">
                Read a buying guide
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

