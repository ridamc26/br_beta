import type { APIRoute } from "astro";
import { signOut } from "../../server/customers";

export const POST: APIRoute = async (page) => {
  await signOut(page.cookies);
  return page.redirect("/", 303);
};
