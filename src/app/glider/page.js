import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, gliderHref } from "@/lib/categories";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import SiteSearch from "@/components/search/SiteSearch";
import GliderStepper from "@/components/glider/GliderStepper";
import SavedAnswersShortcut from "@/components/glider/SavedAnswersShortcut";

export const metadata = {
  title: "Discover — find the right electronics for you",
  description:
    "Answer a few questions about budget, usage and preferences, and get electronics recommendations with every match explained. Laptops, TVs, headphones, ACs, fridges and more.",
  alternates: { canonical: "/glider" },
};

export default function GliderPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Discover · Glider</p>
        <h1 className="h-display mt-4 text-[clamp(2rem,4.2vw,3rem)]">What are you shopping for?</h1>
        <p className="lead mt-4">
          Pick a category and answer a few quick questions — skip any you don&apos;t care about. You&apos;ll get
          products from our catalogue with a clear breakdown of how each one matches your answers.
        </p>
      </header>

      <div className="mt-8">
        <GliderStepper current={0} />
      </div>

      <SavedAnswersShortcut />

      <div className="mt-10 max-w-2xl">
        <SiteSearch size="md" />
      </div>

      <section id="categories" aria-labelledby="cat-heading" className="mt-10 scroll-mt-24">
        <h2 id="cat-heading" className="sr-only">
          Categories
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={gliderHref(c)} className="card card-interactive group flex h-full items-center gap-4 p-5">
                <CategoryTile icon={c.icon} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold tracking-tight text-fg">{c.label}</span>
                  <span className="mt-0.5 block text-sm text-muted">{c.blurb}</span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
