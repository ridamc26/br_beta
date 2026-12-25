import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EmiCalculator } from "@/components/emi";
import { FormSkeleton } from "@/components/forms/fields";
import { MyEnquiryForm, MyTestRideForm } from "@/components/forms/mine";
import { ModelStage } from "@/components/model-stage";
import { SaveBike } from "@/components/save-bike";
import { ModelCard, PageHero, Price, SectionHeading } from "@/components/ui";
import { ChatPhoneIcon } from "@/components/whatsapp-icon";
import { getBikes } from "@/lib/catalogue";
import { getModel, models, officialUrl } from "@/lib/models";
import { whatsappLink } from "@/lib/site";
import { specRows } from "@/lib/specs";

// Known models are prerendered. Any other address waits for the server, which shows "not found".
export const instant = false;

export function generateStaticParams() {
  return models.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/motorcycles/[slug]">): Promise<Metadata> {
  const m = getModel((await params).slug);
  if (!m) return {};
  return {
    title: `${m.name} in Suri: Price, Colours, Test Ride`,
    description: `${m.name} at Birbhum Riders, Suri. ${m.blurb} Book a test ride or get the on-road price.`,
    alternates: { canonical: `/motorcycles/${m.slug}` },
  };
}

export default async function ModelPage({ params }: PageProps<"/motorcycles/[slug]">) {
  const { slug } = await params;
  const bikes = await getBikes();
  const b = bikes.find((x) => x.slug === slug);
  if (!b) {
    const known = getModel(slug);
    if (!known) notFound();
    // Hidden by staff. A normal page, because Next keeps serving the old one if a rebuild ends in "not found".
    return (
      <PageHero title={`The ${known.name} is not on our list right now`} intro="Ask us when it will be back, or look at the motorcycles we have.">
        <div className="flex flex-wrap gap-3">
          <Link href="/motorcycles" className="btn-primary">See the motorcycles</Link>
          <Link href={`/contact?topic=general&model=${known.slug}`} className="btn-ghost">Ask about the {known.name}</Link>
        </div>
      </PageHero>
    );
  }
  const others = bikes.filter((x) => x.slug !== b.slug);
  const related = [...others.filter((x) => x.category === b.category), ...others.filter((x) => x.category !== b.category && x.cc === b.cc), ...others].filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);

  return (
    <>
      <section className="border-b-2 border-ink pb-12 pt-6 sm:pb-16">
        <div className="container-x">
          <Link href="/motorcycles" className="link">All motorcycles</Link>
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-[1.55fr_1fr] lg:gap-14">
            <ModelStage bike={b} />
            <div>
              <h1 className="h-display text-[clamp(3.2rem,7vw,6rem)]">{b.name}</h1>
              <Price bike={b} className="mt-2 block text-xl text-muted" />
              {b.price && <p className="text-sm text-muted">Starting ex-showroom price. Registration and insurance are extra.</p>}
              {b.note && <p className="mt-3 inline-block bg-cap px-2 py-0.5 font-bold">{b.note}</p>}
              <p className="mt-4 text-lg">{b.blurb}</p>
              <p className="mt-3 text-muted">Good for {b.goodFor.map((g) => g.toLowerCase().replace("royal enfield", "Royal Enfield")).join(", ")}.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#test-ride" className="btn-primary">Book a test ride</a>
                <a href={whatsappLink("sales", `Hi Birbhum Riders, I'm interested in the ${b.name}. Could you share the on-road price and the colours you have?`)} target="_blank" rel="noopener" className="btn-wa"><ChatPhoneIcon className="size-5" /> Ask the on-road price</a>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Suspense fallback={<span className="link min-h-11 content-center">Save this motorcycle</span>}><SaveBike slug={b.slug} /></Suspense>
                <Link className="link" href={`/motorcycles/compare?bikes=${b.slug},${related[0]?.slug ?? ""}`}>Compare it</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.55fr] lg:gap-14">
          <SectionHeading title="Specifications" />
          <div>
            <dl className="border-t-2 border-ink">
              {specRows(b).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-line py-3 sm:grid-cols-[14rem_1fr]"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-muted">Published by Royal Enfield and may vary by variant. <a className="link" href={officialUrl(b)} target="_blank" rel="noopener">{b.name} on royalenfield.com</a></p>
          </div>
        </div>
      </section>

      {b.price && (
        <section className="border-y-2 border-ink bg-mist py-14 sm:py-20">
          <div className="container-x">
            <SectionHeading title="What it costs a month" />
            <div className="mt-8"><EmiCalculator bikes={[{ slug: b.slug, name: b.name, price: b.price }]} fixed={b.slug} /></div>
          </div>
        </section>
      )}

      <section className="py-14 sm:py-20">
        <div className="container-x grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div id="test-ride">
            <h2 className="h-display text-4xl sm:text-5xl">Ride the {b.name}</h2>
            <p className="mb-8 mt-3 text-muted">Choose a day and we will call to confirm it. Bring your driving licence.</p>
            <Suspense fallback={<FormSkeleton />}><MyTestRideForm defaultModel={b.name} /></Suspense>
          </div>
          <div id="price" className="lg:border-l lg:border-line lg:pl-16">
            <h2 className="h-display text-4xl sm:text-5xl">Get the on-road price</h2>
            <p className="mb-8 mt-3 text-muted">With registration and insurance in Birbhum, and your exchange value if you have a bike to trade.</p>
            <Suspense fallback={<FormSkeleton />}><MyEnquiryForm defaultKind="price" defaultModel={b.name} /></Suspense>
          </div>
        </div>
      </section>

      <section className="border-t-2 border-ink py-14 sm:py-20">
        <div className="container-x">
          <h2 className="h-display text-4xl sm:text-5xl">Look at these too</h2>
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ModelCard key={r.slug} bike={r} />)}</div>
        </div>
      </section>
    </>
  );
}
