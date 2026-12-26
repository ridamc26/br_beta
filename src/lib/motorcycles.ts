import list from "../data/motorcycles.json";
import pagePhotos from "../data/photos.json";

export interface Colour {
  id: string;
  name: string;
  /** Paint colour, for the round swatch. */
  paint: string;
  /** Wall colour behind the motorcycle. */
  wall: string;
  /** Royal Enfield's first photo of this colour. */
  photo: string;
}
export interface Specs {
  engine: string;
  power: string;
  torque: string;
  gearbox: string;
  seat: number;
  weight: number;
  tank: number;
  clearance: number;
}
export interface Photo {
  file: string;
  alt: string;
}
export interface Motorcycle {
  slug: string;
  name: string;
  type: string;
  cc: number;
  price: number | null;
  text: string;
  specs: Specs;
  /** Width of the big lettering in percent, so that every name fills the same line. */
  stretch: number;
  /** The same for phones, where the name takes two lines. */
  phone: { lines: [string, string]; stretch: number };
  /** Name in Royal Enfield's 3D viewer, if it is there. */
  viewer3d: string | null;
  /** Page in Royal Enfield's 3D configurator, if there is one. */
  configurator: string | null;
  /** Page on royalenfield.com. */
  official: string;
  side: string;
  photos: Photo[];
  colours: Colour[];
}

export const motorcycles = list as unknown as Motorcycle[];
export const bySlug = new Map(motorcycles.map((m) => [m.slug, m]));

/* ---------------------------------------------------------- pictures */

interface Size {
  w: number;
  avif: string;
  webp: string;
}
export interface Turn {
  /** Where each view is seen from: 0 the right side, 90 the front, 180 the left side, 270 the back. */
  angles: number[];
  /** The view that the still picture shows. */
  rest: number;
  /** A dozen views, nearest to the still picture first. */
  near: string;
  /** All the views in between. */
  all: string;
}
interface Sized {
  w: number;
  h: number;
  sizes: Size[];
}
/** A point in the side view, in percent from the left and from the top. */
type Point = [number, number];
interface Side extends Sized {
  seat?: Point;
  under?: Point;
}
interface Prepared {
  models: Record<string, { side: Side | null; share: string | null; photos: (Sized | null)[]; colours: Record<string, { still: Size[]; turn?: Turn }> }>;
  photos: Record<string, Sized | null>;
}

// Written by scripts/pictures.mjs during the build. When a picture is missing,
// for example while working on your own computer, the original is shown instead.
const found = import.meta.glob<{ default: Prepared }>("../data/pictures.json", { eager: true });
const prepared = Object.values(found)[0]?.default ?? { models: {}, photos: {} };
const original = (file: string) => `https://www.royalenfield.com/content/dam/${file}`;

/** What an <img> and its <source>s need. */
export interface Source {
  src: string;
  avif?: string;
  webp?: string;
  w: number;
  h: number;
}
const source = (sizes: Size[] | undefined, w: number, h: number, fallback: string): Source =>
  sizes?.length
    ? { src: sizes[0].webp, avif: sizes.map((s) => `${s.avif} ${s.w}w`).join(", "), webp: sizes.map((s) => `${s.webp} ${s.w}w`).join(", "), w, h }
    : { src: original(fallback), w, h };

export const stillOf = (slug: string, colour: Colour) => source(prepared.models[slug]?.colours[colour.id]?.still, 800, 501, colour.photo);
export const turnOf = (slug: string, colour: Colour) => prepared.models[slug]?.colours[colour.id]?.turn ?? null;
export const sideOf = (m: Motorcycle) => {
  const side = prepared.models[m.slug]?.side;
  return source(side?.sizes, side?.w ?? 700, side?.h ?? 450, m.side);
};
/** The seat and the underside in that side view, measured by scripts/pictures.mjs. */
export const pointsOf = (m: Motorcycle) => {
  const side = prepared.models[m.slug]?.side;
  // An underside this close to the ground is a shadow in the photo.
  return side?.seat && side.under && side.under[1] < 94 ? { seat: side.seat, under: side.under } : null;
};
export const shareOf = (slug: string) => prepared.models[slug]?.share ?? null;

/** Photos on the road. Any that could not be prepared are left out. */
export const photosOf = (m: Motorcycle) =>
  m.photos.flatMap((p, i) => {
    const ready = prepared.models[m.slug]?.photos[i];
    if (prepared.models[m.slug] && !ready) return [];
    return [{ ...source(ready?.sizes, ready?.w ?? 1920, ready?.h ?? 1080, p.file), alt: p.alt }];
  });
export const pagePhoto = (id: keyof typeof pagePhotos) => {
  const ready = prepared.photos[id];
  return { ...source(ready?.sizes, ready?.w ?? 420, ready?.h ?? 520, pagePhotos[id].file), alt: pagePhotos[id].alt };
};

/* -------------------------------------------------------------- words */

