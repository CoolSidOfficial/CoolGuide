import { Check } from "lucide-react";

const PHASES = ["Category", "Your needs", "Preferences", "Results"];

/** High-level progress through Discover. `current` is a PHASES index. */
export default function GliderStepper({ current = 0 }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-medium" aria-label="Progress">
      {PHASES.map((p, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={p} className="flex items-center gap-2">
            <span
              aria-current={active ? "step" : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${
                active
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : done
                    ? "border-line/[0.1] text-fg/90"
                    : "border-line/[0.06] text-subtle"
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[0.6rem] ${
                  active ? "bg-accent text-accent-ink" : done ? "bg-accent/20 text-accent" : "bg-line/[0.08]"
                }`}
              >
                {done ? <Check className="h-2.5 w-2.5" aria-hidden /> : i + 1}
              </span>
              {p}
              {done && <span className="sr-only">(completed)</span>}
            </span>
            {i < PHASES.length - 1 && <span className="h-px w-4 bg-line/[0.1]" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
