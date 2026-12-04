"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  GitCompareArrows,
  RotateCcw,
  Save,
  SlidersHorizontal,
  SkipForward,
} from "lucide-react";
import filterOptions from "@/app/category/[category]/filterOptions";
import { getCategory, shortLabel } from "@/lib/categories";
import { GUIDES } from "@/lib/guides";
import { fetchRecommendations, matchAgainst, prettifyKey } from "@/lib/recommender";
import { useCompare, useSavedAnswers } from "@/lib/profile";
import { COMPARE_LIMIT, useHydrated } from "@/lib/storage";
import ProductCard, { ProductCardSkeleton } from "@/components/product/ProductCard";
import StatePanel from "@/components/ui/StatePanel";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import GliderStepper from "./GliderStepper";

// Friendlier phrasing for the question keys used in filterOptions. Keys not
// listed fall back to their prettified label.
const QUESTION_COPY = {
  "budget-range": "What's your budget?",
  "usage type": "What will you mainly use it for?",
  "use case": "What will you mainly use it for?",
  "performance level": "How much performance do you need?",
  "battery life needed": "How much battery life do you need?",
  "battery life": "How much battery life do you need?",
  "screen preference": "What screen size suits you?",
  "screen size": "What screen size suits you?",
  "brand preference": "Any brand preference?",
  "machine-brand": "Any brand preference?",
  warranty: "How much warranty do you want?",
  portability: "How portable should it be?",
  "storage type": "Which storage type do you prefer?",
  type: "Which type are you looking for?",
  "family size": "How many people is it for?",
  "room size": "How big is the room?",
  "by-size": "How big is the room?",
  "by-concern": "What's your main air-quality concern?",
  "noise-level": "How quiet does it need to be?",
  "noise cancellation": "Do you want noise cancellation?",
  "sound preference": "What sound do you prefer?",
  "water resistance": "How water-resistant should it be?",
  "energy rating": "Which energy rating do you want?",
  "display type": "Which display type do you prefer?",
  "smart features": "Which smart features do you need?",
  "camera quality": "What camera quality do you need?",
  "flight time": "How long should it fly per charge?",
  range: "How much range do you need?",
  capacity: "How much capacity do you need?",
  ports: "How many ports do you need?",
  "fast charging": "Do you need fast charging?",
  functionality: "What should it do?",
  color: "Colour or black & white?",
  "freezer type": "Which freezer layout do you prefer?",
  "machine-size": "What size of machine suits your space?",
};

function questionFor(key) {
  return QUESTION_COPY[key.toLowerCase()] ?? `${prettifyKey(key)}?`;
}

