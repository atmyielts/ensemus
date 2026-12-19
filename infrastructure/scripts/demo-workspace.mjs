// The invented company demo-seed.mjs fills a new workspace with. Nobody here is real, and no name,
// figure or document describes a real business. Dates are counted from the day it runs, so the workspace
// always has something overdue, something due this week and something finished.

/* global File */
export const COMPANY = 'Juniper Studio (demo)';

/** The first person creates the workspace. Each tester can be any of them. */
export const PEOPLE = [
  { key: 'alex', name: 'Alex Morgan', job: 'Founder', role: 'owner' },
  { key: 'maya', name: 'Maya Lindqvist', job: 'Operations lead', role: 'admin' },
  { key: 'tom', name: 'Tom Alvarez', job: 'Account manager', role: 'member' },
  { key: 'priya', name: 'Priya Raman', job: 'Designer', role: 'member' },
  { key: 'daniel', name: 'Daniel Osei', job: 'Finance', role: 'member' },
];

const TEAMS = [
  { name: 'Client services', members: ['maya', 'tom'] },
  { name: 'Creative', members: ['priya', 'tom'] },
  { name: 'Finance', members: ['daniel', 'alex'] },
];

const CLIENTS = [
  { name: 'Harbour Bakery', who: 'internal', projects: ['Spring campaign', 'New website'] },
  { name: 'Oakfield Dental', who: 'internal', projects: ['Patient welcome pack'] },
  { name: 'Northline Cycles', who: 'confidential', projects: ['Product launch'] },
];
const OWN_PROJECT = 'Studio operations';

const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

/**
 * `as` creates it. `to` is how far it has got, by the same steps a person would press. `files` attach to
 * it, `review` asks someone to decide, and `after` makes it wait for other work.
 */
const WORK = [
  {
    key: 'brief',
    as: 'tom',
    project: 'Spring campaign',
    title: 'The spring campaign brief is agreed with Harbour Bakery',
    details: 'One page: who it is for, the one message, what we will make and when it goes live.',
    due: day(-6),
    criteria: ['artifact_exists'],
    files: ['campaign-brief.md'],
    to: ['ready', 'running', 'verifying', 'completed'],
  },
  {
    key: 'posters',
    as: 'priya',
    project: 'Spring campaign',
    title: 'Three poster designs are ready for the bakery to choose from',
    details: 'A3 portrait. Keep the price off the posters, because it changes by shop.',
    due: day(1),
    criteria: ['artifact_exists', 'reviewer_approved'],
    files: ['poster-notes.md'],
    to: ['ready', 'running'],
    review: 'alex',
    after: ['brief'],
  },
  {
    key: 'printing',
    as: 'tom',
    project: 'Spring campaign',
    title: 'The chosen poster is printed and delivered to all four shops',
    details: 'Waits for the design to be chosen. The printer needs five working days.',
    due: day(12),
    criteria: [],
    to: [],
    after: ['posters'],
  },
  {
    key: 'sitemap',
    as: 'maya',
    project: 'New website',
    title: 'Harbour Bakery has approved the new website pages',
    details: 'Home, shops and opening hours, order a cake, about us, contact.',
    due: day(-2),
    criteria: ['artifact_exists'],
    to: ['ready', 'running'],
    also: ['priya'],
  },
  {
    key: 'photos',
    as: 'priya',
    project: 'New website',
    title: 'Photos of all four bakery shops are taken and sorted',
    details: 'The Quay Street shop is closed for repairs until further notice.',
    due: day(5),
    criteria: [],
    to: ['ready', 'running', 'blocked'],
  },
  {
    key: 'welcome',
    as: 'tom',
    project: 'Patient welcome pack',
    title: 'The welcome leaflet reads clearly to a nervous new patient',
    details: 'Short sentences. No dental terms without an explanation.',
    due: day(3),
    criteria: ['reviewer_approved'],
    files: ['welcome-leaflet.md'],
    to: ['ready', 'running'],
    review: 'maya',
  },
  {
    key: 'launch',
    as: 'maya',
    project: 'Product launch',
    title: 'The Northline launch plan is ready to present',
    details: 'Not announced yet. Only people working on it should see this.',
    who: 'confidential',
    due: day(8),
    criteria: ['artifact_exists'],
    to: ['ready'],
  },
  {
    key: 'invoices',
    as: 'daniel',
    project: OWN_PROJECT,
    title: 'Every finished job from last month has an invoice',
    details: 'Check the finished list against the invoices sent.',
    due: day(0),
    criteria: [],
    to: ['ready', 'running'],
  },
  {
    key: 'checklist',
    as: 'alex',
    project: OWN_PROJECT,
    title: 'The monthly supplier check is done',
    details: 'Press Run the plan and Ensemus prepares the checklist and asks for a review.',
    due: day(4),
    criteria: ['artifact_exists', 'reviewer_approved'],
    plan: true,
    to: ['ready'],
  },
  {
    key: 'handbook',
    as: 'maya',
    project: OWN_PROJECT,
    title: 'New starters can find everything they need in one place',
    details: 'Collect the policies that are scattered across folders.',
    due: day(20),
    criteria: [],
    to: [],
    also: ['daniel'],
  },
];

