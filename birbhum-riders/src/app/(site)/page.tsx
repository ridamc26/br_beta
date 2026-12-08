import Link from "next/link";
import { ArrowRight, Clock, Navigation, Phone, Wrench } from "lucide-react";
import { Milestone } from "@/components/milestone";
import { Photo } from "@/components/photo";
import { ModelCard, SectionHeading } from "@/components/ui";
import { MapEmbed, VisitDetails } from "@/components/visit";
import { ChatPhoneIcon } from "@/components/whatsapp-icon";
import { getModel, models } from "@/lib/models";
import { services } from "@/lib/services";
import { site, whatsappLink } from "@/lib/site";

const featured = ["classic-350", "hunter-350", "bullet-350", "meteor-350", "himalayan-450", "interceptor-650"];

const reasons = [
  {
    n: "01",
    title: "We help you choose",
    body: "Friendly, patient advice from people who know these motorcycles. We'll match the bike to your roads, your height and your budget, even if that means a smaller bike.",
  },
  {
    n: "02",
    title: "Sales and service, one roof",
    body: "Buy, insure, finance, accessorise and service in one place. After you ride home, the same team looks after your motorcycle.",
  },
  {
    n: "03",
    title: "Rooted in Birbhum",
    body: `Serving riders from Suri since ${site.sinceYear}, so Birbhum's riders don't have to travel to a big city for a Royal Enfield.`,
  },
  {
    n: "04",
    title: "Genuine, always",
    body: "Original Royal Enfield parts and accessories, fitted by trained technicians. Your warranty stays valid and your bike stays right.",
  },
];

const steps = [
  { title: "Tell us what you need", body: "Call, WhatsApp or send a request online. Ask about models, prices or EMI." },
  { title: "Take a test ride", body: "Ride the motorcycles you're considering on real roads before you decide." },
  { title: "Finance, insurance, exchange", body: "We handle loans, insurance and your old bike's exchange value in the same visit." },
  { title: "Ride home", body: "Delivery from our showroom, with servicing support from the same team afterwards." },
];

