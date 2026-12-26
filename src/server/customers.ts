import type { AstroCookies } from "astro";
import { dealer } from "../lib/dealer";
import { bySlug } from "../lib/motorcycles";
import { hasDatabase, query } from "./db";
import { email, mobile, name, newPassword, registration, text, type Problems } from "./fields";
import { later } from "./later";
import { clearTries, noteTry, tooMany } from "./limits";
import { canEmailCustomers, link, mailCustomer } from "./mail";
import { columns, tellStaffCancelled, type Request } from "./requests";
import { checkPassword, fingerprint, hashPassword, newToken, visitor } from "./secrets";

export interface Customer {
  id: string;
  created_at: Date;
  name: string;
  mobile: string;
  email: string;
  email_confirmed_at: Date | null;
}

const COOKIE = "br_customer";
/** Holds no secret. It only tells a ready-made page to show "Account" instead of "Sign in". */
const MARK = "br_in";
const DAYS = 60;
const fields = "id, created_at, name, mobile, email, email_confirmed_at";
const secure = Boolean(process.env.VERCEL);

/* ----------------------------------------------------------- sessions */

export async function currentCustomer(cookies: AstroCookies): Promise<Customer | null> {
  const token = cookies.get(COOKIE)?.value;
  if (!token || !hasDatabase()) return null;
  const [c] = await query((sql) => sql<Customer[]>`
    select ${sql.unsafe(fields.split(", ").map((f) => `c.${f}`).join(", "))} from web.sessions s join web.customers c on c.id = s.customer_id
    where s.token = ${fingerprint(token)} and s.expires_at > now()`);
  if (!c) forget(cookies);
  return c ?? null;
}

async function remember(cookies: AstroCookies, id: string) {
  const token = newToken();
  await query(async (sql) => {
    await sql`insert into web.sessions (token, customer_id, expires_at) values (${fingerprint(token)}, ${id}, now() + make_interval(days => ${DAYS}))`;
    await sql`delete from web.sessions where expires_at < now()`;
  });
  const common = { path: "/", sameSite: "lax", secure, maxAge: DAYS * 86400 } as const;
  cookies.set(COOKIE, token, { ...common, httpOnly: true });
  cookies.set(MARK, "1", common);
}
function forget(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: "/" });
  cookies.delete(MARK, { path: "/" });
}
export async function signOut(cookies: AstroCookies) {
  const token = cookies.get(COOKIE)?.value;
  if (token) await query((sql) => sql`delete from web.sessions where token = ${fingerprint(token)}`);
  forget(cookies);
}

/* ------------------------------------------------ joining and signing in */

/** Both give back what to correct, or nothing when the customer is signed in. */
export async function join(form: FormData, cookies: AstroCookies): Promise<Problems | null> {
  const problems: Problems = {};
  const c = { name: name(form, problems), mobile: mobile(form, problems), email: email(form, problems, true)!, password: newPassword(form, problems) };
  if (Object.keys(problems).length) return problems;
  const password = await hashPassword(c.password);
  const [made] = await query((sql) => sql<{ id: string }[]>`
    insert into web.customers ${sql({ ...c, password })} on conflict (lower(email)) do nothing returning id`);
  if (!made) return { email: "There is already an account with this email. Sign in, or set a new password." };
  await remember(cookies, made.id);
  await saveFrom(form, made.id);
  later(sendConfirmLink(made.id, c.name, c.email));
  return null;
}

export async function signIn(form: FormData, cookies: AstroCookies, address: string): Promise<Problems | null> {
  const problems: Problems = {};
  const address_ = email(form, problems, true)!;
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!password) problems.password = "Please enter your password.";
  if (Object.keys(problems).length) return problems;
  const who = [`customer ${address_}`, `from ${visitor(address)}`];
  if (await tooMany(...who)) return { form: `Too many wrong passwords. Please wait 15 minutes, or call us on ${dealer.sales.shown}.` };
  const [c] = await query((sql) => sql<{ id: string; password: string }[]>`select id, password from web.customers where lower(email) = ${address_}`);
  if (!(await checkPassword(password, c?.password))) {
    await noteTry(...who);
    return { form: "This email and password do not match. Please try again." };
  }
  await clearTries(who[0]);
  await remember(cookies, c.id);
  await saveFrom(form, c.id);
  return null;
}

