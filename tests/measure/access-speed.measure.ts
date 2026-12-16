// How long the pages people open most take to read, for an invented company with 1,000 Work Units. Needs only
// PostgreSQL, set up the way the integration tests set it up, and writes what it saw under a label:
//   ENSEMUS_ACCESS_SPEED_LABEL=before pnpm exec vitest run --project measure tests/measure/access-speed.measure.ts
// The company is found by name and used again, so two labels are the same rows. ENSEMUS_ACCESS_SPEED_FRESH=1
// makes a new one. Each page makes the same service calls as its page.tsx, through the same roles and row
// rules. Rendering, HTTP and sign-in are not counted.
// These are numbers from one machine, not a capacity claim. Read the differences, not the absolutes.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus, freemem, totalmem } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, describe, it } from 'vitest';
import {
  getClientPage,
  getWorkBoard,
  getWorkDetail,
  getWorkTitle,
  listActionConnections,
  listClients,
  listDirectory,
  listExternalActions,
  listMyNotifications,
  listMyWork,
  listProjects,
  listWorkComments,
  listWorkDueBetween,
  listWorkOverview,
  listWorkUnits,
} from '@ensemus/application';
import { countWaitingInTx, listWaitingOnMe } from '@ensemus/application/decisions';
import { getHomeNews } from '@ensemus/application/home';
import { getWorkspaceFollowState } from '@ensemus/application/live';
import { getCompanyPulse } from '@ensemus/application/pulse';
import { createPulseMetadataReaders } from '@ensemus/application/pulse-metadata';
import { openAppDatabase, withTenantTx, type TenantContext } from '@ensemus/database';
import { accessPerson, LARGE_COMPANY, seedAccessCompany } from '../helpers/access-company';
import { repoRoot, urls } from '../helpers/stack';

const NAME = 'Generated access speed company';
const LABEL = process.env.ENSEMUS_ACCESS_SPEED_LABEL ?? 'now';
const SAMPLES = Number(process.env.ENSEMUS_ACCESS_SPEED_SAMPLES ?? 12);
const WARMUP = Number(process.env.ENSEMUS_ACCESS_SPEED_WARMUP ?? 2);
// A read that takes half a minute is not read twelve times: sampling stops here, after at least one.
const BUDGET_MS = Number(process.env.ENSEMUS_ACCESS_SPEED_BUDGET_MS ?? 20_000);
/** Only the pages and reads whose name matches, for looking at one. Nothing is written down then. */
const ONLY =
  process.env.ENSEMUS_ACCESS_SPEED_ONLY && new RegExp(process.env.ENSEMUS_ACCESS_SPEED_ONLY);
const EVIDENCE = join(repoRoot, 'docs/06-delivery/evidence/access-speed.json');

const round = (n: number) => Math.round(n * 10) / 10;
function summarize(samples: number[]) {
  const sorted = samples.toSorted((a, b) => a - b);
  const at = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
  return { p50Ms: round(at(0.5)), p95Ms: round(at(0.95)), samples: samples.length };
}
async function time(read: () => Promise<unknown>) {
  const samples: number[] = [];
  const began = Date.now();
  for (let i = 0; i < WARMUP + SAMPLES; i++) {
    if (samples.length > 0 && Date.now() - began > BUDGET_MS) break;
    const from = process.hrtime.bigint();
    try {
      await read();
    } catch (error) {
      // Before any of it was made faster, some of these could not finish: they ran out of time, or of the
      // server's memory, which ends every connection. That is the result, and the next read waits for the server.
      const failedAfterMs = round(Number(process.hrtime.bigint() - from) / 1e6);
      const { message, cause } = error as { message: string; cause?: { message?: string } };
      await recovered();
      return { failedAfterMs, why: cause?.message ?? message };
    }
    if (i >= WARMUP) samples.push(Number(process.hrtime.bigint() - from) / 1e6);
  }
  return summarize(samples);
}

async function recovered() {
  for (let i = 0; i < 60; i++) {
    const client = new pg.Client({ connectionString: urls.superuser() });
    client.on('error', () => undefined);
    const up = await client.connect().then(
      () => true,
      () => false,
    );
    await client.end().catch(() => undefined);
    if (up) return;
    await new Promise((done) => setTimeout(done, 1000));
  }
}

type Reads = Record<string, () => Promise<unknown>>;

