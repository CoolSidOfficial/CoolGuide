"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { logout, useSession } from "@/lib/auth";
import { useHydrated } from "@/lib/storage";
import AuthForm from "./AuthForm";

export default function LoginView() {
  const router = useRouter();
  const session = useSession();
  if (!useHydrated()) return <div className="skeleton h-72 w-full max-w-sm rounded-card" aria-hidden />;
  if (!session) return <AuthForm onSuccess={() => router.replace("/glider")} />;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="w-full text-muted">You&apos;re logged in{session.username && ` as @${session.username}`}.</p>
      <Link href="/glider" className="btn btn-primary">Find something</Link>
      <button type="button" className="btn btn-secondary" onClick={logout}>Log out</button>
    </div>
  );
}
