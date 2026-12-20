import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema';

export type EnsemusDrizzle = NodePgDatabase<typeof schema>;

export function openDatabase(url: string, options: { max?: number } = {}) {
  const pool = new pg.Pool({
    connectionString: url,
    max: options.max ?? 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: 'ensemus',
  });
  // An idle client error must not crash the process; the next checkout gets a fresh connection.
  pool.on('error', () => undefined);
  // That covers only idle clients: the pool takes its listener off a client while someone is using it. A
  // server that goes away between two statements of a transaction would otherwise raise an error nobody
  // hears, and end the process. The next statement still fails, and the caller still hears about that.
  pool.on('connect', (client) => client.on('error', () => undefined));
  const db = drizzle(pool, { schema, casing: 'snake_case' });
  return { db, close: () => pool.end() };
}
