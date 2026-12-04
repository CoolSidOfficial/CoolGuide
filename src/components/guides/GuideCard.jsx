import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function GuideCard({ guide }) {
  return (
    <Link href={`/buying-guide/${guide.slug}`} className="card card-interactive group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[8/5] bg-elevated">
        <Image src={guide.image} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        {guide.category && <span className="chip w-fit">{guide.category.label}</span>}
        <h3 className="mt-3 font-semibold leading-snug tracking-tight text-fg">{guide.title}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{guide.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
          Read guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
