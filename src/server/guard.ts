import type { AstroGlobal } from "astro";
import { dealer } from "../lib/dealer";
import type { Problems } from "./fields";
import { addressOf, type FormState } from "./page";

/** Where to go after signing in. Only pages of this website count. */
export const goingTo = (page: { url: URL }, otherwise: string) => {
  const next = page.url.searchParams.get("next") ?? "";
  return /^\/(?![/\\])[\w\-./?=&%#]*$/.test(next) ? next : otherwise;
};

/** Runs a form sent to the page that it stands on, and turns any failure into words. */
export async function handle(page: Pick<AstroGlobal, "request" | "clientAddress" | "response" | "cookies" | "redirect" | "cache">, work: (form: FormData, address: string) => Promise<Problems | null | Response>): Promise<FormState | Response | null> {
  if (page.request.method !== "POST") return null;
  let values = new FormData();
  try {
    values = await page.request.formData();
    const answer = await work(values, addressOf(page));
    if (answer instanceof Response) return answer;
    if (!answer) return null;
    page.response.status = 422;
    return { problems: answer, values };
  } catch (e) {
    console.error("A form could not be handled:", e);
    page.response.status = 503;
    return { problems: { form: `Something went wrong on our side. Please try again, or call us on ${dealer.sales.shown}.` }, values };
  }
}
