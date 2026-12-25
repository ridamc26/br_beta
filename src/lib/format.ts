export const rupees = (n: number) => `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n)}`;

/** Monthly instalment on a reducing balance. */
export function emi(principal: number, yearlyRate: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const i = yearlyRate / 1200;
  if (i === 0) return principal / months;
  const f = (1 + i) ** months;
  return (principal * i * f) / (f - 1);
}
