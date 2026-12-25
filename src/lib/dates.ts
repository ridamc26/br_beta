/** Dates shown in India time. */
const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const fmtDate = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", year: "numeric" });

export const when = (d: Date) => fmt.format(new Date(d));
export const day = (d: Date | string | null) => {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d + "T00:00:00+05:30") : d;
  return fmtDate.format(date);
};
