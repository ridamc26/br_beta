import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms/fields";
import { MyServiceForm } from "@/components/forms/mine";
import { Tips } from "@/components/tips";
import { PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Royal Enfield Service",
  description: "Book your Royal Enfield service or repair at the Birbhum Riders service centre, NH 60, Suri. Genuine parts and trained technicians. Open every day.",
  alternates: { canonical: "/book-service" },
};

export default function BookServicePage() {
  return (
    <>
      <PageHero title="Book a service" intro={`Ask for a day and our service team will call to confirm. If it is urgent, call ${site.phones.service.display}.`} />
      <section className="py-12 sm:py-16">
        <div className="container-x grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <Suspense fallback={<FormSkeleton />}><MyServiceForm /></Suspense>
          <Tips title="Before you come" items={[
            "Bring your service book or owner's manual if you have it.",
            "Note any noises, warning lights or problems. It helps us find the cause faster.",
            "We give you an estimate before starting any extra work.",
            "We fit genuine Royal Enfield parts.",
            "Accessories can be fitted during the same visit.",
          ]} />
        </div>
      </section>
    </>
  );
}
