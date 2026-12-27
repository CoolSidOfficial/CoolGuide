"use client";

import { useEffect, useRef, useState } from "react";
import { loginWithGoogle } from "@/lib/auth";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

let script;
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve();
  script ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = resolve;
    s.onerror = () => { script = null; reject(new Error("load")); };
    document.head.appendChild(s);
  });
  return script;
}

/** Renders nothing until NEXT_PUBLIC_GOOGLE_CLIENT_ID is set. */
export default function GoogleButton({ onSuccess, onError }) {
  const ref = useRef(null);
  const cb = useRef({ onSuccess, onError });
  const [failed, setFailed] = useState(false);
  useEffect(() => { cb.current = { onSuccess, onError }; });

  useEffect(() => {
    if (!CLIENT_ID) return;
    let live = true;
    loadGoogle().then(() => {
      if (!live || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        ux_mode: "popup",
        callback: ({ credential }) =>
          loginWithGoogle(credential).then(() => cb.current.onSuccess?.(), (err) => cb.current.onError?.(err.message)),
      });
      const width = Math.min(400, Math.max(220, Math.round(ref.current.offsetWidth)));
      window.google.accounts.id.renderButton(ref.current, { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", width });
    }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);

  if (!CLIENT_ID) return null;
  return (
    <div className="mb-6">
      <div ref={ref} className="flex min-h-11 justify-center [color-scheme:light]" />
      {failed && <p className="text-center text-xs text-subtle">Google sign-in couldn&apos;t load. Use your username instead.</p>}
      <p className="mt-4 text-center text-xs text-subtle">or</p>
    </div>
  );
}
