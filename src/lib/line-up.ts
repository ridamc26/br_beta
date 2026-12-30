import type { Listed } from "../server/catalogue";
import { widthOf } from "./lettering";
import { rupees, stillOf, turnOf, type Turn } from "./motorcycles";

/** One colour of a motorcycle, as src/scripts/stage.ts needs it. */
export interface View {
  id: string;
  name: string;
  paint: string;
  wall: string;
  src: string;
  avif?: string;
  webp?: string;
  turn: Turn | null;
}
/** One motorcycle, as it stands on the turntable. */
export interface Bike {
  slug: string;
  name: string;
  /** How many times wider than its letters the name is. */
  em: number;
  price: string;
  views: View[];
}

export const bikeOf = (m: Listed): Bike => ({
  slug: m.slug,
  name: m.name,
  em: widthOf(m.name),
  price: m.price ? rupees(m.price) : "Ask us",
  views: m.colours.map((c) => {
    const { src, avif, webp } = stillOf(m.slug, c);
    return { id: c.id, name: c.name, paint: c.paint, wall: c.wall, src, avif, webp, turn: turnOf(m.slug, c) };
  }),
});