export const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const from = (price: number | null) => (price ? `From ${rupees(price)}` : "Ask for the price");

export const specList = (s: Specs): [string, string][] => [
  ["Engine", s.engine],
  ["Power", s.power],
  ["Torque", s.torque],
  ["Gearbox", s.gearbox],
  ["Seat height", `${s.seat} mm`],
  ["Weight with fuel", `${s.weight} kg`],
  ["Fuel tank", `${s.tank} litres`],
  ["Ground clearance", `${s.clearance} mm`],
];

/** Price groups used on the home page and the list of motorcycles. */
export const bands = [
  { id: "2", label: "Under ₹2 lakh", has: (p: number | null) => p !== null && p < 200000 },
  { id: "3", label: "₹2 to 3 lakh", has: (p: number | null) => p !== null && p >= 200000 && p < 300000 },
  { id: "4", label: "₹3 to 4 lakh", has: (p: number | null) => p !== null && p >= 300000 && p < 400000 },
  { id: "5", label: "Above ₹4 lakh", has: (p: number | null) => p !== null && p >= 400000 },
] as const;
export const bandOf = (price: number | null) => bands.find((b) => b.has(price))?.id ?? "";

/** Models closest in price, then in engine size. */
export function similar(m: Motorcycle, all: Motorcycle[], count = 3) {
  const far = (o: Motorcycle) => Math.abs((o.price ?? 400000) - (m.price ?? 400000)) + (o.type === m.type ? 0 : 40000) + Math.abs(o.cc - m.cc) * 100;
  return all.filter((o) => o.slug !== m.slug).sort((a, b) => far(a) - far(b)).slice(0, count);
}

const viewerTitles: Record<string, [string, string]> = {
  "classic-350/emerald": ["HERITAGE CHROME", "Emrald"],
  "classic-350/redditch-red": ["REDDITCH", "Red"],
  "classic-350/signature-white": ["SIGNATURE", "Signature White"],
  "classic-350/stealth-black": ["DARK", "Stealth Black"],
  "classic-350/gun-grey": ["DARK", "Gun Grey"],
  "classic-350/gorkha-green": ["GORKHA", "Gorkha Green"],
  "classic-350/commando-sand": ["SIGNALS", "Commando Sand"],
  "classic-350/medallion-bronze": ["HERITAGE PREMIUM", "Medallion Bronze"],
  "classic-350/madras-red": ["HERITAGE CLASSIC", "Madras Red"],
};
/** Royal Enfield's 3D configurator, where parts and accessories can be tried on. */
export const configuratorLink = (m: Motorcycle) => (m.configurator ? `https://makeityours.royalenfield.com/configurator/${m.configurator}/` : null);

/** Royal Enfield's own 3D viewer, which stands a full-size motorcycle in front of a phone's camera. */
export function viewerLink(m: Motorcycle, colour?: Colour) {
  if (!m.viewer3d) return null;
  const q = new URLSearchParams({ bike1Model: m.viewer3d });
  const known = colour && viewerTitles[`${m.slug}/${colour.id}`];
  if (known) {
    q.set("bike1Title", known[0]);
    q.set("bike1Color", known[1]);
  }
  return `https://royalenfield.metadome.ai/?${q.toString().replaceAll("+", "%20")}`;
}

/** Short facts for a tile in a list. */
export const inShort = (m: Motorcycle) => `${m.specs.weight} kg, seat ${m.specs.seat} mm`;
export const types = [...new Set(motorcycles.map((m) => m.type))];

/** Rows of the comparison, and which figure is the best one in each. */
export const compared: { label: string; show: (m: Motorcycle) => string; value?: (m: Motorcycle) => number | null; best?: "low" | "high"; mark?: string }[] = [
  { label: "Starting price", show: (m) => (m.price ? rupees(m.price) : "Ask us"), value: (m) => m.price, best: "low", mark: "Lowest" },
  { label: "Engine", show: (m) => m.specs.engine },
  { label: "Power", show: (m) => m.specs.power, value: (m) => parseFloat(m.specs.power), best: "high", mark: "Most" },
  { label: "Torque", show: (m) => m.specs.torque, value: (m) => parseFloat(m.specs.torque), best: "high", mark: "Most" },
  { label: "Gearbox", show: (m) => m.specs.gearbox },
  { label: "Seat height", show: (m) => `${m.specs.seat} mm`, value: (m) => m.specs.seat, best: "low", mark: "Lowest" },
  { label: "Weight with fuel", show: (m) => `${m.specs.weight} kg`, value: (m) => m.specs.weight, best: "low", mark: "Lightest" },
  { label: "Fuel tank", show: (m) => `${m.specs.tank} litres`, value: (m) => m.specs.tank, best: "high", mark: "Largest" },
  { label: "Ground clearance", show: (m) => `${m.specs.clearance} mm`, value: (m) => m.specs.clearance, best: "high", mark: "Most" },
  { label: "Colours", show: (m) => String(m.colours.length) },
];
