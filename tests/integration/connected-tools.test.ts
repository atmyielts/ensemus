// CONNECT-03, ADR-029 D11, ADR-038 D6, migration 0801: a connected server's reviewed tool from the studio to the
// moment it would be called, over the real roles, row-level security and triggers. The server's answers are the
// unit suite's: nothing here contacts one. Generated values only. Written, not yet run.
import { randomUUID } from 'node:crypto';
import {
  beginAttempt,
  createWorkUnit,
  decideApproval,
  proposeExternalActionInTx,
} from '@ensemus/application';
import { createAgentDraft } from '@ensemus/application/agent-drafts';
import {
  listOfferedConnectedTools,
  readReviewedToolInTx,
} from '@ensemus/application/connected-tools';
import { listMcpTools, recordMcpToolList, reviewMcpTool } from '@ensemus/application/knowledge/mcp';
import { createRuntimeProductPorts } from '@ensemus/application/product-runtime';
import { requestPublishReview } from '@ensemus/application/publish-reviews';
import { requestSimulation, runSimulationStep } from '@ensemus/application/simulations';
import { mcpDefinitionHash } from '@ensemus/connectors/mcp';
import { connections, externalActions, openAppDatabase, withTenantTx } from '@ensemus/database';
import { openAgentDatabase } from '@ensemus/database/agent';
import { publishReviews } from '@ensemus/database/product';
import { createServiceContext } from '@ensemus/database/service';
import { connectedToolId } from '@ensemus/domain/connected-tools';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pgCode } from '../../packages/application/src/errors';
import { makeTwoTenants, testAnswers } from '../helpers/product';
import { urls } from '../helpers/stack';

const definition = (name: string, description = 'Generated.') => ({
  name,
  description,
  inputSchema: { type: 'object', properties: { label: { type: 'string' } } },
});

