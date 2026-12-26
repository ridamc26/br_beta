// Everything the staff pages read and change.
import type { APIContext } from "astro";
import { bySlug, motorcycles } from "../lib/motorcycles";
import type { Offer } from "./catalogue";
import type { Customer, Owned } from "./customers";
import { atShowroom } from "./dates";
import { query } from "./db";
import { text, type Problems } from "./fields";
import { later } from "./later";
import { columns, isStatus, tellCancelled, tellConfirmed, type Request, type Status } from "./requests";

const PAGE = 40;

/** Search by name, mobile number, registration, motorcycle or reference. */
function match(q: string) {
  const digits = q.replace(/\D/g, "");
  const slugs = motorcycles.filter((m) => m.name.toLowerCase().includes(q.toLowerCase())).map((m) => m.slug);
  return { like: `%${q.replace(/[\\%_]/g, "\\$&")}%`, digits: digits.length >= 3 ? `%${digits}%` : null, slugs, plate: `%${q.replace(/\s/g, "").replace(/[\\%_]/g, "\\$&")}%` };
}

export const requestList = (status: Status | "all", q: string, page: number) =>
  query(async (sql) => {
    const m = match(q);
    const where = sql`${status === "all" ? sql`true` : sql`status = ${status}`} and ${
      q
        ? sql`(name ilike ${m.like} or mobile like ${m.digits} or id::text = ${q} or replace(registration, ' ', '') ilike ${m.plate} or motorcycle in ${sql(m.slugs.length ? m.slugs : [""])})`
        : sql`true`
    }`;
    const [rows, counts] = await Promise.all([
      sql<Request[]>`select ${sql.unsafe(columns)} from web.requests where ${where} order by ${status === "confirmed" ? sql`booked_for nulls last, id` : sql`id desc`} limit ${PAGE + 1} offset ${(page - 1) * PAGE}`,
      sql<{ status: Status; n: number }[]>`select status, count(*)::int as n from web.requests group by status`,
    ]);
    return { rows: rows.slice(0, PAGE), more: rows.length > PAGE, counts: new Map(counts.map((c) => [c.status, c.n])) };
  });

export const oneRequest = (id: string) =>
  query(async (sql) => {
    const [r] = await sql<Request[]>`select ${sql.unsafe(columns)} from web.requests where id = ${id}`;
    if (!r) return null;
    const others = await sql<Request[]>`select ${sql.unsafe(columns)} from web.requests where mobile = ${r.mobile} and id <> ${id} order by id desc limit 10`;
    return { r, others };
  });

/** Saves what staff did with a request, and emails the customer when a time is set or it is cancelled. */
export async function updateRequest(id: string, form: FormData): Promise<Problems | null> {
  const status = text(form, "status", 12);
  if (!isStatus(status)) return { form: "Please choose a status." };
  const day = text(form, "booked_day", 10), time = text(form, "booked_time", 5);
  let booked: Date | null = null;
  if (day || time) {
    booked = atShowroom(day, time);
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || !/^\d\d:\d\d$/.test(time) || Number.isNaN(booked.getTime())) return { booked_day: "Please give both the day and the time." };
  }
  const before = await oneRequest(id);
  if (!before) return { form: "This request is no longer there." };
  const visit = before.r.kind === "test-ride" || before.r.kind === "service";
  if (visit && status === "confirmed" && !booked) return { booked_day: "Set the day and time before you confirm." };
  const [after] = await query((sql) => sql<Request[]>`
    update web.requests set status = ${status}, booked_for = ${booked}, staff_note = ${text(form, "staff_note", 2000) || null}, updated_at = now()
    where id = ${id} returning ${sql.unsafe(columns)}`);
  if (!visit) return null;
  const moved = after.booked_for?.getTime() !== before.r.booked_for?.getTime();
  if (after.status === "confirmed" && (before.r.status !== "confirmed" || moved)) later(tellConfirmed(after));
  if (after.status === "cancelled" && before.r.status !== "cancelled") later(tellCancelled(after));
  return null;
}
export const deleteRequest = (id: string) => query((sql) => sql`delete from web.requests where id = ${id}`);

