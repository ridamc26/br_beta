"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { createSessionValue, passwordMatches, requireStaff, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { db, ensureSchema, type EnquiryRow, type Status } from "@/lib/db";
import { mailStatus } from "@/lib/email";
import { todayIST, type Kind } from "@/lib/enquiry";
import { getModel } from "@/lib/models";
import { ipHash } from "@/lib/security";

const MAX_FAILS = 8;
const LOCK_MINUTES = 15;

export type LoginState = { error?: string };

export async function login(_: LoginState, fd: FormData): Promise<LoginState> {
  const password = String(fd.get("password") ?? "");
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
    return { error: "Staff login isn't set up yet. Add ADMIN_PASSWORD and SESSION_SECRET in Vercel (see DEPLOY.md)." };
  }

  await ensureSchema();
  const sql = db();
  const ip = await ipHash();
  const [{ fails }] = await sql<{ fails: number }[]>`
    select count(*)::int as fails from login_attempts
    where scope = 'staff' and ip_hash = ${ip} and ok = false and at > now() - make_interval(mins => ${LOCK_MINUTES})`;
  if (fails >= MAX_FAILS) {
    return { error: `Too many attempts. Try again in ${LOCK_MINUTES} minutes.` };
  }

  const ok = passwordMatches(password);
  await sql`insert into login_attempts (ip_hash, ok) values (${ip}, ${ok})`;
  await sql`delete from login_attempts where at < now() - interval '7 days'`;
  if (!ok) return { error: "That password isn't right." };

  (await cookies()).set(SESSION_COOKIE, createSessionValue(), sessionCookieOptions);
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

const idSchema = z.coerce.number().int().positive();
const statusSchema = z.enum(["new", "contacted", "confirmed", "closed", "cancelled"]);

/** Change the status, and email the customer when staff tick the box. */
export async function setStatus(fd: FormData) {
  await requireStaff();
  const id = idSchema.parse(fd.get("id"));
  const status = statusSchema.parse(fd.get("status"));
  await update(id, { status, notify: fd.get("notify") === "yes" });
}

export type ConfirmState = { error?: string; ok?: string };

/** Fix the date and time of a booking and tell the customer. */
export async function confirmBooking(_: ConfirmState, fd: FormData): Promise<ConfirmState> {
  await requireStaff();
  const id = idSchema.parse(fd.get("id"));
  const parsed = z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date").refine((v) => v >= todayIST(), "Choose today or a later date"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
    reply: z.string().trim().max(500, "Keep the message under 500 characters"),
  }).safeParse({ date: fd.get("date") ?? "", time: fd.get("time") ?? "", reply: fd.get("reply") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { date, time, reply } = parsed.data;
  const [h, m] = time.split(":").map(Number);
  const nice = `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  const mailed = await update(id, { status: "confirmed", date, time: nice, reply: reply || null, notify: true });
  return { ok: mailed ? "Confirmed. The customer has been emailed." : "Confirmed. No email was sent, so please call or WhatsApp the customer." };
}

async function update(id: number, u: { status: Status; notify: boolean; date?: string; time?: string; reply?: string | null }) {
  await ensureSchema();
  const sql = db();
  const [e] = await sql<EnquiryRow[]>`
    update enquiries set status = ${u.status}, updated_at = now()
      ${u.date ? sql`, confirmed_date = ${u.date}, confirmed_time = ${u.time!}, reply = ${u.reply ?? null}` : sql``}
    where id = ${id} returning *`;
  revalidatePath("/admin", "layout");
  revalidatePath("/account");
  if (!e || !u.notify || (u.status !== "confirmed" && u.status !== "closed" && u.status !== "cancelled")) return false;
  return mailStatus({ id: String(e.id), name: e.name, email: e.email, kind: e.kind as Kind, model: e.model, status: u.status, date: u.date, time: u.time, reply: u.reply });
}

/** Price, visibility and note for one motorcycle. */
export async function saveBike(fd: FormData) {
  await requireStaff();
  const slug = z.string().refine((v) => Boolean(getModel(v))).parse(fd.get("slug"));
  const digits = String(fd.get("price") ?? "").replace(/[^\d]/g, "");
  const price = digits ? z.number().int().min(10_000).max(5_000_000).safeParse(Number(digits)) : null;
  if (price && !price.success) redirect(`/admin/motorcycles?bad=${slug}`);
  const note = z.string().trim().max(120).parse(String(fd.get("note") ?? "")) || null;
  const hidden = fd.get("visible") !== "yes";
  await ensureSchema();
  await db()`insert into bike_settings (slug, price, hidden, note) values (${slug}, ${price?.data ?? null}, ${hidden}, ${note})
             on conflict (slug) do update set price = excluded.price, hidden = excluded.hidden, note = excluded.note, updated_at = now()`;
  updateTag("bikes");
  for (const path of [`/motorcycles/${slug}`, "/motorcycles", "/motorcycles/compare", "/"]) revalidatePath(path);
  redirect(`/admin/motorcycles?saved=${slug}`);
}

export async function addOffer(fd: FormData) {
  await requireStaff();
  const parsed = z.object({
    title: z.string().trim().min(3).max(80),
    body: z.string().trim().min(3).max(300),
    ends_on: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/),
  }).safeParse({ title: fd.get("title"), body: fd.get("body"), ends_on: fd.get("ends_on") ?? "" });
  if (!parsed.success) redirect("/admin/offers?bad=1");
  await ensureSchema();
  await db()`insert into offers (title, body, ends_on) values (${parsed.data.title}, ${parsed.data.body}, ${parsed.data.ends_on || null})`;
  updateTag("offers");
  revalidatePath("/");
  redirect("/admin/offers?saved=1");
}

export async function changeOffer(fd: FormData) {
  await requireStaff();
  const id = idSchema.parse(fd.get("id"));
  const sql = db();
  if (fd.get("do") === "delete") await sql`delete from offers where id = ${id}`;
  else await sql`update offers set active = not active where id = ${id}`;
  updateTag("offers");
  revalidatePath("/");
  redirect("/admin/offers");
}

export async function saveNote(fd: FormData) {
  await requireStaff();
  const id = idSchema.parse(fd.get("id"));
  const note = z.string().trim().max(2000).parse(String(fd.get("note") ?? ""));
  await db()`update enquiries set staff_note = ${note || null}, updated_at = now() where id = ${id}`;
  revalidatePath("/admin", "layout");
}

export async function deleteEnquiry(fd: FormData) {
  await requireStaff();
  const id = idSchema.parse(fd.get("id"));
  if (String(fd.get("confirm")) !== "DELETE") return;
  await db()`delete from enquiries where id = ${id}`;
  revalidatePath("/admin", "layout");
  redirect("/admin?deleted=1");
}