const FILES = {
  'campaign-brief.md': `# Spring campaign brief

**For:** people who walk past the shops every day and have never come in.
**One message:** the bread is made here, this morning.
**We will make:** one poster, four shop windows, and six posts.
**Goes live:** the first Saturday of the season.
`,
  'poster-notes.md': `# Poster notes

1. The oven door, open, at five in the morning.
2. One loaf, cut, very close.
3. The baker's hands. No face, as they asked.

Leave space at the bottom for each shop's address.
`,
  'welcome-leaflet.md': `# Welcome to Oakfield Dental

Your first visit takes about 30 minutes. Nothing will be done without asking you first.

We will look at your teeth, take one quick picture and tell you what we see. If you feel worried, tell
us, and raise your hand whenever you want us to stop.
`,
};

const KNOWLEDGE = [
  {
    as: 'maya',
    title: 'Studio handbook',
    file: 'studio-handbook.md',
    who: 'internal',
    share: 'organization',
    text: `# Studio handbook

## Working hours
The studio is open from 9:00 to 17:30. Everyone is reachable between 10:00 and 16:00.

## Time off
Ask at least two weeks ahead for anything longer than two days. Maya Lindqvist approves time off.

## Spending
Anything above 300 needs Alex Morgan's approval before it is bought. Keep the receipt.
`,
  },
  {
    as: 'tom',
    title: 'Harbour Bakery brand guide',
    file: 'harbour-bakery-brand.md',
    who: 'internal',
    share: 'organization',
    text: `# Harbour Bakery brand guide

## Voice
Warm and plain. Talk about the bread, never about the competition.

## Colours
Deep navy for text, flour white for backgrounds, crust orange only for the price or the date.

## Never
Never show a price on a poster. Never show a member of staff's face.
`,
  },
  {
    as: 'maya',
    title: 'How we start with a new client',
    file: 'new-client-checklist.md',
    who: 'internal',
    share: 'organization',
    text: `# How we start with a new client

1. Agree the scope in writing, and get it signed.
2. Send the first invoice. Work starts when it is paid.
3. Hold the kickoff meeting within ten working days.
4. Name one person on each side who can say yes.
`,
  },
  {
    as: 'daniel',
    title: 'Rates and discounts',
    file: 'rates-and-discounts.md',
    who: 'restricted',
    share: 'alex',
    text: `# Rates and discounts

This document is restricted on purpose. Only Daniel Osei and Alex Morgan can read it.

The largest discount anyone may offer without asking is 10 percent.
`,
  },
];

const optionIn = (html, select, label) => {
  const list = new RegExp(`<select\\b[^>]*\\bname="${select}"[\\s\\S]*?</select>`).exec(html)?.[0];
  for (const [, value, text] of (list ?? '').matchAll(
    /<option\b[^>]*value="([^"]*)"[^>]*>([\s\S]*?)<\/option>/g,
  ))
    if (text.replaceAll('<!-- -->', '').includes(label)) return value;
  return null;
};

