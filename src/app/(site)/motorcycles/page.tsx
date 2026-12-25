import type { Metadata } from "next";
import Link from "next/link";
import { ModelBrowser } from "@/components/model-browser";
import { ModelCard, PageHero } from "@/components/ui";
import { getBikes } from "@/lib/catalogue";
import { categories } from "@/lib/models";

export const metadata: Metadata = {
  title: "Royal Enfield Motorcycles in Suri: Prices, Colours, Specifications",
  description: "The Royal Enfield range at Birbhum Riders, Suri: Hunter 350, Classic 350, Bullet 350, Himalayan 450, Interceptor 650 and more, with starting prices, colours and specifications.",
  alternates: { canonical: "/motorcycles" },
};

export default async function MotorcyclesPage() {
  const bikes = await getBikes();
  return (
    <>
      <PageHero title="Motorcycles" intro="Choose one for its colours, specifications and starting price. Not every model is on the floor every day, so call before you travel for a particular one.">
        <Link href="/motorcycles/compare" className="btn-ghost">Compare motorcycles</Link>
      </PageHero>
      <section className="py-10 sm:py-14">
        <div className="container-x">
          <ModelBrowser
            categories={categories.filter((c) => bikes.some((b) => b.category === c.name))}
            items={bikes.map((b, i) => ({ key: b.slug, category: b.category, cc: Number(b.cc), price: b.price, weight: b.specs.kerb, seat: b.specs.seat, node: <ModelCard bike={b} eager={i < 3} /> }))}
          />
          <p className="mt-14 border-t border-line pt-5 text-sm text-muted">Prices are starting ex-showroom prices published by Royal Enfield. Registration and insurance are extra. Ask us for the on-road price in Birbhum.</p>
        </div>
      </section>
    </>
  );
}
