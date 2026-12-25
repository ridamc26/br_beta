import type { MetadataRoute } from "next";
import { models } from "@/lib/models";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/motorcycles", "/motorcycles/compare", "/services", "/about", "/contact", "/test-ride", "/book-service", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...models.map((m) => ({ url: `${site.url}/motorcycles/${m.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
