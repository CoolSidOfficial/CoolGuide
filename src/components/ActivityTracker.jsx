"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { logActivity } from "@/lib/activity";

/** The page people came from, without its query string, which can hold private details. */
function cameFrom() {
  try {
    const u = new URL(document.referrer);
    return u.origin === window.location.origin ? undefined : u.origin + u.pathname;
  } catch {
    return undefined;
  }
}
function campaign() {
  const q = new URLSearchParams(window.location.search);
  return ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k)).filter(Boolean).join(" / ") || undefined;
}

/** Logs page visits, time and scrolling per page, clicks on shop links (rel="sponsored") and unexpected errors. */
export default function ActivityTracker() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    logActivity("page", { path: pathname, title: document.title, ...(first.current && { referrer: cameFrom(), campaign: campaign() }) });
    first.current = false;

    // Count only the time the page is actually being looked at.
    let since = document.hidden ? 0 : performance.now();
    let scroll = 0;
    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      scroll = Math.max(scroll, room > 0 ? Math.min(100, (window.scrollY / room) * 100) : 100);
    };
    const report = () => {
      const seconds = since ? (performance.now() - since) / 1000 : 0;
      since = 0;
      if (seconds >= 1) logActivity("leave", { path: pathname, seconds, scroll });
    };
    const onVisibility = () => {
      if (document.hidden) report();
      else since = performance.now();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      report();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[rel~="sponsored"]');
      if (link) logActivity("shop_click", { product: link.dataset.product, category: link.dataset.category, shop: link.hostname });
    };
    let errors = 0;
    const onError = (e) => {
      if (errors++ < 5) logActivity("error", { message: String(e.message || e.reason?.message || e.reason || "Unknown").slice(0, 300), stack: String((e.error || e.reason)?.stack || "").slice(0, 1500) });
    };
    document.addEventListener("click", onClick);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onError);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onError);
    };
  }, []);
  return null;
}
