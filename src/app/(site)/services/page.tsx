import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services: Sales, Servicing, Parts, Finance, Insurance and Exchange",
  description: "Royal Enfield sales, servicing, genuine parts, extended warranty, accessories, finance, insurance and exchange at Birbhum Riders, NH 60, Suri.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero title="Services" intro="Buying, financing, insuring, servicing and upgrading your motorcycle, all at one address." />
      <section className="py-10 sm:py-14">
        <div className="container-x">
          {services.map((s) => (
            <article id={s.id} key={s.id} className="grid gap-x-12 gap-y-4 border-b border-line py-9 first:pt-0 target:bg-cap/25 md:grid-cols-[1fr_1.3fr_auto] md:items-start">
              <h2 className="h-display flex items-start gap-4 text-4xl sm:text-[2.8rem]"><s.icon className="mt-1 size-8 shrink-0" strokeWidth={2} aria-hidden />{s.title}</h2>
              <p className="max-w-[56ch] text-lg">{s.body}</p>
              <Link href={s.cta.href} className={`${s.id === "sales" || s.id === "service" ? "btn-primary" : "btn-ghost"} justify-self-start md:min-w-56`}>{s.cta.label}</Link>
            </article>
          ))}
          <p className="mt-10 text-lg">Not sure what you need? Call sales on <a className="link" href={`tel:${site.phones.sales.tel}`}>{site.phones.sales.display}</a> or service on <a className="link" href={`tel:${site.phones.service.tel}`}>{site.phones.service.display}</a>.</p>
        </div>
      </section>
    </>
  );
}
