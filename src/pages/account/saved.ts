import type { APIRoute } from "astro";
import { bySlug } from "../../lib/motorcycles";
import { currentCustomer, dropSaved, keepSaved } from "../../server/customers";

/** Saves a motorcycle, or takes it off the list again. */
export const POST: APIRoute = async (page) => {
  const form = await page.request.formData();
  const m = bySlug.get(String(form.get("motorcycle")));
  const colour = m?.colours.find((c) => c.id === form.get("colour"))?.id ?? null;
  const quiet = page.request.headers.get("accept")?.includes("application/json");
  if (!m) return new Response(null, { status: 400 });
  const customer = await currentCustomer(page.cookies);
  if (!customer) return quiet ? new Response(null, { status: 401 }) : page.redirect(`/account/sign-in?save=${m.slug}.${colour ?? ""}`, 303);
  await (form.has("remove") ? dropSaved(customer, m.slug) : keepSaved(customer, m.slug, colour));
  return quiet ? Response.json({ ok: true }) : page.redirect("/account#saved", 303);
};