/** Saves the motorcycle that somebody wanted to save before signing in. */
async function saveFrom(form: FormData, id: string) {
  const [motorcycle, colour] = text(form, "save", 100).split(".");
  const model = bySlug.get(motorcycle);
  if (model) await keepSaved({ id }, motorcycle, model.colours.some((x) => x.id === colour) ? colour : null);
}

/* ------------------------------------------------------------ one-time links */

const hours = { "confirm-email": 72, "new-password": 24 };
type Purpose = keyof typeof hours;

async function makeLink(id: string, purpose: Purpose) {
  const token = newToken();
  await query(async (sql) => {
    await sql`delete from web.links where (customer_id = ${id} and purpose = ${purpose}) or expires_at < now()`;
    await sql`insert into web.links (token, customer_id, purpose, expires_at) values (${fingerprint(token)}, ${id}, ${purpose}, now() + make_interval(hours => ${hours[purpose]}))`;
  });
  return link(`/account/${purpose === "confirm-email" ? "confirm" : "new-password"}?link=${token}`);
}
const findLink = async (token: string, purpose: Purpose) =>
  (await query((sql) => sql<{ customer_id: string; email: string }[]>`
    select l.customer_id, c.email from web.links l join web.customers c on c.id = l.customer_id
    where l.token = ${fingerprint(token)} and l.purpose = ${purpose} and l.expires_at > now()`))[0];

export async function sendConfirmLink(id: string, who: string, to: string) {
  if (!canEmailCustomers()) return;
  await mailCustomer(to, {
    subject: "Confirm your email address",
    text: [`Hello ${who.split(" ")[0]},`, `Your ${dealer.name} account is ready. Please confirm that this email address is yours.`],
    button: { label: "Confirm my email", href: await makeLink(id, "confirm-email") },
    after: ["This link works for 3 days. If you did not make an account, you can ignore this email."],
  });
}

export async function confirmEmail(token: string) {
  const found = await findLink(token, "confirm-email");
  if (!found) return false;
  await query(async (sql) => {
    await sql`update web.customers set email_confirmed_at = now() where id = ${found.customer_id}`;
    // Requests sent earlier with this address now show up in the account.
    await sql`update web.requests set customer_id = ${found.customer_id} where customer_id is null and lower(email) = ${found.email.toLowerCase()}`;
    // The link keeps working until it expires, because some mail programs open links before people do.
  });
  return true;
}

export async function askNewPassword(form: FormData, address: string): Promise<Problems | null> {
  const problems: Problems = {};
  const to = email(form, problems, true)!;
  if (Object.keys(problems).length) return problems;
  const who = `reset ${visitor(address)}`;
  if (await tooMany(who)) return { form: `Please wait 15 minutes before asking again, or call us on ${dealer.sales.shown}.` };
  await noteTry(who);
  const [c] = await query((sql) => sql<{ id: string; name: string }[]>`select id, name from web.customers where lower(email) = ${to}`);
  // The answer is the same whether or not there is an account.
  if (c)
    later(
      (async () =>
        mailCustomer(to, {
          subject: "Set a new password",
          text: [`Hello ${c.name.split(" ")[0]},`, `Someone asked for a new password for your ${dealer.name} account. If it was you, choose one here.`],
          button: { label: "Choose a new password", href: await makeLink(c.id, "new-password") },
          after: ["This link works once, for 24 hours. If it was not you, ignore this email and nothing changes."],
        }))(),
    );
  return null;
}
/** For staff, when a customer who cannot get the email asks for help in person or by phone. */
export const newPasswordLink = (id: string) => makeLink(id, "new-password");
export const linkWorks = async (token: string) => Boolean(await findLink(token, "new-password"));

export async function setNewPassword(form: FormData, cookies: AstroCookies): Promise<Problems | null> {
  const problems: Problems = {};
  const password = newPassword(form, problems);
  if (Object.keys(problems).length) return problems;
  const found = await findLink(text(form, "link", 100), "new-password");
  if (!found) return { form: "This link has been used or is too old. Please ask for a new one." };
  const hash = await hashPassword(password);
  await query(async (sql) => {
    await sql`update web.customers set password = ${hash} where id = ${found.customer_id}`;
    await sql`delete from web.sessions where customer_id = ${found.customer_id}`;
    await sql`delete from web.links where customer_id = ${found.customer_id} and purpose = 'new-password'`;
  });
  await remember(cookies, found.customer_id);
  return null;
}

