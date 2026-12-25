// Royal Enfield line-up shown on the site.
// Availability in the showroom varies, so every page asks visitors to check with sales.
// Colours, specifications and starting prices live in official.ts.
// /public/photos/models/<slug>.jpg is the backup picture if an official image can't load.

export type Category = "Heritage" | "Roadster" | "Cruiser" | "Adventure" | "Scrambler" | "Pure Sport";

export type Model = {
  slug: string;
  name: string;
  category: Category;
  cc: string; // engine family, as in the model name
  blurb: string;
  goodFor: string[];
  officialPath: string; // path on royalenfield.com/in/en/motorcycles/
};

export const categories: { name: Category; line: string }[] = [
  { name: "Heritage", line: "Timeless shapes, the famous thump." },
  { name: "Roadster", line: "Light, quick and made for the city." },
  { name: "Cruiser", line: "Relaxed, long-distance comfort." },
  { name: "Adventure", line: "Built for broken roads and big trips." },
  { name: "Scrambler", line: "Street style with off-road grit." },
  { name: "Pure Sport", line: "Café-racer posture, sharp handling." },
];

export const models: Model[] = [
  {
    slug: "classic-350",
    name: "Classic 350",
    category: "Heritage",
    cc: "350",
    blurb: "The motorcycle most people picture when they hear “Royal Enfield”. Classic styling, a calm unhurried engine and a riding position that suits daily use and weekend rides alike.",
    goodFor: ["Daily commuting", "First Royal Enfield", "Pillion comfort"],
    officialPath: "classic-350",
  },
  {
    slug: "bullet-350",
    name: "Bullet 350",
    category: "Heritage",
    cc: "350",
    blurb: "The longest-running name in the line-up. Simple, honest and instantly recognisable, with the hand-painted pinstripe look Bullet riders know.",
    goodFor: ["Traditional style", "Everyday riding", "Long ownership"],
    officialPath: "bullet-350",
  },
  {
    slug: "goan-classic-350",
    name: "Goan Classic 350",
    category: "Heritage",
    cc: "350",
    blurb: "A bobber take on the Classic, with a single seat, white-wall tyres and bold colours. For riders who want their bike to stand out.",
    goodFor: ["Custom look", "Solo riding", "Town cruising"],
    officialPath: "goan-classic-350",
  },
  {
    slug: "classic-650",
    name: "Classic 650",
    category: "Heritage",
    cc: "650",
    blurb: "Classic styling with the smooth twin-cylinder 650 engine. Effortless on the highway while keeping the look that made the Classic famous.",
    goodFor: ["Highway touring", "Upgrading from a 350", "Two-up rides"],
    officialPath: "classic-650",
  },
  {
    slug: "bullet-650",
    name: "Bullet 650",
    category: "Heritage",
    cc: "650",
    blurb: "The Bullet’s heritage design with twin-cylinder power. Relaxed, strong and comfortable for long distances.",
    goodFor: ["Long rides", "Heritage design", "Smooth power"],
    officialPath: "bullet-650",
  },
  {
    slug: "hunter-350",
    name: "Hunter 350",
    category: "Roadster",
    cc: "350",
    blurb: "Compact, light and easy to handle. A popular first Royal Enfield and a natural fit for city traffic and college runs.",
    goodFor: ["City riding", "New riders", "Easy handling"],
    officialPath: "hunter-350",
  },
  {
    slug: "guerrilla-450",
    name: "Guerrilla 450",
    category: "Roadster",
    cc: "450",
    blurb: "A modern roadster with the liquid-cooled 450 engine. Lively, light and modern in feel.",
    goodFor: ["Spirited riding", "Modern features", "City & highway"],
    officialPath: "guerrilla-450",
  },
  {
    slug: "shotgun-650",
    name: "Shotgun 650",
    category: "Roadster",
    cc: "650",
    blurb: "A custom-inspired bobber with the 650 twin. Low, wide and full of attitude.",
    goodFor: ["Custom style", "Weekend rides", "Twin-cylinder feel"],
    officialPath: "shotgun-650",
  },
  {
    slug: "interceptor-650",
    name: "Interceptor 650",
    category: "Roadster",
    cc: "650",
    blurb: "A classic twin-cylinder roadster: upright, comfortable and smooth, with plenty of power for highway riding.",
    goodFor: ["Highway riding", "Comfortable posture", "Two-up touring"],
    officialPath: "interceptor",
  },
  {
    slug: "meteor-350",
    name: "Meteor 350",
    category: "Cruiser",
    cc: "350",
    blurb: "An easy-going cruiser with a low seat and forward controls. Comfortable over long distances and easy on new riders.",
    goodFor: ["Long rides", "Low seat height", "Relaxed posture"],
    officialPath: "meteor",
  },
  {
    slug: "super-meteor-650",
    name: "Super Meteor 650",
    category: "Cruiser",
    cc: "650",
    blurb: "The flagship cruiser, made for covering long distances in comfort with the 650 twin.",
    goodFor: ["Touring", "Highway comfort", "Statement bike"],
    officialPath: "super-meteor-650",
  },
  {
    slug: "himalayan-450",
    name: "Himalayan 450",
    category: "Adventure",
    cc: "450",
    blurb: "A purpose-built adventure motorcycle with the liquid-cooled 450 engine. Ready for broken roads, hill trips and long tours.",
    goodFor: ["Touring", "Rough roads", "Hill trips"],
    officialPath: "new-himalayan",
  },
  {
    slug: "himalayan-440",
    name: "Himalayan 440",
    category: "Adventure",
    cc: "440",
    blurb: "An adventure motorcycle for riders who want the Himalayan’s go-anywhere ability.",
    goodFor: ["Mixed roads", "Touring", "Rugged use"],
    officialPath: "himalayan-440",
  },
  {
    slug: "himalayan-750",
    name: "Himalayan 750",
    category: "Adventure",
    cc: "750",
    blurb: "The largest Himalayan, made for long-distance adventure touring.",
    goodFor: ["Big tours", "Highway & trail", "Experienced riders"],
    officialPath: "himalayan-750",
  },
  {
    slug: "scram-440",
    name: "Scram 440",
    category: "Scrambler",
    cc: "440",
    blurb: "A scrambler that handles both town streets and rough patches, with a lighter, more playful feel.",
    goodFor: ["Mixed roads", "Everyday fun", "Light off-road"],
    officialPath: "scram-440",
  },
  {
    slug: "bear-650",
    name: "Bear 650",
    category: "Scrambler",
    cc: "650",
    blurb: "A twin-cylinder scrambler with a sporty stance and scrambler styling. For riders who want 650 power with an off-road look.",
    goodFor: ["Sporty riding", "Twin power", "Scrambler style"],
    officialPath: "bear-650",
  },
  {
    slug: "continental-gt-650",
    name: "Continental GT 650",
    category: "Pure Sport",
    cc: "650",
    blurb: "A café racer with clip-on bars, a sculpted tank and the 650 twin. Sporty posture and sharp looks.",
    goodFor: ["Café-racer style", "Sporty riding", "Weekend rides"],
    officialPath: "continental-gt",
  },
];

export const modelNames = models.map((m) => m.name);

export function getModel(slug: string) {
  return models.find((m) => m.slug === slug);
}

export function officialUrl(m: Model) {
  return `https://www.royalenfield.com/in/en/motorcycles/${m.officialPath}/`;
}
