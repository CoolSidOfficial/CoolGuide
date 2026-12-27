import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, gliderHref, shortLabel } from "@/lib/categories";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import SiteSearch from "@/components/search/SiteSearch";

/** Gets people straight into the questions. */
export default function Hero() {
  return (
    <section className="container-page py-14 sm:py-20">
      <h1 className="h-display max-w-4xl">Tell us about you. We&apos;ll handle the specs.</h1>
      <p className="lead mt-6 max-w-xl">Answer a few simple questions and see what fits, with the reasons in plain words. Your first three finds don&apos;t need an account.</p>
      <h2 className="mt-12 font-display text-2xl font-semibold tracking-tight">What are you looking for?</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {CATEGORIES.map((c) => (
          <li key={c.slug}>
            <Link href={gliderHref(c)} className="card card-interactive group flex h-full flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
              <CategoryTile icon={c.icon} />
              <span className="min-w-0 flex-1 font-display text-lg font-semibold tracking-tight sm:text-xl">{shortLabel(c)}</span>
              <ArrowRight className="hidden h-5 w-5 shrink-0 text-subtle transition-transform group-hover:translate-x-1 group-hover:text-accent sm:block" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 max-w-2xl"><SiteSearch /></div>
    </section>
  );
}
