"use client";

import { useCallback } from "react";
import { COMPARE_LIMIT, EMPTY_LIST, EMPTY_OBJ, KEYS, SETTINGS_KEY, readStore, useStore, writeStore } from "./storage";
import { getCategory } from "./categories";
import { logActivity } from "./activity";
import { toast } from "@/components/ui/Toaster";

// Only the fields needed to render a product again are stored.
function snapshot(p) {
  const { uid, category, name, title, shortTitle, hasName, brand, link, attributes } = p;
  return { uid, category, name, title, shortTitle: shortTitle || title, hasName, brand, link, attributes };
}

export function useShortlist() {
  const [list, setList] = useStore(KEYS.shortlist, EMPTY_LIST);
  const isSaved = useCallback((uid) => list.some((p) => p.uid === uid), [list]);
  const toggle = useCallback(
    (product) => {
      const exists = readStore(KEYS.shortlist, EMPTY_LIST).some((p) => p.uid === product.uid);
      setList((cur) =>
        exists
          ? cur.filter((p) => p.uid !== product.uid)
          : [{ ...snapshot(product), savedAt: Date.now() }, ...cur]
      );
      logActivity("save", { product: product.shortTitle || product.title, category: product.category, outcome: exists ? "removed" : "added" });
      toast(exists ? "Removed from your shortlist" : "Saved to your shortlist", {
        href: exists ? undefined : "/profile#shortlist",
        actionLabel: exists ? undefined : "View",
      });
    },
    [setList]
  );
  const remove = useCallback(
    (uid) => setList((cur) => cur.filter((p) => p.uid !== uid)),
    [setList]
  );
  return { list, isSaved, toggle, remove };
}

export function useCompare() {
  const [items, setItems] = useStore(KEYS.compare, EMPTY_LIST);
  const inCompare = useCallback((uid) => items.some((p) => p.uid === uid), [items]);

  const toggle = useCallback(
    (product) => {
      const cur = readStore(KEYS.compare, EMPTY_LIST);
      const log = (outcome) => logActivity("compare", { product: product.shortTitle || product.title, category: product.category, outcome });
      if (cur.some((p) => p.uid === product.uid)) {
        writeStore(KEYS.compare, cur.filter((p) => p.uid !== product.uid));
        log("removed");
        return;
      }
      // Comparisons only make sense within one category.
      if (cur.length && cur[0].category !== product.category) {
        writeStore(KEYS.compare, [snapshot(product)]);
        log("added");
        toast(
          `Started a new comparison for ${getCategory(product.category)?.plural ?? "this category"}. Products from different categories can't be compared side by side.`
        );
        return;
      }
      if (cur.length >= COMPARE_LIMIT) {
        toast(`You can compare up to ${COMPARE_LIMIT} products. Remove one to add another.`, {
          tone: "warn",
        });
        return;
      }
      writeStore(KEYS.compare, [...cur, snapshot(product)]);
      log("added");
    },
    []
  );

  const remove = useCallback(
    (uid) => setItems((cur) => cur.filter((p) => p.uid !== uid)),
    [setItems]
  );
  const clear = useCallback(() => setItems(null), [setItems]);
  const replace = useCallback((products) => setItems(products.map(snapshot)), [setItems]);

  return { items, inCompare, toggle, remove, clear, replace };
}

export function useSavedComparisons() {
  const [list, setList] = useStore(KEYS.comparisons, EMPTY_LIST);
  const save = useCallback(
    (products) => {
      const id = products.map((p) => p.uid).sort().join("|");
      const exists = readStore(KEYS.comparisons, EMPTY_LIST).some((c) => c.id === id);
      if (exists) {
        toast("This comparison is already saved", { href: "/profile#comparisons", actionLabel: "View" });
        return;
      }
      setList((cur) => [
        { id, category: products[0].category, products: products.map(snapshot), savedAt: Date.now() },
        ...cur,
      ]);
      toast("Comparison saved to your profile", { href: "/profile#comparisons", actionLabel: "View" });
    },
    [setList]
  );
  const remove = useCallback((id) => setList((cur) => cur.filter((c) => c.id !== id)), [setList]);
  return { list, save, remove };
}

/** Saved Glider answers, per category. Used to pre-fill and re-run Discover. */
export function useSavedAnswers() {
  const [all, setAll] = useStore(KEYS.answers, EMPTY_OBJ);
  const save = useCallback(
    (categorySlug, answers) =>
      setAll((cur) => ({ ...cur, [categorySlug]: { answers, updatedAt: Date.now() } })),
    [setAll]
  );
  const remove = useCallback(
    (categorySlug) =>
      setAll((cur) => {
        const next = { ...cur };
        delete next[categorySlug];
        return next;
      }),
    [setAll]
  );
  return { all, save, remove };
}

/** Who is using the profile. Replace with the signed-in user once login is added. */
export function useAccount() {
  const [account, setAccount] = useStore(KEYS.account, EMPTY_OBJ);
  return { account, setAccount };
}

/** "About you" answers. Choosing the same answer again clears it. */
export function useAbout() {
  const [about, setAbout] = useStore(KEYS.about, EMPTY_OBJ);
  const choose = useCallback(
    (key, value) =>
      setAbout((cur) => {
        const next = { ...cur };
        if (next[key] === value) delete next[key];
        else next[key] = value;
        return next;
      }),
    [setAbout]
  );
  return { about, choose };
}

/** Things the person already owns, newest first. */
export function useOwned() {
  const [list, setList] = useStore(KEYS.owned, EMPTY_LIST);
  const add = useCallback((item) => setList((cur) => [{ ...item, id: crypto.randomUUID() }, ...cur]), [setList]);
  const remove = useCallback((id) => setList((cur) => cur.filter((i) => i.id !== id)), [setList]);
  return { list, add, remove };
}

export function useSettings() {
  const [settings, setSettings] = useStore(SETTINGS_KEY, EMPTY_OBJ);
  const set = useCallback((key, value) => setSettings((cur) => ({ ...cur, [key]: value })), [setSettings]);
  return { settings, set };
}
