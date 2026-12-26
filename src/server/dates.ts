// The showroom works in Indian time, wherever the server is.
const zone = "Asia/Kolkata";

/** Today's date at the showroom, as 2026-12-31. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: zone, dateStyle: "short" }).format(new Date());
export const daysFromToday = (n: number) => {
  const d = new Date(`${today()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** "Saturday 10 January" for a plain date such as 2027-01-10. */
export const dayName = (day: string | Date) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .format(typeof day === "string" ? new Date(`${day}T00:00:00Z`) : day)
    .replace(",", "");

/** "Sat 10 Jan, 11:00 AM" for a moment. */
export const moment = (at: Date) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: zone })
    .format(at)
    .replace(/\b(am|pm)\b/, (x) => x.toUpperCase())
    .replace(/^(\w{3}),/, "$1");

export function ago(at: Date) {
  const minutes = Math.round((Date.now() - at.getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 12) return `${Math.round(minutes / 60)} h ago`;
  return moment(at);
}

/** Turns a date and time typed at the showroom into a moment. */
export const atShowroom = (day: string, time: string) => new Date(`${day}T${time}:00+05:30`);
/** And back, for the form fields. */
export const forFields = (at: Date | null) => {
  if (!at) return { day: "", time: "" };
  const [day, time] = new Intl.DateTimeFormat("sv-SE", { timeZone: zone, dateStyle: "short", timeStyle: "short" }).format(at).split(" ");
  return { day, time };
};
