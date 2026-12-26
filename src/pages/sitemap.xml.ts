import type { APIRoute } from "astro";
import { siteUrl } from "../lib/dealer";
import { catalogue } from "../server/catalogue";
import { keep } from "../server/page";

export const GET: APIRoute = async (page) => {
  const { shown, fresh } = await catalogue();
  keep(page as unknown as Parameters<typeof keep>[0], fresh);
  const paths = ["/", "/motorcycles", ...shown.map((m) => `/motorcycles/${m.slug}`), "/compare", "/finance", "/csd-cpc", "/service", "/test-ride", "/contact", "/privacy"];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${siteUrl}${p === "/" ? "" : p}</loc></url>`).join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
};
