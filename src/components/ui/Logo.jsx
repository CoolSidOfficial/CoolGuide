import Link from "next/link";

/** CoolGuide mark: a location pin holding a chip — "finding the right electronics". */
export function LogoMark({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path
        d="M16 2C9.92 2 5 6.86 5 12.86c0 7.6 8.9 15.53 10.27 16.7a1.1 1.1 0 0 0 1.46 0C18.1 28.39 27 20.46 27 12.86 27 6.86 22.08 2 16 2Z"
        fill="rgb(var(--cg-accent))"
      />
      <rect x="10.5" y="7.5" width="11" height="11" rx="2.2" fill="rgb(var(--cg-accent-ink))" />
      <rect x="13.5" y="10.5" width="5" height="5" rx="1" fill="rgb(var(--cg-accent))" />
      <g stroke="rgb(var(--cg-accent-ink))" strokeWidth="1.4" strokeLinecap="round">
        <path d="M13 5.6v1.6M16 5.6v1.6M19 5.6v1.6M13 18.8v1.6M16 18.8v1.6M19 18.8v1.6M8.9 10h1.6M8.9 13h1.6M8.9 16h1.6M21.5 10h1.6M21.5 13h1.6M21.5 16h1.6" />
      </g>
    </svg>
  );
}

export default function Logo({ className = "" }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 rounded-lg ${className}`}
      aria-label="CoolGuide Electronics home"
    >
      <LogoMark />
      <span className="text-[1.05rem] font-semibold leading-tight tracking-tight text-fg">
        Cool<span className="text-accent">Guide</span>
        <span className="block text-[0.68rem] font-medium leading-none tracking-normal text-muted">Electronics</span>
      </span>
    </Link>
  );
}
