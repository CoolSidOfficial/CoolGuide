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
import { getCategory, shortLabel } from "@/lib/categories";
import { GUIDES } from "@/lib/guides";
import { fetchRecommendations, matchAgainst } from "@/lib/recommender";
import { questionsFor, sanitizeAnswers } from "@/lib/schema";
import { askedOnly, impliedBy, impliedKeys, plainAnswer, toPlainQuestions } from "@/lib/plain";
import { logActivity } from "@/lib/activity";
import { useCompare, useSavedAnswers } from "@/lib/profile";
import { useSession } from "@/lib/auth";
import { FREE_FINDS, needsLogin, recordFind } from "@/lib/finds";
import { COMPARE_LIMIT, EMPTY_OBJ, FINDS_KEY, useHydrated, useStore } from "@/lib/storage";
import { resultFacts } from "@/lib/ask";
import AskGuide from "@/components/ask/AskGuide";
import AuthForm from "@/components/auth/AuthForm";
import ProductCard, { ProductCardSkeleton } from "@/components/product/ProductCard";
import StatePanel from "@/components/ui/StatePanel";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import TopPick from "./TopPick";

// Below this share of a person's answers we don't call a product "our pick".
const GOOD_FIT = 0.6;

export default function GliderFlow({ slug }) {
  const category = getCategory(slug);
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const { all: savedAll, save: saveAnswers } = useSavedAnswers();
  const { replace: replaceCompare } = useCompare();
  const session = useSession();
  const [finds, setFinds] = useStore(FINDS_KEY, EMPTY_OBJ);
  const locked = !session && needsLogin(finds, slug);

  // Allowed answers come from the shared recommender schema; lib/plain words them for people.
  const questions = useMemo(() => toPlainQuestions(slug, questionsFor(slug)), [slug]);
  const byKey = useMemo(() => Object.fromEntries(questions.map((q) => [q.key, q])), [questions]);
  const keys = useMemo(() => questions.map((q) => q.key), [questions]);
  const implied = useMemo(() => new Set(keys.flatMap((k) => impliedKeys(slug, k))), [keys, slug]);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("questions"); // questions | results
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [results, setResults] = useState([]);
  const [meta, setMeta] = useState({});
  const [error, setError] = useState("");
  const [prefilled, setPrefilled] = useState(false);
  const headingRef = useRef(null);
  const abortRef = useRef(null);
  const took = useRef(0); // how long the recommender took, for the activity log
  const advancing = useRef(false);

  const saved = savedAll[slug];
  const savedMatches =
    saved && JSON.stringify(saved.answers) === JSON.stringify(answers) && Object.keys(answers).length > 0;

  // ?use=saved → load saved answers (and go to results unless editing).
  useEffect(() => {
    if (!hydrated || prefilled) return;
    setPrefilled(true);
    if (searchParams.get("use") === "saved" && saved?.answers) {
      // Answers saved before an option was renamed are dropped rather than sent.
      setAnswers(askedOnly(slug, sanitizeAnswers(slug, saved.answers)));
      if (searchParams.get("edit") === "1") setStep(0);
      else setPhase("results");
    }
  }, [hydrated, prefilled, searchParams, saved, slug]);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStatus("loading");
    setError("");
    const started = performance.now();
    try {
      const { products, meta: info } = await fetchRecommendations(slug, answers, { signal: ctrl.signal });
      took.current = performance.now() - started;
      setResults(products);
      setMeta(info);
      setStatus("done");
    } catch (err) {
      if (err?.name === "AbortError") return;
      took.current = performance.now() - started;
      setError(err?.message || "Something went wrong.");
      setStatus("error");
    }
  }, [slug, answers]);

  useEffect(() => {
    if (phase === "results" && !locked) load();
    return () => abortRef.current?.abort();
  }, [phase, load, locked]);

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

  // Removing an answer also removes anything worked out from it.
  const withoutAnswer = (a, key) => {
    const n = { ...a };
    for (const k of [key, ...impliedKeys(slug, key)]) delete n[k];
    return n;
  };

  const choose = (value) => {
    if (advancing.current) return; // ignore double-clicks during the transition
    advancing.current = true;
    const key = keys[step];
    logActivity("answer", { category: slug, question: byKey[key].question, answer: plainAnswer(slug, key, value).label, step: step + 1, outcome: "answered" });
    setAnswers((a) => ({ ...withoutAnswer(a, key), [key]: value, ...impliedBy(slug, key, value) }));
    // brief delay so the selection is visible before advancing
    setTimeout(() => {
      advancing.current = false;
      next();
    }, 160);
  };

  const skip = () => {
    const key = keys[step];
    logActivity("answer", { category: slug, question: byKey[key].question, step: step + 1, outcome: "skipped" });
    setAnswers((a) => withoutAnswer(a, key));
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

  const answeredCount = keys.filter((k) => answers[k]).length;

  // "Closest match" only when one product strictly leads on the recommender's score.
  const closestUid = useMemo(() => {
    if (!results.length || !answeredCount) return null;
    const scored = results.map((p) => ({ uid: p.uid, s: matchAgainst(p, answers).score }));
    const top = Math.max(...scored.map((x) => x.s));
    const leaders = scored.filter((x) => x.s === top);
    return top > 0 && leaders.length === 1 ? leaders[0].uid : null;
  }, [results, answers, answeredCount]);

  // A clear leader is only "our pick" if it fits well overall and suits the main
  // thing the person asked for (the first question they answered).
  const pick = useMemo(() => {
    const product = results.find((p) => p.uid === closestUid);
    if (!product) return null;
    const match = matchAgainst(product, answers);
    const main = match.checked.find((c) => c.question === keys.find((k) => answers[k]));
    return match.score >= GOOD_FIT && (!main || main.matched || main.partial) ? { product, match } : null;
  }, [results, closestUid, answers, keys]);

  // Say so when even the best result is a weak fit.
  const weak = useMemo(() => {
    if (!results.length || !answeredCount || pick) return false;
    const mainKey = keys.find((k) => answers[k]);
    return results.every((p) => {
      const m = matchAgainst(p, answers);
      const main = m.checked.find((c) => c.question === mainKey);
      return m.total > 0 && (m.score < GOOD_FIT || (main && !main.matched && !main.partial));
    });
  }, [results, answers, answeredCount, pick, keys]);
  // Log each finished search once, so the team can see what we can't answer yet.
  const logged = useRef(null);
  useEffect(() => {
    if (status !== "done" && status !== "error") {
      logged.current = null;
      return;
    }
    if (logged.current) return;
    logged.current = true;
    // Only a useful answer uses up a free find.
    if (!session && status === "done" && results.length && !weak) setFinds((f) => recordFind(f, slug));
    const outcome = status === "error" ? "error" : !results.length ? "empty" : pick ? "pick" : weak ? "weak" : "options";
    logActivity("search", { category: slug, outcome, product: pick?.product.shortTitle, answers, results: results.map((p) => p.shortTitle), ms: took.current, message: error || undefined });
  }, [status, results, pick, weak, slug, answers, error, session, setFinds]);
  const others = pick ? results.filter((p) => p !== pick.product) : results;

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

  // ── Free finds used up: log in here, and the answers stay put ─────────────
  if (phase === "results" && locked) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <h1 ref={headingRef} tabIndex={-1} className="h-section focus:outline-none">Log in to see your {category.singular}</h1>
        <p className="lead mb-8 mt-3">You&apos;ve used your {FREE_FINDS} finds without an account. Log in and carry on for free. We&apos;ve kept your answers.</p>
        <AuthForm />
        <button type="button" onClick={() => editQuestion(keys[0])} className="btn btn-ghost mt-6">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to the questions
        </button>
      </div>
    );
  }

  // ── Results ───────────────────────────────────────────────────────────────
  if (phase === "results") {
    return (
      <div>
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 ref={headingRef} tabIndex={-1} className="h-section focus:outline-none">
              {status !== "done" ? `Finding your ${category.singular}` : pick ? "We found one that fits" : weak ? "Nothing fits you perfectly yet" : results.length ? "These could suit you" : `Finding your ${category.singular}`}
            </h1>
            <p className="lead mt-3">
              {weak
                ? `Our list of ${category.plural} is still growing. These are the closest we have, so check what doesn't match.`
                : "Based only on what you told us. No brand paid to be here."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => editQuestion(keys[0])} className="btn btn-secondary">
              <SlidersHorizontal className="h-4 w-4" aria-hidden /> Change answers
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
          <span className="mr-1 text-sm text-subtle">You told us</span>
          {answeredCount ? (
            keys
              .filter((k) => answers[k])
              .map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => editQuestion(k)}
                  className="chip chip-accent hover:bg-accent/15"
                  title={`Change your answer: ${byKey[k].question}`}
                >
                  <span className="sr-only">{byKey[k].question} </span>{plainAnswer(slug, k, answers[k]).label}
                </button>
              ))
          ) : (
            <span className="text-sm text-muted">Nothing yet, so these are general suggestions.</span>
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
              title={meta.notice ? `No ${category.plural} in this budget yet` : "No products match these answers yet"}
              description={
                meta.notice
                  ? `${meta.notice} Try a higher budget, or skip the budget question.`
                  : "Try skipping a question or two — fewer constraints usually means more matches."
              }
            >
              <button type="button" onClick={() => editQuestion(keys[0])} className="btn btn-primary">
                Refine answers
              </button>
            </StatePanel>
          )}

          {status === "done" && results.length > 0 && (
            <>
              {weak && (
                <div role="note" className="mb-6 flex items-start gap-3 rounded-2xl border border-warn/30 bg-warn/10 p-4 text-sm text-fg">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden />
                  <p>
                    We&apos;d rather say so than push the wrong {category.singular}. You can{" "}
                    <button type="button" onClick={() => editQuestion(keys[0])} className="font-medium text-accent underline underline-offset-4">
                      change or skip an answer
                    </button>{" "}
                    to see more.
                  </p>
                </div>
              )}
              {pick && <TopPick product={pick.product} match={pick.match} implied={implied} category={category} />}
              {pick && others.length > 0 && <h2 className="mb-5 mt-12 font-display text-2xl font-semibold tracking-tight">Also worth a look</h2>}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((p) => (
                  <ProductCard key={p.uid} product={p} answers={answers} label={p.uid === closestUid ? "Closest match" : undefined} />
                ))}
              </div>

              <div className="mt-12">
                <AskGuide
                  key={results.map((p) => p.uid).join()}
                  title="Ask why"
                  intro="Not sure about these? Ask why they were chosen, or what the details mean for you."
                  suggestions={[pick ? "Why this one and not the others?" : "Why these options only?", "What might I regret about it?", "Explain the main differences simply."]}
                  facts={resultFacts({ slug, answers, results, pick: pick?.product, weak })}
                  shares="your answers and the products above"
                />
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
  const { question, why, choices } = byKey[key];
  const pct = Math.round((step / keys.length) * 100);

  return (
    <div>
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3">
          <CategoryTile icon={category.icon} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                Question {step + 1} of {keys.length}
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

        {locked && (
          <p role="note" className="mt-6 rounded-2xl border border-line/[0.1] bg-surface p-4 text-sm text-muted">
            You&apos;ve used your {FREE_FINDS} finds without an account. You&apos;ll need to log in, for free, to see these results.
          </p>
        )}

        <fieldset key={key} className="mt-10 animate-fade-up">
          <legend className="w-full">
            <h1 ref={headingRef} tabIndex={-1} className="h-section focus:outline-none">
              {question}
            </h1>
          </legend>
          <p className="mt-2 text-sm text-muted">{why && <>{why} </>}Skip it if you&apos;re not sure.</p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {choices.map(({ value, label, note }) => {
              const selected = answers[key] === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => choose(value)}
                  aria-pressed={selected}
                  className={`flex min-h-[4.5rem] items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left text-base transition-colors ${
                    selected
                      ? "border-accent/60 bg-accent/10 text-fg"
                      : "border-line/[0.1] bg-surface text-fg/90 hover:border-line/[0.2] hover:bg-elevated"
                  }`}
                >
                  <span>
                    <span className="block font-medium">{label}</span>
                    {note && <span className="mt-0.5 block text-sm text-muted">{note}</span>}
                  </span>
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
