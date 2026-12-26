import type { APIRoute } from "astro";
import { accountOf, currentCustomer } from "../../server/customers";

/** Everything we keep about a customer, as one file. */
export const GET: APIRoute = async (page) => {
  const customer = await currentCustomer(page.cookies);
  if (!customer) return page.redirect("/account/sign-in", 303);
  const { id, ...details } = customer;
  const { requests, saved, garage } = await accountOf(customer);
  const file = { details, bookings_and_requests: requests.map(({ staff_note, customer_id, ...r }) => r), saved_motorcycles: saved, your_motorcycles: garage };
  return new Response(JSON.stringify(file, null, 2), { headers: { "content-type": "application/json; charset=utf-8", "content-disposition": 'attachment; filename="birbhum-riders-my-details.json"' } });
};
