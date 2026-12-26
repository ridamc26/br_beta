// The two canteens whose members buy below the showroom price. Checked in
// December 2026 against the Canteen Stores Department's own purchase procedure
// (csdindia.gov.in) and the Home Ministry's notices about the police canteens.

export const canteens = [
  {
    id: "csd",
    name: "CSD",
    full: "Canteen Stores Department",
    who: "Army, Navy, Air Force and Coast Guard, serving or retired.",
    colour: "gorkha-green",
    papers: ["Canteen smart card", "PAN card", "Serving certificate. If you have retired, your discharge book or pension payment order"],
    steps: [
      ["Choose your motorcycle here", "We give you a quotation at the CSD price and an availability certificate."],
      ["Apply and pay CSD", "Upload both papers on the CSD AFD portal, or hand them in at your canteen. You pay CSD, not us."],
      ["Bring us the supply order", "CSD sends it to you after you pay. Show it with your identity card and take your motorcycle."],
    ],
    rule: "CSD allows one two-wheeler every four years.",
  },
  {
    id: "cpc",
    name: "CPC",
    full: "Central Police Canteen, now called Kendriya Police Kalyan Bhandar",
    who: "BSF, CRPF, CISF, ITBP, SSB, Assam Rifles, other central police and state police, serving or retired.",
    colour: "commando-sand",
    papers: ["Department identity card", "Authorisation letter from your nearest Bhandar"],
    steps: [
      ["Choose your motorcycle here", "We give you a quotation at the CPC price."],
      ["Get your authorisation letter", "Your nearest Kendriya Police Kalyan Bhandar gives it to you."],
      ["Bring us the letter", "Show it with your department identity card, pay, and take your motorcycle."],
    ],
    rule: "Your Bhandar can tell you how often you may buy.",
  },
] as const;
export type Canteen = (typeof canteens)[number];
