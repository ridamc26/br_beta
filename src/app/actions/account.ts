"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { checkPassword, createToken, currentCustomer, endSession, hashPassword, redeemToken, requireCustomer, startSession } from "@/lib/account";
import { db, ensureSchema } from "@/lib/db";
import { customerEmailReady, mailReset, mailWelcome } from "@/lib/email";
import { indianMobile, registration } from "@/lib/enquiry";
import { getModel, modelNames } from "@/lib/models";
import { ipHash } from "@/lib/security";

export type AccountState = { error?: string; ok?: string; fields?: Partial<Record<string, string>>; values?: Record<string, string> };

const DOWN = "We couldn't reach your account just now. Please try again in a minute.";
const email = z.string().trim().toLowerCase().max(160).regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address");
const password = z.string().min(10, "Use at least 10 characters").max(200, "Use fewer than 200 characters");
const name = z.string().trim().min(2, "Enter your name").max(80, "Use fewer than 80 characters");

const read = (fd: FormData, ...keys: string[]) => Object.fromEntries(keys.map((k) => [k, String(fd.get(k) ?? "")]));
const fieldErrors = (e: z.ZodError) => {
  const out: Record<string, string> = {};
  for (const i of e.issues) out[String(i.path[0])] ??= i.message;
  return out;
};
/** Only ever return to a page on this site. */
const safeNext = (v: unknown) => {
  const s = String(v ?? "");
  return /^\/(?![/\\])[\w\-/#?=&%.]*$/.test(s) ? s : "/account";
};

/** At most `max` recent failures from one connection, or against one email address. */
async function tooMany(scope: string, subject: string, max: number) {
  const ip = await ipHash();
  const [{ n, m }] = await db()<{ n: number; m: number }[]>`
    select count(*) filter (where ip_hash = ${ip})::int as n, count(*) filter (where subject = ${subject})::int as m
    from login_attempts
    where scope = ${scope} and ok = false and at > now() - interval '15 minutes' and (ip_hash = ${ip} or subject = ${subject})`;
  return n >= max * 2 || m >= max;
}
async function record(scope: string, subject: string, ok: boolean) {
  await db()`insert into login_attempts (scope, subject, ip_hash, ok) values (${scope}, ${subject}, ${await ipHash()}, ${ok})`;
}

export async function signUp(_: AccountState, fd: FormData): Promise<AccountState> {
  const values = read(fd, "name", "email", "phone");
  if (String(fd.get("company") ?? "")) return { error: DOWN, values };
  const parsed = z.object({ name, email, phone: indianMobile, password, consent: z.literal("yes", { error: "Please agree to continue" }) })
    .safeParse({ ...values, password: String(fd.get("password") ?? ""), consent: fd.get("consent") });
  if (!parsed.success) return { error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error), values };
  const d = parsed.data;
  try {
    await ensureSchema();
    if (await tooMany("signup", d.email, 5)) return { error: "Too many attempts. Try again in 15 minutes.", values };
    // Counted as an attempt whatever happens, so sign-up can't be used to test lists of addresses.
    await record("signup", d.email, false);
    const [c] = await db()<{ id: string }[]>`
      insert into customers (name, email, phone, password_hash) values (${d.name}, ${d.email}, ${d.phone}, ${await hashPassword(d.password)})
      on conflict (email) do nothing returning id`;
    if (!c) return { error: "There is already an account with this email. Sign in, or reset your password.", values };
    const id = String(c.id);
    await startSession(id);
    const token = await createToken(id, "verify");
    after(() => mailWelcome({ id, name: d.name, email: d.email, token }));
  } catch (e) {
    console.error("Sign up failed", e);
    return { error: DOWN, values };
  }
  redirect(safeNext(fd.get("next")));
}

export async function signIn(_: AccountState, fd: FormData): Promise<AccountState> {
  const values = read(fd, "email");
  const parsed = email.safeParse(values.email);
  if (!parsed.success) return { error: "Enter the email you signed up with.", values };
  try {
    await ensureSchema();
    if (await tooMany("customer", parsed.data, 6)) return { error: "Too many attempts. Try again in 15 minutes, or reset your password.", values };
    const [c] = await db()<{ id: string; password_hash: string }[]>`select id, password_hash from customers where email = ${parsed.data}`;
    const ok = await checkPassword(String(fd.get("password") ?? "").slice(0, 200), c?.password_hash);
    await record("customer", parsed.data, ok);
    if (!ok) return { error: "That email and password don't match.", values };
    await startSession(String(c.id));
  } catch (e) {
    console.error("Sign in failed", e);
    return { error: DOWN, values };
  }
  redirect(safeNext(fd.get("next")));
}

export async function signOut() {
  await endSession();
  redirect("/account/login?bye=1");
}

export async function requestReset(_: AccountState, fd: FormData): Promise<AccountState> {
  const values = read(fd, "email");
  const parsed = email.safeParse(values.email);
  if (!parsed.success) return { error: "Enter a valid email address.", values };
  if (!customerEmailReady()) return { error: "We can't send reset emails yet. Please call or WhatsApp the showroom and we'll help.", values };
  try {
    await ensureSchema();
    if (await tooMany("reset", parsed.data, 3)) return { error: "Too many requests. Try again in 15 minutes.", values };
    await record("reset", parsed.data, false);
    const [c] = await db()<{ id: string; name: string }[]>`select id, name from customers where email = ${parsed.data}`;
    if (c) {
      const token = await createToken(String(c.id), "reset");
      after(() => mailReset({ name: c.name, email: parsed.data, token }));
    }
  } catch (e) {
    console.error("Reset request failed", e);
    return { error: DOWN, values };
  }
  return { ok: "If there is an account with that email, a reset link is on its way. It works for 1 hour." };
}

