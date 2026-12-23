// Shared pieces of the profile pages.
export const COLORS = [
  { id: "teal", label: "Teal", bg: "#26d3a6", ink: "#03140f" },
  { id: "sun", label: "Yellow", bg: "#f6c445", ink: "#1d1400" },
  { id: "coral", label: "Coral", bg: "#ff8a70", ink: "#220802" },
  { id: "sky", label: "Blue", bg: "#8fc1ff", ink: "#04142b" },
  { id: "mist", label: "White", bg: "#e9efec", ink: "#0a0b0d" },
];
export const colorOf = (account) => COLORS.find((c) => c.id === account.color) ?? COLORS[0];

export const fmtDate = (t) =>
  new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export function Section({ title, description, children }) {
  return (
    <section aria-labelledby="section-title">
      <h2 id="section-title" className="font-display text-3xl font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1.5 text-muted">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A label on the left, its control on the right. Use inside <Rows>. */
export function Row({ label, hint, htmlFor, id, children }) {
  const Label = htmlFor ? "label" : "p";
  return (
    <div className="grid gap-3 p-5 sm:p-6 md:grid-cols-[13rem_1fr] md:gap-8">
      <div>
        <Label htmlFor={htmlFor} id={id} className="block font-semibold">{label}</Label>
        {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
export const Rows = ({ children }) => <div className="card divide-y divide-line/[0.08]">{children}</div>;

export function Choice({ selected, children, ...rest }) {
  return (
    <button type="button" aria-pressed={selected} className={`btn ${selected ? "btn-selected" : "btn-secondary"}`} {...rest}>
      {children}
    </button>
  );
}

export function Avatar({ account, className = "" }) {
  const c = colorOf(account);
  const letter = Array.from(account.name || account.username || "")[0];
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-semibold uppercase ${className}`}
      style={{ background: c.bg, color: c.ink }}
      aria-hidden
    >
      {account.photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- a small data: URL from this browser
        <img src={account.photo} alt="" className="h-full w-full object-cover" />
      ) : (
        letter ?? "?"
      )}
    </span>
  );
}
