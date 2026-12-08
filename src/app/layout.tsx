import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Royal Enfield Showroom & Service in Suri, Birbhum`,
    template: `%s | ${site.name}, Suri`,
  },
  description:
    "Birbhum Riders is the authorised Royal Enfield dealership on NH 60, Suri, Birbhum. Book a test ride, get an on-road price, finance, exchange, insurance and genuine-parts servicing. Open 7 days, 9 AM – 7 PM.",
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
  },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className="antialiased">
      <body className="min-h-dvh">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