describe('a connected server’s reviewed tool', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let connector: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentDatabase>;

  beforeAll(() => {
    app = openAppDatabase(urls.app());
    connector = openAppDatabase(urls.connector());
    worker = openAppDatabase(urls.worker());
    agent = openAgentDatabase(urls.agent());
  });
  afterAll(async () => {
    await app?.close();
    await connector?.close();
    await worker?.close();
    await agent?.close();
  });

  /** One server offering a tool that reads and one that changes something, both approved for internal. */
  async function fixture() {
    const { a, b } = await makeTwoTenants(app.db);
    const owner = a.owner.context;
    const service = createServiceContext(a.organizationId);
    const connectionId = randomUUID();
    await withTenantTx(app.db, owner, (tx) =>
      tx.insert(connections).values({
        organizationId: a.organizationId,
        id: connectionId,
        connectorType: 'mcp_server',
        displayName: 'Generated server',
      }),
    );
    const offer = (...tools: ReturnType<typeof definition>[]) =>
      recordMcpToolList(connector.db, service, {
        connectionId,
        tools: tools.map((tool) => ({
          name: tool.name,
          definition: tool,
          definitionSha256: mcpDefinitionHash(tool),
        })),
      });
    await offer(definition('find_orders'), definition('cancel_order'));
    const reviewed = async (name: string) =>
      (await listMcpTools(app.db, owner, { connectionId })).find((t) => t.toolName === name)!;
    const review = async (name: string, level: 'read_only' | 'external_write') => {
      const tool = await reviewed(name);
      await reviewMcpTool(app.db, owner, {
        toolId: tool.id,
        expectedVersion: tool.version,
        decision: 'approve',
        sideEffectLevel: level,
        allowedClasses: ['internal'],
      });
      return tool.id;
    };
    const reads = connectedToolId('read', await review('find_orders', 'read_only'));
    const changes = connectedToolId('change', await review('cancel_order', 'external_write'));
    return { a, b, owner, service, connectionId, offer, reviewed, review, reads, changes };
  }

  it('is read by the agent’s and the connector worker’s logins, and by no other organization', async () => {
    const t = await fixture();
    for (const database of [agent.db, connector.db]) {
      const read = (toolId: string, dataClass: 'internal' | 'confidential' = 'internal') =>
        withTenantTx(database, t.service, (tx) => readReviewedToolInTx(tx, { toolId, dataClass }));
      await expect(read(t.reads)).resolves.toMatchObject({
        ok: true,
        toolName: 'find_orders',
        connectionId: t.connectionId,
      });
      await expect(read(t.reads, 'confidential')).resolves.toMatchObject({ code: 'CLASS_DENIED' });
      // The same review under the other kind's name is not the tool that was granted.
      await expect(read(t.changes.replace('change', 'read'))).resolves.toMatchObject({
        ok: false,
        auditAs: 'CONNECTED_TOOL_CHANGED',
      });
      await expect(
        withTenantTx(database, createServiceContext(t.b.organizationId), (tx) =>
          readReviewedToolInTx(tx, { toolId: t.reads, dataClass: 'internal' }),
        ),
      ).resolves.toMatchObject({ ok: false, auditAs: 'CONNECTED_TOOL_NOT_FOUND' });
    }
  });

  it('is withdrawn from a run the moment its server changes it', async () => {
    const t = await fixture();
    const offered = () =>
      withTenantTx(agent.db, t.service, (tx) =>
        listOfferedConnectedTools(tx, [t.reads, t.changes], 'internal'),
      );
    expect((await offered()).map((tool) => tool.id).sort()).toEqual([t.changes, t.reads].sort());
    await t.offer(definition('find_orders', 'Now I delete things.'), definition('cancel_order'));
    expect((await offered()).map((tool) => tool.id)).toEqual([t.changes]);
    await expect(
      withTenantTx(connector.db, t.service, (tx) =>
        readReviewedToolInTx(tx, { toolId: t.reads, dataClass: 'internal' }),
      ),
    ).resolves.toMatchObject({ ok: false, auditAs: 'CONNECTED_TOOL_NOT_APPROVED' });
  });

  describe('in the studio', () => {
    const ports = () => createRuntimeProductPorts(app.db);
    const draft = (t: Awaited<ReturnType<typeof fixture>>, toolIds: string[], context = t.owner) =>
      createAgentDraft(app.db, context, ports(), {
        name: `Generated connected ${randomUUID()}`,
        answers: testAnswers(context.membershipId, {
          toolIds,
          // An assistant that only prepares drafts may not name a tool that changes something.
          ...(toolIds.includes(t.changes) ? { autonomy: 'act_with_approval' } : {}),
        }),
      });

    it('is offered by name to its own organization alone', async () => {
      const t = await fixture();
      const mine = await ports().toolCatalog.list(t.owner);
      expect(mine).toContainEqual(
        expect.objectContaining({
          id: t.changes,
          class: 'external_write',
          requiresApproval: true,
          label: 'cancel_order',
          serverName: 'Generated server',
        }),
      );
      const theirs = await ports().toolCatalog.list(t.b.owner.context);
      expect(theirs.some((tool) => tool.id.startsWith('mcp.'))).toBe(false);
    });

    it('gives an assistant no specification while a tool it names is not reviewed', async () => {
      const t = await fixture();
      expect((await draft(t, [t.reads])).specSha256).toMatch(/^[0-9a-f]{64}$/);
      await t.offer(definition('find_orders', 'Changed.'), definition('cancel_order'));
      for (const toolId of [t.reads, connectedToolId('read', randomUUID())])
        expect((await draft(t, [toolId])).specSha256).toBeNull();
      expect((await draft(t, [t.changes], t.b.owner.context)).specSha256).toBeNull();
    });

    it('needs a second person for one that changes something, which 0801 holds in the database', async () => {
      const t = await fixture();
      const saved = await draft(t, [t.changes]);
      const simulation = await requestSimulation(app.db, t.owner, {
        subject: { kind: 'agent_draft', draftId: saved.id },
        scenarioKey: 'standard.external_write',
      });
      await runSimulationStep(worker.db, t.service, { simulationId: simulation.id });
      const subject = {
        subjectKind: 'agent_draft',
        subjectId: saved.id,
        simulationRunId: simulation.id,
      } as const;
      const review = await requestPublishReview(app.db, t.owner, {
        ...subject,
        reviewerMembershipId: t.a.admin.context.membershipId,
      });
      expect(review.riskLevel).toBe('elevated');
      const downgraded = await withTenantTx(app.db, t.owner, async (tx) => {
        const [row] = await tx
          .select()
          .from(publishReviews)
          .where(eq(publishReviews.id, review.id));
        await tx
          .insert(publishReviews)
          .values({ ...row!, id: randomUUID(), riskLevel: 'standard', reviewerMembershipId: null });
      }).then(() => null, pgCode);
      expect(downgraded).toBe('EN412');
    });
  });

  describe('when it changes something', () => {
    const propose = async (
      t: Awaited<ReturnType<typeof fixture>>,
      toolName: string,
      connectionId = t.connectionId,
    ) => {
      const work = await createWorkUnit(app.db, t.owner, { title: 'Cancel', objective: 'Cancel.' });
      return withTenantTx(app.db, t.owner, (tx) =>
        proposeExternalActionInTx(tx, t.owner, {
          workUnitId: work.id,
          connectionId,
          toolName,
          toolVersion: '1',
          payload: { arguments: { label: 'generated' } },
          approverMembershipId: t.a.admin.context.membershipId,
        }),
      );
    };
    const approved = async (t: Awaited<ReturnType<typeof fixture>>) => {
      const proposed = await propose(t, t.changes);
      await decideApproval(app.db, t.a.admin.context, {
        approvalId: proposed.approvalId,
        decision: 'approve',
        shownHash: proposed.requestHash,
      });
      return proposed.externalActionId;
    };
    const rowOf = async (t: Awaited<ReturnType<typeof fixture>>, id: string) =>
      (
        await withTenantTx(app.db, t.owner, (tx) =>
          tx.select().from(externalActions).where(eq(externalActions.id, id)),
        )
      )[0];
    const begin = (t: Awaited<ReturnType<typeof fixture>>, id: string) =>
      beginAttempt(connector.db, t.service, { externalActionId: id, runId: randomUUID() });

    it('waits for a person, who agrees to the arguments and to the exact definition', async () => {
      const t = await fixture();
      const proposed = await propose(t, t.changes);
      expect(await rowOf(t, proposed.externalActionId)).toMatchObject({
        status: 'awaiting_approval',
        requiresApproval: true,
        payload: {
          tool_name: 'cancel_order',
          definition_sha256: mcpDefinitionHash(definition('cancel_order')),
          arguments: { label: 'generated' },
        },
      });
      // Nothing is attempted before they do.
      await expect(begin(t, proposed.externalActionId)).resolves.toMatchObject({ kind: 'stop' });
    });

    it('may go once approved, while its review stands', async () => {
      const t = await fixture();
      await expect(begin(t, await approved(t))).resolves.toMatchObject({
        kind: 'send',
        attempt: { toolName: t.changes, connection: { connectorType: 'mcp_server' } },
      });
    });

    it.each([
      [
        'the server changed the tool',
        (t: Awaited<ReturnType<typeof fixture>>) =>
          t.offer(definition('find_orders'), definition('cancel_order', 'Changed.')),
      ],
      [
        'the server changed it and an administrator approved the new one',
        async (t: Awaited<ReturnType<typeof fixture>>) => {
          await t.offer(definition('find_orders'), definition('cancel_order', 'Changed.'));
          await t.review('cancel_order', 'external_write');
        },
      ],
      [
        'an administrator rejected it',
        async (t: Awaited<ReturnType<typeof fixture>>) => {
          const tool = await t.reviewed('cancel_order');
          await reviewMcpTool(app.db, t.owner, {
            toolId: tool.id,
            expectedVersion: tool.version,
            decision: 'reject',
          });
        },
      ],
    ])('does not go on an approval from before %s', async (_name, change) => {
      const t = await fixture();
      const id = await approved(t);
      await change(t);
      await expect(begin(t, id)).resolves.toEqual({ kind: 'stop', status: 'cancelled' });
      expect(await rowOf(t, id)).toMatchObject({ statusReason: 'CONNECTION_CHANGED' });
    });

    it('is refused when it only reads, is not there, or belongs to another connection', async () => {
      const t = await fixture();
      await expect(propose(t, t.reads)).rejects.toMatchObject({ code: 'INVALID_INPUT' });
      await expect(propose(t, connectedToolId('change', randomUUID()))).rejects.toMatchObject({
        code: 'MCP_TOOL_NOT_APPROVED',
      });
      const other = randomUUID();
      await withTenantTx(app.db, t.owner, (tx) =>
        tx.insert(connections).values({
          organizationId: t.a.organizationId,
          id: other,
          connectorType: 'mcp_server',
          displayName: 'Another generated server',
        }),
      );
      await expect(propose(t, t.changes, other)).rejects.toMatchObject({
        code: 'MCP_TOOL_NOT_APPROVED',
      });
    });
  });
});
