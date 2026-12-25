import Link from "next/link";
import { EmiCalculator, type EmiBike } from "@/components/emi";
import { LineUp } from "@/components/line-up";
import { Milestone } from "@/components/milestone";
import { HeroScene } from "@/components/scene/hero-scene";
import { SectionHeading } from "@/components/ui";
import { MapEmbed, VisitDetails } from "@/components/visit";
import { getBikes, getOffers } from "@/lib/catalogue";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

// Counts down like the stones on the way home.
const steps = [
  { km: 3, title: "Tell us how you ride", body: "Call, WhatsApp or walk in. We talk through your roads, your height and your budget." },
  { km: 2, title: "Take a test ride", body: "Ride the motorcycles you are choosing between. Bring your driving licence." },
  { km: 1, title: "Settle the paperwork", body: "Loan, insurance, registration and the exchange value of your old bike, in one visit." },
  { km: 0, title: "Ride home", body: "We hand over your motorcycle, and the same team looks after its servicing." },
];

export default async function HomePage() {
  const [bikes, offers] = await Promise.all([getBikes(), getOffers()]);
  const priced: EmiBike[] = bikes.flatMap((b) => (b.price ? [{ slug: b.slug, name: b.name, price: b.price }] : []));

  return (
    <>
      <section className="relative overflow-hidden bg-cap lg:h-[calc(100svh-4.5rem)] lg:max-h-[56rem] lg:min-h-[38rem]">
        <div className="container-x pointer-events-none relative z-10 pt-9 sm:pt-12 lg:pt-[clamp(2.5rem,7vh,5rem)] [&_a]:pointer-events-auto">
          <h1 className="h-display max-w-[9.5em] text-[clamp(3.4rem,8.2vw,7.4rem)]">Your road starts at 0 km</h1>
          <p className="mt-4 max-w-[34ch] text-lg font-medium leading-snug sm:text-xl">
            Birbhum Riders is the Royal Enfield showroom and service centre on NH 60 in Suri. Come and ride one.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/test-ride" className="btn-primary">Book a test ride</Link>
            <Link href="/motorcycles" className="btn border-2 border-ink bg-white hover:bg-ink hover:text-white">See the motorcycles</Link>
          </div>
        </div>
        <div className="relative h-[min(96vw,30rem)] lg:absolute lg:inset-0 lg:h-auto"><HeroScene /></div>
      </section>

      <section aria-label="Showroom details" className="border-b-2 border-ink">
        <dl className="container-x grid sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.3fr] [&>div]:border-line [&>div]:py-4 max-sm:[&>div+div]:border-t lg:[&>div+div]:border-l lg:[&>div+div]:pl-6 [&_dt]:text-sm [&_dt]:text-muted">
          <div><dt>Open every day</dt><dd className="font-bold">{site.hours.time}</dd></div>
          <div><dt>Sales</dt><dd><a className="font-bold hover:underline" href={`tel:${site.phones.sales.tel}`}>{site.phones.sales.display}</a></dd></div>
          <div><dt>Service</dt><dd><a className="font-bold hover:underline" href={`tel:${site.phones.service.tel}`}>{site.phones.service.display}</a></dd></div>
          <div><dt>Showroom</dt><dd><a className="font-bold hover:underline" href={site.maps.directions} target="_blank" rel="noopener">Plot 1782, NH 60, Suri</a></dd></div>
        </dl>
      </section>

      {offers.length > 0 && (
        <section className="border-b-2 border-ink bg-mist py-12" aria-labelledby="offers-h">
          <div className="container-x">
            <h2 id="offers-h" className="h-display text-4xl sm:text-5xl">On offer now</h2>
            <ul className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
              {offers.map((o) => (
                <li key={o.id} className="border-t-2 border-ink pt-4">
                  <h3 className="h-small text-2xl">{o.title}</h3>
                  <p className="mt-1.5">{o.body}</p>
                  {o.ends_on && <p className="mt-1.5 text-sm font-bold text-muted">Until {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date(`${o.ends_on}T00:00:00+05:30`))}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading title="Pick one, then change its colour" intro={`All ${bikes.length} motorcycles in the Royal Enfield range, with every colour. Tell us which one you want to see and we will check it is at the showroom.`} />
          <div className="mt-8"><LineUp bikes={bikes} /></div>
        </div>
      </section>

      <section className="overflow-hidden bg-enamel py-16 text-white sm:py-24">
        <div className="container-x">
          <SectionHeading title="How buying works" className="[&_h2]:text-white" />
          <ol className="relative mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            <li className="road-line absolute -inset-x-[50vw] top-[8.6rem] hidden lg:block" aria-hidden role="presentation" />
            {steps.map((s) => (
              <li key={s.km} className="relative grid grid-cols-[6.5rem_1fr] gap-5 lg:block">
                <Milestone cap={<span className="text-lg">Suri</span>} className="w-[6.5rem] self-start text-ink">
                  <span className="block font-display text-5xl font-extrabold leading-none">{s.km}</span><span className="font-display text-lg font-bold leading-none">km</span>
                </Milestone>
                <div className="lg:mt-7">
                  <h3 className="h-small text-[1.65rem]">{s.title}</h3>
                  <p className="mt-1.5 max-w-[34ch] text-white/90">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {priced.length > 0 && (
        <section className="bg-mist py-16 sm:py-24">
          <div className="container-x">
            <SectionHeading title="What it costs a month" intro="Move the sliders to match your budget." />
            <div className="mt-10"><EmiCalculator bikes={priced} /></div>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <SectionHeading title="After you ride home" intro="Servicing, parts and paperwork are at the same address, with the people who sold you the motorcycle." />
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/book-service" className="btn-primary">Book a service</Link>
              <a href={`tel:${site.phones.service.tel}`} className="btn-ghost">Call {site.phones.service.display}</a>
            </div>
          </div>
          <ul className="border-t-2 border-ink">
            {services.filter((s) => s.id !== "sales").map((s) => (
              <li key={s.id}>
                <Link href={`/services#${s.id}`} className="grid gap-x-6 border-b border-line py-4 hover:bg-cap sm:grid-cols-[14rem_1fr] sm:items-baseline sm:px-3">
                  <span className="h-small text-[1.4rem]">{s.title}</span><span className="text-muted">{s.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t-2 border-ink bg-mist py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading title="Find us on NH 60" intro="Walk in any day. You do not need an appointment to look around." />
            <div className="mt-8"><VisitDetails /></div>
          </div>
          <MapEmbed className="min-h-[380px]" />
        </div>
      </section>
    </>
  );
}
