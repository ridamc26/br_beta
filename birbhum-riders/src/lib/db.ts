import "server-only";
import postgres from "postgres";

/**
 * Postgres connection (Supabase in production).
 * Use Supabase's *transaction pooler* URL (port 6543) on Vercel.
 */
declare global {
  var __sql: ReturnType<typeof postgres> | undefined;
  var __schemaReady: Promise<void> | undefined;
}

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See DEPLOY.md.");
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  return postgres(url, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    ssl: local ? false : "require",
  });
}

export function db() {
  globalThis.__sql ??= create();
  return globalThis.__sql;
}

/** Creates tables on first use, so a fresh database works without a manual step. */
export function ensureSchema() {
  globalThis.__schemaReady ??= (async () => {
    const sql = db();
    await sql`
      create table if not exists enquiries (
        id            bigserial primary key,
        created_at    timestamptz not null default now(),
        updated_at    timestamptz not null default now(),
        kind          text not null,
        name          text not null,
        phone         text not null,
        email         text,
        model         text,
        preferred_date date,
        preferred_time text,
        reg_number    text,
        service_type  text,
        message       text,
        status        text not null default 'new' check (status in ('new','contacted','closed')),
        staff_note    text,
        consent_at    timestamptz not null,
        ip_hash       text
      )`;
    await sql`create index if not exists enquiries_created_idx on enquiries (created_at desc)`;
    await sql`create index if not exists enquiries_ip_idx on enquiries (ip_hash, created_at)`;
    await sql`
      create table if not exists login_attempts (
        id bigserial primary key,
        at timestamptz not null default now(),
        ip_hash text not null,
        ok boolean not null
      )`;
    await sql`create index if not exists login_attempts_ip_idx on login_attempts (ip_hash, at)`;
    // Supabase exposes the public schema through its REST API. Turning on row-level
    // security with no policies blocks that route entirely; the website connects
    // as the database owner and is unaffected.
    await sql`alter table enquiries enable row level security`;
    await sql`alter table login_attempts enable row level security`;
  })().catch((e) => {
    globalThis.__schemaReady = undefined;
    throw e;
  });
  return globalThis.__schemaReady;
}

export type EnquiryRow = {
  id: string;
  created_at: Date;
  updated_at: Date;
  kind: string;
  name: string;
  phone: string;
  email: string | null;
  model: string | null;
  preferred_date: Date | string | null;
  preferred_time: string | null;
  reg_number: string | null;
  service_type: string | null;
  message: string | null;
  status: "new" | "contacted" | "closed";
  staff_note: string | null;
  consent_at: Date;
};
