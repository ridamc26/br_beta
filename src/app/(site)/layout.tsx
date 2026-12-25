import { Suspense } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MobileBar } from "@/components/mobile-bar";
import { site } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MotorcycleDealer",
  name: site.name,
  description: "Authorised Royal Enfield dealership: sales, service, genuine parts, accessories, finance, insurance and exchange.",
  url: site.url,
  telephone: site.phones.sales.tel,
  email: site.email,
  foundingDate: "2017-06",
  brand: { "@type": "Brand", name: "Royal Enfield" },
  address: {
    "@type": "PostalAddress",
    streetAddress: `${site.address.line1}, ${site.address.line2}`,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.pin,
    addressCountry: "IN",
  },
  areaServed: { "@type": "AdministrativeArea", name: "Birbhum district, West Bengal" },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: site.hours.opens,
      closes: site.hours.closes,
    },
  ],
  contactPoint: [
    { "@type": "ContactPoint", contactType: "sales", telephone: site.phones.sales.tel },
    { "@type": "ContactPoint", contactType: "customer service", telephone: site.phones.service.tel },
  ],
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:font-bold focus:text-white"
      >
        Skip to content
      </a>
      {/* The header reads the address, which is unknown while a [slug] template is rebuilt. */}
      <Suspense fallback={<div className="h-[4.625rem] border-b-2 border-ink bg-cap" />}><Header /></Suspense>
      <main id="main" className="overflow-x-clip">{children}</main>
      <Footer />
      <MobileBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
