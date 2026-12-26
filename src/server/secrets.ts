import { createHash, createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback) as (password: string, salt: Buffer, size: number, options: object) => Promise<Buffer>;
const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export const newToken = () => randomBytes(32).toString("base64url");
export const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex");

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password.normalize("NFKC"), salt, 32, COST);
  return `scrypt.${salt.toString("base64url")}.${key.toString("base64url")}`;
}

// Compared against when the email is unknown, so that both cases take equally long.
const nobody = hashPassword(newToken());

export async function checkPassword(password: string, stored: string | undefined) {
  const [, salt, key] = (stored ?? (await nobody)).split(".");
  const right = Buffer.from(key, "base64url");
  const given = await scrypt(password.normalize("NFKC"), Buffer.from(salt, "base64url"), right.length, COST);
  return timingSafeEqual(given, right) && stored !== undefined;
}

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET is not set");
  return s;
};
export const sign = (text: string) => createHmac("sha256", secret()).update(text).digest("base64url");
export const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

/** Stands for a visitor's network address without keeping the address itself. */
export const visitor = (address: string) => sign(`visitor ${address}`).slice(0, 24);
