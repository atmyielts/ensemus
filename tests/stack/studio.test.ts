// Actual proxy/SQL/worker/native-MFA journey. Authored until the built stack gate runs.
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { openAppDatabase } from '@ensemus/database';
import { BASE, createOrganization, join, signUp, type Person } from '../helpers/forms';
import { signedStudioStackReport } from '../helpers/ai/evaluation';
import { enrollAuthenticator, nativeStackContext } from '../helpers/native-mfa';
import { contractProblems, operationName, operations } from '../helpers/openapi';
import { testAnswers } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('Studio actual HTTP contracts and synthetic rehearsal', () => {
  let owner: Person, member: Person, foreign: Person, org: string, ownerId: string, su: pg.Client;
  const validated = new Set<string>();
  beforeAll(async () => {
    owner = await signUp('Generated Studio owner');
    org = await createOrganization(owner, 'Generated Studio company');
    member = await join(owner, org, 'Generated Studio member');
    foreign = await signUp('Generated Studio outsider');
    await createOrganization(foreign, 'Other generated Studio company');
    su = new pg.Client({ connectionString: urls.superuser() });
    await su.connect();
    ownerId = (
      await su.query<{ id: string }>(
        'select m.id from org.memberships m join identity.users u on u.id=m.user_id where m.organization_id=$1 and u.email=$2',
        [org, owner.email],
      )
    ).rows[0]!.id;
  });
  afterAll(async () => {
    await su?.end();
  });
  async function call(
    person: Person | undefined,
    method: string,
    suffix: string,
    body?: unknown,
    extra: Record<string, string> = {},
  ) {
    const path = `/api/v1/organizations/${org}/studio/${suffix}`,
      response = await fetch(BASE + path, {
        method,
        headers: {
          ...(person ? { cookie: person.jar.cookie } : {}),
          ...(method === 'GET' ? {} : { origin: BASE }),
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
          ...extra,
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        redirect: 'manual',
      }),
      text = await response.text(),
      contract = contractProblems({
        method,
        path,
        status: response.status,
        headers: response.headers,
        text,
      });
    expect(contract.problems, text).toEqual([]);
    if (contract.operation && response.status < 400) validated.add(contract.operation);
    expect(response.headers.get('cache-control')).toContain('no-store');
    return {
      status: response.status,
      body: text ? (JSON.parse(text) as Record<string, unknown>) : null,
      headers: response.headers,
    };
  }
  it('denies anonymous/member/foreign and cross-origin attempts before effects', async () => {
    expect((await call(undefined, 'GET', 'agent-drafts')).status).toBe(401);
    expect((await call(member, 'GET', 'agent-drafts')).status).toBe(403);
    expect((await call(foreign, 'GET', 'agent-drafts')).status).toBe(404);
    expect(
      (
        await call(
          owner,
          'POST',
          'agent-drafts',
          { name: 'Generated denied draft', answers: testAnswers(ownerId) },
          { origin: 'https://example.invalid', 'idempotency-key': randomUUID() },
        )
      ).status,
    ).toBe(403);
  });
  it('validates all Studio operations with real rehearsal, MFA, publication and optimistic/idempotent writes', async () => {
    const key = randomUUID(),
      input = { name: `Generated reviewed ${randomUUID()}`, answers: testAnswers(ownerId) },
      [first, repeated] = await Promise.all([
        call(owner, 'POST', 'agent-drafts', input, { 'idempotency-key': key }),
        call(owner, 'POST', 'agent-drafts', input, { 'idempotency-key': key }),
      ]);
    expect(first.status).toBe(201);
    expect(repeated.body?.id).toBe(first.body?.id);
    expect(
      (
        await call(
          owner,
          'POST',
          'agent-drafts',
          { ...input, name: 'Changed intent' },
          { 'idempotency-key': key },
        )
      ).status,
    ).toBe(409);
    const agentPath = `agent-drafts/${String(first.body?.id)}`;
    expect((await call(owner, 'GET', 'agent-drafts')).status).toBe(200);
    expect((await call(owner, 'GET', agentPath)).status).toBe(200);
    expect((await call(owner, 'PATCH', agentPath, { name: input.name })).status).toBe(428);
    const patched = await call(
      owner,
      'PATCH',
      agentPath,
      { name: input.name },
      { 'if-match': first.headers.get('etag')! },
    );
    expect(patched.status).toBe(200);
    await enrollAuthenticator(owner, org);
    const process = await call(
        owner,
        'POST',
        'process-drafts',
        { name: 'Generated process rehearsal', classification: 'internal' },
        { 'idempotency-key': randomUUID() },
      ),
      processPath = `process-drafts/${String(process.body?.id)}`;
    expect(process.status).toBe(201);
    expect((await call(owner, 'GET', 'process-drafts')).status).toBe(200);
    expect((await call(owner, 'GET', processPath)).status).toBe(200);
    const graph = {
      schemaVersion: 1,
      nodes: [
        { id: 'start', kind: 'start', label: 'Start', x: 0, y: 0 },
        { id: 'prepare', kind: 'work_item', label: 'Prepare a result', x: 100, y: 0 },
        { id: 'end', kind: 'end', label: 'Finish', x: 200, y: 0 },
      ],
      edges: [
        { from: 'start', to: 'prepare' },
        { from: 'prepare', to: 'end' },
      ],
    };
    expect(
      (
        await call(
          owner,
          'PATCH',
          processPath,
          { graph },
          { 'if-match': process.headers.get('etag')! },
        )
      ).status,
    ).toBe(200);
    for (const [path, kind, scenario] of [
      [agentPath, 'agent_draft', 'standard.draft_only'],
      [processPath, 'process_draft', 'standard.process'],
    ] as const) {
      const queued = await call(
        owner,
        'POST',
        `${path}/simulations`,
        { scenario_key: scenario },
        { 'idempotency-key': randomUUID() },
      );
      expect(queued.status).toBe(202);
      const simulationId = String(queued.body?.id);
      await expect
        .poll(
          async () =>
            String((await call(owner, 'GET', `simulations/${simulationId}`)).body?.status),
          { timeout: 45000, interval: 250 },
        )
        .toBe('passed');
      const cancelled = await call(
        owner,
        'POST',
        'publish-reviews',
        { subject_kind: kind, subject_id: path.split('/')[1], simulation_run_id: simulationId },
        { 'idempotency-key': randomUUID() },
      );
      expect(cancelled.status).toBe(201);
      expect(
        (
          await call(owner, 'DELETE', `publish-reviews/${String(cancelled.body?.id)}`, undefined, {
            'if-match': cancelled.headers.get('etag')!,
          })
        ).status,
      ).toBe(204);
      const review = await call(
        owner,
        'POST',
        'publish-reviews',
        { subject_kind: kind, subject_id: path.split('/')[1], simulation_run_id: simulationId },
        { 'idempotency-key': randomUUID() },
      );
      expect(review.status).toBe(201);
      const reviewPath = `publish-reviews/${String(review.body?.id)}`;
      expect((await call(owner, 'GET', reviewPath)).status).toBe(200);
      // Publication before a decision is refused for that reason, and leaves the review pending.
      const early = await call(owner, 'POST', `${reviewPath}/publication`, undefined, {
        'if-match': review.headers.get('etag')!,
        'idempotency-key': randomUUID(),
      });
      expect(early.status).toBe(409);
      expect(early.body?.code).toBe('REVIEW_NOT_APPROVED');
      expect((await call(owner, 'GET', reviewPath)).body?.status).toBe('pending');
      expect(
        (
          await call(
            owner,
            'POST',
            `${reviewPath}/decisions`,
            { decision: 'approved', session_id: randomUUID() },
            { 'if-match': review.headers.get('etag')!, 'idempotency-key': randomUUID() },
          )
        ).status,
      ).toBe(400);
      // An assistant's checks answer in the contract's shapes; what they find is studio-checks-api's to prove.
      if (kind === 'agent_draft') {
        const asked = await call(owner, 'POST', `${reviewPath}/evaluation`, undefined, {
          'idempotency-key': randomUUID(),
        });
        expect(asked.status, JSON.stringify(asked.body)).toBe(202);
        expect((await call(owner, 'GET', `${reviewPath}/evaluation`)).body?.id).toBe(
          asked.body?.id,
        );
      }
      const approved = await call(
        owner,
        'POST',
        `${reviewPath}/decisions`,
        { decision: 'approved' },
        { 'if-match': review.headers.get('etag')!, 'idempotency-key': randomUUID() },
      );
      expect(approved.status).toBe(200);
      let publicationBody:
        { evaluation_report: Awaited<ReturnType<typeof signedStudioStackReport>> } | undefined;
      if (kind === 'agent_draft') {
        const specSha256 = queued.body?.subject_sha256;
        if (typeof specSha256 !== 'string' || specSha256 !== patched.body?.spec_sha256)
          throw new Error('TEST_STUDIO_EVALUATION_SUBJECT_CHANGED');
        const database = openAppDatabase(urls.app());
        try {
          const context = await nativeStackContext(database.db, owner, org);
          publicationBody = {
            evaluation_report: await signedStudioStackReport(database.db, context, specSha256),
          };
        } finally {
          await database.close();
        }
      }
      const publishKey = randomUUID(),
        published = await call(owner, 'POST', `${reviewPath}/publication`, publicationBody, {
          'if-match': approved.headers.get('etag')!,
          'idempotency-key': publishKey,
        });
      // A committed publication answers with its review, and so does every replay of the same key.
      expect(published.status, JSON.stringify(published.body)).toBe(200);
      expect(published.body?.status).toBe('published');
      expect(published.body?.id).toBe(review.body?.id);
      expect(typeof published.body?.published_ref).toBe('string');
      const replayed = await call(owner, 'POST', `${reviewPath}/publication`, publicationBody, {
        'if-match': approved.headers.get('etag')!,
        'idempotency-key': publishKey,
      });
      expect(replayed.status).toBe(200);
      expect(replayed.body?.published_ref).toBe(published.body?.published_ref);
      // The same key for a different precondition is a different request and is refused.
      const reused = await call(owner, 'POST', `${reviewPath}/publication`, publicationBody, {
        'if-match': published.headers.get('etag')!,
        'idempotency-key': publishKey,
      });
      expect(reused.status).toBe(409);
      expect(reused.body?.code).toBe('IDEMPOTENCY_KEY_REUSED');
    }
    expect((await call(owner, 'GET', 'publish-reviews')).status).toBe(200);
    const implemented = operations()
      .filter((op) => op.path.includes('/studio/') && op.status === undefined)
      .map((operation) => operationName(operation.method, operation.path));
    expect(implemented).toHaveLength(19);
    expect([...validated].sort()).toEqual(implemented.sort());
  });
});
