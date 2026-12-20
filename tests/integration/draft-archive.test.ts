// Archiving assistant and workflow drafts, and bringing them back (AGENT-08, AGENT-09).
import { randomUUID } from 'node:crypto';
import {
  archiveAgentDraft,
  createAgentDraft,
  getAgentDraft,
  listAgentDrafts,
  restoreAgentDraft,
  updateAgentDraft,
} from '@ensemus/application/agent-drafts';
import {
  archiveProcessDraft,
  createProcessDraft,
  getProcessDraft,
  listProcessDrafts,
  restoreProcessDraft,
} from '@ensemus/application/process-specs';
import { openAppDatabase } from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { fakePorts, makeTwoTenants, testAnswers } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('putting a draft away and bringing it back', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  const ports = fakePorts();

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
  });
  afterAll(() => web?.close());

  const ids = (rows: readonly { id: string }[]) => rows.map((row) => row.id);

  it('refuses a member and another company, and hides a restricted workflow from an admin', async () => {
    const owner = people.a.owner.context;
    const agent = await createAgentDraft(web.db, owner, ports, {
      name: `Generated ${randomUUID()}`,
      answers: testAnswers(owner.membershipId),
    });
    const workflow = await createProcessDraft(web.db, owner, {
      name: `Generated ${randomUUID()}`,
      classification: 'restricted',
    });
    const asked = (draft: { id: string; version: number }) => ({
      draftId: draft.id,
      expectedVersion: draft.version,
    });
    for (const [person, code] of [
      [people.a.member.context, 'FORBIDDEN'],
      [people.b.owner.context, 'NOT_FOUND'],
    ] as const) {
      await expect(archiveAgentDraft(web.db, person, asked(agent))).rejects.toMatchObject({ code });
      await expect(archiveProcessDraft(web.db, person, asked(workflow))).rejects.toMatchObject({
        code,
      });
    }
    await expect(
      archiveProcessDraft(web.db, people.a.admin.context, asked(workflow)),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect((await getAgentDraft(web.db, owner, agent.id)).status).toBe('editing');
  });

  it('moves an assistant draft between the two lists, and locks it while it is away', async () => {
    const owner = people.a.owner.context;
    const draft = await createAgentDraft(web.db, owner, ports, {
      name: `Generated ${randomUUID()}`,
      answers: testAnswers(owner.membershipId),
    });
    const at = (expectedVersion: number) => ({ draftId: draft.id, expectedVersion });
    await archiveAgentDraft(web.db, owner, at(1));
    expect(ids(await listAgentDrafts(web.db, owner, { archived: false }))).not.toContain(draft.id);
    expect(ids(await listAgentDrafts(web.db, owner, { archived: true }))).toContain(draft.id);
    await expect(
      updateAgentDraft(web.db, owner, ports, { ...at(2), name: 'Changed while away' }),
    ).rejects.toMatchObject({ code: 'INVALID_STATE' });
    await expect(restoreAgentDraft(web.db, owner, at(1))).rejects.toMatchObject({
      code: 'VERSION_CONFLICT',
    });
    await restoreAgentDraft(web.db, owner, at(2));
    expect(await getAgentDraft(web.db, owner, draft.id)).toMatchObject({
      status: 'editing',
      name: draft.name,
      version: 3,
    });
    await expect(restoreAgentDraft(web.db, owner, at(3))).rejects.toMatchObject({
      code: 'INVALID_STATE',
    });
  });

  it('does the same for a workflow draft', async () => {
    const owner = people.a.owner.context;
    const draft = await createProcessDraft(web.db, owner, {
      name: `Generated ${randomUUID()}`,
      classification: 'internal',
    });
    const at = (expectedVersion: number) => ({ draftId: draft.id, expectedVersion });
    await archiveProcessDraft(web.db, owner, at(1));
    expect(ids(await listProcessDrafts(web.db, owner, { archived: false }))).not.toContain(
      draft.id,
    );
    expect(ids(await listProcessDrafts(web.db, owner, { archived: true }))).toContain(draft.id);
    await expect(archiveProcessDraft(web.db, owner, at(2))).rejects.toMatchObject({
      code: 'INVALID_STATE',
    });
    await restoreProcessDraft(web.db, owner, at(2));
    expect(await getProcessDraft(web.db, owner, ports, draft.id)).toMatchObject({
      status: 'editing',
      version: 3,
    });
  });
});
