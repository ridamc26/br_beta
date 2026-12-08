import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ServiceForm } from "@/components/forms/forms";
import { PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Royal Enfield Service",
  description: "Book your Royal Enfield service or repair at Birbhum Riders service centre, NH 60, Suri. Genuine parts and trained technicians. Open 7 days.",
  alternates: { canonical: "/book-service" },
};

export default function BookServicePage() {
  return (
    <>
      <PageHero eyebrow="Service centre" title="Book a service" intro={`Request a slot and our service team will call to confirm. Urgent? Call or WhatsApp ${site.phones.service.display}.`} />
      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="card p-6 sm:p-9">
            <ServiceForm />
          </div>
          <aside>
            <h2 className="font-display text-2xl font-semibold uppercase">Before you come in</h2>
            <ul className="mt-6 space-y-4 text-ash">
              {[
                "Bring your service book or owner's manual if you have it.",
                "Note any noises, warning lights or problems. It helps us diagnose faster.",
                "We'll give you an estimate before starting any extra work.",
                "Only genuine Royal Enfield parts are fitted.",
                "Accessory fitment can be done during the same visit.",
              ].map((t) => (
                <li key={t} className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-brass" aria-hidden /><span>{t}</span></li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
