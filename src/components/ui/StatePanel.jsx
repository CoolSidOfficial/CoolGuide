import { AlertCircle, Inbox } from "lucide-react";

/** Shared empty / error state. `tone="error"` adds role="alert". */
export default function StatePanel({
  tone = "empty",
  icon: Icon,
  title,
  description,
  children,
  className = "",
}) {
  const Fallback = tone === "error" ? AlertCircle : Inbox;
  const I = Icon ?? Fallback;
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`card flex flex-col items-center px-6 py-12 text-center sm:py-16 ${className}`}
    >
      <div
        className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl border ${
          tone === "error"
            ? "border-danger/25 bg-danger/10 text-danger"
            : "border-line/[0.1] bg-elevated text-muted"
        }`}
      >
        <I className="h-6 w-6" strokeWidth={1.75} aria-hidden />
      </div>
      <h2 className="text-lg font-semibold text-fg">{title}</h2>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
