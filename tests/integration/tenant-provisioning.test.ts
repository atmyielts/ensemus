// 0831 (ADR-032 D3), against real roles, RLS and triggers. FLAGGED FOR HUMAN SECURITY REVIEW, with the
// migration it tests. The operator's command opens a customer's workspace: which role can do which half,
// that a grant works once and for one workspace, and that only the named person, with the link, becomes its
// owner. Every person and workspace is generated.
import { createHash, randomUUID } from 'node:crypto';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { acceptInvitation, pgCode, readClaimedInvitation } from '@ensemus/application';
import { queueInvitationMail } from '@ensemus/application/platform-mail';
import { provisionTenant } from '@ensemus/application/saas/standing';
import { createTenantProvisioner } from '@ensemus/application/saas/tenant-provisioner';
import { openAppDatabase, resolveTenantContext } from '@ensemus/database';
import { sealSecret } from '@ensemus/secrets/seal';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { seedPlan } from '../helpers/saas';
import { secret, urls } from '../helpers/stack';

type Person = { id: string; email: string };
const refusal = async (work: Promise<unknown>) =>
  work.then(
    () => null,
    // Asked of the driver itself, so the error is PostgreSQL's own and not one that wraps it.
    (error: unknown) => pgCode({ cause: error }),
  );

