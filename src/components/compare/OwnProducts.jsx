import { Link2 } from "lucide-react";

/** Announces comparing products from any shop. Deliberately has no inputs: it isn't built yet. */
export default function OwnProducts() {
  return (
    <section aria-labelledby="own-h" className="grid gap-8 overflow-hidden rounded-[2rem] bg-elevated p-7 sm:p-9 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-medium text-muted"><span className="h-2 w-2 rounded-full border border-current" aria-hidden /> Coming soon</p>
        <h2 id="own-h" className="h-section mt-4">Compare your own two products</h2>
        <p className="mt-4 max-w-md leading-relaxed text-muted">
          Found one on one site and one on another? Add both links and we&apos;ll show you, in plain words, which one suits you better.
        </p>
      </div>
      <div className="relative grid gap-3 sm:grid-cols-2" aria-hidden>
        {["First product", "Second product"].map((t) => (
          <div key={t} className="flex min-h-[9rem] flex-col justify-between rounded-3xl border border-dashed border-line/[0.2] p-5">
            <Link2 className="h-5 w-5 text-accent" /><p className="font-display text-xl font-semibold tracking-tight">{t}</p>
          </div>
        ))}
        <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent font-display font-bold text-accent-ink">vs</span>
      </div>
    </section>
  );
}
