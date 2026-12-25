import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, ensureSchema, hasDatabase } from "./db";
import { models, type Model } from "./models";
import { official, type Official } from "./official";

/** A motorcycle as shown to visitors: built-in data plus anything staff changed. */
export type Bike = Model & Official & { hidden: boolean; note: string | null; staffPrice: boolean };

type Setting = { slug: string; price: number | null; hidden: boolean; note: string | null };

const merge = (settings: Setting[]): Bike[] =>
  models.map((m) => {
    const o = official(m.slug);
    const s = settings.find((x) => x.slug === m.slug);
    return { ...m, ...o, price: s?.price ?? o.price, staffPrice: s?.price != null, hidden: s?.hidden ?? false, note: s?.note ?? null };
  });

async function settings(): Promise<Setting[]> {
  await ensureSchema();
  return [...(await db()<Setting[]>`select slug, price, hidden, note from bike_settings`)].map((s) => ({ ...s }));
}

/** Every motorcycle, for the staff panel. Never cached. */
export async function allBikes() {
  return merge(await settings());
}

/** Motorcycles visitors can see. Falls back to the built-in list if the database is unavailable. */
export async function getBikes(): Promise<Bike[]> {
  "use cache";
  cacheTag("bikes");
  if (hasDatabase()) {
    try {
      const list = merge(await settings()).filter((b) => !b.hidden);
      cacheLife("hours");
      return list;
    } catch (e) {
      console.error("Using the built-in motorcycle list", e);
    }
  }
  cacheLife("minutes");
  return merge([]);
}

export type Offer = { id: string; title: string; body: string; ends_on: string | null; active: boolean };

export async function getOffers(): Promise<Offer[]> {
  "use cache";
  cacheTag("offers");
  if (hasDatabase()) {
    try {
      await ensureSchema();
      const rows = await db()<Offer[]>`
        select id::text, title, body, ends_on::text, active from offers
        where active and (ends_on is null or ends_on >= (now() at time zone 'Asia/Kolkata')::date)
        order by ends_on nulls last, id desc limit 6`;
      cacheLife("hours");
      return rows.map((o) => ({ ...o }));
    } catch (e) {
      console.error("Offers unavailable", e);
    }
  }
  cacheLife("minutes");
  return [];
}
