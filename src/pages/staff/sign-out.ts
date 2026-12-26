import type { APIRoute } from "astro";
import { staffSignOut } from "../../server/staff";

export const POST: APIRoute = (page) => {
  staffSignOut(page.cookies);
  return page.redirect("/staff/sign-in", 303);
};