export async function buildWorkspace({ browsers, people, say }) {
  const { alex } = browsers;
  const here = `/o/${alex.organization}`;
  const named = (key) => people.find((person) => person.key === key).name;

  /** Reads the page once to find what to choose, the way a person picks from a list. */
  const choose = async (browser, path, select, label) => {
    const { html } = await browser.read(path);
    const value = optionIn(html, select, label);
    if (!value) throw new Error(`${label} is not offered on ${path}`);
    return value;
  };

  for (const team of TEAMS) {
    await alex.submit(`${here}/people`, /Create team|Add team/, { name: team.name });
    for (const key of team.members) {
      // Every team has a form of its own, which says which team it adds to.
      const add = (form) =>
        /name="membershipId"/.test(form.html) && form.html.includes(`Add to ${team.name}`);
      await alex.submit(`${here}/people`, add, (form) => ({
        membershipId: optionIn(form.html, 'membershipId', named(key)),
      }));
    }
  }
  say(`  ${TEAMS.length} teams`);

  // Maya looks after the clients, so she owns them and decides who sees the confidential one.
  const { maya } = browsers;
  for (const client of CLIENTS) {
    await maya.submit(`${here}/clients`, /name="displayName"/, {
      displayName: client.name,
      classification: client.who,
    });
    for (const name of client.projects)
      await maya.submit(`${here}/clients`, /Add project/, {
        name,
        clientId: await choose(maya, `${here}/clients`, 'clientId', client.name),
      });
  }
  await maya.submit(`${here}/clients`, /Add project/, { name: OWN_PROJECT, clientId: '' });
  say(`  ${CLIENTS.length} clients and their projects`);

  const made = new Map();
  for (const item of WORK) {
    const browser = browsers[item.as];
    const created = await browser.submit(`${here}/work/new`, /name="title"/, {
      title: item.title,
      objective: item.details,
      dueAt: item.due,
      projectId: await choose(browser, `${here}/work/new`, 'projectId', item.project),
      classification: item.who ?? 'internal',
      ...(item.criteria.length ? { criteria: item.criteria } : {}),
      ...(item.plan ? { executionPlan: 'checklist' } : {}),
    });
    const id = /\/work\/([0-9a-f-]{36})$/.exec(created.location)?.[1];
    if (!id) throw new Error(`"${item.title}" was not created`);
    made.set(item.key, id);
    const page = `${here}/work/${id}`;

    for (const key of item.after ?? [])
      await browser.submit(page, /name="prerequisiteId"[\s\S]*Add dependency/, {
        prerequisiteId: made.get(key),
      });
    for (const key of item.also ?? [])
      await browser.submit(page, /Add someone/, {
        membershipId: await choose(browser, page, 'membershipId', named(key)),
      });
    // Work that waits for something unfinished cannot start, which is the point of showing it.
    const blocked = (item.after ?? []).some(
      (key) => !WORK.find((other) => other.key === key).to.includes('completed'),
    );
    for (const status of blocked ? [] : item.to) {
      if (status === 'verifying')
        for (const name of item.files ?? []) await attach(browser, page, name);
      await browser.submit(page, (form) => form.hidden.get('to') === status);
    }
    if (!item.to.includes('verifying'))
      for (const name of item.files ?? []) await attach(browser, page, name);
    if (item.review)
      await browser.submit(page, /name="approverMembershipId"/, {
        approverMembershipId: await choose(
          browser,
          page,
          'approverMembershipId',
          named(item.review),
        ),
      });
  }
  say(`  ${WORK.length} pieces of work, two of them waiting for a decision`);

  for (const source of KNOWLEDGE) {
    const browser = browsers[source.as];
    const share =
      source.share === 'organization'
        ? 'organization'
        : await choose(browser, `${here}/knowledge/new`, 'sharing', named(source.share));
    await browser.submit(`${here}/knowledge/new`, /name="file"/, {
      title: source.title,
      classification: source.who,
      sharing: share,
      file: new File([source.text], source.file, { type: 'text/markdown' }),
    });
  }
  say(`  ${KNOWLEDGE.length} documents in company knowledge, one of them restricted`);

  const suppliers = await alex.api('POST', 'object-types', {
    slug: 'supplier',
    display_name: 'Supplier',
    classification: 'internal',
    fields: [
      {
        key: 'supplies',
        label: 'What they supply',
        kind: 'enum',
        required: true,
        indexed: true,
        options: ['Printing', 'Photography', 'Web hosting'],
      },
      { key: 'contact', label: 'Contact email', kind: 'email', required: false, indexed: false },
      { key: 'renews_on', label: 'Contract renews', kind: 'date', required: false, indexed: false },
    ],
    relations: [],
  });
  for (const [name, supplies, contact, renews] of [
    ['Redbrick Print', 'Printing', 'hello@redbrick.example.invalid', day(45)],
    ['Lena Fox Photography', 'Photography', 'lena@foxphoto.example.invalid', day(120)],
    ['Quiet Cloud', 'Web hosting', 'support@quietcloud.example.invalid', day(9)],
  ])
    await alex.api('POST', `object-types/${suppliers.id}/records`, {
      display_name: name,
      attributes: { supplies, contact, renews_on: renews },
    });
  say('  3 suppliers as records');
}

async function attach(browser, page, name) {
  await browser.submit(page, /name="file"/, {
    file: new File([FILES[name]], name, { type: 'text/markdown' }),
  });
}
