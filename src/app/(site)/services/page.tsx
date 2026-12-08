import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/photo";
import { PageHero } from "@/components/ui";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services: Sales, Servicing, Parts, Finance, Insurance & Exchange",
  description:
    "Royal Enfield sales, servicing, genuine parts, extended warranty, accessories, finance, insurance and exchange at Birbhum Riders, NH 60, Suri.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={<>Everything for your <span className="text-brass">Royal Enfield</span></>}
        intro="Buying, financing, insuring, servicing or upgrading your motorcycle: one team, one address, open every day."
      >
        <nav aria-label="Jump to a service" className="flex flex-wrap gap-2">
          {services.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-full border border-line px-4 py-2 text-sm text-ash hover:border-bone/50 hover:text-bone">{s.title}</a>
          ))}
        </nav>
      </PageHero>

      <section className="py-16 sm:py-24">
        <div className="container-x space-y-6">
          {services.map((s, i) => (
            <article id={s.id} key={s.id} className="card grid scroll-mt-28 overflow-hidden md:grid-cols-[1fr_1.1fr]">
              <Photo
                src={`/photos/services/${s.id}.jpg`}
                alt={s.title}
                sizes="(min-width: 768px) 45vw, 100vw"
                className={`min-h-[220px] ${i % 2 ? "md:order-2" : ""}`}
                fallback={
                  <div className={`relative flex min-h-[220px] items-center justify-center overflow-hidden bg-[linear-gradient(150deg,#232327,#131315)] ${i % 2 ? "md:order-2" : ""}`} aria-hidden>
                    <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_60%,rgba(217,169,60,0.14),transparent_70%)]" />
                    <s.icon className="relative size-24 text-brass/80" strokeWidth={1.1} />
                    <span className="absolute bottom-4 right-5 font-display text-6xl font-bold text-transparent [-webkit-text-stroke:1px_rgba(243,239,231,0.14)]">0{i + 1}</span>
                  </div>
                }
              />
              <div className="flex flex-col justify-center p-7 sm:p-10">
                <p className="eyebrow">0{i + 1}</p>
                <h2 className="h-display mt-3 text-4xl sm:text-5xl">{s.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-ash">{s.body}</p>
                <div className="mt-7">
                  <Link href={s.cta.href} className={s.id === "sales" || s.id === "service" ? "btn-primary" : "btn-ghost"}>
                    {s.cta.label} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-ink py-16">
        <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="h-display text-4xl">Not sure what you need?</h2>
            <p className="mt-2 text-ash">Call sales on {site.phones.sales.display} or service on {site.phones.service.display}. Both numbers are on WhatsApp too.</p>
          </div>
          <Link href="/contact" className="btn-primary">Contact us</Link>
        </div>
      </section>
    </>
  );
}
