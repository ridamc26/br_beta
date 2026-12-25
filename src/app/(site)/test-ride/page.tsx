import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms/fields";
import { MyTestRideForm } from "@/components/forms/mine";
import { Tips } from "@/components/tips";
import { PageHero } from "@/components/ui";
import { getModel, modelNames } from "@/lib/models";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Royal Enfield Test Ride",
  description: "Book a Royal Enfield test ride at Birbhum Riders, NH 60, Suri. Choose your motorcycle and a time, and we will call to confirm.",
  alternates: { canonical: "/test-ride" },
};

async function Form({ searchParams }: { searchParams: PageProps<"/test-ride">["searchParams"] }) {
  const raw = (await searchParams).model;
  const model = typeof raw === "string" ? (modelNames.includes(raw) ? raw : getModel(raw)?.name) : undefined;
  return <MyTestRideForm defaultModel={model} />;
}

export default function TestRidePage(props: PageProps<"/test-ride">) {
  return (
    <>
      <PageHero title="Book a test ride" intro="Pick a motorcycle and a time that suits you. We will call to confirm it." />
      <section className="py-12 sm:py-16">
        <div className="container-x grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <Suspense fallback={<FormSkeleton />}><Form searchParams={props.searchParams} /></Suspense>
          <Tips title="On the day" items={[
            "Bring your original two-wheeler driving licence.",
            "Wear closed shoes, and bring your helmet if you have one.",
            "You do not have to buy after a test ride.",
            "Choosing between two? Say so in the message and ride both.",
            `You can also just walk in, ${site.hours.time} every day.`,
          ]} />
        </div>
      </section>
    </>
  );
}
