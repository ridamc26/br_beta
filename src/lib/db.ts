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

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See DEPLOY.md.");
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  return postgres(url, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    onnotice: () => {},
    ssl: local ? false : "require",
  });
}

export function db() {
  globalThis.__sql ??= create();
  return globalThis.__sql;
}

/** Raise this number whenever `schema` below changes. */
const SCHEMA_VERSION = 2;

// Every statement is safe to run again on a database that already has data.
const schema = `
  create table if not exists enquiries (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    kind text not null,
    name text not null,
    phone text not null,
    email text,
    model text,
    preferred_date date,
    preferred_time text,
    reg_number text,
    service_type text,
    message text,
    status text not null default 'new',
    staff_note text,
    consent_at timestamptz not null,
    ip_hash text
  );
  create table if not exists login_attempts (
    id bigserial primary key,
    at timestamptz not null default now(),
    ip_hash text not null,
    ok boolean not null
  );
  alter table login_attempts add column if not exists scope text not null default 'staff';
  alter table login_attempts add column if not exists subject text;

  create table if not exists customers (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    email text not null unique,
    name text not null,
    phone text not null,
    password_hash text not null,
    verified_at timestamptz
  );
  create table if not exists customer_sessions (
    token_hash text primary key,
    customer_id bigint not null references customers(id) on delete cascade,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null
  );
  create table if not exists customer_tokens (
    token_hash text primary key,
    customer_id bigint not null references customers(id) on delete cascade,
    purpose text not null check (purpose in ('verify','reset')),
    expires_at timestamptz not null
  );
  create table if not exists saved_bikes (
    customer_id bigint not null references customers(id) on delete cascade,
    slug text not null,
    created_at timestamptz not null default now(),
    primary key (customer_id, slug)
  );
  create table if not exists garage (
    id bigserial primary key,
    customer_id bigint not null references customers(id) on delete cascade,
    model text not null,
    reg_number text not null,
    created_at timestamptz not null default now(),
    unique (customer_id, reg_number)
  );
  create table if not exists bike_settings (
    slug text primary key,
    price integer check (price is null or price > 0),
    hidden boolean not null default false,
    note text,
    updated_at timestamptz not null default now()
  );
  create table if not exists offers (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    title text not null,
    body text not null,
    ends_on date,
    active boolean not null default true
  );

  alter table enquiries add column if not exists customer_id bigint references customers(id) on delete set null;
  alter table enquiries add column if not exists confirmed_date date;
  alter table enquiries add column if not exists confirmed_time text;
  alter table enquiries add column if not exists reply text;
  alter table enquiries drop constraint if exists enquiries_status_check;
  alter table enquiries add constraint enquiries_status_check
    check (status in ('new','contacted','confirmed','closed','cancelled'));

  create index if not exists enquiries_created_idx on enquiries (created_at desc);
  create index if not exists enquiries_ip_idx on enquiries (ip_hash, created_at);
  create index if not exists enquiries_customer_idx on enquiries (customer_id);
  create index if not exists login_attempts_ip_idx on login_attempts (ip_hash, at);
  create index if not exists login_attempts_subject_idx on login_attempts (subject, at);
  create index if not exists customer_sessions_customer_idx on customer_sessions (customer_id);
  create index if not exists customer_tokens_customer_idx on customer_tokens (customer_id);

  -- Supabase exposes the public schema through its REST API. Row-level security
  -- with no policies blocks that route entirely; the website connects as the
  -- database owner and is unaffected.
  alter table enquiries enable row level security;
  alter table login_attempts enable row level security;
  alter table customers enable row level security;
  alter table customer_sessions enable row level security;
  alter table customer_tokens enable row level security;
  alter table saved_bikes enable row level security;
  alter table garage enable row level security;
  alter table bike_settings enable row level security;
  alter table offers enable row level security;
`;

/** Creates or updates the tables on first use, so no manual database step is needed. */
export function ensureSchema() {
  globalThis.__schemaReady ??= (async () => {
    const sql = db();
    await sql`create table if not exists app_meta (key text primary key, value integer not null)`.catch((e) => {
      // Two servers creating the table at the same instant: one of them loses harmlessly.
      if (e?.code !== "23505" && e?.code !== "42P07") throw e;
    });
    const [row] = await sql<{ value: number }[]>`select value from app_meta where key = 'schema'`;
    if (row && row.value >= SCHEMA_VERSION) return;
    await sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(602017)`;
      await tx.unsafe(schema);
      await tx`alter table app_meta enable row level security`;
      await tx`insert into app_meta (key, value) values ('schema', ${SCHEMA_VERSION})
               on conflict (key) do update set value = excluded.value`;
    });
  })().catch((e) => {
    globalThis.__schemaReady = undefined;
    throw e;
  });
  return globalThis.__schemaReady;
}

export type Status = "new" | "contacted" | "confirmed" | "closed" | "cancelled";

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
  status: Status;
  staff_note: string | null;
  consent_at: Date;
  customer_id: string | null;
  confirmed_date: Date | string | null;
  confirmed_time: string | null;
  reply: string | null;
};
