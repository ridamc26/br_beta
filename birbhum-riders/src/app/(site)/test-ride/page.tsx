import type { Metadata } from "next";
import { Suspense } from "react";
import { Check } from "lucide-react";
import { TestRideForm } from "@/components/forms/forms";
import { PageHero } from "@/components/ui";
import { getModel, modelNames } from "@/lib/models";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Royal Enfield Test Ride",
  description: "Book a free Royal Enfield test ride at Birbhum Riders, NH 60, Suri. Choose your motorcycle and preferred time; we'll call to confirm.",
  alternates: { canonical: "/test-ride" },
};

async function Form({ searchParams }: { searchParams: PageProps<"/test-ride">["searchParams"] }) {
  const sp = await searchParams;
  const raw = typeof sp.model === "string" ? sp.model : undefined;
  const model = raw ? (modelNames.includes(raw) ? raw : getModel(raw)?.name) : undefined;
  return <TestRideForm defaultModel={model} />;
}

export default function TestRidePage(props: PageProps<"/test-ride">) {
  return (
    <>
      <PageHero eyebrow="Test ride" title="Ride before you decide" intro="Pick a motorcycle and a time that suits you. Our sales team will call to confirm." />
      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="card p-6 sm:p-9">
            <Suspense fallback={<TestRideForm />}>
              <Form searchParams={props.searchParams} />
            </Suspense>
          </div>
          <aside>
            <h2 className="font-display text-2xl font-semibold uppercase">Good to know</h2>
            <ul className="mt-6 space-y-4 text-ash">
              {[
                "Bring your original driving licence (two-wheeler) for the ride.",
                "Wear closed shoes, and bring your own helmet if you have one.",
                "There's no obligation to buy after a test ride.",
                "Want to compare two models? Mention it in the message box.",
                `Prefer to just walk in? We're open ${site.hours.days.toLowerCase()}, ${site.hours.time}.`,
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
