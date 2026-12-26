import { waitUntil } from "@vercel/functions";

/** Lets the visitor go on while slower work, such as sending an email, finishes. */
export function later(work: Promise<unknown>) {
  const safe = work.catch((e) => console.error("Background work failed:", e));
  if (process.env.VERCEL) waitUntil(safe);
}
