import Link from "next/link";
import {
  ArrowRight,
  Compass,
  GitCompareArrows,
  ListChecks,
  MessagesSquare,
  ShieldCheck,
  UserRoundCog,
} from "lucide-react";
import { CATEGORIES, gliderHref, shortLabel } from "@/lib/categories";
import { GUIDES } from "@/lib/guides";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import { EXTERNAL } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About us and how we recommend products",
  description: "Why CoolGuide exists, how your answers turn into recommendations, and why brands can't pay for a place in the results.",
  path: "/about",
});

const HOW = [
  {
    icon: Compass,
    title: "How recommendations work",
    body: "You answer category-specific questions — budget, usage, preferences. Your answers are sent to the CoolGuide recommender, which selects products from our curated catalogue. Each product card then shows, attribute by attribute, which of your answers it matches and where it differs.",
  },
  {
    icon: GitCompareArrows,
    title: "How comparisons are generated",
    body: "Comparisons line up the attributes our catalogue holds for each product. Rows where values differ are flagged, and anything we don't have is shown as “Not listed” rather than guessed. The summary is computed from those same attributes — no invented scores.",
  },
  {
    icon: UserRoundCog,
    title: "What personalization means",
    body: "If you choose to save your answers, CoolGuide uses them to re-run recommendations and to check comparisons against what you said matters. Your profile holds only what you explicitly saved, lives in your browser, and can be edited or deleted at any time.",
  },
  {
    icon: MessagesSquare,
    title: "Where the community fits",
    body: "The CoolGuide community is where people ask questions before buying and share how products hold up. Posts and comments come from members. Articles by the CoolGuide Team are clearly marked.",
  },
];

const PRINCIPLES = [
  "We never invent prices, ratings, reviews or specifications.",
  "Missing data is shown as missing.",
  "Labels like “Closest match” only appear when the data supports them.",
  "Retailer and affiliate links are disclosed on every page.",
];

export default function AboutPage() {
  return (
    <div className="pb-20">
      <section className="border-b border-line/[0.06]">
        <div className="container-page py-14 sm:py-20">
          <p className="eyebrow">About CoolGuide</p>
          <h1 className="h-display mt-5 max-w-3xl">Buying electronics shouldn&apos;t take twenty open tabs.</h1>
          <p className="lead mt-6 max-w-2xl">
            CoolGuide helps people discover, compare and choose electronics based on their own needs — not
            on whichever product shouts the loudest. We turn “what should I buy?” into a short, explained list.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-10 py-16 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="h-section">Why it exists</h2>
          <div className="mt-5 space-y-4 text-base leading-relaxed text-muted">
            <p>
              The best-rated product isn&apos;t always the right one. A laptop that&apos;s perfect for a gamer is a
              poor choice for a student who needs all-day battery and a light bag. Most buying advice ignores
              that difference.
            </p>
            <p>
              CoolGuide starts from you: your budget, how you&apos;ll use the product, and the trade-offs you&apos;re
              willing to make. Then it shows products that fit, explains why, and makes it easy to compare the
              finalists.
            </p>
          </div>
        </div>
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-accent">
            <ShieldCheck className="h-5 w-5" aria-hidden />
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Our trust principles</h2>
          </div>
          <ul className="mt-5 space-y-3">
            {PRINCIPLES.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm leading-relaxed text-muted">
                <ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden /> {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-line/[0.06] bg-surface/40">
        <div className="container-page py-16">
          <h2 className="h-section">How CoolGuide works</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {HOW.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-fg">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="h-section">What we cover</h2>
          <p className="text-sm text-muted">
            {CATEGORIES.length} categories · {GUIDES.length} buying guides
          </p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={gliderHref(c)} className="card card-interactive flex items-center gap-3 p-4">
                <CategoryTile icon={c.icon} size="sm" />
                <span className="text-sm font-medium text-fg">{shortLabel(c)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page">
        <div className="card flex flex-col items-start gap-6 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-fg">Ready to make a smarter choice?</h2>
            <p className="mt-1 text-sm text-muted">It&apos;s free, and you don&apos;t need an account.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/glider" className="btn btn-primary">
              Start discovering <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a href={EXTERNAL.forum} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              Join the community
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