export const everyRequest = () => query((sql) => sql<Request[]>`select ${sql.unsafe(columns)} from web.requests order by id desc limit 20000`);

/* -------------------------------------------------------- motorcycles */

export async function saveMotorcycle(form: FormData): Promise<Problems | null> {
  const motorcycle = text(form, "motorcycle", 60);
  const m = bySlug.get(motorcycle);
  if (!m) return { form: "This motorcycle is not in the list." };
  const typed = text(form, "price", 15).replace(/[^\d]/g, "");
  const price = typed ? Number(typed) : null;
  if (price !== null && (price < 50_000 || price > 5_000_000)) return { [`price-${motorcycle}`]: "Please check this price." };
  const showroom = text(form, "showroom", 5);
  const row = {
    motorcycle,
    price: price === m.price ? null : price,
    hidden: form.get("hidden") === "on",
    showroom: showroom === "here" || showroom === "order" ? showroom : null,
    note: text(form, "note", 300) || null,
    updated_at: new Date(),
  };
  await query((sql) => sql`insert into web.catalogue ${sql(row)} on conflict (motorcycle) do update set ${sql(row)}`);
  return null;
}

/* ------------------------------------------------------------- offers */

export const everyOffer = () => query((sql) => sql<Offer[]>`select id, title, details, to_char(ends_on, 'YYYY-MM-DD') as ends_on, shown from web.offers order by id desc`);
export async function saveOffer(form: FormData): Promise<Problems | null> {
  const id = text(form, "id", 12);
  const row = { title: text(form, "title", 120), details: text(form, "details", 600) || null, ends_on: text(form, "ends_on", 10) || null, shown: form.get("shown") === "on" };
  if (row.title.length < 3) return { title: "Please write a short title." };
  if (row.ends_on && !/^\d{4}-\d\d-\d\d$/.test(row.ends_on)) return { ends_on: "Please check this date." };
  await query((sql) => (id ? sql`update web.offers set ${sql(row)} where id = ${id}` : sql`insert into web.offers ${sql(row)}`));
  return null;
}
export const deleteOffer = (id: string) => query((sql) => sql`delete from web.offers where id = ${id}`);

/** After a change to prices or offers, visitors see it straight away. */
export async function refreshSite(cache: APIContext["cache"]) {
  try {
    if (process.env.VERCEL) {
      const { dangerouslyDeleteByTag } = await import("@vercel/functions");
      await dangerouslyDeleteByTag("site");
    } else await cache.invalidate({ tags: ["site"] });
  } catch (e) {
    // The pages still renew themselves within ten minutes.
    console.error("The kept pages could not be cleared:", e);
  }
}

/* ---------------------------------------------------------- customers */

export const customerList = (q: string) =>
  query(async (sql) => {
    const m = match(q);
    return sql<(Customer & { bookings: number })[]>`
      select c.id, c.created_at, c.name, c.mobile, c.email, c.email_confirmed_at, (select count(*)::int from web.requests r where r.customer_id = c.id) as bookings
      from web.customers c where ${q ? sql`(c.name ilike ${m.like} or c.email ilike ${m.like} or c.mobile like ${m.digits})` : sql`true`} order by c.id desc limit 100`;
  });
export const oneCustomer = (id: string) =>
  query(async (sql) => {
    const [c] = await sql<Customer[]>`select id, created_at, name, mobile, email, email_confirmed_at from web.customers where id = ${id}`;
    if (!c) return null;
    const [requests, garage] = await Promise.all([
      sql<Request[]>`select ${sql.unsafe(columns)} from web.requests where customer_id = ${id} order by id desc limit 50`,
      sql<Owned[]>`select id, motorcycle, registration from web.garage where customer_id = ${id} order by id`,
    ]);
    return { c, requests, garage };
  });
