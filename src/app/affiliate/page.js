import Link from "next/link";
import { SITE } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "How our affiliate links work",
  description: "Some shop links on CoolGuide earn us a commission at no extra cost to you. See what that means and how we rank products.",
  path: "/affiliate",
});

const STEPS = [
  ["You follow a link", "You choose a product here and open it in a shop, such as Amazon."],
  ["You buy it, or you don't", "The shop sets the price. You don't pay extra because you came from us."],
  ["We may earn a commission", "If you buy, the shop may pay us a small share. That helps keep CoolGuide running."],
];

export default function AffiliatePage() {
  return (
    <div className="container-page py-12 sm:py-20">
      <h1 className="h-display max-w-4xl">Some links earn us money. Here&apos;s how.</h1>
      <p className="lead mt-6 max-w-2xl">We&apos;d rather you knew. Some links from CoolGuide to shops are affiliate links.</p>
      <ol className="mt-12 grid gap-5 md:grid-cols-3">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="card p-7">
            <span className="font-display text-4xl font-semibold text-accent">{i + 1}</span>
            <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight">{t}</h2>
            <p className="mt-2 leading-relaxed text-muted">{d}</p>
          </li>
        ))}
      </ol>
      <section className="mt-14 rounded-[2rem] bg-accent p-7 text-accent-ink sm:p-12">
        <h2 className="h-section text-accent-ink">What it does and doesn&apos;t change</h2>
        <ul className="mt-6 max-w-2xl space-y-3 text-lg leading-relaxed">
          <li>Recommendations come from your answers. How much a shop pays us isn&apos;t part of the ranking.</li>
          <li>If two products fit you equally well, we show one with a shop link first.</li>
          <li>We don&apos;t take sponsorships or sell places in the results.</li>
          <li>If a product doesn&apos;t match something you asked for, we show you that too.</li>
        </ul>
      </section>
      <p className="mt-10 max-w-2xl text-muted">
        Questions? <a className="text-accent underline underline-offset-4" href={`mailto:${SITE.contactEmail}`}>Email us</a> or read about <Link className="text-accent underline underline-offset-4" href="/privacy">your privacy</Link>.
      </p>
    </div>
  );
}
