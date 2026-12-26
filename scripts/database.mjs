// Adds missing tables to the database. Runs during the live build on Vercel,
// and by hand with: npm run database
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("No DATABASE_URL here, so the database step is skipped.");
} else {
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 15, ssl: local ? false : "require", onnotice: () => {} });
  try {
    await sql.unsafe(await readFile(new URL("../database/schema.sql", import.meta.url), "utf8"));
    console.log("Database tables are ready.");
  } catch (e) {
    // The site still opens without the database, and tries again on the first request.
    console.warn(`The database step did not finish (${e.code ?? e.message}). If the Supabase project is paused, restore it.`);
  } finally {
    await sql.end({ timeout: 5 });
  }
}
