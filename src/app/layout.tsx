import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: Royal Enfield Showroom and Service in Suri, Birbhum`,
    template: `%s | ${site.name}, Suri`,
  },
  description:
    "Birbhum Riders is the authorised Royal Enfield dealership on NH 60, Suri, Birbhum. Book a test ride, get an on-road price, finance, exchange, insurance and genuine-parts servicing. Open every day, 9 AM to 7 PM.",
  keywords: [
    "Royal Enfield Suri",
    "Royal Enfield Birbhum",
    "Royal Enfield showroom Suri",
    "Royal Enfield service centre Birbhum",
    "Birbhum Riders",
    "Classic 350 Suri",
    "Hunter 350 Birbhum",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    images: [{ url: "/scene/suri-0-km.jpg", width: 1200, height: 630, alt: "A Royal Enfield Classic 350 beside the NH 60 milestone at Suri" }],
  },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#7a141b",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className="antialiased" data-scroll-behavior="smooth">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
