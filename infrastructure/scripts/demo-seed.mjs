// Fills a new workspace with an invented company, so people testing Ensemus have something to work with.
//
// It is a person's browser with no shortcuts: it reads the real pages, posts the real forms, and calls the
// public API with a signed-in session. It needs no database access and can create nothing a person could
// not, so it works the same against a laptop and a hosted pilot. It only ever adds to a workspace it has
// just created itself, and stops if the owner already has one.
//
//   node infrastructure/scripts/demo-seed.mjs --base https://localhost:8443 --insecure-local
//
// Every account gets its own random password. They are written to one file on this computer and shown
// nowhere else. Every address ends in example.invalid, which can never receive mail.
/* global FormData, URL */
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { COMPANY, PEOPLE, buildWorkspace } from './demo-workspace.mjs';

const { values: options } = parseArgs({
  options: {
    base: { type: 'string', default: 'https://localhost:8443' },
    'setup-code-env': { type: 'string', default: 'ENSEMUS_SETUP_CODE' },
    accounts: { type: 'string', default: '.local/demo/accounts.md' },
    'insecure-local': { type: 'boolean', default: false },
  },
});

const base = new URL(options.base);
if (options['insecure-local']) {
  // A stack on this computer signs its own certificate. Anywhere else, a bad certificate is a bad sign.
  if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
    throw new Error('--insecure-local is only for a stack on this computer');
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  process.removeAllListeners('warning');
}
const accountsFile = resolve(options.accounts);
if (existsSync(accountsFile))
  throw new Error(`${accountsFile} already exists. Move it first, so no passwords are lost.`);

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const unescapeHtml = (value) =>
  value
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&');

/** React may send a page in pieces that its own script puts in place. This does the same. */
function assembled(raw) {
  const segments = new Map();
  let html = raw;
  for (let opening; (opening = /<div hidden id="S:(\w+)">/.exec(html));) {
    const start = opening.index + opening[0].length;
    const tags = /<div\b|<\/div>/g;
    tags.lastIndex = start;
    let end = start;
    for (let depth = 1; depth > 0;) {
      const tag = tags.exec(html);
      if (!tag) throw new Error('The page arrived incomplete');
      depth += tag[0] === '</div>' ? -1 : 1;
      end = tag.index;
    }
    segments.set(opening[1], html.slice(start, end));
    html = html.slice(0, opening.index) + html.slice(tags.lastIndex);
  }
  for (const [, boundary, segment] of raw.matchAll(/\$RC\("B:(\w+)","S:(\w+)"\)/g))
    html = html.replace(
      new RegExp(`<!--\\$\\?--><template id="B:${boundary}"></template>[\\s\\S]*?<!--/\\$-->`),
      () => segments.get(segment) ?? '',
    );
  const placeholder = /<template id="P:(\w+)"><\/template>/;
  while (placeholder.test(html))
    html = html.replace(placeholder, (_, id) => segments.get(id) ?? '');
  return html.replaceAll('<!-- -->', '');
}

