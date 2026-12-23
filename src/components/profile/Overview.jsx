"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useAbout, useAccount, useOwned, useSavedComparisons, useShortlist } from "@/lib/profile";
import { ABOUT_QUESTIONS, aboutPhrases } from "@/lib/about";
import { CATEGORIES, getCategory, gliderHref, shortLabel } from "@/lib/categories";
import { warrantyStatus } from "@/lib/owned";
import CategoryIcon, { CategoryTile } from "@/components/ui/CategoryIcon";

const Heading = ({ children, href, link }) => (
  <div className="mb-4 flex items-baseline justify-between gap-4">
    <h3 className="text-lg font-semibold tracking-tight">{children}</h3>
    {href && <a href={href} className="text-sm font-medium text-accent hover:underline">{link}</a>}
  </div>
);

export default function Overview() {
  const { account } = useAccount();
  const { about } = useAbout();
  const { list: shortlist } = useShortlist();
  const { list: comparisons } = useSavedComparisons();
  const { list: owned } = useOwned();

  const answered = aboutPhrases(about).length;
  const steps = [
    { done: !!(account.name && account.username), label: "Add your name and username", href: "#edit" },
    { done: !!account.photo, label: "Add a photo", href: "#edit" },
    { done: answered === ABOUT_QUESTIONS.length, label: `Tell us how you live (${answered} of ${ABOUT_QUESTIONS.length})`, href: "#about" },
    { done: !!account.interests?.length, label: "Pick what you're shopping for", href: "#edit" },
    { done: owned.length > 0, label: "Add something you own", href: "#owned" },
  ];
  const left = steps.filter((s) => !s.done).length;
  const interests = (account.interests ?? []).map(getCategory).filter(Boolean);
  const ending = owned.map((i) => ({ ...i, warranty: warrantyStatus(i) })).filter((i) => i.warranty.state === "soon");

  return (
    <>
      <h2 className="sr-only">Overview</h2>
      <div className="space-y-12">

      <ul className="grid grid-cols-3 gap-3 sm:gap-4">
        {[["Shortlisted", shortlist.length, "#shortlist"], ["Comparisons", comparisons.length, "#comparisons"], ["Things I own", owned.length, "#owned"]].map(([label, n, href]) => (
          <li key={label}>
            <a href={href} className="card card-interactive block p-4 sm:p-6">
              <span className="block font-display text-4xl font-semibold tracking-tight sm:text-5xl">{n}</span>
              <span className="mt-1 block text-xs text-muted sm:text-sm">{label}</span>
            </a>
          </li>
        ))}
      </ul>

      {ending.length > 0 && (
        <section className="rounded-card border border-warn/30 bg-warn/10 p-5">
          <h3 className="font-semibold">Check these before the warranty runs out</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {ending.map((i) => <li key={i.id}>{i.name}: <span className="text-warn">{i.warranty.text}</span></li>)}
          </ul>
        </section>
      )}

      {left > 0 && (
        <section>
          <Heading>Finish your profile</Heading>
          <ul className="card divide-y divide-line/[0.08]">
            {steps.map((s) => (
              <li key={s.label}>
                <a href={s.href} className="group flex items-center gap-4 px-5 py-4">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${s.done ? "bg-accent text-accent-ink" : "border border-line/[0.25]"}`}>
                    {s.done && <Check className="h-4 w-4" aria-hidden />}
                  </span>
                  <span className={`flex-1 ${s.done ? "text-subtle" : "font-medium"}`}>{s.label}{s.done && <span className="sr-only"> (done)</span>}</span>
                  {!s.done && <ArrowRight className="h-4 w-4 text-subtle transition-colors group-hover:text-accent" aria-hidden />}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <Heading href="#edit" link="Change">{interests.length ? "What you're shopping for" : "Find something that fits"}</Heading>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(interests.length ? interests : CATEGORIES.slice(0, 6)).map((c) => (
            <li key={c.slug}>
              <Link href={gliderHref(c)} className="card card-interactive flex items-center gap-3 p-4 font-semibold">
                <span className="text-accent"><CategoryIcon icon={c.icon} /></span>
                <span className="flex-1">{shortLabel(c)}</span>
                <ArrowRight className="h-4 w-4 text-subtle" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {shortlist.length > 0 && (
        <section>
          <Heading href="#shortlist" link="See all">Recently saved</Heading>
          <ul className="card divide-y divide-line/[0.08]">
            {shortlist.slice(0, 3).map((p) => (
              <li key={p.uid} className="flex items-center gap-4 p-4">
                <CategoryTile icon={getCategory(p.category)?.icon} size="sm" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.shortTitle || p.title}</p>
                  <p className="text-sm text-subtle">{shortLabel(getCategory(p.category))}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      </div>
    </>
  );
}
