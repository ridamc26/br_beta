import type { Metadata } from "next";
import Link from "next/link";
import { Milestone } from "@/components/milestone";
import { Photo } from "@/components/photo";
import { PageHero, SectionHeading } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Birbhum Riders opened in June 2017 on NH 60, Suri, to make Royal Enfield motorcycles easier to buy and own for riders across Birbhum and West Bengal.",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Helpful first", body: "We'd rather spend twenty minutes helping you choose the right bike than five minutes selling you the wrong one." },
  { title: "Friendly, always", body: "First-time buyer or tenth Royal Enfield, everyone who walks in gets the same welcome and the same patience." },
  { title: "Honest advice", body: "Clear prices, clear estimates, and a straight answer when you ask whether you really need something." },
  { title: "Here for the long ride", body: "Buying the motorcycle is the start. Servicing, parts and advice keep us together for years." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title={<>Bringing Royal Enfield <span className="text-brass">closer to Birbhum</span></>}
        intro={`${site.name} opened its doors on NH 60 in Suri in ${site.since}, with one aim: make Royal Enfield motorcycles easier to see, ride, buy and look after for people across Birbhum and West Bengal.`}
      />

      <section className="py-20 sm:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Our story" title="Why we started" />
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-ash">
              <p>
                For a long time, riders in Birbhum who wanted a Royal Enfield had to travel far to see one, test-ride one or get one serviced. Birbhum Riders was started in June 2017 to change that.
              </p>
              <p>
                Today we&rsquo;re the authorised Royal Enfield dealership in Suri, handling everything from choosing a motorcycle and arranging finance, insurance and exchange, to servicing, genuine parts, extended warranty and riding gear.
              </p>
              <p>
                What hasn&rsquo;t changed is how we work. We take time to help customers make the right decision, explain things clearly, and treat every rider who walks in like a regular.
              </p>
            </div>
          </div>
          <Photo
            src="/photos/showroom.jpg"
            alt="Inside the Birbhum Riders showroom on NH 60, Suri"
            className="aspect-[4/3] rounded-[24px] border border-line"
            fallback={
              <div className="grain relative flex aspect-[4/3] items-end justify-center overflow-hidden rounded-[24px] border border-line bg-[linear-gradient(180deg,#1d1d20,#0f0f10)] pb-10">
                <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_80%,rgba(217,169,60,0.18),transparent_70%)]" aria-hidden />
                <div className="relative w-[38%]"><Milestone place="SURI" km="0" /></div>
                <p className="absolute left-6 top-6 font-display text-6xl font-bold text-transparent [-webkit-text-stroke:1.5px_rgba(243,239,231,0.18)] sm:text-8xl" aria-hidden>{site.sinceYear}</p>
              </div>
            }
          />
        </div>
      </section>

      <section className="border-y border-line bg-ink py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="How we work" title="What you can expect" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <div key={v.title} className="card p-7">
                <span className="font-display text-sm tracking-[0.2em] text-brass">0{i + 1}</span>
                <h3 className="mt-4 font-display text-2xl font-semibold uppercase">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-ash">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-3">
          {[
            { k: "Since", v: "2017", d: "Serving Birbhum's riders from Suri" },
            { k: "Open", v: "7 days", d: "9:00 AM – 7:00 PM, every day of the week" },
            { k: "Under one roof", v: "8 services", d: "Sales, service, parts, warranty, gear, finance, insurance, exchange" },
          ].map((s) => (
            <div key={s.k} className="border-l-2 border-brass pl-6">
              <p className="text-sm uppercase tracking-[0.18em] text-smoke">{s.k}</p>
              <p className="h-display mt-2 text-6xl">{s.v}</p>
              <p className="mt-2 text-ash">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="container-x mt-16 flex flex-col gap-3 sm:flex-row">
          <Link href="/test-ride" className="btn-primary">Book a test ride</Link>
          <Link href="/contact" className="btn-ghost">Visit the showroom</Link>
        </div>
      </section>
    </>
  );
}
