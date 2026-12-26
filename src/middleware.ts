import { defineMiddleware } from "astro:middleware";
import { isStaff } from "./server/staff";

export const onRequest = defineMiddleware(async (page, next) => {
  if (page.isPrerendered) return next();
  const path = page.url.pathname;
  const own = /^\/(account|staff|api)(\/|$)/.test(path);

  if (/^\/staff(\/|$)/.test(path) && path !== "/staff/sign-in" && !isStaff(page.cookies)) {
    return page.redirect(`/staff/sign-in${path === "/staff" ? "" : `?next=${encodeURIComponent(path + page.url.search)}`}`, 303);
  }

  const answer = await next();
  const { headers } = answer;
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  // Pages with somebody's own details are never kept by anything on the way.
  if (own || page.request.method === "POST") {
    headers.set("cache-control", "private, no-store");
    headers.set("x-robots-tag", "noindex");
  }
  return answer;
});
