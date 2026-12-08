"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSessionValue, passwordMatches, requireStaff, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { db, ensureSchema } from "@/lib/db";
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
    where ip_hash = ${ip} and ok = false and at > now() - make_interval(mins => ${LOCK_MINUTES})`;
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
const statusSchema = z.enum(["new", "contacted", "closed"]);

export async function setStatus(fd: FormData) {
  await requireStaff();
  const id = idSchema.parse(fd.get("id"));
  const status = statusSchema.parse(fd.get("status"));
  await db()`update enquiries set status = ${status}, updated_at = now() where id = ${id}`;
  revalidatePath("/admin", "layout");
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
