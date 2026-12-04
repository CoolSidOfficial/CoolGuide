import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategory } from "@/lib/categories";
import GliderFlow from "@/components/glider/GliderFlow";
import filterOptions from "./filterOptions";

export function generateStaticParams() {
  return CATEGORIES.filter((c) => filterOptions[c.slug]).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) return { title: "Category not found" };
  return {
    title: `Find the right ${c.singular} for you`,
    description: `Answer a few quick questions about budget, usage and preferences and get recommendations for ${c.plural} with every match explained.`,
    alternates: { canonical: `/category/${c.slug}` },
  };
}

export default async function CategoryPage({ params }) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c || !filterOptions[c.slug]) notFound();

  return (
    <div className="container-page py-10 sm:py-14">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl space-y-4" aria-hidden>
            <div className="skeleton h-8 w-72" />
            <div className="skeleton mt-10 h-10 w-2/3" />
            <div className="grid gap-3 pt-6 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-14 rounded-xl" />
              ))}
            </div>
          </div>
        }
      >
        <GliderFlow slug={c.slug} />
      </Suspense>
    </div>
  );
}
