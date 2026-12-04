"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";

const EVENT = "cg-toast";
let nextId = 1;

/** Show a short, non-blocking notification. Safe to call from any client code. */
export function toast(message, { tone = "default", href, actionLabel, duration = 3800 } = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(EVENT, { detail: { id: nextId++, message, tone, href, actionLabel, duration } })
  );
}

export default function Toaster() {
  const [items, setItems] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setItems((cur) => cur.filter((t) => t.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  useEffect(() => {
    const map = timers.current;
    const onToast = (e) => {
      const t = e.detail;
      setItems((cur) => [...cur.slice(-2), t]);
      map.set(t.id, setTimeout(() => dismiss(t.id), t.duration));
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      map.forEach(clearTimeout);
    };
  }, [dismiss]);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end"
    >
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          className="pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-xl border border-line/[0.1] bg-elevated px-4 py-3 text-sm text-fg shadow-pop"
        >
          {t.tone === "warn" ? (
            <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
          ) : (
            <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          )}
          <p className="flex-1 leading-snug">{t.message}</p>
          {t.href && (
            <Link href={t.href} className="shrink-0 font-medium text-accent hover:underline">
              {t.actionLabel || "View"}
            </Link>
          )}
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            className="-mr-1 shrink-0 rounded p-0.5 text-subtle hover:text-fg"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
