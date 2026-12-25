import type { Metadata } from "next";
import { Suspense } from "react";
import { Compare } from "@/components/compare";
import { PageHero } from "@/components/ui";
import { getBikes } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Compare Royal Enfield Motorcycles",
  description: "Put two or three Royal Enfield motorcycles side by side: starting price, power, weight, seat height and fuel tank.",
  alternates: { canonical: "/motorcycles/compare" },
};

export default async function ComparePage() {
  const bikes = await getBikes();
  return (
    <>
      <PageHero title="Compare" intro="Put up to three motorcycles side by side." />
      <section className="py-10 sm:py-14"><div className="container-x"><Suspense fallback={<p className="text-muted">Loading motorcycles</p>}><Compare bikes={bikes} /></Suspense></div></section>
    </>
  );
}
