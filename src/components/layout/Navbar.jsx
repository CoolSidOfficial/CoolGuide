"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, UserRound, ArrowUpRight, LogIn } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import Logo from "@/components/ui/Logo";
import { NAV_LINKS } from "@/lib/site";
import { logout, useSession } from "@/lib/auth";
import { useAccount, useCompare } from "@/lib/profile";

function isActive(pathname, link) {
  return link.match?.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}

/** The person's photo once they've added one. */
function ProfileIcon() {
  const { account } = useAccount();
  if (!account.photo) return <UserRound className="h-4 w-4" aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element -- a small data: URL from this browser
  return <img src={account.photo} alt="" className="h-5 w-5 rounded-full object-cover" />;
}

function CountBadge({ count, label }) {
  if (!count) return null;
  return (
    <span
      className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[0.7rem] font-semibold text-accent-ink"
      aria-label={label}
    >
      {count}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const { items: compareItems } = useCompare();
  const session = useSession();
  const menuButton = useRef(null);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const compareCount = compareItems.length;

  const linkClass = (active) =>
    `inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      active ? "text-fg" : "text-muted hover:text-fg"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line/[0.06] bg-canvas/80 backdrop-blur-xl supports-[backdrop-filter]:bg-canvas/70">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-ink"
      >
        Skip to content
      </a>
      <nav className="container-page flex h-16 items-center justify-between gap-6" aria-label="Main">
        <Logo />

        {/* Desktop */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link);
            return (
              <li key={link.label}>
                {link.external ? (
                  <a href={link.href} className={linkClass(false)} target="_blank" rel="noopener noreferrer">
                    {link.label}
                    <ArrowUpRight className="ml-0.5 h-3.5 w-3.5 opacity-60" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : (
                  <Link href={link.href} className={linkClass(active)} aria-current={active ? "page" : undefined}>
                    {link.label}
                    {link.href === "/compare" && (
                      <CountBadge count={compareCount} label={`${compareCount} selected`} />
                    )}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <Link
            href="/profile"
            className={`btn btn-ghost btn-sm ${pathname === "/profile" ? "text-fg" : ""}`}
            aria-current={pathname === "/profile" ? "page" : undefined}
          >
            <ProfileIcon />
            My Profile
          </Link>
          {session ? (
            <button type="button" onClick={logout} className="btn btn-secondary btn-sm">Log out</button>
          ) : (
            <Link href="/login" className="btn btn-secondary btn-sm">Log in</Link>
          )}
        </div>

        {/* Mobile toggle */}
        <ThemeToggle className="ml-auto md:hidden" />
        <button
          ref={menuButton}
          type="button"
          className="btn btn-ghost relative -mr-2 p-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          {!open && compareCount > 0 && (
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent" aria-hidden />
          )}
        </button>
      </nav>

      {/* Mobile panel */}
      {open && (
        <div id="mobile-menu" className="animate-fade-up border-t border-line/[0.06] bg-canvas md:hidden">
          <ul className="container-page flex flex-col py-3">
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link);
              const cls = `flex items-center justify-between rounded-lg px-3 py-3 text-base font-medium ${
                active ? "bg-line/[0.05] text-fg" : "text-muted"
              }`;
              return (
                <li key={link.label}>
                  {link.external ? (
                    <a href={link.href} className={cls} target="_blank" rel="noopener noreferrer">
                      {link.label}
                      <ArrowUpRight className="h-4 w-4 opacity-60" aria-hidden />
                    </a>
                  ) : (
                    <Link href={link.href} className={cls} aria-current={active ? "page" : undefined}>
                      <span>{link.label}</span>
                      {link.href === "/compare" && (
                        <CountBadge count={compareCount} label={`${compareCount} selected`} />
                      )}
                    </Link>
                  )}
                </li>
              );
            })}
            <li>
              <Link
                href="/profile"
                className={`flex items-center gap-2 rounded-lg px-3 py-3 text-base font-medium ${
                  pathname === "/profile" ? "bg-line/[0.05] text-fg" : "text-muted"
                }`}
              >
                <ProfileIcon /> My Profile
              </Link>
            </li>
            <li className="mt-2 border-t border-line/[0.06] pt-4">
              {session ? (
                <button type="button" onClick={logout} className="btn btn-secondary w-full">Log out</button>
              ) : (
                <Link href="/login" className="btn btn-secondary w-full"><LogIn className="h-4 w-4" aria-hidden /> Log in</Link>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
