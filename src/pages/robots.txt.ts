import type { APIRoute } from "astro";
import { siteUrl } from "../lib/dealer";

export const prerender = true;
export const GET: APIRoute = () => new Response(`User-agent: *\nDisallow: /account\nDisallow: /staff\nDisallow: /api/\nDisallow: /thanks\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
