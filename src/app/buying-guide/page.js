import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GUIDES } from "@/lib/guides";
import GuideCard from "@/components/guides/GuideCard";
import SiteSearch from "@/components/search/SiteSearch";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Electronics buying guides in plain language",
  description: "What to check before you buy a laptop, TV, AC, fridge, air purifier, earphones, printer, drone or power bank. Clear guides without the jargon.",
  path: "/buying-guide",
});

export default function BuyingGuidesPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <header className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <p className="eyebrow">Buying guides</p>
          <h1 className="h-display mt-4 text-[clamp(2rem,4.2vw,3rem)]">Know what to look for before you buy</h1>
          <p className="lead mt-4 max-w-xl">
            Each guide walks through the factors that actually change the experience of owning a product —
            so you can read a spec sheet with confidence.
          </p>
        </div>
        <SiteSearch size="md" placeholder="Search guides — e.g. TV, earbuds, AC" />
      </header>

      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <GuideCard guide={g} />
          </li>
        ))}
      </ul>

      <div className="card mt-14 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-fg">Already know what matters to you?</h2>
          <p className="mt-1 text-sm text-muted">Skip the reading and get recommendations matched to your answers.</p>
        </div>
        <Link href="/glider" className="btn btn-primary">
          Start discovering <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
