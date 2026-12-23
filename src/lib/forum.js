"use client";

import { useCallback, useEffect, useState } from "react";
import { EXTERNAL, FORUM_API } from "./site";

// Public, read-only forum data. Once sign-in is added, send the token here and
// use the signed-in user's name instead of the one typed on the profile page.
async function get(path) {
  const res = await fetch(`${FORUM_API}${path}`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Forum returned ${res.status}`);
  return res.json();
}

const userPath = (username, what) => `/api/users/${encodeURIComponent(username)}/${what}`;

export const USERNAME = /^[a-z0-9_.-]{3,30}$/; // same rule as forums-backend

export async function isUsernameFree(username) {
  const data = await get(userPath(username, "available"));
  if (typeof data?.available !== "boolean") throw new Error("Unexpected reply");
  return data.available;
}

export const postHref = (post) =>
  `${EXTERNAL.forum}posts/${encodeURIComponent(post.category)}/${post._id}`;

/** kind: "posts" | "comments". */
export function useForumList(username, kind) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const key = `${username}/${kind}/${attempt}`;

  useEffect(() => {
    let live = true;
    get(userPath(username, kind))
      .then((items) => {
        if (!Array.isArray(items)) throw new Error("Unexpected reply");
        if (live) setResult({ key, items });
      })
      .catch(() => live && setResult({ key, error: true }));
    return () => {
      live = false;
    };
  }, [username, kind, key]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const done = result?.key === key;
  return { loading: !done, items: done ? result.items : undefined, error: done && !!result.error, retry };
}
