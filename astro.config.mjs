import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import node from "@astrojs/node";

export default defineConfig({
  output: "server",
  adapter: process.env.VERCEL ? vercel() : node({ mode: "standalone" }),
});
