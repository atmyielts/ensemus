// API-12: clients, projects, people, managers and teams through the proxy. Every answer is matched against
// docs/specifications/openapi.yaml before a test reads it, and a hidden client answers as a missing one.
import { randomUUID } from 'node:crypto';
import { addTeamMember, createClient, createProject, createTeam } from '@ensemus/application';
import { openAppDatabase, resolveTenantContext, type TenantContext } from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BASE, createOrganization, join, signUp, type Person } from '../helpers/forms';
import { contractProblems } from '../helpers/openapi';
import { urls } from '../helpers/stack';

type Change = { impact: string; gains: { name: string }[]; loses: { name: string }[] };

describe('clients, projects, people and teams (API-12)', () => {
  let owner: Person, member: Person, outsider: Person, organization: string;
  let ownerContext: TenantContext, memberContext: TenantContext;
  let database: ReturnType<typeof openAppDatabase>;

  async function call(
    person: Person,
    method: string,
    suffix: string,
    options: { body?: unknown; version?: number } = {},
  ) {
    const path = `/api/v1/organizations/${organization}/${suffix}`;
    const response = await fetch(BASE + path, {
      method,
      headers: {
        cookie: person.jar.cookie,
        ...(method === 'GET' ? {} : { origin: BASE }),
        ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(options.version === undefined ? {} : { 'if-match': `"${options.version}"` }),
      },
      ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
      redirect: 'manual',
    });
    const text = await response.text();
    expect(
      contractProblems({ method, path, status: response.status, headers: response.headers, text })
        .problems,
      text,
    ).toEqual([]);
    return {
      status: response.status,
      json: (text ? JSON.parse(text) : {}) as Record<string, unknown>,
      etag: response.headers.get('etag'),
    };
  }
  const refused = async (answer: ReturnType<typeof call>, status: number, code: string) => {
    const { status: actual, json } = await answer;
    expect({ status: actual, code: json.code }).toEqual({ status, code });
  };
  const contextOf = async (person: Person) => {
    const response = await fetch(`${BASE}/api/auth/get-session`, {
      headers: { cookie: person.jar.cookie },
    });
    const body = (await response.json()) as { user?: { id?: string } };
    if (!body.user?.id) throw new Error('TEST_SESSION_MISSING');
    return resolveTenantContext(database.db, body.user.id, organization);
  };

  beforeAll(async () => {
    database = openAppDatabase(urls.app());
    owner = await signUp('Relationship owner');
    organization = await createOrganization(owner, 'Generated relationships company');
    member = await join(owner, organization, 'Relationship member');
    outsider = await signUp('Relationship outsider');
    await createOrganization(outsider, 'Generated relationships company');
    ownerContext = await contextOf(owner);
    memberContext = await contextOf(member);
  }, 120_000);
  afterAll(() => database?.close());

  const newClient = async (classification = 'internal') => {
    const row = await createClient(database.db, ownerContext, {
      displayName: `Generated client ${randomUUID()}`,
      classification,
    });
    return row!;
  };

  it('answers a hidden client as a missing one, on every route', async () => {
    const hidden = await newClient('restricted');
    const project = (await createProject(database.db, ownerContext, {
      name: 'Generated hidden project',
      clientId: hidden.id,
    }))!;
    for (const person of [member, outsider])
      for (const id of [hidden.id, randomUUID()]) {
        await refused(call(person, 'GET', `clients/${id}`), 404, 'NOT_FOUND');
        await refused(
          call(person, 'GET', `clients/${id}/access-change?classification=internal`),
          404,
          'NOT_FOUND',
        );
        await refused(
          call(person, 'PATCH', `clients/${id}`, { body: { archived: true }, version: 1 }),
          404,
          'NOT_FOUND',
        );
      }
    for (const id of [project.id, randomUUID()])
      await refused(call(member, 'GET', `projects/${id}`), 404, 'NOT_FOUND');
    const listed = await call(member, 'GET', 'clients?archived=include');
    expect(JSON.stringify(listed.json)).not.toContain(hidden.id);
    const projects = await call(member, 'GET', 'projects?archived=include');
    expect(JSON.stringify(projects.json)).not.toContain(project.id);
  });

  it('changes who can see a client only with the preview that named them', async () => {
    const client = await newClient();
    const read = await call(owner, 'GET', `clients/${client.id}`);
    expect(read).toMatchObject({ status: 200, etag: '"1"' });
    expect(read.json).toMatchObject({ can_manage: true, audience_size: 2 });
    const body = { classification: 'restricted' };
    await refused(
      call(owner, 'PATCH', `clients/${client.id}`, { body, version: 1 }),
      409,
      'ACCESS_CHANGE_UNCONFIRMED',
    );
    const change = (
      await call(owner, 'GET', `clients/${client.id}/access-change?classification=restricted`)
    ).json as unknown as Change;
    expect(change.loses.map((person) => person.name)).toEqual(['Relationship member']);
    const saved = await call(owner, 'PATCH', `clients/${client.id}`, {
      body: { ...body, impact: change.impact },
      version: 1,
    });
    expect(saved).toMatchObject({ status: 200, etag: '"2"' });
    await refused(call(member, 'GET', `clients/${client.id}`), 404, 'NOT_FOUND');
  });

  it('moves, renames and archives a project', async () => {
    const client = await newClient();
    const project = (await createProject(database.db, ownerContext, {
      name: 'Generated project',
    }))!;
    const path = `projects/${project.id}`;
    expect((await call(member, 'GET', path)).json).toMatchObject({ client: null, open_work: 0 });
    const change = (await call(owner, 'GET', `${path}/access-change?client_id=${client.id}`)).json;
    expect(change).toMatchObject({ gains: [], loses: [], audience_after: 2 });
    expect(
      await call(owner, 'PATCH', path, {
        body: { client_id: client.id, name: 'Moved project' },
        version: 1,
      }),
    ).toMatchObject({ status: 200, etag: '"2"' });
    expect(
      (await call(owner, 'PATCH', path, { body: { archived: true }, version: 2 })).status,
    ).toBe(200);
    expect((await call(owner, 'GET', path)).json.archived_at).not.toBeNull();
    await refused(
      call(owner, 'PATCH', path, { body: { name: 'Stale' }, version: 2 }),
      409,
      'VERSION_CONFLICT',
    );
  });

  it('reads someone, sets who they report to, and refuses a loop', async () => {
    const person = `members/${memberContext.membershipId}`;
    expect((await call(owner, 'GET', person)).json).toMatchObject({
      name: 'Relationship member',
      manager: null,
    });
    expect(
      (await call(member, 'GET', `members/${ownerContext.membershipId}`)).json.email,
    ).toBeNull();
    const body = {
      manager_membership_id: ownerContext.membershipId,
      expected_manager_membership_id: null,
    };
    await refused(call(member, 'PUT', `${person}/manager`, { body }), 403, 'FORBIDDEN');
    expect((await call(owner, 'PUT', `${person}/manager`, { body })).status).toBe(200);
    await refused(
      call(owner, 'PUT', `members/${ownerContext.membershipId}/manager`, {
        body: {
          manager_membership_id: memberContext.membershipId,
          expected_manager_membership_id: null,
        },
      }),
      409,
      'MANAGER_CYCLE',
    );
    await refused(call(outsider, 'GET', person), 404, 'NOT_FOUND');
  });

  it('reads, renames and deletes a team only as its read described', async () => {
    const team = (await createTeam(database.db, ownerContext, { name: 'Generated team' }))!;
    const path = `teams/${team.id}`;
    const before = (await call(owner, 'GET', path)).json as { deletion: { impact: string } };
    await addTeamMember(database.db, ownerContext, {
      teamId: team.id,
      membershipId: memberContext.membershipId,
    });
    await refused(
      call(owner, 'DELETE', `${path}?impact=${before.deletion.impact}`),
      409,
      'VERSION_CONFLICT',
    );
    expect(
      (
        await call(owner, 'PATCH', path, {
          body: { name: 'Renamed team', expected_name: 'Generated team' },
        })
      ).status,
    ).toBe(200);
    expect((await call(member, 'GET', path)).json).toMatchObject({
      name: 'Renamed team',
      deletion: null,
    });
    const now = (await call(owner, 'GET', path)).json as { deletion: { impact: string } };
    expect((await call(owner, 'DELETE', `${path}?impact=${now.deletion.impact}`)).status).toBe(204);
    await refused(call(owner, 'GET', path), 404, 'NOT_FOUND');
  });
});
