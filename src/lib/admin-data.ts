import "server-only";
import { db, ensureSchema, type EnquiryRow } from "./db";
import { kinds } from "./enquiry";
export { day, when } from "./dates";

export type Filters = { status?: string; kind?: string; q?: string };

export function cleanFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const one = (v: unknown) => (typeof v === "string" ? v : undefined);
  const status = one(sp.status);
  const kind = one(sp.kind);
  const q = one(sp.q)?.trim().slice(0, 60);
  return {
    status: status && ["new", "contacted", "confirmed", "closed", "cancelled", "all"].includes(status) ? status : undefined,
    kind: kind && kind in kinds ? kind : undefined,
    q: q || undefined,
  };
}

export async function listEnquiries(f: Filters, limit = 200) {
  await ensureSchema();
  const sql = db();
  const status = f.status && f.status !== "all" ? f.status : null;
  const kind = f.kind ?? null;
  const like = f.q ? `%${f.q.replace(/[%_\\]/g, (c) => "\\" + c)}%` : null;
  return sql<EnquiryRow[]>`
    select * from enquiries
    where (${status}::text is null or status = ${status})
      and (${kind}::text is null or kind = ${kind})
      and (${like}::text is null or name ilike ${like} or phone ilike ${like} or coalesce(model,'') ilike ${like} or coalesce(reg_number,'') ilike ${like})
    order by created_at desc
    limit ${limit}`;
}

export async function stats() {
  await ensureSchema();
  const [s] = await db()<{ new: number; today: number; week: number; total: number }[]>`
    select
      count(*) filter (where status = 'new')::int as new,
      count(*) filter (where created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')::int as today,
      count(*) filter (where created_at >= now() - interval '7 days')::int as week,
      count(*)::int as total
    from enquiries`;
  return s;
}

export async function getEnquiry(id: number) {
  await ensureSchema();
  const rows = await db()<EnquiryRow[]>`select * from enquiries where id = ${id}`;
  return rows[0];
}

export type CustomerRow = { id: string; created_at: Date; name: string; email: string; phone: string; verified: boolean; requests: number; bikes: string | null };

export async function listCustomers(q?: string) {
  await ensureSchema();
  const like = q ? `%${q.replace(/[%_\\]/g, (c) => "\\" + c)}%` : null;
  return db()<CustomerRow[]>`
    select c.id, c.created_at, c.name, c.email, c.phone, c.verified_at is not null as verified,
      (select count(*)::int from enquiries e where e.customer_id = c.id) as requests,
      (select string_agg(g.model || ' ' || g.reg_number, ', ') from garage g where g.customer_id = c.id) as bikes
    from customers c
    where ${like}::text is null or c.name ilike ${like} or c.email ilike ${like} or c.phone ilike ${like}
    order by c.created_at desc limit 200`;
}

export type OfferRow = { id: string; title: string; body: string; ends_on: Date | null; active: boolean; over: boolean };

export async function listOffers() {
  await ensureSchema();
  return db()<OfferRow[]>`
    select id, title, body, ends_on, active, coalesce(ends_on < (now() at time zone 'Asia/Kolkata')::date, false) as over
    from offers order by id desc`;
}