export default function HomePage() {
  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="grain relative overflow-hidden bg-ink">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_80%_20%,rgba(217,169,60,0.14),transparent_65%),radial-gradient(40%_60%_at_10%_90%,rgba(200,35,26,0.12),transparent_70%)]" aria-hidden />
        <div className="container-x relative grid items-center gap-12 pb-16 pt-12 sm:pb-24 sm:pt-20 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="eyebrow rise">Authorised Royal Enfield dealer · Suri, Birbhum</p>
            <h1 className="h-display rise-2 mt-5 text-[clamp(3.2rem,9vw,7.2rem)]">
              Birbhum&rsquo;s home of <span className="text-brass">Royal Enfield</span>
            </h1>
            <p className="rise-3 mt-6 max-w-xl text-lg leading-relaxed text-ash sm:text-xl">
              Find your motorcycle, take a test ride and get it serviced by people who know these bikes. On NH 60 in Suri, open every day.
            </p>
            <div className="rise-3 mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/test-ride" className="btn-primary !px-7 !py-3.5 text-base">
                Book a test ride <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href={whatsappLink("sales", "Hi Birbhum Riders, I'd like to know more about Royal Enfield motorcycles.")}
                target="_blank"
                rel="noopener"
                className="btn-ghost !px-7 !py-3.5 text-base"
              >
                <ChatPhoneIcon className="size-5 text-[#3ccf74]" /> WhatsApp sales
              </a>
            </div>
            <p className="rise-3 mt-8 flex items-center gap-2 text-sm text-ash">
              <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60" /><span className="relative inline-flex size-2.5 rounded-full bg-ok" /></span>
              {site.hours.label}
            </p>
          </div>

          <div className="rise-2 relative">
            <Photo
              src="/photos/hero.jpg"
              alt="Royal Enfield motorcycles at the Birbhum Riders showroom in Suri"
              priority
              className="aspect-[4/3] rounded-[28px] border border-line sm:aspect-[4/5]"
              fallback={
                <div className="relative mx-auto aspect-[5/4] max-w-md overflow-hidden sm:aspect-[4/5] rounded-[28px] border border-line bg-[linear-gradient(180deg,#1b1b1e_0%,#0f0f10_100%)]">
                  {/* road in perspective */}
                  <div className="absolute inset-x-0 bottom-0 h-[46%] [perspective:500px]" aria-hidden>
                    <div className="absolute inset-x-[-30%] bottom-0 h-full origin-bottom bg-[#1c1c1f] [transform:rotateX(62deg)]">
                      <div className="absolute left-1/2 top-0 h-full w-[6px] -translate-x-1/2 bg-[repeating-linear-gradient(180deg,var(--color-milestone)_0_38px,transparent_38px_70px)]" />
                    </div>
                  </div>
                  <div className="absolute inset-x-0 top-0 h-[55%] bg-[radial-gradient(80%_70%_at_50%_100%,rgba(217,169,60,0.22),transparent_70%)]" aria-hidden />
                  <div className="absolute bottom-[14%] left-[10%] w-[34%] sm:bottom-[16%] sm:left-[12%] sm:w-[44%]">
                    <Milestone />
                  </div>
                  <p className="absolute right-6 top-6 text-right font-display text-sm uppercase tracking-[0.2em] text-ash">
                    Est. {site.sinceYear}
                    <span className="mt-1 block text-bone">Suri · Birbhum</span>
                  </p>
                </div>
              }
            />
          </div>
        </div>

        {/* quick facts */}
        <div className="relative border-t border-line bg-coal/60">
          <div className="container-x grid divide-line sm:grid-cols-2 lg:grid-cols-4 lg:divide-x">
            {[
              { icon: Clock, k: "Open every day", v: "9:00 AM – 7:00 PM", href: "/contact" },
              { icon: Phone, k: "Sales", v: site.phones.sales.display, href: `tel:${site.phones.sales.tel}` },
              { icon: Wrench, k: "Service", v: site.phones.service.display, href: `tel:${site.phones.service.tel}` },
              { icon: Navigation, k: "Find us", v: "NH 60, Suri 731101", href: site.maps.directions },
            ].map(({ icon: Icon, k, v, href }) => (
              <a key={k} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="group flex items-center gap-4 border-b border-line py-5 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0 lg:border-b-0 lg:px-6 lg:first:pl-0">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-brass transition-colors group-hover:border-brass/60">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-xs uppercase tracking-[0.16em] text-smoke">{k}</span>
                  <span className="block font-semibold text-bone">{v}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- MOTORCYCLES ---------- */}
      <section className="py-20 sm:py-28" aria-labelledby="bikes-h">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div id="bikes-h">
              <SectionHeading eyebrow="The line-up" title="Find your Royal Enfield" />
            </div>
            <Link href="/motorcycles" className="link-arrow shrink-0">All motorcycles <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <p className="mt-4 max-w-2xl text-ash">Popular choices in Birbhum. See all {models.length} models, from the Hunter 350 to the Himalayan 750, on the motorcycles page.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((slug) => getModel(slug)).filter((m) => m !== undefined).map((m) => <ModelCard key={m.slug} model={m} />)}
          </div>
          <div className="mt-10 flex justify-center">
            <Link href="/motorcycles" className="btn-ghost">See all {models.length} motorcycles <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
        </div>
      </section>

      {/* ---------- WHY US ---------- */}
      <section className="border-y border-line bg-ink py-20 sm:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Why Birbhum Riders"
              title={<>Friendly people. <span className="text-brass">Straight answers.</span></>}
              intro="We opened in June 2017 to bring Royal Enfield closer to riders across Birbhum. The idea is still simple: be helpful, be honest, and look after every rider like a regular."
            />
            <Link href="/about" className="link-arrow mt-8">Our story <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2">
            {reasons.map((r) => (
              <li key={r.n} className="bg-panel p-7 sm:p-8">
                <span className="font-display text-sm font-semibold tracking-[0.2em] text-brass">{r.n}</span>
                <h3 className="mt-4 font-display text-2xl font-semibold uppercase">{r.title}</h3>
                <p className="mt-3 leading-relaxed text-ash">{r.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- HOW BUYING WORKS ---------- */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Buying with us" title="From first question to first ride" align="center" />
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            <div className="road-line absolute left-0 right-0 top-[22px] hidden opacity-40 md:block" aria-hidden />
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="relative z-10 flex size-11 items-center justify-center rounded-full border-2 border-brass bg-coal font-display text-lg font-semibold text-brass">{i + 1}</span>
                <h3 className="mt-5 font-display text-xl font-semibold uppercase">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ash">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/test-ride" className="btn-primary">Book a test ride</Link>
            <Link href="/contact?topic=price" className="btn-ghost">Get an on-road price</Link>
          </div>
        </div>
      </section>

      {/* ---------- SERVICES ---------- */}
      <section className="border-t border-line bg-ink py-20 sm:py-28">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Everything in one place" title="Services" />
            <Link href="/services" className="link-arrow shrink-0">All services <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <Link key={s.id} href={`/services#${s.id}`} className="group card p-6 transition-colors hover:border-brass/50 hover:bg-panel-2">
                <s.icon className="size-7 text-brass" aria-hidden />
                <h3 className="mt-5 font-display text-xl font-semibold uppercase">{s.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ash">{s.short}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- SERVICE BAND ---------- */}
      <section className="relative overflow-hidden bg-ember">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(0,0,0,0.08)_0_2px,transparent_2px_22px)]" aria-hidden />
        <div className="container-x relative flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.22em] text-white/80">Service centre</p>
            <h2 className="h-display mt-2 text-[clamp(2.2rem,5vw,3.6rem)] text-white">Due for a service?</h2>
            <p className="mt-3 max-w-xl text-white/85">Book a slot online and our service team will call to confirm. Genuine parts, trained technicians, an estimate before any work.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
            <Link href="/book-service" className="btn bg-white text-ink hover:bg-bone">Book a service</Link>
            <a href={`tel:${site.phones.service.tel}`} className="btn border border-white/50 text-white hover:bg-white/10"><Phone className="size-4" aria-hidden /> {site.phones.service.display}</a>
          </div>
        </div>
      </section>

      {/* ---------- VISIT ---------- */}
      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Visit us" title="On NH 60, Suri" intro="Drop in to see the motorcycles, take a test ride or talk to our team. No appointment needed." />
            <div className="mt-10"><VisitDetails /></div>
          </div>
          <MapEmbed className="min-h-[380px]" />
        </div>
      </section>
    </>
  );
}