describe('opening a customer workspace from the command line', () => {
  const app = openAppDatabase(urls.app());
  const auth = new pg.Client({ connectionString: urls.auth() });
  const su = new pg.Client({ connectionString: urls.superuser() });
  // The operator role cannot log in until someone allows it, so this session becomes it.
  const operatorClient = new pg.Client({ connectionString: urls.superuser() });
  const provisioner = createTenantProvisioner(drizzle(operatorClient) as never);
  let planVersionId: string;

  const person = async (): Promise<Person> => {
    const id = randomUUID();
    const email = `${id}@example.invalid`;
    await auth.query('insert into identity.users (id, name, email) values ($1, $2, $3)', [
      id,
      'Generated person',
      email,
    ]);
    return { id, email };
  };
  const request = (owner: Person) => ({
    organizationName: 'Generated customer',
    commercialMode: 'byom' as const,
    ownerEmail: owner.email,
    planVersionId,
    operatorRef: 'test-operator',
    requestKey: randomUUID(),
  });
  const accept = (who: Person, token: string) =>
    acceptInvitation(app.db, {
      token,
      userId: who.id,
      email: who.email,
      // A server with no mail can never prove an address, so the link and the account have to be enough.
      emailVerified: false,
    });

  beforeAll(async () => {
    await Promise.all([auth.connect(), su.connect(), operatorClient.connect()]);
    await operatorClient.query('set session authorization ensemus_operator');
    planVersionId = (await seedPlan({ mode: 'byom' })).planVersionId;
  });
  afterAll(async () => {
    await Promise.all([auth.end(), su.end(), operatorClient.end()]);
    await app.close();
  });

  it('opens the workspace, invites one owner, and lets only that person in, once', async () => {
    const owner = await person();
    const other = await person();
    const made = await provisionTenant(app.db, request(owner), provisioner);
    // Invited is not in: the workspace is closed to them until they accept.
    await expect(resolveTenantContext(app.db, owner.id, made.organizationId)).rejects.toThrow();
    // The same link in another person's hands is worth nothing, and stays unspent.
    await expect(accept(other, made.invitationToken)).rejects.toMatchObject({
      code: 'INVITATION_INVALID',
    });
    await expect(
      accept({ id: other.id, email: owner.email }, made.invitationToken),
    ).rejects.toMatchObject({ code: 'INVITATION_INVALID' });
    expect(
      await readClaimedInvitation(app.db, {
        token: made.invitationToken,
        userId: owner.id,
        email: owner.email,
      }),
    ).toBeNull();
    expect(await accept(owner, made.invitationToken)).toEqual({
      status: 'joined',
      organizationId: made.organizationId,
    });
    const context = await resolveTenantContext(app.db, owner.id, made.organizationId);
    expect(context.role).toBe('owner');
    await expect(accept(owner, made.invitationToken)).rejects.toMatchObject({
      code: 'INVITATION_INVALID',
    });
    const { rows } = await inFixtureTenant(su, made.organizationId, () =>
      su.query<{ action: string }>(
        `select action from governance.audit_events where organization_id = $1
          and action in ('organization.provisioned', 'member.joined') order by action`,
        [made.organizationId],
      ),
    );
    expect(rows.map((row) => row.action)).toEqual(['member.joined', 'organization.provisioned']);
  });

  it('refuses an address with no account, and creates nothing', async () => {
    const before = await su.query('select count(*)::int as n from org.organizations');
    await expect(
      provisionTenant(
        app.db,
        request({ id: randomUUID(), email: `${randomUUID()}@example.invalid` }),
        provisioner,
      ),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    const after = await su.query('select count(*)::int as n from org.organizations');
    expect(after.rows).toEqual(before.rows);
  });

  it('never opens a second workspace for one request, and lets a stopped one be tried again', async () => {
    const input = request(await person());
    // The command stopped after asking and before creating anything.
    await expect(
      provisionTenant(app.db, input, provisioner, async () => {
        throw new Error('GENERATED_STOP');
      }),
    ).rejects.toThrow('GENERATED_STOP');
    const made = await provisionTenant(app.db, input, provisioner);
    await expect(provisionTenant(app.db, input, provisioner)).rejects.toMatchObject({
      code: 'VERSION_CONFLICT',
    });
    await expect(
      provisionTenant(app.db, { ...input, organizationName: 'Another name' }, provisioner),
    ).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    const { rows } = await su.query(
      'select count(*)::int as n from org.memberships where organization_id = $1',
      [made.organizationId],
    );
    expect(rows[0]).toEqual({ n: 1 });
  });

  it('holds a grant to the one workspace and person it was made for', async () => {
    const owner = await person();
    const other = await person();
    const input = request(owner);
    // The application changes whose workspace it is, after the operator's role has answered.
    await expect(
      provisionTenant(app.db, input, {
        ...provisioner,
        prepare: async (asked) => {
          const real = await provisioner.prepare(asked);
          return real && { ...real, ownerUserId: other.id };
        },
      }),
    ).rejects.toMatchObject({ cause: { code: 'EN405' } });
    await expect(
      provisionTenant(app.db, request(owner), {
        ...provisioner,
        prepare: async (asked) => {
          const real = await provisioner.prepare(asked);
          return real && { ...real, capability: randomUUID() };
        },
      }),
    ).rejects.toMatchObject({ cause: { code: 'EN405' } });
  });

  it('gives each role only its own half', async () => {
    const owner = await person();
    const hash = createHash('sha256').update(randomUUID()).digest('hex');
    // Only the operator's role may ask.
    expect(
      await refusal(
        auth.query('select * from operations.prepare_tenant($1, $2, $3, $4)', [
          owner.email,
          'test',
          hash,
          hash,
        ]),
      ),
    ).toBe('42501');
    const client = new pg.Client({ connectionString: urls.app() });
    await client.connect();
    try {
      for (const statement of [
        `select * from operations.prepare_tenant('${owner.email}', 'test', '${hash}', '${hash}')`,
        'select * from billing.operator_actions',
      ])
        expect(await refusal(client.query(statement))).toBe('42501');
    } finally {
      await client.end();
    }
    // The operator's role may ask, and can touch nothing else here.
    for (const statement of [
      `select operations.tenant_request_used('${hash}')`,
      `select operations.accept_owner_invitation('${hash}')`,
      `insert into org.organizations (name, commercial_mode) values ('Generated', 'byom')`,
      'select * from identity.users',
    ])
      expect(await refusal(operatorClient.query(statement)), statement).toBe('42501');
  });

  it('never lets an administrator write an owner’s invitation', async () => {
    const owner = await person();
    const made = await provisionTenant(app.db, request(owner), provisioner);
    await accept(owner, made.invitationToken);
    const context = await resolveTenantContext(app.db, owner.id, made.organizationId);
    const client = new pg.Client({ connectionString: urls.app() });
    await client.connect();
    try {
      await client.query('begin');
      for (const [name, value] of [
        ['app.organization_id', made.organizationId],
        ['app.user_id', owner.id],
        ['app.membership_id', context.membershipId],
        ['app.actor_type', 'user'],
      ])
        await client.query('select set_config($1, $2, true)', [name, value]);
      expect(
        await refusal(
          client.query(
            `insert into org.invitations (organization_id, email, role, token_hash,
               invited_by_membership_id, expires_at)
             values ($1, 'generated@example.invalid', 'owner', $2, $3, now() + interval '1 day')`,
            [made.organizationId, randomUUID(), context.membershipId],
          ),
        ),
      ).toBe('42501');
      await client.query('rollback');
    } finally {
      await client.end();
    }
  });

  it('queues the invitation in the platform mail queue where mail is on', async () => {
    const owner = await person();
    const publicKeyPem = secret('sealing_public_key.pem');
    const made = await provisionTenant(
      app.db,
      request(owner),
      provisioner,
      async (invitation, { tx, context, invitationId, email }) => {
        expect(
          await queueInvitationMail(
            tx,
            context,
            { invitationId, email, token: invitation.invitationToken },
            {
              publicUrl: 'https://ensemus.example.invalid',
              seal: (input) => sealSecret({ ...input, publicKeyPem }),
            },
          ),
        ).toBe(true);
      },
    );
    const { rows } = await su.query(
      `select kind, status, recipient_address from platform.mail_outbox where organization_id = $1`,
      [made.organizationId],
    );
    expect(rows).toEqual([
      { kind: 'invitation', status: 'queued', recipient_address: owner.email },
    ]);
  });
});
