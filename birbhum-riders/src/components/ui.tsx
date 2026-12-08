import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Model } from "@/lib/models";
import { Photo } from "./photo";

export function SectionHeading({
  eyebrow, title, intro, align = "left", as: Tag = "h2",
}: { eyebrow?: string; title: ReactNode; intro?: ReactNode; align?: "left" | "center"; as?: "h1" | "h2" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag className="h-display mt-3 text-[clamp(2.2rem,5.2vw,4rem)] text-bone">{title}</Tag>
      {intro && <p className="mt-5 text-lg leading-relaxed text-ash">{intro}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="grain relative overflow-hidden border-b border-line bg-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,rgba(217,169,60,0.12),transparent_60%)]" aria-hidden />
      <div className="container-x relative py-16 sm:py-24">
        <p className="eyebrow rise">{eyebrow}</p>
        <h1 className="h-display rise-2 mt-4 max-w-4xl text-[clamp(2.8rem,7.5vw,6rem)]">{title}</h1>
        {intro && <p className="rise-3 mt-6 max-w-2xl text-lg leading-relaxed text-ash">{intro}</p>}
        {children && <div className="rise-3 mt-8">{children}</div>}
      </div>
      <div className="road-line road-move opacity-80" aria-hidden />
    </section>
  );
}

export function ModelArt({ model, className = "" }: { model: Model; className?: string }) {
  return (
    <Photo
      src={`/photos/models/${model.slug}.jpg`}
      alt={`${model.name} at the Birbhum Riders showroom`}
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className={className}
      fallback={
        <div className={`relative overflow-hidden bg-[linear-gradient(160deg,#232327_0%,#141416_70%)] ${className}`} aria-hidden>
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_100%,rgba(217,169,60,0.16),transparent_70%)]" />
          <span className="absolute -bottom-[0.14em] -right-[0.04em] font-display text-[clamp(7rem,16vw,11rem)] font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(243,239,231,0.16)]">
            {model.cc}
          </span>
          <span className="absolute left-5 top-5 rounded-full border border-line bg-ink/50 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ash">
            {model.category}
          </span>
        </div>
      }
    />
  );
}

export function ModelCard({ model }: { model: Model }) {
  return (
    <Link
      href={`/motorcycles/${model.slug}`}
      className="group card flex flex-col overflow-hidden transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-brass/50"
    >
      <ModelArt model={model} className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl font-semibold uppercase tracking-wide text-bone">{model.name}</h3>
        <p className="mt-2 line-clamp-2 text-[0.95rem] leading-relaxed text-ash">{model.blurb}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brass">
          View details <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="link-arrow">
      {children} <ArrowUpRight className="size-4" aria-hidden />
    </a>
  );
}
