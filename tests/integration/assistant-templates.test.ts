// ADR-055 and 0903: ready-made department assistants, as the real roles. Generated data only. Written for
// CI's database run; it has not been run here. Only an admin installs or removes one; an install makes an
// unpublished draft and paused rules; and no company sees another's installs.
import { AppError } from '@ensemus/application';
import {
  installAssistantTemplate,
  listAssistantTemplates,
  removeAssistantTemplate,
} from '@ensemus/application/assistant-templates';
import { listRules } from '@ensemus/application/automation-rules';
import { getAgentDraft } from '@ensemus/application/agent-drafts';
import { createRuntimeProductPorts } from '@ensemus/application/product-runtime';
import {
  assistantInstalls,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TEST_TRUST } from '../../packages/application/src/ai/evaluation-attestation.test-support';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('ready-made assistants', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;
  let ports: ReturnType<typeof createRuntimeProductPorts>;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
    ports = createRuntimeProductPorts(web.db, { evaluationTrust: TEST_TRUST });
  });
  afterAll(async () => {
    await web?.close();
  });

  it('is installed only by an admin, as an unpublished draft and paused rules', async () => {
    await refusedWith('FORBIDDEN', installAssistantTemplate(web.db, member, ports, 'accountant'));
    const { agentDraftId } = await installAssistantTemplate(web.db, owner, ports, 'accountant');
    const draft = await getAgentDraft(web.db, owner, agentDraftId);
    expect(draft.status).toBe('editing');
    const rules = await listRules(web.db, owner);
    expect(
      rules
        .filter((r) => r.name.startsWith('Accountant assistant'))
        .every((r) => r.status === 'paused'),
    ).toBe(true);
    await refusedWith(
      'ALREADY_INSTALLED',
      installAssistantTemplate(web.db, owner, ports, 'accountant'),
    );
  });

  it('is seen only in its own company', async () => {
    const theirs = await listAssistantTemplates(web.db, stranger);
    expect(theirs.every((t) => t.installed === null)).toBe(true);
    expect(await withTenantTx(web.db, member, (tx) => tx.select().from(assistantInstalls))).toEqual(
      [],
    );
    await refusedWith('NOT_FOUND', removeAssistantTemplate(web.db, stranger, 'accountant'));
  });

  it('is removed by archiving the draft and deleting its rules', async () => {
    const [mine] = (await listAssistantTemplates(web.db, owner)).filter((t) => t.installed);
    await removeAssistantTemplate(web.db, owner, 'accountant');
    const draft = await getAgentDraft(web.db, owner, mine!.installed!.agentDraftId!);
    expect(draft.status).toBe('archived');
    expect(
      (await listRules(web.db, owner)).some((r) => r.name.startsWith('Accountant assistant')),
    ).toBe(false);
    // It can be installed again, as a new install.
    await installAssistantTemplate(web.db, owner, ports, 'accountant');
  });
});
