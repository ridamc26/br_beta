import type { APIRoute } from "astro";
import { accountOf, currentCustomer } from "../../server/customers";

/** The few details that pages fill in for a signed-in customer. */
export const GET: APIRoute = async (page) => {
  const customer = await currentCustomer(page.cookies);
  if (!customer) return new Response(null, { status: 204 });
  const { saved, garage } = await accountOf(customer);
  return Response.json({
    name: customer.name,
    mobile: customer.mobile,
    email: customer.email,
    saved: saved.map((s) => s.motorcycle),
    garage: garage.map(({ motorcycle, registration }) => ({ motorcycle, registration })),
  });
};
