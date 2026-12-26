import { query } from "./db";

const LIMIT = 8;
const MINUTES = 15;

/** True after too many wrong passwords from one place or for one account. */
export const tooMany = (...who: string[]) =>
  query(async (sql) => {
    const rows = await sql<{ n: number }[]>`
      select count(*)::int as n from web.tries
      where who in ${sql(who)} and at > now() - make_interval(mins => ${MINUTES}) group by who`;
    return rows.some((r) => r.n >= LIMIT);
  });

export const noteTry = (...who: string[]) =>
  query(async (sql) => {
    await sql`insert into web.tries ${sql(who.map((w) => ({ who: w })))}`;
    if (Math.random() < 0.05) await sql`delete from web.tries where at < now() - interval '1 day'`;
  });

export const clearTries = (...who: string[]) => query((sql) => sql`delete from web.tries where who in ${sql(who)}`);
