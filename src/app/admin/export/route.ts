import { cookies } from "next/headers";
import { isValidSessionValue, SESSION_COOKIE } from "@/lib/auth";
import { cleanFilters, listEnquiries } from "@/lib/admin-data";
import { kinds, type Kind } from "@/lib/enquiry";

const ist = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
});

function cell(v: unknown) {
  let s = v == null ? "" : v instanceof Date ? ist.format(v) : String(v);
  // Block spreadsheet formula injection from customer-typed text.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const c = await cookies();
  if (!isValidSessionValue(c.get(SESSION_COOKIE)?.value)) {
    return new Response("Not signed in", { status: 401 });
  }
  const url = new URL(request.url);
  const f = cleanFilters(Object.fromEntries(url.searchParams));
  const rows = await listEnquiries({ ...f, status: f.status ?? "all" }, 10000);

  const header = ["Ref", "Received (IST)", "Type", "Status", "Name", "Mobile", "Email", "Motorcycle", "Registration", "Service type", "Preferred date", "Preferred time", "Booked date", "Booked time", "Message", "Staff note"];
  const lines = rows.map((r) =>
    [
      r.id, r.created_at, kinds[r.kind as Kind] ?? r.kind, r.status, r.name, r.phone, r.email, r.model, r.reg_number,
      r.service_type, r.preferred_date instanceof Date ? r.preferred_date.toISOString().slice(0, 10) : r.preferred_date,
      r.preferred_time, r.confirmed_date instanceof Date ? r.confirmed_date.toISOString().slice(0, 10) : r.confirmed_date, r.confirmed_time, r.message, r.staff_note,
    ].map(cell).join(","),
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="birbhum-riders-enquiries-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
