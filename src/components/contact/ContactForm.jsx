"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Mail, Send } from "lucide-react";
import { API_BASE, SITE } from "@/lib/site";

const EMPTY = { name: "", email: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const mailto = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(
    `CoolGuide enquiry from ${form.name || "a visitor"}`
  )}&body=${encodeURIComponent(form.message)}`;

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("sent");
      setForm(EMPTY);
    } catch {
      // Keep what the user typed so nothing is lost.
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="card flex flex-col items-center p-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-accent" aria-hidden />
        <h2 className="mt-4 text-lg font-semibold text-fg">Message sent</h2>
        <p className="mt-2 text-sm text-muted">Thanks for getting in touch — we&apos;ll reply by email.</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-secondary mt-6">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-fg">
            Name
          </label>
          <input id="name" name="name" autoComplete="name" required value={form.name} onChange={onChange} className="input" />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-fg">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={onChange}
            className="input"
          />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-fg">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          value={form.message}
          onChange={onChange}
          className="input resize-y"
          placeholder="Questions, feedback, a product you'd like us to cover…"
        />
      </div>

      {status === "error" && (
        <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-fg">
          We couldn&apos;t send your message through the form right now. Your text is still here —{" "}
          <a href={mailto} className="font-medium text-accent underline underline-offset-4">
            send it by email instead
          </a>
          .
        </div>
      )}

      <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <a href={`mailto:${SITE.contactEmail}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
          <Mail className="h-4 w-4" aria-hidden /> {SITE.contactEmail}
        </a>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary">
          {status === "sending" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden /> Send message
            </>
          )}
        </button>
      </div>
    </form>
  );
}
