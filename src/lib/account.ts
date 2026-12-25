import "server-only";
import { cache } from "react";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, ensureSchema, hasDatabase, type EnquiryRow } from "./db";

/** Customer accounts: passwords hashed with scrypt, sessions stored server-side. */

export const ACCOUNT_COOKIE = "br_account";
const SESSION_DAYS = 30;

export type Customer = { id: string; name: string; email: string; phone: string; verified: boolean };

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
const N = 32768, r = 8, p = 1;

function derive(password: string, salt: Buffer, n = N) {
  return new Promise<Buffer>((ok, fail) =>
    scrypt(password.normalize("NFKC"), salt, 32, { N: n, r, p, maxmem: 128 * n * r * 2 }, (e, k) => (e ? fail(e) : ok(k))),
  );
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${N}$${salt.toString("base64url")}$${(await derive(password, salt)).toString("base64url")}`;
}
/** Always does the same amount of work, whether or not the account exists. */
export async function checkPassword(password: string, stored: string | undefined) {
  const [, n, salt, key] = (stored ?? `scrypt$${N}$${"A".repeat(22)}$${"A".repeat(43)}`).split("$");
  const got = await derive(password, Buffer.from(salt, "base64url"), Number(n));
  return timingSafeEqual(got, Buffer.from(key, "base64url")) && stored !== undefined;
}

export async function startSession(customerId: string) {
  const token = randomBytes(32).toString("base64url");
  const sql = db();
  await sql`delete from customer_sessions where expires_at < now()`;
  await sql`insert into customer_sessions (token_hash, customer_id, expires_at)
            values (${hashToken(token)}, ${customerId}, now() + make_interval(days => ${SESSION_DAYS}))`;
  (await cookies()).set(ACCOUNT_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(ACCOUNT_COOKIE)?.value;
  if (token) await db()`delete from customer_sessions where token_hash = ${hashToken(token)}`;
  jar.delete(ACCOUNT_COOKIE);
}

/** The signed-in customer, or null. Never throws, so public pages keep working if the database is down. */
export const currentCustomer = cache(async (): Promise<Customer | null> => {
  const token = (await cookies()).get(ACCOUNT_COOKIE)?.value;
  if (!token || !hasDatabase()) return null;
  try {
    await ensureSchema();
    const [c] = await db()<{ id: string; name: string; email: string; phone: string; verified_at: Date | null }[]>`
      select c.id, c.name, c.email, c.phone, c.verified_at
      from customer_sessions s join customers c on c.id = s.customer_id
      where s.token_hash = ${hashToken(token)} and s.expires_at > now()`;
    return c ? { id: String(c.id), name: c.name, email: c.email, phone: c.phone, verified: c.verified_at !== null } : null;
  } catch (e) {
    console.error("Could not read the customer session", e);
    return null;
  }
});

export async function requireCustomer() {
  const c = await currentCustomer();
  if (!c) redirect("/account/login");
  return c;
}

export async function createToken(customerId: string, purpose: "verify" | "reset") {
  const token = randomBytes(32).toString("base64url");
  const sql = db();
  await sql`delete from customer_tokens where (customer_id = ${customerId} and purpose = ${purpose}) or expires_at < now()`;
  await sql`insert into customer_tokens (token_hash, customer_id, purpose, expires_at)
            values (${hashToken(token)}, ${customerId}, ${purpose}, now() + make_interval(hours => ${purpose === "reset" ? 1 : 168}))`;
  return token;
}

/** Uses up a token and returns whose it was. */
export async function redeemToken(token: string, purpose: "verify" | "reset") {
  const [row] = await db()<{ customer_id: string }[]>`
    delete from customer_tokens
    where token_hash = ${hashToken(token)} and purpose = ${purpose} and expires_at > now()
    returning customer_id`;
  return row ? String(row.customer_id) : null;
}

export async function savedSlugs(customerId: string) {
  const rows = await db()<{ slug: string }[]>`select slug from saved_bikes where customer_id = ${customerId} order by created_at desc`;
  return rows.map((x) => x.slug);
}

export type GarageBike = { id: string; model: string; reg_number: string };
export async function garageOf(customerId: string) {
  return db()<GarageBike[]>`select id, model, reg_number from garage where customer_id = ${customerId} order by created_at`;
}

export async function requestsOf(customerId: string) {
  return db()<EnquiryRow[]>`select * from enquiries where customer_id = ${customerId} order by created_at desc limit 50`;
}
