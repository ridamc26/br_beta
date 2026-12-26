import type { APIRoute } from "astro";
import { bikeOf } from "../lib/line-up";
import { catalogue } from "../server/catalogue";
import { keep } from "../server/page";

/** Every motorcycle and colour, for changing them on the home page without opening another one. */
export const GET: APIRoute = async (page) => {
  const { shown, fresh } = await catalogue();
  keep(page as unknown as Parameters<typeof keep>[0], fresh);
  return Response.json(shown.map(bikeOf), { headers: { "x-robots-tag": "noindex" } });
};