const formsIn = (html) =>
  [...html.matchAll(/<form\b[\s\S]*?<\/form>/g)].map(([form]) => {
    const hidden = new Map();
    for (const [tag] of form.matchAll(/<input\b[^>]*>/g)) {
      const attribute = (name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
      if (attribute('type') === 'hidden' && attribute('name'))
        hidden.set(attribute('name'), unescapeHtml(attribute('value') ?? ''));
    }
    return { html: form, hidden };
  });

/** One signed-in person and their browser. */
class Browser {
  cookies = new Map();
  constructor(person) {
    this.person = person;
  }

  get signedIn() {
    return [...this.cookies.keys()].some((name) => name.includes('session_token'));
  }

  async #send(path, init = {}) {
    const response = await fetch(new URL(path, base), {
      redirect: 'manual',
      ...init,
      headers: {
        cookie: [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; '),
        ...init.headers,
      },
    });
    for (const line of response.headers.getSetCookie()) {
      const pair = line.split(';')[0];
      const at = pair.indexOf('=');
      this.cookies.set(pair.slice(0, at), pair.slice(at + 1));
    }
    return response;
  }

  async read(path) {
    const response = await this.#send(path);
    return {
      status: response.status,
      location: response.headers.get('location') ?? '',
      html: assembled(await response.text()),
    };
  }

  /** Finds a form on a page and sends it, as pressing its button would. */
  async submit(path, match, given = {}) {
    const page = await this.read(path);
    const form = formsIn(page.html).find((one) =>
      match instanceof RegExp ? match.test(one.html) : match(one),
    );
    if (!form) throw new Error(`Nothing to fill in on ${path} (status ${page.status})`);
    const values = typeof given === 'function' ? given(form) : given;
    for (const [name, value] of Object.entries(values))
      if (value === null) throw new Error(`${path} does not offer that choice for ${name}`);
    const body = new FormData();
    for (const [name, value] of form.hidden) if (!(name in values)) body.append(name, value);
    for (const [name, value] of Object.entries(values))
      for (const item of Array.isArray(value) ? value : [value]) body.append(name, item);
    const response = await this.#send(path, {
      method: 'POST',
      headers: { origin: base.origin },
      body,
    });
    const location = response.headers.get('location') ?? '';
    const problem = /[?&](?:error|code)=([A-Z_]+)/.exec(location)?.[1];
    if (problem) throw new Error(`${path} refused the form: ${problem}`);
    return { status: response.status, location, html: await response.text() };
  }

  /** The public API, as the same person. */
  async api(method, path, body) {
    const response = await this.#send(`/api/v1/organizations/${this.organization}/${path}`, {
      method,
      headers: {
        origin: base.origin,
        ...(body ? { 'content-type': 'application/json', 'idempotency-key': randomUUID() } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const text = await response.text();
    if (!response.ok)
      throw new Error(`${method} ${path}: ${response.status} ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : null;
  }
}

const say = (line) => process.stdout.write(`${line}\n`);

/** Accounts are limited per address, on purpose. A person would wait and try again, so this does. */
async function patiently(what, attempt, accepted) {
  for (let tries = 0; tries < 12; tries++) {
    const result = await attempt();
    if (accepted(result)) return result;
    await wait(11_000);
  }
  throw new Error(`${what} was not accepted`);
}

async function createOwner(owner) {
  const browser = new Browser(owner);
  const details = { name: owner.name, email: owner.email, password: owner.password };
  const code = process.env[options['setup-code-env']];
  const path = code ? '/setup' : '/sign-up';
  const offered = await browser.read(path);
  if (offered.status !== 200)
    throw new Error(
      `${path} answered ${offered.status}. If sign-up is off, issue a setup code and put it in ${options['setup-code-env']}.`,
    );
  await patiently(
    'The first account',
    () => browser.submit(path, /name="password"/, code ? { ...details, code } : details),
    () => browser.signedIn,
  );
  const created = await browser.submit('/', /Create organization/, { name: COMPANY });
  browser.organization = /^\/o\/([0-9a-f-]{36})/.exec(created.location)?.[1];
  if (!browser.organization) throw new Error('The workspace was not created');
  return browser;
}

async function bringIn(owner, person) {
  const people = `/o/${owner.organization}/people`;
  const invited = await owner.submit(people, /name="email"/, {
    email: person.email,
    role: person.role,
  });
  const token = /\/invite\/([A-Za-z0-9_-]{43})/.exec(invited.html)?.[1];
  if (!token) throw new Error(`No invitation link for ${person.name}`);
  const here = `/invite/${token}`;
  const browser = new Browser(person);
  browser.organization = owner.organization;
  // Where anyone may sign up, the invitation leads to the ordinary page. Elsewhere it has a form of its own.
  const own = /name="password"/.test((await browser.read(here)).html);
  const page = own ? here : `/sign-up?next=${encodeURIComponent(here)}`;
  await patiently(
    `An account for ${person.name}`,
    () =>
      browser.submit(page, /name="password"/, {
        name: person.name,
        email: person.email,
        password: person.password,
      }),
    () => browser.signedIn,
  );
  await browser.submit(here, /Accept invitation/);
  await owner.submit(
    people,
    (form) => form.html.includes(`Confirm ${person.email}`) && form.hidden.has('invitationId'),
    { confirm: 'yes' },
  );
  if ((await browser.read(`/o/${owner.organization}`)).status !== 200)
    throw new Error(`${person.name} could not open the workspace`);
  return browser;
}

const ready = await fetch(new URL('/api/health/ready', base)).catch(() => null);
if (!ready?.ok) throw new Error(`${base.origin} is not ready`);

// A fresh ending each time, so a second demo workspace on one server never collides with the first.
const run = randomBytes(3).toString('hex');
const everyone = PEOPLE.map((person) => ({
  ...person,
  email: `${person.key}.${run}@example.invalid`,
  password: randomBytes(15).toString('base64url'),
}));

const [first, ...others] = everyone;
say(`Creating ${COMPANY} on ${base.origin}`);
const browsers = { [first.key]: await createOwner(first) };
// Saved before anything else, so a run that stops half-way still leaves the passwords behind.
mkdirSync(dirname(accountsFile), { recursive: true });
writeFileSync(
  accountsFile,
  [
    `# Demo accounts for ${COMPANY}`,
    '',
    `Open ${base.origin}/sign-in. These people are invented. Do not put real company data in here.`,
    '',
    '| Name | Job | Access | Email | Password |',
    '|---|---|---|---|---|',
    ...everyone.map(
      (p) =>
        `| ${p.name} | ${p.job} | ${p.role === 'owner' ? 'Owner' : p.role === 'admin' ? 'Admin' : 'Member'} | ${p.email} | \`${p.password}\` |`,
    ),
    '',
  ].join('\n'),
  { mode: 0o600 },
);
for (const person of others) {
  browsers[person.key] = await bringIn(browsers[first.key], person);
  say(`  ${person.name} joined`);
}
await buildWorkspace({ browsers, people: everyone, say });
say(`\nDone. Accounts and passwords: ${accountsFile}`);
