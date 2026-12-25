import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { safeEqual, sign } from "./security";

export const SESSION_COOKIE = "br_staff";
const SESSION_HOURS = 12;

/** Cookie value: "<expiry-ms>.<hmac>". Stateless, signed with SESSION_SECRET. */
export function createSessionValue() {
  const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000);
  return `${exp}.${sign("staff:" + exp)}`;
}

export function isValidSessionValue(value: string | undefined) {
  if (!value) return false;
  const [exp, mac] = value.split(".");
  if (!exp || !mac || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now()) return false;
  return safeEqual(mac, sign("staff:" + exp));
}

export async function isStaff() {
  await connection(); // the expiry check reads the clock, so never prerender it
  const c = await cookies();
  return isValidSessionValue(c.get(SESSION_COOKIE)?.value);
}

/** Call at the top of every staff page and staff action. */
export async function requireStaff() {
  if (!(await isStaff())) redirect("/admin/login");
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 10) return false;
  return safeEqual(input, expected);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_HOURS * 3600,
};
