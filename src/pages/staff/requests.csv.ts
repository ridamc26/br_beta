import type { APIRoute } from "astro";
import { moment, today } from "../../server/dates";
import { everyRequest } from "../../server/desk";
import { colourOf, nameOf } from "../../server/catalogue";
import { kinds, statuses } from "../../server/requests";

/** A cell for Excel. Text that looks like a formula is kept as text. */
const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
};

export const GET: APIRoute = async () => {
  const rows = await everyRequest();
  const head = ["Reference", "Received", "Wants", "Status", "Name", "Mobile", "Email", "Motorcycle", "Colour", "Registration", "Day asked for", "Part of day", "Confirmed for", "Details", "Staff notes"];
  const lines = rows.map((r) => [r.id, moment(r.created_at), kinds[r.kind].name, statuses[r.status].staff, r.name, r.mobile, r.email, nameOf(r.motorcycle), colourOf(r.motorcycle, r.colour), r.registration, r.day, r.part_of_day, r.booked_for && moment(r.booked_for), r.details, r.staff_note]);
  // The mark at the start tells Excel that this is Unicode text.
  return new Response(`\ufeff${[head, ...lines].map((l) => l.map(cell).join(",")).join("\r\n")}\r\n`, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="requests-${today()}.csv"` },
  });
};
