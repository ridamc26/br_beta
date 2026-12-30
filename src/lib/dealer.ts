// The showroom's details. Change them here and every page and email follows.

export const dealer = {
  name: "Birbhum Riders",
  since: "June 2017",
  sales: { shown: "74777 70007", tel: "+917477770007", whatsapp: "917477770007" },
  service: { shown: "74777 70008", tel: "+917477770008", whatsapp: "917477770008" },
  email: "birbhumriders@gmail.com",
  address: ["Plot No 1782, JL No 103, Ward No 15", "NH 60, Suri", "Birbhum, West Bengal 731101"],
  hours: "Open every day, 9 AM to 7 PM",
  opens: "09:00",
  closes: "19:00",
} as const;

const place = "Birbhum Riders Royal Enfield, NH 60, Suri, West Bengal 731101";

export const map = {
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`,
  embed: `https://maps.google.com/maps?q=${encodeURIComponent(place)}&z=15&output=embed`,
};
export const directionsFrom = (town: string) => `${map.directions}&origin=${encodeURIComponent(`${town}, Birbhum, West Bengal`)}`;
/** Distance by road to the showroom, from Google Maps in December 2026. */
export const towns = {
  /** Along NH 60, from the south-west to the north. The showroom comes after the first `before`. */
  highway: [
    { name: "Dubrajpur", km: 22, before: true },
    { name: "Mohammad Bazar", km: 24 },
    { name: "Rampurhat", km: 49 },
    { name: "Nalhati", km: 63 },
  ],
  /** On other roads that lead to Suri. */
  others: [
    { name: "Sainthia", km: 20 },
    { name: "Bolpur", km: 40 },
  ],
};

export const whatsapp = (line: "sales" | "service", text: string) =>
  `https://wa.me/${dealer[line].whatsapp}?text=${encodeURIComponent(text)}`;

/** Address of this website, without a slash at the end. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://br-beta-alpha.vercel.app").replace(/\/+$/, "");
