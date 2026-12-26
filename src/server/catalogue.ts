import { bySlug, motorcycles, type Motorcycle } from "../lib/motorcycles";
import { hasDatabase, query } from "./db";

export interface Listed extends Motorcycle {
  hidden: boolean;
  /** "here" when staff say one is on the floor, "order" when it has to be ordered. */
  showroom: "here" | "order" | null;
  note: string | null;
}
export interface Offer {
  id: string;
  title: string;
  details: string | null;
  ends_on: string | null;
  shown: boolean;
}
interface Change {
  motorcycle: string;
  price: number | null;
  hidden: boolean;
  showroom: "here" | "order" | null;
  note: string | null;
}

const listed = (m: Motorcycle, c?: Change): Listed => ({
  ...m,
  price: c?.price ?? m.price,
  hidden: c?.hidden ?? false,
  showroom: c?.showroom ?? null,
  note: c?.note ?? null,
});

/** Every model with the changes staff have made. Still works when the database does not answer. */
export async function catalogue() {
  let changes: Change[] = [];
  let offers: Offer[] = [];
  let fresh = true;
  if (hasDatabase()) {
    try {
      [changes, offers] = await query((sql) =>
        Promise.all([
          sql<Change[]>`select motorcycle, price, hidden, showroom, note from web.catalogue`,
          sql<Offer[]>`select id, title, details, to_char(ends_on, 'YYYY-MM-DD') as ends_on, shown from web.offers
            where shown and (ends_on is null or ends_on >= (now() at time zone 'Asia/Kolkata')::date) order by id desc limit 6`,
        ]),
      );
    } catch (e) {
      console.error("The list of motorcycles is shown without staff changes:", e);
      fresh = false;
    }
  }
  const byName = new Map(changes.map((c) => [c.motorcycle, c]));
  const all = motorcycles.map((m) => listed(m, byName.get(m.slug)));
  return { all, shown: all.filter((m) => !m.hidden), offers, fresh };
}

export const known = (slug: string) => bySlug.has(slug);
export const nameOf = (slug: string | null) => (slug ? (bySlug.get(slug)?.name ?? slug) : null);
export const colourOf = (slug: string | null, id: string | null) => (slug && id ? (bySlug.get(slug)?.colours.find((c) => c.id === id)?.name ?? null) : null);
