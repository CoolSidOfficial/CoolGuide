import { readFile } from "node:fs/promises";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight, ChevronRight, Clock, ListOrdered } from "lucide-react";
import { GUIDES, getGuide } from "@/lib/guides";
import { gliderHref } from "@/lib/categories";
import { slugify } from "@/lib/slugify";
import { SITE } from "@/lib/site";
import { POSTS } from "./posts";
import GuideCard from "@/components/guides/GuideCard";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ category: g.slug }));
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const guide = getGuide(category);
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/buying-guide/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.summary,
      url: `/buying-guide/${guide.slug}`,
      images: [{ url: guide.image }],
    },
  };
}

// Headings and reading time come from the MDX source at build time.
async function readOutline(file) {
  try {
    const src = await readFile(
      path.join(process.cwd(), "src", "app", "buying-guide", "[category]", "posts", `${file}.mdx`),
      "utf8"
    );
    const headings = [...src.matchAll(/^##\s+(.+)$/gm)].map((m) => {
      const text = m[1].replace(/[*_`]/g, "").trim();
      return { id: slugify(text), text };
    });
    const words = src.replace(/[#*_`>-]/g, " ").split(/\s+/).filter(Boolean).length;
    return { headings, minutes: Math.max(1, Math.round(words / 220)) };
  } catch {
    return { headings: [], minutes: null };
  }
}

function Toc({ headings }) {
  return (
    <ol className="space-y-1 text-sm">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            className="block rounded-md px-2 py-1.5 leading-snug text-muted transition-colors hover:bg-line/[0.04] hover:text-fg"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

export default async function GuidePage({ params }) {
  const { category } = await params;
  const guide = getGuide(category);
  if (!guide || !POSTS[guide.file]) notFound();
  if (guide.slug !== category) permanentRedirect(`/buying-guide/${guide.slug}`);

  const { default: Post } = await POSTS[guide.file]();
  const { headings, minutes } = await readOutline(guide.file);
  const related = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);
  const cat = guide.category;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Buying guides", item: `${SITE.url}/buying-guide` },
      { "@type": "ListItem", position: 2, name: guide.title, item: `${SITE.url}/buying-guide/${guide.slug}` },
    ],
  };

  return (
    <article className="pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* Header */}
      <header className="border-b border-line/[0.06]">
        <div className="container-page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-subtle">
              <Link href="/buying-guide" className="hover:text-fg">
                Buying guides
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              <span className="text-muted" aria-current="page">
                {cat?.label ?? guide.title}
              </span>
            </nav>
            <h1 className="h-display mt-5 text-[clamp(2rem,4.4vw,3.25rem)]">{guide.title}</h1>
            <p className="lead mt-5 max-w-xl">{guide.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-subtle">
              {headings.length > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <ListOrdered className="h-4 w-4" aria-hidden /> {headings.length} things to check
                </span>
              )}
              {minutes && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" aria-hidden /> {minutes} min read
                </span>
              )}
            </div>
            {cat && (
              <Link href={gliderHref(cat)} className="btn btn-primary mt-8">
                Get personalized recommendations <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
          <div className="relative aspect-[8/5] overflow-hidden rounded-card border border-line/[0.08] bg-elevated">
            <Image
              src={guide.image}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 440px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="container-page mt-10 grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        {headings.length > 0 && (
          <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
            <details className="card group p-4 lg:hidden">
              <summary className="cursor-pointer select-none text-sm font-semibold text-fg">On this page</summary>
              <nav aria-label="Table of contents" className="mt-3">
                <Toc headings={headings} />
              </nav>
            </details>
            <nav aria-label="Table of contents" className="hidden lg:block">
              <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-subtle">On this page</p>
              <Toc headings={headings} />
            </nav>
          </aside>
        )}

        <div className="min-w-0">
          <div className="prose-guide">
            <Post />
          </div>

          {cat && (
            <div className="card mt-14 max-w-prose p-6 sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight text-fg">Ready to choose?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Answer a few questions and CoolGuide will suggest {cat.plural} from its catalogue,
                showing exactly which of your needs each one matches.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={gliderHref(cat)} className="btn btn-primary">
                  Find my {cat.singular} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/compare" className="btn btn-secondary">
                  Compare products
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      <section aria-labelledby="related-h" className="container-page mt-20">
        <h2 id="related-h" className="text-lg font-semibold text-fg">
          More buying guides
        </h2>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((g) => (
            <li key={g.slug}>
              <GuideCard guide={g} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
