// Single source of truth for the dealership's details.
// Update here and every page, form, footer and search listing updates with it.

export const site = {
  name: "Birbhum Riders",
  tagline: "Authorised Royal Enfield dealer in Suri, Birbhum",
  since: "June 2017",
  sinceYear: 2017,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://br-beta-alpha.vercel.app",

  phones: {
    sales: { display: "+91 74777 70007", tel: "+917477770007", wa: "917477770007" },
    service: { display: "+91 74777 70008", tel: "+917477770008", wa: "917477770008" },
  },
  email: "birbhumriders@gmail.com",

  address: {
    line1: "Plot No 1782, JL No 103, Ward No 15",
    line2: "NH 60, Suri",
    city: "Suri",
    district: "Birbhum",
    state: "West Bengal",
    pin: "731101",
    full: "Plot No 1782, JL No 103, Ward No 15, NH 60, Suri, West Bengal 731101",
  },

  hours: {
    label: "Open every day, 9 AM to 7 PM",
    days: "Monday to Sunday",
    time: "9 AM to 7 PM",
    opens: "09:00",
    closes: "19:00",
  },

  maps: {
    embed:
      "https://maps.google.com/maps?q=Birbhum%20Riders%20Royal%20Enfield%2C%20NH%2060%2C%20Suri%2C%20West%20Bengal%20731101&z=15&output=embed",
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=Birbhum%20Riders%20Royal%20Enfield%2C%20NH%2060%2C%20Suri%2C%20West%20Bengal%20731101",
  },
} as const;

export type Line = "sales" | "service";

export function whatsappLink(line: Line, text: string) {
  return `https://wa.me/${site.phones[line].wa}?text=${encodeURIComponent(text)}`;
}

export function mailtoLink(subject: string, body: string) {
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const nav = [
  { href: "/motorcycles", label: "Motorcycles" },
  { href: "/motorcycles/compare", label: "Compare" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/** Google Maps route from another town to the showroom. */
export const routeFrom = (town: string) => `${site.maps.directions}&origin=${encodeURIComponent(`${town}, Birbhum, West Bengal`)}`;
