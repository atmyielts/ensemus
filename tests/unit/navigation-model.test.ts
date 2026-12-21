import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  currentNavigation,
  currentTrail,
  visibleSettings,
  workspaceNavigation,
} from '../../apps/web/src/components/navigation-model';
import { accountDestinations } from '../../apps/web/src/lib/account-destinations';
import { automationAreas } from '../../apps/web/src/lib/automation-areas';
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
      [
        'Every day',
        ['Home', 'What you can do', 'My assistant', 'Work', 'Approvals', 'Inbox', 'Meetings'],
      ],
      ['Your company', ['Clients and projects', 'People and teams', 'Knowledge']],
      ['Assistants and automation', ['Assistants', 'Automation']],
      ['Settings and help', ['Administration', 'My connections', 'Account and support', 'Help']],
    ]);
    const items = groups.flatMap((group) =>
      group.items.flatMap((item) => [item, ...(item.children ?? [])]),
    );
    for (const item of items) {
      const [address] = item.href.split('#');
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
      for (const item of visibleSettings(role).filter(({ path }) => path !== 'people'))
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
      // People, from its own place and from Administration. The assistants' page, from its area and by its own name.
      const twice = hrefs.filter((href, at) => hrefs.indexOf(href) !== at);
      expect(twice).toEqual(
        role === 'member' ? [`${base}/assistants`] : [`${base}/assistants`, `${base}/people`],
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
        navigation(role).find((group) => group.label === 'Settings and help')?.items[0]?.label,
      ).toBe('Administration');
      expect(visibleSettings(role).map((item) => item.path)).toContain('settings/budgets');
    },
  );

  it.each(['owner', 'admin', 'member'])('%s sees where to connect their own account', (role) => {
    const account = navigation(role).find((group) => group.label === 'Settings and help');
    expect(account?.items.map((item) => item.href)).toContain(`${base}/settings/connections`);
    expect(currentNavigation(navigation(role), `${base}/settings/connections`)?.label).toBe(
      'My connections',
    );
  });

  it('does not advertise privileged pages to members or unknown roles', () => {
    for (const role of ['member', 'not-a-role']) {
      expect(navigation(role).map((group) => group.label)).toEqual(
        role === 'member'
          ? ['Every day', 'Your company', 'Assistants and automation', 'Settings and help']
          : ['Every day', 'Your company'],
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
    ['/objects/types/a/records/b', 'Knowledge'],
    ['/pages/a', 'Knowledge'],
    ['/records/a', 'Knowledge'],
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

  it('matches complete path segments and the current organization', () => {
    expect(currentNavigation(navigation('owner'), `${base}/workforce`)).toBeNull();
    expect(currentNavigation(navigation('owner'), '/o/a-different-organization/work')).toBeNull();
    expect(currentNavigation(navigation('owner'), base)?.label).toBe('Home');
  });
});
