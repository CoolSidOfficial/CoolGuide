import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { CATEGORY_SEO } from "@/lib/categorySeo";
import { getGuide } from "@/lib/guides";
import { toPlainQuestions } from "@/lib/plain";
import { questionsFor } from "@/lib/schema";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GliderFlow from "@/components/glider/GliderFlow";
import filterOptions from "./filterOptions";

export function generateStaticParams() {
  return CATEGORIES.filter((c) => filterOptions[c.slug]).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) return { title: "Category not found" };
  const { title, description } = CATEGORY_SEO[c.slug];
  return pageMeta({ title, description, path: `/category/${c.slug}` });
}

/** Readable without JavaScript, so people and search engines can see what this page does. */
function About({ c }) {
  const guide = getGuide(c.guide);
  return (
    <section aria-labelledby="about-h" className="mt-20 max-w-3xl border-t border-line/[0.08] pt-10">
      <h2 id="about-h" className="font-display text-2xl font-semibold tracking-tight">How we help you choose</h2>
      <p className="mt-3 leading-relaxed text-muted">{CATEGORY_SEO[c.slug].intro}</p>
      <h3 className="mt-8 font-semibold">What we ask, and why</h3>
      <dl className="mt-4 space-y-4">
        {toPlainQuestions(c.slug, questionsFor(c.slug)).map((q) => (
          <div key={q.key}>
            <dt className="font-medium">{q.question}</dt>
            {q.why && <dd className="text-sm text-muted">{q.why}</dd>}
          </div>
        ))}
      </dl>
      <p className="mt-8 text-muted">
        {guide && <>Want the detail? Read <Link className="text-accent underline underline-offset-4" href={`/buying-guide/${guide.slug}`}>{guide.title}</Link>. </>}
        Or <Link className="text-accent underline underline-offset-4" href="/glider">choose another category</Link>.
      </p>
    </section>
  );
}

export default async function CategoryPage({ params }) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c || !filterOptions[c.slug]) notFound();

  return (
    <div className="container-page py-10 sm:py-14">
      <JsonLd data={breadcrumbs([["Discover", "/glider"], [c.label, `/category/${c.slug}`]])} />
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl space-y-4">
            <h1 className="h-section">{CATEGORY_SEO[c.slug].title}</h1>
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
      <About c={c} />
    </div>
  );
}