/* ------------------------------------------------------- the account page */

export interface Owned {
  id: string;
  motorcycle: string;
  registration: string | null;
}
export const accountOf = (c: Customer) =>
  query(async (sql) => {
    const [requests, saved, garage] = await Promise.all([
      sql<Request[]>`select ${sql.unsafe(columns)} from web.requests where customer_id = ${c.id} order by created_at desc limit 50`,
      sql<{ motorcycle: string; colour: string | null }[]>`select motorcycle, colour from web.saved where customer_id = ${c.id} order by created_at desc`,
      sql<Owned[]>`select id, motorcycle, registration from web.garage where customer_id = ${c.id} order by id`,
    ]);
    return { requests, saved, garage };
  });

export const cancelOwn = (c: Customer, id: string) =>
  query(async (sql) => {
    const [r] = await sql<Request[]>`
      update web.requests set status = 'cancelled', updated_at = now()
      where id = ${id} and customer_id = ${c.id} and status in ('new', 'called', 'confirmed') returning ${sql.unsafe(columns)}`;
    if (r) later(tellStaffCancelled(r));
    return r;
  });

export const keepSaved = (c: { id: string }, motorcycle: string, colour: string | null) =>
  query((sql) => sql`
    insert into web.saved ${sql({ customer_id: c.id, motorcycle, colour })}
    on conflict (customer_id, motorcycle) do update set colour = excluded.colour`);
export const dropSaved = (c: Customer, motorcycle: string) => query((sql) => sql`delete from web.saved where customer_id = ${c.id} and motorcycle = ${motorcycle}`);

export async function addOwned(c: Customer, form: FormData): Promise<Problems | null> {
  const motorcycle = text(form, "motorcycle", 60);
  if (!motorcycle) return { motorcycle: "Please choose your motorcycle." };
  const added = await query((sql) => sql`
    insert into web.garage (customer_id, motorcycle, registration)
    select ${c.id}, ${motorcycle}, ${registration(form)} where (select count(*) from web.garage where customer_id = ${c.id}) < 20`);
  return added.count ? null : { form: "You can keep up to 20 motorcycles here." };
}
export const dropOwned = (c: Customer, id: string) => query((sql) => sql`delete from web.garage where customer_id = ${c.id} and id = ${id}`);

export async function changeDetails(c: Customer, form: FormData): Promise<Problems | null> {
  const problems: Problems = {};
  const next = { name: name(form, problems), mobile: mobile(form, problems), email: email(form, problems, true)! };
  if (Object.keys(problems).length) return problems;
  const moved = next.email !== c.email.toLowerCase();
  if (moved && !(await rightPassword(c, form))) return { password: "To change your email, enter your current password." };
  const done = await query(async (sql) => {
    if (moved && (await sql`select 1 from web.customers where lower(email) = ${next.email} and id <> ${c.id}`).length) return false;
    await sql`update web.customers set ${sql(next)} ${moved ? sql`, email_confirmed_at = null` : sql``} where id = ${c.id}`;
    return true;
  });
  if (!done) return { email: "Another account already uses this email." };
  if (moved) later(sendConfirmLink(c.id, next.name, next.email));
  return null;
}

export async function rightPassword(c: Customer, form: FormData, field = "password") {
  const [row] = await query((sql) => sql<{ password: string }[]>`select password from web.customers where id = ${c.id}`);
  return checkPassword(String(form.get(field) ?? "").slice(0, 200), row?.password);
}

export async function changePassword(c: Customer, form: FormData, cookies: AstroCookies): Promise<Problems | null> {
  const problems: Problems = {};
  const next = newPassword(form, problems, "next");
  if (Object.keys(problems).length) return problems;
  if (!(await rightPassword(c, form))) return { password: "This is not your current password." };
  const hash = await hashPassword(next);
  await query(async (sql) => {
    await sql`update web.customers set password = ${hash} where id = ${c.id}`;
    await sql`delete from web.sessions where customer_id = ${c.id}`;
  });
  await remember(cookies, c.id);
  return null;
}

export async function closeAccount(c: Customer, cookies: AstroCookies) {
  await query(async (sql) => {
    await sql`update web.requests set status = 'cancelled', updated_at = now() where customer_id = ${c.id} and status in ('new', 'called', 'confirmed')`;
    await sql`delete from web.customers where id = ${c.id}`;
  });
  forget(cookies);
}
