"use client";

import { useState } from "react";
import { login, signup } from "@/lib/auth";
import GoogleButton from "./GoogleButton";

const USERNAME = /^[a-z0-9_.-]{3,30}$/i; // same rules as forums-backend
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function problem(joining, { username, email, password }) {
  if (!joining) return username && password ? "" : "Enter your username or email, and your password.";
  if (!USERNAME.test(username)) return "Pick a username of 3 to 30 characters: letters, numbers, dot, dash or underscore.";
  if (!EMAIL.test(email)) return "Enter a valid email address.";
  return password.length < 8 ? "Use at least 8 characters for your password." : "";
}

/** Log in or create an account, in place. The page keeps whatever it was showing. */
export default function AuthForm({ onSuccess }) {
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values = {
      username: String(form.get("username") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    };
    const wrong = problem(joining, values);
    if (wrong) return setError(wrong);
    setBusy(true);
    setError("");
    let created = false;
    try {
      if (joining) {
        await signup(values.username, values.email, values.password);
        created = true;
      }
      await login(values.username, values.password);
      onSuccess?.();
    } catch (err) {
      if (created) setJoining(false);
      setError(created ? `Your account is ready, but we couldn't log you in. ${err.message}` : err.message);
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-sm text-left">
      {error && <p role="alert" className="mb-5 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-fg">{error}</p>}
      <GoogleButton onSuccess={onSuccess} onError={setError} />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <label className="block text-sm font-medium text-fg">
          {joining ? "Username" : "Username or email"}
          <input name="username" className="input mt-1.5" autoComplete="username" autoCapitalize="none" spellCheck={false} />
        </label>
        {joining && (
          <label className="block text-sm font-medium text-fg">
            Email
            <input name="email" type="email" className="input mt-1.5" autoComplete="email" />
          </label>
        )}
        <label className="block text-sm font-medium text-fg">
          Password
          <input name="password" type="password" className="input mt-1.5" autoComplete={joining ? "new-password" : "current-password"} />
        </label>
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "One moment…" : joining ? "Create account" : "Log in"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {joining ? "Already have an account?" : "New here?"}{" "}
        <button type="button" className="font-medium text-accent underline underline-offset-4" onClick={() => { setJoining(!joining); setError(""); }}>
          {joining ? "Log in" : "Create a free account"}
        </button>
      </p>
      <p className="mt-3 text-center text-xs text-subtle">The same account works on the CoolGuide forum.</p>
    </div>
  );
}
