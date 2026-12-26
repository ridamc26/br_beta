-- Tables for the website. Safe to run again at any time: it adds what is missing and never removes data.
-- They live in their own schema, which Supabase does not open to the internet.

create schema if not exists web;

create table if not exists web.customers (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  mobile text not null,
  email text not null,
  password text not null,
  email_confirmed_at timestamptz
);
create unique index if not exists customers_email on web.customers (lower(email));

-- Signed-in browsers. Only a fingerprint of each cookie is kept.
create table if not exists web.sessions (
  token text primary key,
  customer_id bigint not null references web.customers on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists sessions_customer on web.sessions (customer_id);

-- One-time links for confirming an email address or setting a new password.
create table if not exists web.links (
  token text primary key,
  customer_id bigint not null references web.customers on delete cascade,
  purpose text not null check (purpose in ('confirm-email', 'new-password')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists links_customer on web.links (customer_id);

create table if not exists web.requests (
  id bigint generated always as identity (start with 1001) primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  kind text not null check (kind in ('test-ride', 'service', 'price', 'csd', 'cpc', 'finance', 'exchange', 'message')),
  status text not null default 'new' check (status in ('new', 'called', 'confirmed', 'finished', 'cancelled')),
  customer_id bigint references web.customers on delete set null,
  name text not null,
  mobile text not null,
  email text,
  motorcycle text,
  colour text,
  day date,
  part_of_day text,
  registration text,
  details text,
  booked_for timestamptz,
  staff_note text,
  sender text
);
-- Tables made before CSD and CPC prices were on the website learn the two new kinds.
alter table web.requests drop constraint if exists requests_kind_check;
alter table web.requests add constraint requests_kind_check check (kind in ('test-ride', 'service', 'price', 'csd', 'cpc', 'finance', 'exchange', 'message'));
create index if not exists requests_status on web.requests (status, created_at desc);
create index if not exists requests_customer on web.requests (customer_id);
create index if not exists requests_sender on web.requests (sender, created_at);

create table if not exists web.saved (
  customer_id bigint not null references web.customers on delete cascade,
  motorcycle text not null,
  colour text,
  created_at timestamptz not null default now(),
  primary key (customer_id, motorcycle)
);

-- Motorcycles the customer already owns, so that booking a service takes one tap.
create table if not exists web.garage (
  id bigint generated always as identity primary key,
  customer_id bigint not null references web.customers on delete cascade,
  created_at timestamptz not null default now(),
  motorcycle text not null,
  registration text
);
create index if not exists garage_customer on web.garage (customer_id);

-- What staff have changed about a model. Everything else comes from src/data/motorcycles.json.
create table if not exists web.catalogue (
  motorcycle text primary key,
  updated_at timestamptz not null default now(),
  price integer check (price between 50000 and 5000000),
  hidden boolean not null default false,
  showroom text check (showroom in ('here', 'order')),
  note text
);

create table if not exists web.offers (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  title text not null,
  details text,
  ends_on date,
  shown boolean not null default true
);

-- Failed sign-ins, to slow down guessing.
create table if not exists web.tries (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who text not null
);
create index if not exists tries_who on web.tries (who, at);

alter table web.customers enable row level security;
alter table web.sessions enable row level security;
alter table web.links enable row level security;
alter table web.requests enable row level security;
alter table web.saved enable row level security;
alter table web.garage enable row level security;
alter table web.catalogue enable row level security;
alter table web.offers enable row level security;
alter table web.tries enable row level security;
