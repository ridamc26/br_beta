import type { Metadata } from "next";
import Link from "next/link";
import { Milestone } from "@/components/milestone";
import { PageHero, SectionHeading } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description: "Birbhum Riders opened in June 2017 on NH 60, Suri, so riders across Birbhum could see, ride, buy and service a Royal Enfield close to home.",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Help first", body: "We would rather spend twenty minutes helping you choose the right bike than five minutes selling you the wrong one." },
  { title: "The same welcome for everyone", body: "First motorcycle or tenth, you get the same patience." },
  { title: "Straight answers", body: "Clear prices, clear estimates, and an honest reply when you ask whether you really need something." },
  { title: "Still here later", body: "Servicing, parts and advice carry on for years after you ride home." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Royal Enfield, closer to home" intro={`We opened on NH 60 in Suri in ${site.since}, so riders in Birbhum would not have to travel to see, ride or service one.`} />
      <section className="py-14 sm:py-20">
        <div className="container-x grid items-center gap-12 md:grid-cols-[1.6fr_1fr]">
          <div>
            <SectionHeading title="Why we started" />
            <div className="mt-5 max-w-[62ch] space-y-4 text-lg">
              <p>For a long time, anyone in Birbhum who wanted a Royal Enfield had to go a long way to look at one, ride one or have one serviced. Birbhum Riders was started in June 2017 to change that.</p>
              <p>Today we are the authorised Royal Enfield dealership in Suri. We help you choose, arrange the loan, insurance and exchange, and then look after servicing, genuine parts, extended warranty and riding gear.</p>
              <p>How we work has not changed. We take our time, explain things clearly, and treat everyone who walks in like a regular.</p>
            </div>
          </div>
          <Milestone cap={<span className="text-3xl">NH 60</span>} className="mx-auto w-56 lg:w-64">
            <span lang="bn" className="block font-display text-4xl font-bold leading-tight">সিউড়ি</span>
            <span className="block font-display text-3xl font-extrabold leading-tight">Suri</span>
            <span className="mt-1 block font-display text-2xl font-bold leading-none">since {site.sinceYear}</span>
          </Milestone>
        </div>
      </section>
      <section className="border-y-2 border-ink bg-mist py-14 sm:py-20">
        <div className="container-x">
          <SectionHeading title="What to expect from us" />
          <dl className="mt-8 grid gap-x-12 sm:grid-cols-2">
            {values.map((v) => <div key={v.title} className="border-t-2 border-ink py-5"><dt className="h-small text-2xl">{v.title}</dt><dd className="mt-1 max-w-[48ch] text-lg text-muted">{v.body}</dd></div>)}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/test-ride" className="btn-primary">Book a test ride</Link>
            <Link href="/contact" className="btn-ghost">Find the showroom</Link>
          </div>
        </div>
      </section>
    </>
  );
}