export default function GliderFlow({ slug }) {
  const category = getCategory(slug);
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const { all: savedAll, save: saveAnswers } = useSavedAnswers();
  const { replace: replaceCompare } = useCompare();

  const options = filterOptions[slug]?.options ?? {};
  const keys = Object.keys(options);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("questions"); // questions | results
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [prefilled, setPrefilled] = useState(false);
  const headingRef = useRef(null);
  const abortRef = useRef(null);
  const advancing = useRef(false);

  const saved = savedAll[slug];
  const savedMatches =
    saved && JSON.stringify(saved.answers) === JSON.stringify(answers) && Object.keys(answers).length > 0;

  // ?use=saved → load saved answers (and go to results unless editing).
  useEffect(() => {
    if (!hydrated || prefilled) return;
    setPrefilled(true);
    if (searchParams.get("use") === "saved" && saved?.answers) {
      setAnswers(saved.answers);
      if (searchParams.get("edit") === "1") setStep(0);
      else setPhase("results");
    }
  }, [hydrated, prefilled, searchParams, saved]);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStatus("loading");
    setError("");
    try {
      const list = await fetchRecommendations(slug, answers, { signal: ctrl.signal });
      setResults(list);
      setStatus("done");
    } catch (err) {
      if (err?.name === "AbortError") return;
      setError(err?.message || "Something went wrong.");
      setStatus("error");
    }
  }, [slug, answers]);

  useEffect(() => {
    if (phase === "results") load();
    return () => abortRef.current?.abort();
  }, [phase, load]);

  // Move focus to the new heading on each step for keyboard / screen-reader users.
  useEffect(() => {
    if (prefilled) headingRef.current?.focus({ preventScroll: true });
  }, [step, phase, prefilled]);

  const goResults = () => {
    setPhase("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    if (step + 1 >= keys.length) goResults();
    else setStep((s) => s + 1);
  };

  const choose = (value) => {
    if (advancing.current) return; // ignore double-clicks during the transition
    advancing.current = true;
    const key = keys[step];
    setAnswers((a) => ({ ...a, [key]: value }));
    // brief delay so the selection is visible before advancing
    setTimeout(() => {
      advancing.current = false;
      next();
    }, 160);
  };

  const skip = () => {
    const key = keys[step];
    setAnswers((a) => {
      const n = { ...a };
      delete n[key];
      return n;
    });
    next();
  };

  const editQuestion = (key) => {
    setStep(Math.max(0, keys.indexOf(key)));
    setPhase("questions");
    setStatus("idle");
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
    setPhase("questions");
    setStatus("idle");
    router.replace(`/category/${encodeURIComponent(slug)}`, { scroll: false });
  };

  const answeredCount = Object.keys(answers).length;

  // "Closest match" only when one product strictly leads on matched answers.
  const closestUid = useMemo(() => {
    if (!results.length || !answeredCount) return null;
    const scored = results.map((p) => ({ uid: p.uid, m: matchAgainst(p, answers).matched }));
    const top = Math.max(...scored.map((s) => s.m));
    const leaders = scored.filter((s) => s.m === top);
    return top > 0 && leaders.length === 1 ? leaders[0].uid : null;
  }, [results, answers, answeredCount]);

  // Honest notice when no returned product matches any comparable answer.
  const noneMatch = useMemo(() => {
    if (!results.length || !answeredCount) return false;
    const ms = results.map((p) => matchAgainst(p, answers));
    return ms.some((m) => m.total > 0) && ms.every((m) => m.matched === 0);
  }, [results, answers, answeredCount]);

  const guide = GUIDES.find((g) => g.category?.slug === slug);

  if (!keys.length) {
    return (
      <StatePanel tone="error" title="This category isn't available" description="We couldn't load the questions for this category.">
        <Link href="/glider" className="btn btn-primary">
          Choose another category
        </Link>
      </StatePanel>
    );
  }

  // ── Results ───────────────────────────────────────────────────────────────
  if (phase === "results") {
    return (
      <div>
        <GliderStepper current={3} />

        <header className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 ref={headingRef} tabIndex={-1} className="h-section focus:outline-none">
              {status === "done" && results.length
                ? `${results.length} ${results.length === 1 ? "recommendation" : "recommendations"} for your ${category.singular}`
                : `Recommendations for your ${category.singular}`}
            </h1>
            <p className="lead mt-3">
              Products from the CoolGuide catalogue, in the order our recommender returned them. Open
              “Matches” on any card to see how it compares with each of your answers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => editQuestion(keys[0])} className="btn btn-secondary">
              <SlidersHorizontal className="h-4 w-4" aria-hidden /> Refine answers
            </button>
            <button
              type="button"
              onClick={() => saveAnswers(slug, answers)}
              disabled={!answeredCount || savedMatches}
              className={`btn ${savedMatches ? "btn-selected" : "btn-secondary"}`}
            >
              {savedMatches ? <Check className="h-4 w-4" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
              {savedMatches ? "Saved to profile" : saved ? "Update saved answers" : "Save answers"}
            </button>
            <button type="button" onClick={restart} className="btn btn-ghost">
              <RotateCcw className="h-4 w-4" aria-hidden /> Start over
            </button>
          </div>
        </header>

        {/* Answer summary */}
        <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Your answers">
          <span className="mr-1 text-xs font-medium uppercase tracking-[0.12em] text-subtle">Your answers</span>
          {answeredCount ? (
            keys
              .filter((k) => answers[k])
              .map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => editQuestion(k)}
                  className="chip chip-accent hover:bg-accent/15"
                  title={`Change ${prettifyKey(k)}`}
                >
                  <span className="text-accent/70">{prettifyKey(k)}:</span> {answers[k]}
                </button>
              ))
          ) : (
            <span className="text-sm text-muted">None — showing general recommendations.</span>
          )}
        </div>

        <div className="mt-8" aria-live="polite" aria-busy={status === "loading"}>
          {status === "loading" && (
            <>
              <p className="sr-only">Loading recommendations…</p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            </>
          )}

          {status === "error" && (
            <StatePanel tone="error" title="Couldn't load recommendations" description={error}>
              <button type="button" onClick={load} className="btn btn-primary">
                Try again
              </button>
              <button type="button" onClick={() => editQuestion(keys[0])} className="btn btn-secondary">
                Change answers
              </button>
            </StatePanel>
          )}

          {status === "done" && !results.length && (
            <StatePanel
              title="No products match these answers yet"
              description="Try skipping a question or two — fewer constraints usually means more matches."
            >
              <button type="button" onClick={() => editQuestion(keys[0])} className="btn btn-primary">
                Refine answers
              </button>
            </StatePanel>
          )}

          {status === "done" && results.length > 0 && (
            <>
              {noneMatch && (
                <div role="note" className="mb-6 flex items-start gap-3 rounded-xl border border-warn/30 bg-warn/10 p-4 text-sm text-fg">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden />
                  <p>
                    None of these products match your answers exactly — our catalogue may not have a{" "}
                    {category.singular} for this combination yet. These are the closest products the recommender
                    returned. Try{" "}
                    <button type="button" onClick={() => editQuestion(keys[0])} className="font-medium text-accent underline underline-offset-4">
                      changing or skipping an answer
                    </button>
                    .
                  </p>
                </div>
              )}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((p) => (
                  <ProductCard
                    key={p.uid}
                    product={p}
                    answers={answers}
                    label={p.uid === closestUid ? "Closest match" : undefined}
                  />
                ))}
              </div>

              {results.length >= 2 && (
                <div className="card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <GitCompareArrows className="h-5 w-5 shrink-0 text-accent" aria-hidden />
                    <p className="text-sm text-muted">
                      Not sure between these? Compare the top {Math.min(COMPARE_LIMIT, results.length)} side by side.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      replaceCompare(results.slice(0, COMPARE_LIMIT));
                      router.push("/compare");
                    }}
                  >
                    Compare top {Math.min(COMPARE_LIMIT, results.length)} <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {guide && (
          <Link
            href={`/buying-guide/${guide.slug}`}
            className="card card-interactive mt-8 flex items-center gap-4 p-5"
          >
            <BookOpen className="h-5 w-5 shrink-0 text-accent" aria-hidden />
            <span className="flex-1">
              <span className="block text-sm font-semibold text-fg">Read the buying guide for {category.plural}</span>
              <span className="block text-xs text-muted">What to check before you buy — in plain language.</span>
            </span>
            <ArrowRight className="h-4 w-4 text-subtle" aria-hidden />
          </Link>
        )}
      </div>
    );
  }

  // ── Questions ─────────────────────────────────────────────────────────────
  const key = keys[step];
  const values = options[key] ?? [];
  const pct = Math.round((step / keys.length) * 100);
  const phaseIdx = step < Math.ceil(keys.length / 2) ? 1 : 2;

  return (
    <div>
      <GliderStepper current={phaseIdx} />

      <div className="mx-auto mt-10 max-w-3xl">
        <div className="flex items-center gap-3">
          <CategoryTile icon={category.icon} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                Finding your {category.singular} · Question {step + 1} of {keys.length}
              </span>
              <span className="tabular-nums">{pct}%</span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/[0.06]"
              role="progressbar"
              aria-label="Questions answered"
              aria-valuemin={0}
              aria-valuemax={keys.length}
              aria-valuenow={step}
            >
              <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <fieldset key={key} className="mt-10 animate-fade-up">
          <legend className="w-full">
            <h1 ref={headingRef} tabIndex={-1} className="h-section focus:outline-none">
              {questionFor(key)}
            </h1>
          </legend>
          <p className="mt-2 text-sm text-muted">Pick one, or skip if it doesn&apos;t matter to you.</p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {values.map((value) => {
              const selected = answers[key] === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => choose(value)}
                  aria-pressed={selected}
                  className={`flex min-h-[3.5rem] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.95rem] transition-colors ${
                    selected
                      ? "border-accent/60 bg-accent/10 text-fg"
                      : "border-line/[0.1] bg-surface text-fg/90 hover:border-line/[0.2] hover:bg-elevated"
                  }`}
                >
                  <span>{value}</span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected ? "border-accent bg-accent text-accent-ink" : "border-line/[0.2]"
                    }`}
                    aria-hidden
                  >
                    {selected && <Check className="h-3 w-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line/[0.06] pt-6">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn-ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Back
            </button>
          ) : (
            <Link href="/glider" className="btn btn-ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden /> All categories
            </Link>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={skip} className="btn btn-secondary">
              <SkipForward className="h-4 w-4" aria-hidden /> Skip
            </button>
            <button type="button" onClick={goResults} disabled={!answeredCount} className="btn btn-primary">
              See results{answeredCount ? ` (${answeredCount} answered)` : ""}
            </button>
          </div>
        </div>
        {!answeredCount && (
          <p className="mt-3 text-right text-xs text-subtle">Answer at least one question to see results.</p>
        )}
      </div>
    </div>
  );
}
