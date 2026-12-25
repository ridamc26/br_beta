import type { Metadata } from "next";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import { FormSkeleton } from "@/components/forms/fields";
import { MyEnquiryForm } from "@/components/forms/mine";
import { PageHero, SectionHeading } from "@/components/ui";
import { MapEmbed, VisitDetails } from "@/components/visit";
import { ChatPhoneIcon } from "@/components/whatsapp-icon";
import { topicKinds, type Kind } from "@/lib/enquiry";
import { getModel, modelNames } from "@/lib/models";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact and Directions",
  description: `Call, WhatsApp or visit Birbhum Riders, Royal Enfield, NH 60, Suri. Sales ${site.phones.sales.display}, service ${site.phones.service.display}. ${site.hours.label}.`,
  alternates: { canonical: "/contact" },
};

async function Form({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const sp = await searchParams;
  const topic = typeof sp.topic === "string" && (topicKinds as readonly string[]).includes(sp.topic) ? (sp.topic as Kind) : undefined;
  const model = typeof sp.model === "string" ? (modelNames.includes(sp.model) ? sp.model : getModel(sp.model)?.name) : undefined;
  return <MyEnquiryForm defaultKind={topic} defaultModel={model} />;
}

const lines = [
  { key: "sales", title: "Sales", note: "New motorcycles, prices, loans, exchange, insurance" },
  { key: "service", title: "Service", note: "Service bookings, repairs, parts, warranty" },
] as const;

export default function ContactPage(props: PageProps<"/contact">) {
  return (
    <>
      <PageHero title="Contact us" intro={`We answer during showroom hours, ${site.hours.time} every day.`}>
        <div className="grid max-w-4xl gap-8 border-t-2 border-ink pt-6 sm:grid-cols-2">
          {lines.map((l) => (
            <div key={l.key}>
              <h2 className="font-bold">{l.title}</h2>
              <a href={`tel:${site.phones[l.key].tel}`} className="h-display mt-1 block text-4xl hover:underline sm:text-5xl">{site.phones[l.key].display}</a>
              <p className="mt-2">{l.note}</p>
              <div className="mt-4 flex gap-2">
                <a href={`tel:${site.phones[l.key].tel}`} className="btn-primary btn-small"><Phone className="size-4" aria-hidden /> Call {l.key}</a>
                <a href={whatsappLink(l.key, `Hi Birbhum Riders, I have a ${l.key} question.`)} target="_blank" rel="noopener" className="btn-wa btn-small"><ChatPhoneIcon className="size-4" /> WhatsApp</a>
              </div>
            </div>
          ))}
        </div>
      </PageHero>
      <section className="py-14 sm:py-20">
        <div className="container-x grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <SectionHeading title="Send a message" intro="Prices, loans, exchange, insurance, parts or anything else." />
            <div className="mt-8"><Suspense fallback={<FormSkeleton />}><Form searchParams={props.searchParams} /></Suspense></div>
          </div>
          <div className="space-y-8">
            <h2 className="h-display text-4xl sm:text-5xl">Find us</h2>
            <MapEmbed className="h-[340px]" />
            <VisitDetails />
            <p>Email <a className="link break-words" href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
        </div>
      </section>
    </>
  );
}
