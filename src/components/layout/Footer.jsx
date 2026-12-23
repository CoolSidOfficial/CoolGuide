import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { EXTERNAL, MAIN_SITE } from "@/lib/site";

const COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Discover", href: "/glider" },
      { label: "Compare", href: "/compare" },
      { label: "Best value", href: "/best-value" },
      { label: "Buying Profile", href: "/profile" },
    ],
  },
  {
    heading: "Explore",
    links: [
      { label: "Buying Guides", href: "/buying-guide" },
      { label: "Categories", href: "/glider#categories" },
      { label: "Community", href: EXTERNAL.forum, external: true },
    ],
  },
  {
    heading: "Company",
    links: [
      ...(MAIN_SITE ? [{ label: "All of CoolGuide", href: MAIN_SITE, external: true }] : []),
      { label: "About", href: "/about" },
      { label: "Affiliate links", href: "/affiliate" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line/[0.06] bg-surface/40">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Tell us about you and find electronics that fit, with the reasons in plain words.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">{col.heading}</h2>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-muted transition-colors hover:text-fg"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className="text-sm text-muted transition-colors hover:text-fg">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line/[0.06] pt-6 text-xs leading-relaxed text-subtle sm:flex-row sm:items-start sm:justify-between">
          <p>© {new Date().getFullYear()} CoolGuide. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            Some product links go to retailers such as Amazon and may be affiliate links; CoolGuide may earn
            a commission at no extra cost to you. Prices and availability are set by the retailer.
          </p>
        </div>
      </div>
    </footer>
  );
}
