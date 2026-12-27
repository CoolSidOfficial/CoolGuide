"use client";

import { useCallback, useSyncExternalStore } from "react";

// Device-local persistence for the profile. There is no profile API yet (see
// README → "Backend requirements"). Only the username leaves the browser, to
// check it is free and to load that member's public forum posts, plus the parts
// listed on screen when someone asks the assistant a question (see ask.js).

export const KEYS = {
  shortlist: "cg:shortlist",       // Product[]
  compare: "cg:compare",           // Product[] (max COMPARE_LIMIT, one category)
  comparisons: "cg:comparisons",   // { id, category, products, savedAt }[]
  answers: "cg:answers",           // { [categorySlug]: { answers, updatedAt } }
  account: "cg:account",           // { name, username, status: "free" | "member" | "unchecked", photo, bio, city, color, interests }
  about: "cg:about",               // { [questionKey]: value }, see about.js
  owned: "cg:owned",               // { id, name, category, bought, months }[], see owned.js
};

// { noLog, bigText, theme }. Not in KEYS: deleting the profile must not turn logging back on.
export const SETTINGS_KEY = "cg:settings";

// Also kept out of KEYS, so they are never in the profile download or its delete.
export const SESSION_KEY = "cg:session"; // { token, username, expires }, see auth.js
export const FINDS_KEY = "cg:finds";     // { count, last: { [categorySlug]: time } }, see finds.js

export const COMPARE_LIMIT = 3;

const EVENT = "cg-storage";
const cache = new Map(); // key -> { raw, value }

function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  let raw = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return fallback;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value = fallback;
  if (raw) {
    try {
      value = JSON.parse(raw);
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeStore(key, value) {
  try {
    if (value === undefined || value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: profile features degrade silently */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

export function readStore(key, fallback) {
  return read(key, fallback);
}

function subscribe(callback) {
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage); // other tabs
  window.addEventListener(EVENT, onStorage);     // this tab
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, onStorage);
  };
}

/** Subscribe a component to one localStorage key. Server render uses `fallback`. */
export function useStore(key, fallback) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback
  );
  const set = useCallback(
    (next) => {
      const current = read(key, fallback);
      writeStore(key, typeof next === "function" ? next(current) : next);
    },
    [key, fallback]
  );
  return [value, set];
}

/** True after hydration; lets UI avoid flashing empty states for stored data. */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

// Stable empty defaults (a new [] each render would break snapshot caching).
export const EMPTY_LIST = Object.freeze([]);
export const EMPTY_OBJ = Object.freeze({});

export function clearProfile() {
  Object.values(KEYS).forEach((k) => writeStore(k, null));
}
