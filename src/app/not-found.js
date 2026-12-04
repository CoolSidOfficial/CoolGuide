import Link from "next/link";
import { Compass } from "lucide-react";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="container-page flex flex-1 flex-col items-center justify-center py-24 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-line/[0.1] bg-elevated text-accent">
        <Compass className="h-6 w-6" aria-hidden />
      </span>
      <p className="eyebrow mt-6">404</p>
      <h1 className="h-section mt-3">We couldn&apos;t find that page</h1>
      <p className="lead mt-3 max-w-md">It may have moved, or the link may be mistyped.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Go home
        </Link>
        <Link href="/glider" className="btn btn-secondary">
          Start discovering
        </Link>
      </div>
    </div>
  );
}
