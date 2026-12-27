"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, Sparkles, Square } from "lucide-react";
import AuthForm from "@/components/auth/AuthForm";
import { useSession } from "@/lib/auth";

let ready; // asked once per page load

/** Hidden until the site has its AI key, so nobody meets a box that can't answer. */
function useReady() {
  const [on, setOn] = useState(null);
  useEffect(() => {
    let live = true;
    ready ??= fetch("/api/ask").then((r) => r.json()).then((d) => d.ready === true).catch(() => { ready = undefined; return false; });
    ready.then((v) => live && setOn(v));
    return () => { live = false; };
  }, []);
  return on;
}

/** Reads the reply line by line: { text } pieces, then { done } or { error }. */
async function readReply(res, onText) {
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) throw new Error("The answer was cut off. Please try again.");
    const lines = (rest + value).split("\n");
    rest = lines.pop();
    for (const line of lines.filter(Boolean)) {
      const part = JSON.parse(line);
      if (part.error) throw new Error(part.error);
      if (part.done) return;
      onText(part.text);
    }
  }
}

export default function AskGuide({ title, intro, suggestions, facts, shares, whenOff }) {
  const on = useReady();
  const session = useSession();
  const [chat, setChat] = useState([]); // { role, content }[]
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState(null); // text so far, or null when idle
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);
  const stop = useRef(null);
  useEffect(() => () => stop.current?.abort(), []);

  if (!on) return on === false && whenOff ? <p className="card p-5 text-muted">{whenOff}</p> : null;

  async function ask(question) {
    const text = question.trim();
    if (!text || answer !== null) return;
    const ctrl = new AbortController();
    stop.current = ctrl;
    const next = [...chat, { role: "user", content: text }];
    let reply = "";
    setChat(next);
    setDraft("");
    setError("");
    setAnswer("");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ facts, messages: next.slice(-11) }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || "Something went wrong. Please try again.");
      await readReply(res, (piece) => { reply += piece; setAnswer(reply); });
      setChat([...next, { role: "assistant", content: reply }]);
    } catch (err) {
      if (ctrl.signal.aborted && reply) setChat([...next, { role: "assistant", content: reply }]);
      else {
        // Put the question back so it can be sent again.
        setChat(chat);
        setDraft(text);
        if (!ctrl.signal.aborted) setError(err instanceof TypeError ? "We couldn't connect. Please try again." : err.message);
      }
    } finally {
      setAnswer(null);
    }
  }

  return (
    <section className="card p-5 sm:p-7" aria-label={title || "Ask CoolGuide"}>
      {title && <h2 className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight"><Sparkles className="h-5 w-5 text-accent" aria-hidden /> {title}</h2>}
      {intro && <p className="mt-2 text-muted">{intro}</p>}

      {!session ? (
        <div className="mt-5">
          {joining ? <div className="mx-auto max-w-md"><AuthForm onSuccess={() => setJoining(false)} /></div> : (
            <button type="button" className="btn btn-primary" onClick={() => setJoining(true)}>Log in to ask, it&apos;s free</button>
          )}
        </div>
      ) : (
        <>
          {(chat.length > 0 || answer !== null) && (
            <ol className="mt-5 space-y-4">
              {[...chat, ...(answer !== null ? [{ role: "assistant", content: answer, busy: true }] : [])].map((m, i) => (
                <li key={i} aria-busy={m.busy || undefined} className={m.role === "user" ? "ml-auto w-fit max-w-[85%] whitespace-pre-line break-words rounded-2xl bg-accent px-4 py-2.5 text-accent-ink" : "max-w-prose whitespace-pre-line break-words leading-relaxed text-fg"}>
                  <span className="sr-only">{m.role === "user" ? "You: " : "CoolGuide: "}</span>
                  {m.content || <span className="text-subtle">Thinking…</span>}
                </li>
              ))}
            </ol>
          )}
          <p className="sr-only" role="status">{answer !== null ? "Answering" : chat.length ? "Answer ready" : ""}</p>
          {!chat.length && (
            <div className="mt-5 flex flex-wrap gap-2">
              {suggestions.map((s) => <button key={s} type="button" className="chip hover:bg-line/[0.08]" onClick={() => ask(s)}>{s}</button>)}
            </div>
          )}
          {error && <p role="alert" className="mt-4 text-sm text-warn">{error}</p>}
          <form className="mt-5 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
            <label className="min-w-0 flex-1">
              <span className="sr-only">Your question</span>
              <textarea
                rows={2}
                maxLength={1000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(draft); } }}
                placeholder="Type your question"
                className="block w-full resize-none rounded-2xl border border-line/[0.15] bg-canvas px-4 py-3 text-fg placeholder:text-subtle"
              />
            </label>
            {answer !== null
              ? <button type="button" className="btn btn-secondary" onClick={() => stop.current?.abort()}><Square className="h-4 w-4" aria-hidden /> Stop</button>
              : <button type="submit" className="btn btn-primary" disabled={!draft.trim()}><ArrowUp className="h-4 w-4" aria-hidden /> Ask</button>}
          </form>
        </>
      )}
      <p className="mt-4 text-sm text-subtle">
        Answers come from an AI and can be wrong, so check the shop&apos;s page before you buy. When you ask, we send Claude, made by Anthropic, your question, {shares}. <Link href="/privacy" className="underline underline-offset-4">Privacy</Link>
      </p>
    </section>
  );
}
