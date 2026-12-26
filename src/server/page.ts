import type { AstroGlobal } from "astro";
import { dealer } from "../lib/dealer";
import { currentCustomer } from "./customers";
import type { Problems } from "./fields";
import { takeRequest } from "./requests";

type Page = Pick<AstroGlobal, "request" | "cookies" | "redirect" | "cache" | "response" | "clientAddress">;

/** What a form shows: what was typed, and what needs correcting. */
export interface FormState {
  problems: Problems;
  values: FormData;
}
export const blank = (): FormState => ({ problems: {}, values: new FormData() });

export const addressOf = (page: Page) => {
  try {
    return page.clientAddress;
  } catch {
    return "unknown";
  }
};

/**
 * Keeps a finished public page close to visitors for ten minutes. After that the
 * next visitor still gets it at once while a new one is made in the background.
 * Saving a change in the staff area clears all of them.
 */
export function keep(page: Page, fresh = true) {
  if (page.request.method === "GET" || page.request.method === "HEAD") page.cache.set({ maxAge: fresh ? 600 : 20, swr: fresh ? 86400 : 60, tags: ["site"] });
}

/** Takes a request form sent to the page that it stands on. */
export async function receive(page: Page): Promise<FormState | Response> {
  if (page.request.method !== "POST") return blank();
  let values = new FormData();
  try {
    values = await page.request.formData();
    const customer = await currentCustomer(page.cookies);
    const taken = await takeRequest(values, { customerId: customer?.id ?? null, address: addressOf(page) });
    if (taken.ok) return page.redirect(`/thanks?for=${values.get("kind")}${taken.request ? `&reference=${taken.request.id}` : ""}`, 303);
    page.response.status = 422;
    return { problems: taken.problems, values };
  } catch (e) {
    console.error("A request could not be saved:", e);
    page.response.status = 503;
    return { problems: { form: `We could not save this just now. Please call us on ${dealer.sales.shown} or send a WhatsApp message.` }, values };
  }
}
