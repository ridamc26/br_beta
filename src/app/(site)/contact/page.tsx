import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/forms";
import { PageHero } from "@/components/ui";
import { MapEmbed, VisitDetails } from "@/components/visit";
import { ChatPhoneIcon } from "@/components/whatsapp-icon";
import { topicKinds, type Kind } from "@/lib/enquiry";
import { modelNames } from "@/lib/models";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & Directions",
  description: `Call, WhatsApp or visit Birbhum Riders, Royal Enfield, NH 60, Suri. Sales ${site.phones.sales.display}, service ${site.phones.service.display}. Open 7 days, 9 AM – 7 PM.`,
  alternates: { canonical: "/contact" },
};

async function Form({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const sp = await searchParams;
  const topic = typeof sp.topic === "string" && (topicKinds as readonly string[]).includes(sp.topic) ? (sp.topic as Kind) : undefined;
  const model = typeof sp.model === "string" && modelNames.includes(sp.model) ? sp.model : undefined;
  return <EnquiryForm defaultKind={topic} defaultModel={model} />;
}

const channels = [
  {
    title: "Sales",
    note: "New motorcycles, prices, finance, exchange, insurance",
    phone: site.phones.sales,
    wa: whatsappLink("sales", "Hi Birbhum Riders, I have a sales query."),
  },
  {
    title: "Service",
    note: "Service bookings, repairs, parts, warranty",
    phone: site.phones.service,
    wa: whatsappLink("service", "Hi Birbhum Riders service team, I have a service query."),
  },
];

export default function ContactPage(props: PageProps<"/contact">) {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us"
        intro="Call, WhatsApp, email or send a message below. We reply during showroom hours, 9 AM – 7 PM, every day."
      />

      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-5 md:grid-cols-3">
          {channels.map((c) => (
            <div key={c.title} className="card flex flex-col p-7">
              <p className="eyebrow">{c.title}</p>
              <a href={`tel:${c.phone.tel}`} className="mt-3 font-display text-3xl font-semibold tracking-wide hover:text-brass">{c.phone.display}</a>
              <p className="mt-2 text-sm text-ash">{c.note}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <a href={`tel:${c.phone.tel}`} className="btn-ghost !px-4 !py-2 text-sm"><Phone className="size-4" aria-hidden /> Call</a>
                <a href={c.wa} target="_blank" rel="noopener" className="btn-wa !px-4 !py-2 text-sm"><ChatPhoneIcon className="size-4" /> WhatsApp</a>
              </div>
            </div>
          ))}
          <div className="card flex flex-col p-7">
            <p className="eyebrow">Email</p>
            <a href={`mailto:${site.email}`} className="mt-3 break-all font-display text-2xl font-semibold tracking-wide hover:text-brass">{site.email}</a>
            <p className="mt-2 text-sm text-ash">For documents, detailed questions or anything that isn&rsquo;t urgent.</p>
            <div className="mt-6">
              <a href={`mailto:${site.email}`} className="btn-ghost !px-4 !py-2 text-sm"><Mail className="size-4" aria-hidden /> Write an email</a>
            </div>
          </div>
        </div>

        <div className="container-x mt-12 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="h-display text-4xl sm:text-5xl">Send us a message</h2>
            <p className="mt-3 text-ash">Ask about prices, EMI, exchange, insurance, parts or anything else.</p>
            <div className="card mt-8 p-6 sm:p-8">
              <Suspense fallback={<EnquiryForm />}>
                <Form searchParams={props.searchParams} />
              </Suspense>
            </div>
          </div>
          <div className="space-y-8">
            <MapEmbed className="h-[360px]" />
            <VisitDetails />
          </div>
        </div>
      </section>
    </>
  );
}
