// What happens to a process when PostgreSQL drops a connection it is in the middle of using, as a restart
// or a failover does. The work in hand fails, and the process, with everyone else's work, carries on.
import { sql } from 'drizzle-orm';
import { openAppDatabase, pingDatabase } from '@ensemus/database';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { urls } from '../helpers/stack';

describe('losing the database in the middle of something', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let su: pg.Client;
  const unheard: unknown[] = [];
  const hear = (error: unknown) => unheard.push(error);

  beforeAll(async () => {
    app = openAppDatabase(urls.app(), { max: 1 });
    su = new pg.Client({ connectionString: urls.superuser() });
    await su.connect();
    process.on('uncaughtException', hear);
  });
  afterEach(() => {
    unheard.length = 0;
  });
  afterAll(async () => {
    process.off('uncaughtException', hear);
    await app?.close();
    await su?.end();
  });

  it('fails that transaction, ends no process, and serves the next one', async () => {
    const interrupted = app.db.run(async (tx) => {
      const { rows } = await tx.execute<{ pid: number }>(sql`select pg_backend_pid() as pid`);
      await su.query('select pg_terminate_backend($1)', [rows[0]!.pid]);
      // Between two statements, so the loss reaches a client with nothing in flight to report it.
      await new Promise((resolve) => setTimeout(resolve, 300));
      await tx.execute(sql`select 1`);
    });
    await expect(interrupted).rejects.toThrow();
    expect(unheard).toEqual([]);
    await expect(pingDatabase(app.db)).resolves.toBeUndefined();
  });
});