describe('how long the most opened pages take to read', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let su: pg.Client;
  let organizationId: string;
  const results: Record<string, unknown> = {};

  beforeAll(async () => {
    app = openAppDatabase(urls.app(), { max: 10 });
    su = new pg.Client({ connectionString: urls.superuser() });
    su.on('error', () => undefined);
    await su.connect();
    const found = await su.query<{ id: string }>(
      `select o.id from org.organizations o where o.name=$1
         and (select count(*) from work.work_units w where w.organization_id=o.id)>=$2
       order by o.created_at desc limit 1`,
      [NAME, LARGE_COMPANY.work],
    );
    organizationId =
      (!process.env.ENSEMUS_ACCESS_SPEED_FRESH && found.rows[0]?.id) ||
      (await seedAccessCompany(app.db, NAME, LARGE_COMPANY)).organizationId;
  }, 600_000);

  afterAll(async () => {
    const before = existsSync(EVIDENCE) ? JSON.parse(readFileSync(EVIDENCE, 'utf8')) : {};
    if (!ONLY && Object.keys(results).length > 0)
      writeFileSync(
        EVIDENCE,
        `${JSON.stringify(
          {
            note: 'One developer machine, PostgreSQL in Docker Desktop, limited to 2 GB and 2 CPUs. Compare the labels; do not read the numbers as capacity. A connection error is PostgreSQL killed for running past that memory, and the read that did it is the one reported as failed.',
            company: LARGE_COMPANY,
            ...before,
            [LABEL]: {
              mostSamples: SAMPLES,
              warmup: WARMUP,
              cpus: cpus().length,
              freeMemoryGb: round(freemem() / 2 ** 30),
              totalMemoryGb: round(totalmem() / 2 ** 30),
              ...results,
            },
          },
          null,
          2,
        )}\n`,
      );
    await app?.close();
    await su?.end().catch(() => undefined);
  });

  /** The client with the most work its reader can open, and the newest open work they can read. */
  async function pick(context: TenantContext) {
    const { items } = await listWorkUnits(app.db, context, { status: 'queued' });
    const work = items.find((item) => item.projectId) ?? items[0];
    if (!work) throw new Error('MEASURE_NO_WORK');
    const projects = await listProjects(app.db, context);
    const clientId = projects.find((project) => project.clientId)?.clientId;
    if (!clientId) throw new Error('MEASURE_NO_CLIENT');
    return { workId: work.id, clientId };
  }

  for (const [who, n] of [
    ['owner', 0],
    ['member', 5],
  ] as const)
    it(`for the ${who}`, async () => {
      const context = await accessPerson(app.db, organizationId, n);
      const { workId, clientId } = await pick(context);
      const { db } = app;
      const now = new Date();
      const month = new Date(now.getTime() + 31 * 86_400_000);
      const pages: Record<string, { first?: Reads; together: Reads }> = {
        navigation: {
          together: {
            getWorkspaceFollowState: () => getWorkspaceFollowState(db, context),
          },
        },
        workList: {
          together: {
            listDirectory: () => listDirectory(db, context),
            listClients: () => listClients(db, context),
            listProjects: () => listProjects(db, context),
            listWorkOverview: () => listWorkOverview(db, context, { sort: 'newest' }, now),
          },
        },
        home: {
          together: {
            listWaitingOnMe: () => listWaitingOnMe(db, context),
            listMyWork: () => listMyWork(db, context, now),
            getHomeNews: () => getHomeNews(db, context, now),
            getCompanyPulse: () => getCompanyPulse(db, context, createPulseMetadataReaders()),
          },
        },
        clientPage: {
          together: {
            getClientPage: () => getClientPage(db, context, clientId),
            listDirectory: () => listDirectory(db, context),
          },
        },
        workPage: {
          first: {
            getWorkTitle: () => getWorkTitle(db, context, workId),
            getWorkDetail: () => getWorkDetail(db, context, workId),
            listWorkComments: () => listWorkComments(db, context, { workUnitId: workId }),
          },
          together: {
            listDirectory: () => listDirectory(db, context),
            listProjects: () => listProjects(db, context, { archived: 'include' }),
            listWorkUnits: () => listWorkUnits(db, context),
            listExternalActions: () => listExternalActions(db, context, { workUnitId: workId }),
            listActionConnections: () => listActionConnections(db, context),
          },
        },
        // Not asked for, but they read every row the list pages through, so they show the cost of one.
        otherReads: {
          together: {
            getWorkBoard: () => getWorkBoard(db, context, {}, now),
            listWorkDueBetween: () => listWorkDueBetween(db, context, { from: now, to: month }),
            listMyNotifications: () => listMyNotifications(db, context),
            countWaiting: () => withTenantTx(db, context, (tx) => countWaitingInTx(tx, context)),
          },
        },
      };
      const measured: Record<string, unknown> = {};
      for (const [page, { first = {}, together }] of Object.entries(pages)) {
        const alone: Record<string, unknown> = {};
        for (const [name, read] of Object.entries({ ...first, ...together })) {
          if (ONLY && !ONLY.test(`${page} ${name}`)) continue;
          console.log(who, page, name, (alone[name] = await time(read)));
        }
        measured[page] = {
          ...(page === 'otherReads' || ONLY
            ? {}
            : {
                page: await time(async () => {
                  for (const read of Object.values(first)) await read();
                  await Promise.all(Object.values(together).map((read) => read()));
                }),
              }),
          reads: alone,
        };
      }
      results[who] = measured;
      console.log(who, JSON.stringify(measured, null, 1));
    }, 7_200_000);
});
