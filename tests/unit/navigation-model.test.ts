import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  areaTabs,
  currentNavigation,
  currentTrail,
  visibleSettings,
  workspaceNavigation,
} from '../../apps/web/src/components/navigation-model';
import { accountDestinations } from '../../apps/web/src/lib/account-destinations';
import { automationAreas } from '../../apps/web/src/lib/automation-areas';
import { translateNavigation } from '../../apps/web/src/lib/i18n';
import { textIn } from '../../apps/web/src/lib/words';
import { ENGLISH } from '../../apps/web/src/lib/text';
import { firstSteps, workspaceMap } from '../../apps/web/src/lib/workspace-map';

const base = '/o/00000000-0000-4000-8000-000000000001';
const navigation = (role: string) => workspaceNavigation({ base, role, unread: 3, pending: 2 });

describe('working workspace navigation', () => {
  it('gives every place one address and one spot, however deep the page', () => {
    const groups = navigation('owner');
    const all = groups.flatMap((group) =>
      group.items.flatMap((item) => [
        item.href,
        ...(item.children ?? []).map(({ href }) => href).filter((href) => href !== item.href),
      ]),
    );
    expect(new Set(all).size).toBe(all.length);
    for (const item of groups.flatMap((group) => group.items))
      for (const child of (item.children ?? []).filter(({ href }) => !href.includes('#')))
        expect(currentTrail(groups, child.href), child.href).toEqual({ item, child });
  });

  it('leaves out an area that is off, for every role, and says nothing about the rest', () => {
    const hidden = new Set(['skills', 'connections'] as const);
    for (const role of ['owner', 'admin', 'member']) {
      const names = (groups: ReturnType<typeof navigation>) =>
        groups.flatMap((group) =>
          group.items.flatMap((item) => [item, ...(item.children ?? [])]).map(({ label }) => label),
        );
      const left = names(workspaceNavigation({ base, role, unread: 3, pending: 2, hidden }));
      expect(left).toEqual(
        names(navigation(role)).filter(
          (label) =>
            !['Skill catalog', 'My connections'].includes(label) &&
            // All that is left of the area for a member, so the area is simply that page.
            !(role === 'member' && label === 'Assistant work'),
        ),
      );
      expect(visibleSettings(role, hidden).map((item) => item.path)).toEqual(
        visibleSettings(role)
          .map((item) => item.path)
          .filter((path) => !['connections', 'settings/skills/signers'].includes(path)),
      );
    }
  });

  it('is a few areas by what they are about, without future or dead destinations', () => {
    const groups = navigation('owner');
    expect(groups.map((group) => [group.label, group.items.map(({ label }) => label)])).toEqual([
      ['Every day', ['My assistant', 'Work', 'Approvals', 'Inbox']],
      ['Tables', ['Tables']],
      [
        'Your company',
        ['People and teams', 'Assistants', 'Knowledge', 'Activity', 'Administration'],
      ],
      [
        'More',
        [
          'Home',
          'What you can do',
          'Clients and projects',
          'Meetings',
          'Automation',
          'My connections',
          'Account and support',
          'Help',
        ],
      ],
    ]);
    const items = groups.flatMap((group) =>
      group.items.flatMap((item) => [item, ...(item.children ?? []), ...(item.tabs ?? [])]),
    );
    for (const item of items) {
      const [address] = item.href.split(/[?#]/);
      const path = address!.startsWith(base)
        ? `/o/[organizationId]${address!.slice(base.length)}`
        : address;
      const page = new URL(`../../apps/web/src/app${path}/page.tsx`, import.meta.url);
      expect(existsSync(fileURLToPath(page)), item.href).toBe(true);
      expect(item.href).not.toBe(`${base}/agents`);
    }
    for (const item of visibleSettings('owner')) {
      expect(
        existsSync(
          fileURLToPath(
            new URL(
              `../../apps/web/src/app/o/[organizationId]/${item.path}/page.tsx`,
              import.meta.url,
            ),
          ),
        ),
        item.path,
      ).toBe(true);
    }
  });

  // The rule the menu is held to (ADR-081): a page people can open is never one they cannot find.
  it.each(['owner', 'admin', 'member'])(
    '%s finds every feature they may open in the menu',
    (role) => {
      const groups = navigation(role);
      const hrefs = groups.flatMap((group) =>
        group.items.flatMap((item) => [
          item.href,
          ...(item.children ?? []).map(({ href }) => href),
        ]),
      );
      for (const area of automationAreas(role))
        expect(hrefs).toContain(`${base}/automation/${area.path}`);
      for (const item of accountDestinations(base.slice(3), role))
        expect(hrefs).toContain(item.href);
      // These two have a place of their own in the menu.
      const own = ['people', 'settings/conversations'];
      for (const path of own.filter((each) =>
        visibleSettings(role).some((item) => item.path === each),
      ))
        expect(currentTrail(groups, `${base}/${path}`)?.item.href).toBe(`${base}/${path}`);
      for (const item of visibleSettings(role).filter(({ path }) => !own.includes(path)))
        expect(currentTrail(groups, `${base}/${item.path}`)?.child?.href, item.path).toBe(
          `${base}/settings#settings-${item.group}`,
        );
    },
  );

  it('describes every place on "What you can do", once', () => {
    for (const role of ['owner', 'admin', 'member']) {
      const areas = workspaceMap(ENGLISH, { base, role, hidden: new Set() }).flatMap(
        (group) => group.areas,
      );
      const pages = areas.flatMap(({ pages, ...area }) => [area, ...pages]);
      expect(pages.filter(({ description }) => !description).map(({ href }) => href)).toEqual([]);
      const hrefs = pages.map(({ href }) => href);
      // People and Activity, from their own place and from Administration. The assistants' page, from its area and by
      // its own name.
      const twice = hrefs.filter((href, at) => hrefs.indexOf(href) !== at);
      expect(twice).toEqual(
        role === 'member'
          ? [`${base}/assistants`]
          : [`${base}/assistants`, `${base}/people`, `${base}/settings/conversations`],
      );
    }
  });

  it('offers only first steps this person may take', () => {
    const steps = (role: string) =>
      firstSteps(ENGLISH, { base, role, hidden: new Set() }).map(({ label }) => label);
    expect(steps('owner')).toHaveLength(9);
    expect(steps('member')).toContain('Give someone a task');
    expect(steps('member')).not.toContain('Invite a colleague');
    expect(steps('member')).not.toContain('Give everyone an assistant');
  });

  it.each(['owner', 'admin'])(
    '%s sees the actual permitted builder and administration destinations',
    (role) => {
      expect(
        navigation(role)
          .find((group) => group.label === 'Your company')
          ?.items.map(({ label }) => label),
      ).toContain('Administration');
      expect(visibleSettings(role).map((item) => item.path)).toContain('settings/budgets');
    },
  );

  it.each(['owner', 'admin', 'member'])('%s sees where to connect their own account', (role) => {
    const account = navigation(role).find((group) => group.label === 'More');
    expect(account?.items.map((item) => item.href)).toContain(`${base}/settings/connections`);
    expect(currentNavigation(navigation(role), `${base}/settings/connections`)?.label).toBe(
      'My connections',
    );
  });

  it('does not advertise privileged pages to members or unknown roles', () => {
    for (const role of ['member', 'not-a-role']) {
      expect(navigation(role).map((group) => group.label)).toEqual(
        role === 'member'
          ? ['Every day', 'Tables', 'Your company', 'More']
          : ['Every day', 'Your company', 'More'],
      );
      expect(visibleSettings(role)).toEqual([]);
      expect(
        navigation(role)
          .flatMap((group) => group.items.flatMap((item) => item.children ?? []))
          .some((item) => item.href === `${base}/onboarding`),
      ).toBe(false);
    }
  });

  it.each([
    ['/work/a/run', 'Work'],
    ['/compose/a', 'Work'],
    ['/pulse/work_overdue:a', 'Home'],
    ['/objects/types/a/records/b', 'Tables'],
    ['/pages/a', 'Knowledge'],
    ['/records/a', 'Tables'],
    ['/settings/conversations/a/b', 'Activity'],
    ['/get-started', 'Administration'],
    ['/approvals/a', 'Approvals'],
    ['/external-actions/a', 'Approvals'],
    ['/studio', 'Automation'],
    ['/studio/runs', 'Work'],
    ['/studio/runs/a', 'Work'],
    ['/studio/runs/new', 'Work'],
    ['/settings/agents', 'Assistants'],
    ['/packs/installations/a', 'Automation'],
    ['/assistants/a', 'Assistants'],
    ['/automation', 'Automation'],
    ['/automation/rules', 'Automation'],
    ['/automation/payments', 'Clients and projects'],
    ['/automation/portal', 'Clients and projects'],
    ['/automation/assistants', 'Assistants'],
    ['/automation/approvals', 'Approvals'],
    ['/automation/digests', 'Inbox'],
    ['/automation/audit', 'Administration'],
    ['/settings/agents/limits', 'Administration'],
    ['/settings/assistant', 'Administration'],
    ['/studio/agents/a/edit', 'Assistants'],
    ['/studio/workflows/new', 'Automation'],
    ['/studio/simulations/a', 'Automation'],
    ['/work/repeating/a', 'Work'],
    ['/notifications/alerts', 'Inbox'],
    ['/marketplace/listings/a', 'Assistants'],
    ['/collaboration/a', 'Administration'],
    ['/what-you-can-do', 'What you can do'],
    ['/security/sso', 'Administration'],
    ['/settings/models/a', 'Administration'],
    ['/connections', 'Administration'],
    ['/settings/connections', 'My connections'],
    ['/knowledge/sources/a', 'Knowledge'],
    ['/knowledge/facts/a', 'Knowledge'],
    ['/search', 'Knowledge'],
    ['/onboarding/a', 'Clients and projects'],
    ['/account', 'Account and support'],
    ['/account/support/a', 'Account and support'],
    ['/account/invoices/a', 'Account and support'],
  ])('retains the correct section for %s', (path, label) => {
    expect(currentNavigation(navigation('owner'), `${base}${path}`)?.label).toBe(label);
  });

  it('lists the company’s own tables by their names, and marks the one that is open', () => {
    const groups = workspaceNavigation({
      base,
      role: 'member',
      unread: 0,
      pending: 0,
      tables: [{ id: 'a', name: 'Work' }],
    });
    const tables = groups.find(({ key }) => key === 'tables')!;
    expect(tables.items.map(({ label, named, quiet }) => [label, named, quiet])).toEqual([
      ['Tables', undefined, true],
      ['Work', true, undefined],
    ]);
    expect(currentNavigation(groups, `${base}/objects/types/a/edit`)?.label).toBe('Work');
    expect(currentNavigation(groups, `${base}/objects/types/b`)?.label).toBe('Tables');
    // A name somebody typed stays as it is, in every language.
    const inUzbek = translateNavigation(groups, textIn('uz')).find(({ key }) => key === 'tables')!;
    expect(inUzbek.items.map(({ label }) => label)).toEqual(['Reyestrlar', 'Work']);
  });

  it('says every place and every tab in Uzbek and in Russian', () => {
    for (const language of ['uz', 'ru'] as const) {
      const labels = (groups: ReturnType<typeof navigation>) =>
        groups.flatMap(({ label, items }) => [
          label,
          ...items.flatMap((item) =>
            [item, ...(item.children ?? []), ...(item.tabs ?? [])].map((each) => each.label),
          ),
        ]);
      const english = labels(navigation('owner'));
      const said = labels(translateNavigation(navigation('owner'), textIn(language)));
      expect(said).toHaveLength(english.length);
      expect(english.filter((label, at) => said[at] === label)).toEqual([]);
    }
  });

  it('gives an area’s own pages as tabs, only on those pages', () => {
    const tabs = (path: string, role = 'owner') =>
      areaTabs(navigation(role), `${base}${path}`).map(({ href }) => href.slice(base.length));
    expect(tabs('/work')).toEqual([
      '/work',
      '/work?view=given',
      '/work/repeating',
      '/work?view=list',
      '/compose',
      '/studio/runs',
    ]);
    expect(tabs('/people')).toEqual(['/people', '/people?show=teams', '/people?show=invitations']);
    expect(tabs('/people', 'member')).toEqual(['/people', '/people?show=teams']);
    expect(tabs('/work/a')).toEqual([]);
    expect(tabs('/help')).toEqual([]);
  });

  it('matches complete path segments and the current organization', () => {
    expect(currentNavigation(navigation('owner'), `${base}/workforce`)).toBeNull();
    expect(currentNavigation(navigation('owner'), '/o/a-different-organization/work')).toBeNull();
    expect(currentNavigation(navigation('owner'), base)?.label).toBe('Home');
  });
});
