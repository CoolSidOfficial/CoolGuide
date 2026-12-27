"use client";

import { FORUM_API } from "./site";
import { SESSION_KEY, useStore, writeStore } from "./storage";

// One CoolGuide account for every site: accounts live in forums-backend.
async function post(path, body) {
  let res;
  try {
    res = await fetch(`${FORUM_API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error("We couldn't reach the sign-in service. Please try again in a moment.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(typeof data?.message === "string" ? data.message : `Sign-in failed (${res.status}).`);
  return data;
}

function expiry(token) {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000;
  } catch {
    return 0;
  }
}

function start({ token, user }) {
  writeStore(SESSION_KEY, { token, username: user?.username ?? "", expires: expiry(token) });
}

export const login = async (username, password) => start(await post("/auth/login", { username, password }));
export const loginWithGoogle = async (credential) => start(await post("/auth/google", { credential }));
export const signup = (username, email, password) => post("/auth/signup", { username, email, password });
export function logout() {
  window.google?.accounts?.id?.disableAutoSelect?.();
  writeStore(SESSION_KEY, null);
}

/** { token, username, expires } while signed in, otherwise null. */
export function useSession() {
  const [session] = useStore(SESSION_KEY, null);
  return session?.expires > Date.now() ? session : null;
}