export async function resetPassword(_: AccountState, fd: FormData): Promise<AccountState> {
  const parsed = password.safeParse(String(fd.get("password") ?? ""));
  if (!parsed.success) return { fields: { password: parsed.error.issues[0].message } };
  try {
    await ensureSchema();
    const id = await redeemToken(String(fd.get("token") ?? ""), "reset");
    if (!id) return { error: "This link has expired or was already used. Ask for a new one." };
    const sql = db();
    // The link arrived by email, so the address is proven too. Every other device is signed out.
    await sql`update customers set password_hash = ${await hashPassword(parsed.data)}, verified_at = coalesce(verified_at, now()) where id = ${id}`;
    await sql`delete from customer_sessions where customer_id = ${id}`;
    await startSession(id);
  } catch (e) {
    console.error("Reset failed", e);
    return { error: DOWN };
  }
  redirect("/account?reset=1");
}

export async function verifyEmail(fd: FormData) {
  await ensureSchema();
  const id = await redeemToken(String(fd.get("token") ?? ""), "verify");
  if (!id) redirect("/account/verify?expired=1");
  const sql = db();
  const [c] = await sql<{ email: string }[]>`update customers set verified_at = now() where id = ${id} returning email`;
  // The address is proven, so earlier requests sent with it belong to this customer.
  await sql`update enquiries set customer_id = ${id} where customer_id is null and lower(email) = ${c.email}`;
  redirect((await currentCustomer()) ? "/account?verified=1" : "/account/login?verified=1");
}

export async function resendVerification() {
  const c = await requireCustomer();
  if (!c.verified && customerEmailReady() && !(await tooMany("verify", c.email, 3))) {
    await record("verify", c.email, false);
    const token = await createToken(c.id, "verify");
    after(() => mailWelcome({ ...c, token }));
  }
  redirect("/account?sent=1");
}

export async function updateDetails(_: AccountState, fd: FormData): Promise<AccountState> {
  const c = await requireCustomer();
  const values = read(fd, "name", "phone");
  const parsed = z.object({ name, phone: indianMobile }).safeParse(values);
  if (!parsed.success) return { error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error), values };
  await db()`update customers set name = ${parsed.data.name}, phone = ${parsed.data.phone} where id = ${c.id}`;
  revalidatePath("/account");
  return { ok: "Details saved." };
}

export async function toggleSaved(fd: FormData) {
  const slug = String(fd.get("slug") ?? "");
  if (!getModel(slug)) return;
  const c = await currentCustomer();
  if (!c) redirect(`/account/login?next=${encodeURIComponent(`/motorcycles/${slug}`)}`);
  const sql = db();
  const gone = await sql`delete from saved_bikes where customer_id = ${c.id} and slug = ${slug} returning slug`;
  if (gone.length === 0) await sql`insert into saved_bikes (customer_id, slug) values (${c.id}, ${slug}) on conflict do nothing`;
  revalidatePath("/account");
  revalidatePath(`/motorcycles/${slug}`);
}

export async function addGarageBike(_: AccountState, fd: FormData): Promise<AccountState> {
  const c = await requireCustomer();
  const values = read(fd, "model", "reg_number");
  const parsed = z.object({
    model: z.string().refine((v) => (modelNames as string[]).includes(v) || v === "Other / older model", "Choose your motorcycle"),
    reg_number: registration,
  }).safeParse(values);
  if (!parsed.success) return { error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error), values };
  const sql = db();
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from garage where customer_id = ${c.id}`;
  if (n >= 10) return { error: "You can keep up to 10 motorcycles here.", values };
  await sql`insert into garage (customer_id, model, reg_number) values (${c.id}, ${parsed.data.model}, ${parsed.data.reg_number}) on conflict do nothing`;
  revalidatePath("/account");
  return { ok: "Motorcycle added." };
}

export async function removeGarageBike(fd: FormData) {
  const c = await requireCustomer();
  const id = z.coerce.number().int().positive().parse(fd.get("id"));
  await db()`delete from garage where id = ${id} and customer_id = ${c.id}`;
  revalidatePath("/account");
}

export async function cancelRequest(fd: FormData) {
  const c = await requireCustomer();
  const id = z.coerce.number().int().positive().parse(fd.get("id"));
  await db()`update enquiries set status = 'cancelled', updated_at = now()
             where id = ${id} and customer_id = ${c.id} and status in ('new','contacted','confirmed')`;
  revalidatePath("/account");
  revalidatePath("/admin", "layout");
}

export async function deleteAccount(_: AccountState, fd: FormData): Promise<AccountState> {
  const c = await requireCustomer();
  const sql = db();
  if (await tooMany("customer", c.email, 6)) return { error: "Too many attempts. Try again in 15 minutes." };
  const [row] = await sql<{ password_hash: string }[]>`select password_hash from customers where id = ${c.id}`;
  const ok = await checkPassword(String(fd.get("password") ?? "").slice(0, 200), row?.password_hash);
  if (!ok) {
    await record("customer", c.email, false);
    return { error: "That password isn't right." };
  }
  await sql`delete from customers where id = ${c.id}`;
  await endSession();
  redirect("/account/login?deleted=1");
}
