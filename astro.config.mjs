import { createHash } from "node:crypto";
import node from "@astrojs/node";
import vercel from "@astrojs/vercel";
import { cacheVercel } from "@astrojs/vercel/cache";
import { defineConfig, memoryCache } from "astro/config";
import { ahead, early } from "./src/lib/early.js";

// Vercel sets this. Everywhere else the site runs as an ordinary Node server.
const onVercel = Boolean(process.env.VERCEL);

export default defineConfig({
  output: "server",
  adapter: onVercel ? vercel() : node({ mode: "standalone" }),
  // Finished pages are kept close to visitors and made again in the background.
  cache: { provider: onVercel ? cacheVercel() : memoryCache() },
  build: { inlineStylesheets: "always" },
  compressHTML: true,
  devToolbar: { enabled: false },
  redirects: {
    // addresses used by the earlier website
    "/about": "/contact",
    "/services": "/service",
    "/book-service": "/service",
    "/motorcycles/compare": "/compare",
    "/account/login": "/account/sign-in",
    "/account/signup": "/account/join",
    // short forms that people type
    "/csd": "/csd-cpc",
    "/cpc": "/csd-cpc",
    "/admin": "/staff",
    "/admin/login": "/staff",
  },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob: https://www.royalenfield.com",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-src https://maps.google.com https://www.google.com",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
      scriptDirective: {
        resources: ["'self'"],
        hashes: [early, ahead].map((text) => `sha256-${createHash("sha256").update(text).digest("base64")}`),
      },
      // Each tile carries its own wall colour in a style attribute.
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: "attribute" }] },
    },
  },
});
