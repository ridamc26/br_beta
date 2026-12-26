import type { AstroCookies } from "astro";
import { clearTries, noteTry, tooMany } from "./limits";
import { fingerprint, newToken, same, sign, visitor } from "./secrets";

const COOKIE = "br_staff";
const HOURS = 12;

// Changing ADMIN_PASSWORD in Vercel signs everyone out, because it is part of the signature.
const seal = (until: string, salt: string) => sign(`staff ${until} ${salt} ${fingerprint(process.env.ADMIN_PASSWORD ?? "")}`);

export const staffReady = () => Boolean(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET && process.env.DATABASE_URL);

export function isStaff(cookies: AstroCookies) {
  const [until, salt, seal_] = (cookies.get(COOKIE)?.value ?? "").split(".");
  if (!seal_ || !staffReady()) return false;
  return Number(until) > Date.now() && same(seal_, seal(until, salt));
}

export async function staffSignIn(password: string, cookies: AstroCookies, address: string): Promise<string | null> {
  const who = `staff ${visitor(address)}`;
  if (await tooMany(who)) return "Too many wrong passwords. Please wait 15 minutes.";
  if (!password || !same(password, process.env.ADMIN_PASSWORD!)) {
    await noteTry(who);
    return "This password is not right.";
  }
  await clearTries(who);
  const until = String(Date.now() + HOURS * 3600_000), salt = newToken().slice(0, 16);
  cookies.set(COOKIE, `${until}.${salt}.${seal(until, salt)}`, { path: "/", httpOnly: true, sameSite: "lax", secure: Boolean(process.env.VERCEL), maxAge: HOURS * 3600 });
  return null;
}
export const staffSignOut = (cookies: AstroCookies) => cookies.delete(COOKIE, { path: "/" });
