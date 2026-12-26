/** What the calculator starts with. */
export const usual = { share: 20, months: 36, rate: 11 };

/** Equal monthly payments, with `share` percent of the price paid at the start. */
export function example(price: number, share = usual.share, months = usual.months, yearlyRate = usual.rate) {
  const down = Math.round((price * share) / 100 / 500) * 500;
  const loan = price - down;
  const r = yearlyRate / 1200;
  const grown = (1 + r) ** months;
  const monthly = Math.round(r ? (loan * r * grown) / (grown - 1) : loan / months);
  return { down, loan, monthly, interest: monthly * months - loan };
}

/** Keeps numbers from the address bar inside the calculator's limits. */
export const within = (text: string | null, low: number, high: number, otherwise: number) => {
  const n = Number(text);
  return text && n >= low && n <= high ? n : otherwise;
};
