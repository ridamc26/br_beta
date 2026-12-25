// Official product data for each motorcycle: colour images, specifications and starting prices.
// Collected from the India model pages on royalenfield.com in December 2026.
// A null value means the page did not state it, so the site leaves that row out.
// Prices are starting ex-showroom prices. Staff can override them at /admin/motorcycles.

export type Colour = { name: string; image: string; hex: string };
export type Specs = {
  engine: string;
  power: string | null;
  torque: string | null;
  gearbox: string | null;
  seat: number | null; // mm
  kerb: number | null; // kg
  fuel: number | null; // litres
  clearance: number | null; // mm
};
export type Official = {
  price: number | null;
  /** Plain side view on a transparent background, 700 x 450, used in lists. */
  cutout: string;
  /** Where the motorcycle sits inside the image: left, top, right, bottom (0 to 1). */
  crop: readonly [number, number, number, number];
  size: readonly [number, number];
  /** True when the colour shots already include a black display platform. */
  platform: boolean;
  specs: Specs;
  colours: Colour[];
};

const DAM = "https://www.royalenfield.com/content/dam/";

const data: Record<string, Omit<Official, "platform">> = {
  "classic-350": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/classic-350.webp",
    price: 188000,
    crop: [0.08, 0.03, 0.93, 0.95],
    size: [1920, 1080],
    specs: { engine: "349 cc single, air-oil cooled", power: "20.2 bhp", torque: "27 Nm", gearbox: "5-speed", seat: 805, kerb: 195, fuel: 13, clearance: 170 },
    colours: [
      { name: "Emerald", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/emerald/emerald1.png", hex: "#12483a" },
      { name: "Redditch Red", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/redditch-red/redditch-red1.png", hex: "#a3161b" },
      { name: "Signature White", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/signature-white/signature-white1.png", hex: "#e9e6dc" },
      { name: "Stealth Black", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/stealth-black/stealth-black1.png", hex: "#1b1c1e" },
      { name: "Gun Grey", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/gun-grey/gun-grey1.png", hex: "#55585a" },
      { name: "Gorkha Green", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/gorkha-edition/gorkha-edition1.png", hex: "#3f4a35" },
      { name: "Commando Sand", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/cammando-sand/cammando-sand1.png", hex: "#b09b74" },
      { name: "Medallion Bronze", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/medallion-bronze/medallion-bronze1.png", hex: "#6d4a2c" },
      { name: "Madras Red", image: DAM + "royal-enfield/motorcycles/new-classic-350/revamp/colors/madras-red/madras-red1.png", hex: "#7d1a1c" },
    ],
  },
  "bullet-350": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/bullet-350.webp",
    price: 166000,
    crop: [0.12, 0.21, 0.87, 0.89],
    size: [1420, 950],
    specs: { engine: "349 cc single, air-oil cooled", power: null, torque: null, gearbox: null, seat: 805, kerb: null, fuel: 13, clearance: null },
    colours: [
      { name: "Black Gold", image: DAM + "royal-enfield/bullet/colours/black-gold/black-gold-000.webp", hex: "#1a1a1a" },
      { name: "Standard Maroon", image: DAM + "royal-enfield/bullet/colours/standard-maroon/standard-maroon-000.webp", hex: "#5a1419" },
      { name: "Standard Black", image: DAM + "royal-enfield/bullet/colours/the-standard-black/the-standard-black-0000.webp", hex: "#101112" },
      { name: "Military Black", image: DAM + "royal-enfield/bullet/colours/military-black/military-black-000.webp", hex: "#232526" },
      { name: "Battalion Black", image: DAM + "royal-enfield/bullet/colours/new-battalion-black/battalion-black-000.png", hex: "#2a2b29" },
    ],
  },
  "goan-classic-350": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/goan-classic-350.webp",
    price: 227000,
    crop: [0.01, 0.01, 0.99, 0.98],
    size: [800, 501],
    specs: { engine: "349 cc single, air-oil cooled", power: "20.2 bhp", torque: "27 Nm", gearbox: null, seat: 750, kerb: 197, fuel: 13, clearance: 170 },
    colours: [
      { name: "Trip Teal", image: DAM + "royal-enfield/motorcycles/goan-classic-350/colours/360-view/trip-teal/trip-teal1.png", hex: "#1f7f80" },
      { name: "Rave Red", image: DAM + "royal-enfield/motorcycles/goan-classic-350/colours/360-view/rave-red/rave-red1.png", hex: "#b3201f" },
      { name: "Purple Haze", image: DAM + "royal-enfield/motorcycles/goan-classic-350/colours/360-view/purple-haze/purple-haze1.png", hex: "#4b3a6e" },
      { name: "Shack Black", image: DAM + "royal-enfield/motorcycles/goan-classic-350/colours/360-view/shack-black/shack-black1.png", hex: "#1c1c1e" },
    ],
  },
  "classic-650": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/classic-650.webp",
    price: 367000,
    crop: [0.01, 0.01, 0.99, 0.98],
    size: [800, 501],
    specs: { engine: "648 cc parallel twin", power: "34.6 kW", torque: "52.3 Nm", gearbox: "6-speed", seat: 800, kerb: 243, fuel: 14.8, clearance: 154 },
    colours: [
      { name: "Vallam Red", image: DAM + "royal-enfield/motorcycles/classic-650/colors/new/vallam-red/vallum-red1.png", hex: "#8a1a1c" },
      { name: "Bruntingthorpe Blue", image: DAM + "royal-enfield/motorcycles/classic-650/colors/new/bruntingthorpe-blue/bruntingthorpe-blue1.png", hex: "#5f86a5" },
      { name: "Teal", image: DAM + "royal-enfield/motorcycles/classic-650/colors/new/teal/teal1.png", hex: "#1f6a68" },
      { name: "Black Chrome", image: DAM + "royal-enfield/motorcycles/classic-650/colors/new/black-chrome/black-chrome1.png", hex: "#2a2a2c" },
    ],
  },
  "bullet-650": {
    cutout: DAM + "royal-enfield-revamp/header/motorcycle/colours/new/bullet-650-header.webp",
    price: null,
    crop: [0, 0.11, 0.99, 0.96],
    size: [800, 501],
    specs: { engine: "648 cc parallel twin", power: "34.6 kW", torque: "52.3 Nm", gearbox: null, seat: 800, kerb: 243, fuel: 14.8, clearance: 154 },
    colours: [
      { name: "Battleship Blue", image: DAM + "royal-enfield/motorcycles/bullet-650/varients/battleship-blue/battleship-blue1.png", hex: "#2c4457" },
      { name: "Cannon Black", image: DAM + "royal-enfield/motorcycles/bullet-650/varients/cannon-black/canon-black1.png", hex: "#161718" },
    ],
  },
  "hunter-350": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/hunter-350.webp",
    price: 137000,
    crop: [0, 0.1, 0.99, 0.96],
    size: [800, 501],
    specs: { engine: "349 cc single, air-oil cooled", power: "20.2 bhp", torque: "27 Nm", gearbox: "5-speed", seat: 790, kerb: 181, fuel: 13, clearance: 160 },
    colours: [
      { name: "Rebel Blue", image: DAM + "royal-enfield/motorcycles/hunter/colors/rebel-blue/rebel-blue1.png", hex: "#1f4fa0" },
      { name: "London Red", image: DAM + "royal-enfield/motorcycles/hunter/colors/london-red/london-red1.png", hex: "#a81e22" },
      { name: "Rio White", image: DAM + "royal-enfield/motorcycles/hunter/colors/rio-white-new/rio-white1.png", hex: "#e8e7e2" },
      { name: "Tokyo Black", image: DAM + "royal-enfield/motorcycles/hunter/colors/tokyo-black/tokyo-black1.png", hex: "#202124" },
      { name: "Dapper Grey", image: DAM + "royal-enfield/motorcycles/hunter/colors/dapper-grey/dappergrey1.png", hex: "#8d9293" },
      { name: "Graphite Grey", image: DAM + "royal-enfield/motorcycles/hunter/colors/graphite-grey/graphite-grey1.png", hex: "#4c4f52" },
      { name: "Factory Black", image: DAM + "royal-enfield/motorcycles/hunter/colors/factory-black/factory-black1.png", hex: "#121314" },
    ],
  },
  "guerrilla-450": {
    cutout: DAM + "royal-enfield/motorcycles/guerrilla-450/new/home/motorcycle-navigation-red.png",
    price: 259000,
    crop: [0.01, 0.04, 0.99, 0.98],
    size: [800, 501],
    specs: { engine: "452 cc single, liquid cooled", power: "40.02 PS", torque: "40 Nm", gearbox: "6-speed", seat: 780, kerb: 185, fuel: 11, clearance: null },
    colours: [
      { name: "Apex Red", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/apex-red/apex-red1.png", hex: "#c01f22" },
      { name: "Brava Blue", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/brava-blue/brava-blue1.png", hex: "#2358b8" },
      { name: "Apex Green", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/apex-green/apex-green1.png", hex: "#2f6b45" },
      { name: "Twilight Blue", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/twilight_blue/twilight-blue1.png", hex: "#26364f" },
      { name: "Apex Grey", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/apex-grey/apex-grey1.png", hex: "#7d8285" },
      { name: "Shadow Ash", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/shadow-ash/shadow-ash1.png", hex: "#5b6158" },
      { name: "Peix Bronze", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/peix-bronze/peix-bronze1.png", hex: "#8a6a46" },
      { name: "Smoke Silver", image: DAM + "royal-enfield/motorcycles/guerrilla-450/new/product-shots/smoke-silver/smoke-silver1.png", hex: "#c3c6c6" },
    ],
  },
  "shotgun-650": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/shotgun-650.webp",
    price: 401000,
    crop: [0.01, 0.05, 0.98, 0.95],
    size: [800, 501],
    specs: { engine: "648 cc parallel twin", power: "34.6 kW", torque: "52.3 Nm", gearbox: null, seat: 795, kerb: 240, fuel: 13.8, clearance: 140 },
    colours: [
      { name: "Stencil White", image: DAM + "royal-enfield/shotgun-650/colors/stencil-white/stencil-white-000.png", hex: "#e4e3de" },
      { name: "Plasma Blue", image: DAM + "royal-enfield/shotgun-650/colors/plasma-blue/plasma-blue-000.png", hex: "#2b4f8f" },
      { name: "Drill Green", image: DAM + "royal-enfield/shotgun-650/colors/drill-green/drill-green-000.png", hex: "#47573b" },
      { name: "Sheet Metal Grey", image: DAM + "royal-enfield/shotgun-650/colors/sheet-metal-grey/metal-grey-000.png", hex: "#6d7174" },
    ],
  },
  "interceptor-650": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/interceptor.webp",
    price: 337000,
    crop: [0.08, 0.09, 0.92, 0.88],
    size: [1920, 1080],
    specs: { engine: "648 cc parallel twin", power: "34.9 kW", torque: "52 Nm", gearbox: null, seat: null, kerb: 218, fuel: null, clearance: 174 },
    colours: [
      { name: "Canyon Red", image: DAM + "royal-enfield/india/motorcycles/interceptor/new/colours/studio-shots/canyon-red/canyon_red_000.png", hex: "#8f1f1d" },
      { name: "Cali Green", image: DAM + "royal-enfield/india/motorcycles/interceptor/new/colours/studio-shots/cali-green/cali_green_000.png", hex: "#244b36" },
      { name: "Sunset Strip", image: DAM + "royal-enfield/india/motorcycles/interceptor/new/colours/studio-shots/sunset-strip/sunset_strip_000.png", hex: "#c4722b" },
      { name: "Black Ray", image: DAM + "royal-enfield/india/motorcycles/interceptor/new/colours/studio-shots/black-ray/black_ray_000.png", hex: "#1a1b1d" },
      { name: "Mark Two", image: DAM + "royal-enfield/india/motorcycles/interceptor/new/colours/studio-shots/mark-2/mark2_000.png", hex: "#c9cccc" },
    ],
  },
  "meteor-350": {
    cutout: DAM + "royal-enfield-revamp/motorcycles/header/meteor-350-black-header.webp",
    price: 201000,
    crop: [0, 0.03, 0.99, 0.96],
    size: [800, 501],
    specs: { engine: "349 cc single, air-oil cooled", power: "20.2 bhp", torque: "27 Nm", gearbox: "5-speed", seat: 765, kerb: 191, fuel: 15, clearance: 170 },
    colours: [
      { name: "Fireball Orange", image: DAM + "royal-enfield/motorcycles/meteor/product-shots/fireball-orange/fireball-orange1.png", hex: "#d4591d" },
      { name: "Aurora Petrol Green", image: DAM + "royal-enfield/motorcycles/meteor/product-shots/aurora-petrol-green/aurora-petrol-green1.png", hex: "#1f4a45" },
      { name: "Aurora Passion Red", image: DAM + "royal-enfield/motorcycles/meteor/product-shots/aurora-passion-red/aurora-passion-red1.png", hex: "#8f1a20" },
      { name: "Stellar Marine Blue", image: DAM + "royal-enfield/motorcycles/meteor/product-shots/stellar-marine-blue/stellar-marine-blue1.png", hex: "#24405f" },
      { name: "Stellar Gun Grey", image: DAM + "royal-enfield/motorcycles/meteor/product-shots/stellar-gungrey/stellar-gungrey1.png", hex: "#54585b" },
      { name: "Fireball Nardo Grey", image: DAM + "royal-enfield/motorcycles/meteor/product-shots/fireball-nardo-grey/fireball-nardo-grey1.png", hex: "#8b9091" },
      { name: "Supernova Halcyon Black", image: DAM + "royal-enfield/motorcycles/meteor/product-shots/supernova-halycon-black/supernova-halycon-black1.png", hex: "#17181a" },
    ],
  },
  "super-meteor-650": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/super-meteor-650.webp",
    price: 405000,
    crop: [0.07, 0.11, 0.93, 0.88],
    size: [1420, 950],
    specs: { engine: "648 cc parallel twin", power: "47 PS", torque: "52.3 Nm", gearbox: null, seat: 740, kerb: 241, fuel: 15.7, clearance: 135 },
    colours: [
      { name: "Celestial Red", image: DAM + "royal-enfield/super-meteor-650/motorcycles/colors/studio-shots/celestial-red/new/celestial_red_000.webp", hex: "#7f1a1f" },
      { name: "Celestial Blue", image: DAM + "royal-enfield/super-meteor-650/motorcycles/colors/studio-shots/celestial-blue/new/celestial_blue_000.webp", hex: "#2a5a80" },
      { name: "Astral Green", image: DAM + "royal-enfield/super-meteor-650/motorcycles/colors/studio-shots/astral-green/new/astral_green_000.webp", hex: "#24483a" },
      { name: "Interstellar Green", image: DAM + "royal-enfield/super-meteor-650/motorcycles/colors/studio-shots/interstellar-green/new/interstellar_green_000.webp", hex: "#4a5f4b" },
      { name: "Interstellar Grey", image: DAM + "royal-enfield/super-meteor-650/motorcycles/colors/studio-shots/interstellar-grey/new/interstellar_grey_000.webp", hex: "#6c7072" },
      { name: "Astral Black", image: DAM + "royal-enfield/super-meteor-650/motorcycles/colors/studio-shots/astral-black/new/astral_black_000.webp", hex: "#141517" },
    ],
  },
  "himalayan-450": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/himalayan-450.webp",
    price: 308000,
    crop: [0.12, 0.12, 0.83, 0.88],
    size: [1920, 1080],
    specs: { engine: "452 cc single, liquid cooled", power: "40.02 PS", torque: "40 Nm", gearbox: "6-speed", seat: 825, kerb: 196, fuel: 17, clearance: 230 },
    colours: [
      { name: "Kamet White", image: DAM + "royal-enfield/motorcycles/himalayan/colors/new-studio-shots/kamet-white/kamet-white-000.webp", hex: "#e3e4e0" },
      { name: "Kaza Brown", image: DAM + "royal-enfield/motorcycles/himalayan/colors/new-studio-shots/kaza-brown/kaza-brown-000.webp", hex: "#7b6249" },
      { name: "Slate Poppy Blue", image: DAM + "royal-enfield/motorcycles/himalayan/colors/new-studio-shots/slate-poppy-blue/slate-poppy-blue-000.webp", hex: "#3e6a92" },
      { name: "Slate Himalayan Salt", image: DAM + "royal-enfield/motorcycles/himalayan/colors/new-studio-shots/slate-poppy-salt/slate-salt-000.webp", hex: "#c89a8d" },
      { name: "Hanle Black", image: DAM + "royal-enfield/motorcycles/himalayan/colors/new-studio-shots/hanle-black-tubeless/hanle-black-tubeless-000.webp", hex: "#191a1b" },
      { name: "Mana Black", image: DAM + "royal-enfield/motorcycles/himalayan/colors/new-studio-shots/mana-black/mana-black-000.webp", hex: "#26282a" },
    ],
  },
  "himalayan-440": {
    cutout: DAM + "revamp-dam/new/motorcycles/himalayan-440/mustang-brown-nav.webp",
    price: 229000,
    crop: [0.14, 0.12, 0.82, 0.9],
    size: [1920, 1080],
    specs: { engine: "443 cc single", power: "25.4 bhp", torque: "34 Nm", gearbox: "6-speed", seat: 800, kerb: 199, fuel: 15, clearance: 220 },
    colours: [
      { name: "Mustang Brown", image: DAM + "royal-enfield/motorcycles/himalayan-440/colour/360-images/mustang-brown/mustang-brown1.png", hex: "#7a5434" },
      { name: "Sela Black", image: DAM + "royal-enfield/motorcycles/himalayan-440/colour/360-images/sela-black/sela-black1.png", hex: "#1c1d1f" },
      { name: "Nelong White", image: DAM + "royal-enfield/motorcycles/himalayan-440/colour/360-images/nelong-white/nelong-white1.png", hex: "#e4e5e2" },
    ],
  },
  "himalayan-750": {
    cutout: DAM + "royal-enfield/motorcycles/himalayan-750/siberia-white-home.png",
    price: 489000,
    crop: [0.01, 0.02, 0.99, 0.98],
    size: [800, 501],
    specs: { engine: "743 cc parallel twin", power: "55 PS", torque: "63 Nm", gearbox: "6-speed", seat: 815, kerb: 224, fuel: 17.8, clearance: 205 },
    colours: [
      { name: "Siberia White", image: DAM + "royal-enfield/motorcycles/himalayan-750/colours/product-shots/siberia-white/siberia-white1.png", hex: "#e6e6e1" },
      { name: "Aztec Green", image: DAM + "royal-enfield/motorcycles/himalayan-750/colours/product-shots/aztec-green/aztec-green1.png", hex: "#4f6148" },
      { name: "Viking Bronze", image: DAM + "royal-enfield/motorcycles/himalayan-750/colours/product-shots/viking-bronze/viking-bronze1.png", hex: "#85633f" },
      { name: "Antarctic Silver", image: DAM + "royal-enfield/motorcycles/himalayan-750/colours/product-shots/antarctic-silver/antarctic-silver1.png", hex: "#b9bfc2" },
      { name: "Tectonic Black", image: DAM + "royal-enfield/motorcycles/himalayan-750/colours/product-shots/tectonic-black/tectonic-black1.png", hex: "#1d1f21" },
    ],
  },
  "scram-440": {
    cutout: DAM + "royal-enfield-revamp/motorcycles/home/webp/scram-440-new-home.webp",
    price: 224000,
    crop: [0.01, 0.02, 0.99, 0.98],
    size: [800, 501],
    specs: { engine: "443 cc single", power: "25.4 bhp", torque: "34 Nm", gearbox: null, seat: 795, kerb: 196, fuel: 15, clearance: 200 },
    colours: [
      { name: "Flash Blue", image: DAM + "royal-enfield/motorcycles/scram-440/colours/product-shots/new/flash-blue/flash-blue1.png", hex: "#2b5fb0" },
      { name: "Flash Teal", image: DAM + "royal-enfield/motorcycles/scram-440/colours/product-shots/new/falsh-teal/flash-teal1.png", hex: "#23807b" },
      { name: "Trail Green", image: DAM + "royal-enfield/motorcycles/scram-440/colours/product-shots/new/trail-green/trail-green1.png", hex: "#516b46" },
      { name: "Trail Blue", image: DAM + "royal-enfield/motorcycles/scram-440/colours/product-shots/new/trail-blue/trail-blue1.png", hex: "#38587f" },
      { name: "Flash Grey", image: DAM + "royal-enfield/motorcycles/scram-440/colours/product-shots/new/flash-grey/flash-grey1.png", hex: "#7f8486" },
    ],
  },
  "bear-650": {
    cutout: DAM + "royal-enfield-revamp/book-a-test-ride/desktop/bear-650.webp",
    price: 378000,
    crop: [0.01, 0.01, 0.99, 0.98],
    size: [800, 501],
    specs: { engine: "648 cc parallel twin", power: "47.4 PS", torque: "56.5 Nm", gearbox: "6-speed", seat: null, kerb: 216, fuel: 13.7, clearance: null },
    colours: [
      { name: "Petrol Green", image: DAM + "royal-enfield/motorcycles/bear-650/rena/product-shots/petrol-green/petrol-green1.png", hex: "#1f4d49" },
      { name: "Wild Honey", image: DAM + "royal-enfield/motorcycles/bear-650/rena/product-shots/wild-honey/wild-honey1.png", hex: "#d39a2c" },
      { name: "Boardwalk White", image: DAM + "royal-enfield/motorcycles/bear-650/rena/product-shots/boardwalk-white/boardwalk-white1.png", hex: "#e7e4da" },
      { name: "Golden Shadow", image: DAM + "royal-enfield/motorcycles/bear-650/rena/product-shots/golden-shadow-black/golden-shadow-black1.png", hex: "#22211e" },
      { name: "Two Four Nine", image: DAM + "royal-enfield/motorcycles/bear-650/rena/product-shots/white-249/white1.png", hex: "#dfe1e1" },
    ],
  },
  "continental-gt-650": {
    cutout: DAM + "royal-enfield/motorcycles/continental-gt/revamp/navigation/navigation-bar-desktop-new.png",
    price: 358000,
    crop: [0.09, 0.17, 0.92, 0.88],
    size: [1920, 1080],
    specs: { engine: "648 cc parallel twin", power: "34.9 kW", torque: "52.3 Nm", gearbox: "6-speed", seat: 804, kerb: 214, fuel: 12.5, clearance: 174 },
    colours: [
      { name: "British Racing Green", image: DAM + "royal-enfield/india/motorcycles/continental-gt/new/colours/studio-shots/british-racing-green/new/british_racing_green_0000.png", hex: "#1d4633" },
      { name: "Rocker Red", image: DAM + "royal-enfield/india/motorcycles/continental-gt/new/colours/studio-shots/rocker-red/new/rocker_red_0000.png", hex: "#a51c20" },
      { name: "Mr Clean", image: DAM + "royal-enfield/india/motorcycles/continental-gt/new/colours/studio-shots/mr-clean/new/mr_clean_0000.png", hex: "#c9cdcf" },
      { name: "Apex Grey", image: DAM + "royal-enfield/india/motorcycles/continental-gt/new/colours/studio-shots/apex-grey/new/apex_grey_0000.png", hex: "#64696c" },
    ],
  },
};

export function official(slug: string): Official {
  const d = data[slug];
  return { ...d, platform: d.size[0] === 800 };
}
