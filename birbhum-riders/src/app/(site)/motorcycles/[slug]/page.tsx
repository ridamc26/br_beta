import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { EnquiryForm, TestRideForm } from "@/components/forms/forms";
import { ExternalLink, ModelArt, ModelCard } from "@/components/ui";
import { ChatPhoneIcon } from "@/components/whatsapp-icon";
import { getModel, models, officialUrl } from "@/lib/models";
import { whatsappLink } from "@/lib/site";

export function generateStaticParams() {
  return models.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/motorcycles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = getModel(slug);
  if (!m) return {};
  return {
    title: `${m.name} in Suri, Birbhum`,
    description: `${m.name} at Birbhum Riders, Suri. ${m.blurb} Book a test ride or get the on-road price.`,
    alternates: { canonical: `/motorcycles/${m.slug}` },
  };
}

export default async function ModelPage({ params }: PageProps<"/motorcycles/[slug]">) {
  const { slug } = await params;
  const m = getModel(slug);
  if (!m) notFound();

  const related = models.filter((x) => x.category === m.category && x.slug !== m.slug).slice(0, 3);
  const fill = related.length < 3 ? models.filter((x) => x.slug !== m.slug && !related.includes(x)).slice(0, 3 - related.length) : [];

  return (
    <>
      <section className="grain relative overflow-hidden border-b border-line bg-ink">
        <div className="container-x relative grid gap-10 py-10 sm:py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <Link href="/motorcycles" className="inline-flex items-center gap-2 text-sm text-ash hover:text-bone">
              <ArrowLeft className="size-4" aria-hidden /> All motorcycles
            </Link>
            <p className="eyebrow mt-8">{m.category}</p>
            <h1 className="h-display mt-3 text-[clamp(3rem,8vw,6rem)]">{m.name}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ash">{m.blurb}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {m.goodFor.map((g) => (
                <li key={g} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-sm text-bone">
                  <Check className="size-3.5 text-brass" aria-hidden /> {g}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#test-ride" className="btn-primary">Book a test ride</a>
              <a
                href={whatsappLink("sales", `Hi Birbhum Riders, I'm interested in the ${m.name}. Could you share the on-road price and available colours?`)}
                target="_blank"
                rel="noopener"
                className="btn-ghost"
              >
                <ChatPhoneIcon className="size-5 text-[#3ccf74]" /> Price on WhatsApp
              </a>
            </div>
          </div>
          <ModelArt model={m} className="aspect-[4/3] w-full rounded-[24px] border border-line" />
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_0.75fr]">
          <div id="test-ride" className="scroll-mt-28">
            <p className="eyebrow">Ride it first</p>
            <h2 className="h-display mt-3 text-4xl sm:text-5xl">Book a {m.name} test ride</h2>
            <p className="mt-3 text-ash">Share your details and preferred time. We&rsquo;ll call to confirm. Please bring your driving licence.</p>
            <div className="card mt-8 p-6 sm:p-8">
              <TestRideForm defaultModel={m.name} />
            </div>
          </div>

          <aside className="space-y-6">
            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold uppercase">On-road price & EMI</h2>
              <p className="mt-2 text-ash">Ask for today&rsquo;s on-road price in Suri, including insurance and registration, with finance and exchange options.</p>
              <div className="mt-6"><EnquiryForm defaultKind="price" defaultModel={m.name} /></div>
            </div>
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold uppercase">Full specifications</h2>
              <p className="mt-2 text-sm text-ash">Engine, dimensions, colours and features are listed on Royal Enfield&rsquo;s official page.</p>
              <div className="mt-4"><ExternalLink href={officialUrl(m)}>{m.name} on royalenfield.com</ExternalLink></div>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-line bg-ink py-16 sm:py-20">
        <div className="container-x">
          <h2 className="h-display text-4xl">You might also like</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...related, ...fill].map((r) => <ModelCard key={r.slug} model={r} />)}
          </div>
        </div>
      </section>
    </>
  );
}
