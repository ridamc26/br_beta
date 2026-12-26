import postgres from "postgres";
import schema from "../../database/schema.sql?raw";

type Sql = ReturnType<typeof postgres>;
let client: Sql | undefined;

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

function connect(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  return postgres(url, {
    max: 4,
    idle_timeout: 20,
    connect_timeout: 8,
    prepare: false, // Supabase's transaction pooler needs this
    ssl: local ? false : "require",
    onnotice: () => {},
  });
}

/** Runs a piece of database work, and adds the tables first if they are not there yet. */
export async function query<T>(work: (sql: Sql) => Promise<T>): Promise<T> {
  client ??= connect();
  try {
    return await work(client);
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code !== "42P01" && code !== "3F000") throw e;
    await client.unsafe(schema);
    return work(client);
  }
}
