// Repeating work over the public API, and its "Copy and change", through the real proxy (ADR-072). Every
// answer is matched against docs/specifications/openapi.yaml before a test reads it. Generated data only.
// Written for CI's stack run; it has not been run here.
import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  BASE,
  createOrganization,
  join,
  read,
  signUp,
  submit,
  type Person,
} from '../helpers/forms';
import { contractProblems } from '../helpers/openapi';

type Options = { body?: unknown; version?: number; key?: string };
const RULE = {
  frequency: 'weekly',
  every: 1,
  weekdays: [1],
  starts_on: '2026-01-05',
  at: '09:00',
  time_zone: 'Asia/Tashkent',
};

describe('repeating work over the API', () => {
  let owner: Person, admin: Person, member: Person, outsider: Person, organization: string;

  async function call(person: Person, method: string, suffix = '', options: Options = {}) {
    const path = `/api/v1/organizations/${organization}/work-schedules${suffix}`;
    const response = await fetch(BASE + path, {
      method,
      headers: {
        cookie: person.jar.cookie,
        ...(method === 'GET' ? {} : { origin: BASE }),
        ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(options.version === undefined ? {} : { 'if-match': `"${options.version}"` }),
        ...(options.key === undefined ? {} : { 'idempotency-key': options.key }),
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
    expect(response.headers.get('cache-control')).toContain('no-store');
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
  async function save(person: Person, extra: Record<string, unknown> = {}) {
    const answer = await call(person, 'POST', '', {
      key: randomUUID(),
      body: { title: `Generated ${randomUUID()}`, rule: RULE, ...extra },
    });
    expect(answer.status).toBe(201);
    expect(answer.etag).toBe('"1"');
    return answer.json as { id: string; title: string; version: number };
  }
  const idsFor = async (person: Person) =>
    ((await call(person, 'GET')).json.items as Array<{ id: string }>).map((one) => one.id);

  beforeAll(async () => {
    owner = await signUp('Repeating owner');
    organization = await createOrganization(owner, 'Generated repeating company');
    admin = await join(owner, organization, 'Repeating admin', 'admin');
    member = await join(owner, organization, 'Repeating member');
    outsider = await signUp('Repeating outsider');
    await createOrganization(outsider, 'Generated repeating company');
  }, 120_000);

  it('saves one, reads it back, and lists it to those who may see it', async () => {
    const title = `Generated ${randomUUID()}`;
    const made = await save(member, {
      title,
      objective: 'Generated detail',
      classification: 'confidential',
      completion_criteria: { reviewer_approved: true },
      due_in_days: 2,
    });
    const one = await call(member, 'GET', `/${made.id}`);
    expect(one).toMatchObject({
      status: 200,
      etag: '"1"',
      json: {
        title,
        objective: 'Generated detail',
        classification: 'confidential',
        completion_criteria: { artifact_exists: false, reviewer_approved: true },
        due_in_days: 2,
        rule: RULE,
        status: 'active',
        person_name: 'Repeating member',
        occurrences: [],
      },
    });
    expect(await idsFor(member)).toContain(made.id);
    expect(await idsFor(admin)).toContain(made.id);
    const theirs = await save(owner);
    expect(await idsFor(member)).not.toContain(theirs.id);
    await refused(call(member, 'GET', `/${theirs.id}`), 404, 'NOT_FOUND');
  });

  it('keeps a restricted one from owners and admins', async () => {
    const hidden = await save(member, { classification: 'restricted' });
    for (const person of [owner, admin]) {
      expect(await idsFor(person)).not.toContain(hidden.id);
      await refused(call(person, 'GET', `/${hidden.id}`), 404, 'NOT_FOUND');
      await refused(call(person, 'POST', `/${hidden.id}/pause`, { version: 1 }), 404, 'NOT_FOUND');
    }
  });

  it('makes one for one key, and refuses the key for another request', async () => {
    const key = randomUUID();
    const body = { title: 'Generated once', rule: RULE };
    const first = await call(member, 'POST', '', { key, body });
    const again = await call(member, 'POST', '', { key, body });
    expect(again.json.id).toBe(first.json.id);
    await refused(
      call(member, 'POST', '', { key, body: { ...body, title: 'Generated other' } }),
      409,
      'IDEMPOTENCY_KEY_REUSED',
    );
    await refused(call(member, 'POST', '', { body }), 400, 'INVALID_INPUT');
  });

  it('refuses what cannot be saved', async () => {
    const title = 'Generated refusal';
    for (const body of [
      { title },
      { title: '  ', rule: RULE },
      { title, rule: { ...RULE, weekdays: [8] } },
      { title, rule: { ...RULE, every: 13 } },
      { title, rule: { ...RULE, time_zone: 'Nowhere/Nothing' } },
      { title, rule: RULE, project_id: randomUUID() },
      { title, rule: RULE, person_membership_id: randomUUID() },
    ])
      await refused(call(member, 'POST', '', { key: randomUUID(), body }), 400, 'INVALID_INPUT');
  });

  it('is paused by an admin, resumed only by its person, and ended for good', async () => {
    const { id } = await save(member);
    await refused(call(admin, 'POST', `/${id}/pause`), 428, 'PRECONDITION_REQUIRED');
    const paused = await call(admin, 'POST', `/${id}/pause`, { version: 1 });
    expect(paused).toMatchObject({
      status: 200,
      etag: '"2"',
      json: { status: 'paused', next_due_at: null, stop_code: null },
    });
    await refused(call(admin, 'POST', `/${id}/resume`, { version: 2 }), 403, 'FORBIDDEN');
    await refused(call(member, 'POST', `/${id}/resume`, { version: 1 }), 409, 'VERSION_CONFLICT');
    const resumed = await call(member, 'POST', `/${id}/resume`, { version: 2 });
    expect(resumed).toMatchObject({ status: 200, etag: '"3"', json: { status: 'active' } });
    const ended = await call(member, 'POST', `/${id}/end`, { version: 3 });
    expect(ended).toMatchObject({ status: 200, json: { status: 'ended', next_due_at: null } });
    await refused(call(member, 'POST', `/${id}/resume`, { version: 4 }), 409, 'INVALID_STATE');
  });

  it('answers someone outside the company as if nothing were there', async () => {
    const { id } = await save(owner);
    await refused(call(outsider, 'GET'), 404, 'NOT_FOUND');
    await refused(
      call(outsider, 'POST', '', { key: randomUUID(), body: { title: 'x', rule: RULE } }),
      404,
      'NOT_FOUND',
    );
    await refused(call(outsider, 'GET', `/${id}`), 404, 'NOT_FOUND');
    for (const verb of ['pause', 'resume', 'end'])
      await refused(call(outsider, 'POST', `/${id}/${verb}`, { version: 1 }), 404, 'NOT_FOUND');
    expect((await call(owner, 'GET', `/${id}`)).json).toMatchObject({ status: 'active' });
  });

  it('is copied and changed on its page: the form holds the old one, and saving ends it', async () => {
    const old = await save(member, { objective: 'Generated detail to keep' });
    const page = `/o/${organization}/work/repeating/${old.id}`;
    expect((await read(page, member.jar)).html).toContain(`${page}/change`);
    const form = await read(`${page}/change`, member.jar);
    expect(form.html).toContain(old.title);
    expect(form.html).toContain('Generated detail to keep');
    const title = `Changed ${randomUUID()}`;
    const response = await submit(`${page}/change`, member.jar, /name="replaces"/, {
      title,
      objective: 'Generated detail to keep',
      frequency: 'weekly',
      every: '1',
      weekdays: ['2'],
      startsOn: '2026-01-05',
      at: '10:00',
      timeZone: 'Asia/Tashkent',
      classification: 'internal',
    });
    const id = /\/work\/repeating\/([0-9a-f-]{36})$/.exec(
      response.headers.get('location') ?? '',
    )?.[1];
    expect(id).toBeDefined();
    expect(id).not.toBe(old.id);
    expect((await call(member, 'GET', `/${id}`)).json).toMatchObject({
      title,
      status: 'active',
      rule: { weekdays: [2], at: '10:00' },
    });
    expect((await call(member, 'GET', `/${old.id}`)).json).toMatchObject({ status: 'ended' });
  });
});

describe('what an owner can now put right on a page', () => {
  it('disables someone and brings them back, signed out', async () => {
    const owner = await signUp('Restoring owner');
    const organization = await createOrganization(owner, 'Generated restoring company');
    const member = await join(owner, organization, 'Restored member');
    const people = `/o/${organization}/people`;
    const home = `/o/${organization}`;
    await submit(people, owner.jar, (form) => form.html.includes('Disable Restored member now'), {
      confirm: 'yes',
    });
    expect((await read(home, member.jar)).status).toBe(404);
    const back = await submit(
      people,
      owner.jar,
      (form) => form.html.includes('Give Restored member access again'),
      { confirm: 'yes' },
    );
    expect(back.headers.get('location')).toBe(`${people}?notice=restored`);
    // Said to everyone alike, so it tells nobody whether there is such work.
    expect((await read(`${people}?notice=restored`, owner.jar)).html).toContain(
      'Repeating work that only they can see',
    );
    // The session they had then is over, so this one asks them to sign in and shows them nothing.
    const response = await fetch(`${BASE}${home}`, {
      headers: { cookie: member.jar.cookie },
      redirect: 'manual',
    });
    expect(response.headers.get('location') ?? '').toContain('/sign-in');
    const { html } = await read(people, owner.jar);
    expect(html).toContain('Disable Restored member now');
    expect(html).not.toContain('Give Restored member access again');
  });

  it('renames the company as an owner, and shows an admin the name and no form', async () => {
    const owner = await signUp('Renaming owner');
    const organization = await createOrganization(owner, 'Generated old name');
    const admin = await join(owner, organization, 'Renaming admin', 'admin');
    const settings = `/o/${organization}/settings`;
    const name = `Generated new name ${randomUUID()}`;
    const saved = await submit(settings, owner.jar, /Save name/, { name });
    expect(saved.headers.get('location')).toBe(settings);
    const { html } = await read(settings, admin.jar);
    expect(html).toContain(name);
    expect(html).not.toContain('Save name');
  });
});
