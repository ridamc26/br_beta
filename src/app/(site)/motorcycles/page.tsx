import type { Metadata } from "next";
import Link from "next/link";
import { ModelBrowser } from "@/components/model-browser";
import { ModelCard, PageHero } from "@/components/ui";
import { categories, models } from "@/lib/models";

export const metadata: Metadata = {
  title: "Royal Enfield Motorcycles",
  description:
    "See every Royal Enfield model at Birbhum Riders, Suri: Classic 350, Hunter 350, Bullet 350, Meteor 350, Himalayan, Guerrilla 450, the 650 twins and more. Book a test ride or get an on-road price.",
  alternates: { canonical: "/motorcycles" },
};

export default function MotorcyclesPage() {
  return (
    <>
      <PageHero
        eyebrow="Motorcycles"
        title="The Royal Enfield line-up"
        intro="From the Hunter 350 to the 650 twins and the Himalayan, see them all in Suri. Choose a model for details, then book a test ride or ask for today's on-road price."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/test-ride" className="btn-primary">Book a test ride</Link>
          <Link href="/contact?topic=price" className="btn-ghost">Get an on-road price</Link>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-x">
          <ModelBrowser
            categories={categories}
            items={models.map((m) => ({ key: m.slug, category: m.category, node: <ModelCard model={m} /> }))}
          />
          <p className="mt-12 max-w-3xl text-sm leading-relaxed text-smoke">
            Stock, colours and variants change through the year. Please call or WhatsApp us to check what&rsquo;s available in the showroom today.
            Prices are not listed here because on-road prices change with insurance, registration and offers; ask us for a current quote.
          </p>
        </div>
      </section>
    </>
  );
}
