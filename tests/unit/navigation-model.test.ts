import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  currentNavigation,
  isNavigationCurrent,
  navigationCurrentState,
  visibleSettings,
  workspaceNavigation,
} from '../../apps/web/src/components/navigation-model';

const base = '/o/00000000-0000-4000-8000-000000000001';
const navigation = (role: string) => workspaceNavigation({ base, role, unread: 3, pending: 2 });

describe('working workspace navigation', () => {
  it('announces the exact destination as the current page and related pages as a location', () => {
    const work = navigation('owner')
      .flatMap((group) => group.items)
      .find((item) => item.href === `${base}/work`);
    expect(work).toBeDefined();
    expect(navigationCurrentState(work!, `${base}/work`)).toBe('page');
    expect(navigationCurrentState(work!, `${base}/work/a`)).toBe('location');
    expect(navigationCurrentState(work!, `${base}/compose`)).toBe('location');
    expect(navigationCurrentState(work!, `${base}/inbox`)).toBeUndefined();
  });

  it('leaves out an area that is off, for every role, and says nothing about the rest', () => {
    const hidden = new Set(['skills', 'connections'] as const);
    for (const role of ['owner', 'admin', 'member']) {
      const all = navigation(role).flatMap((group) => group.items.map((item) => item.label));
      const left = workspaceNavigation({ base, role, unread: 3, pending: 2, hidden })
        .flatMap((group) => group.items)
        .map((item) => item.label);
      expect(left).toEqual(
        all.filter((label) => !['Skill catalog', 'My connections'].includes(label)),
      );
      expect(visibleSettings(role, hidden).map((item) => item.path)).toEqual(
        visibleSettings(role)
          .map((item) => item.path)
          .filter((path) => !['connections', 'settings/skills/signers'].includes(path)),
      );
    }
  });

  it('groups routine work, the builder and administration without future or dead destinations', () => {
    const groups = navigation('owner');
    expect(groups.map((group) => group.label)).toEqual([
      'Every day',
      'Your company',
      'Assistants and automation',
      'Organization',
      'Account',
    ]);
    expect(groups.flatMap((group) => group.items)).toHaveLength(20);
    expect(groups.flatMap((group) => group.items)).toContainEqual(
      expect.objectContaining({ href: `${base}/pages`, label: 'Pages' }),
    );
    expect(groups.flatMap((group) => group.items)).toContainEqual(
      expect.objectContaining({ href: base + '/skills', label: 'Skill catalog' }),
    );
    expect(groups.flatMap((group) => group.items)).toContainEqual(
      expect.objectContaining({ href: `${base}/meetings`, label: 'Meetings' }),
    );
    const items = groups.flatMap((group) =>
      group.items.flatMap((item) => [item, ...(item.children ?? [])]),
    );
    for (const item of items) {
      const path = item.href.startsWith(base)
        ? `/o/[organizationId]${item.href.slice(base.length)}`
        : item.href;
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

  it.each(['owner', 'admin'])(
    '%s sees the actual permitted builder and administration destinations',
    (role) => {
      expect(
        navigation(role).find((group) => group.label === 'Organization')?.items[0]?.label,
      ).toBe('Administration');
      expect(visibleSettings(role).map((item) => item.path)).toContain('settings/budgets');
    },
  );

  it.each(['owner', 'admin', 'member'])('%s sees where to connect their own account', (role) => {
    const account = navigation(role).find((group) => group.label === 'Account');
    expect(account?.items.map((item) => item.href)).toContain(`${base}/settings/connections`);
    expect(currentNavigation(navigation(role), `${base}/settings/connections`)?.label).toBe(
      'My connections',
    );
  });

  it('does not advertise privileged pages to members or unknown roles', () => {
    for (const role of ['member', 'not-a-role']) {
      expect(navigation(role).map((group) => group.label)).toEqual(
        role === 'member'
          ? ['Every day', 'Your company', 'Assistants and automation', 'Account']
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
    ['/objects/types/a/records/b', 'Custom records'],
    ['/pages/a', 'Pages'],
    ['/records/a', 'Records from other tools'],
    ['/get-started', 'Administration'],
    ['/approvals/a', 'Approvals'],
    ['/external-actions/a', 'Approvals'],
    ['/studio', 'Automation Studio'],
    ['/studio/runs', 'Work'],
    ['/studio/runs/a', 'Work'],
    ['/studio/runs/new', 'Work'],
    ['/settings/agents', 'Automation Studio'],
    ['/packs/installations/a', 'Automation Studio'],
    ['/assistants/a', 'Assistant work'],
    ['/automation', 'Automation'],
    ['/automation/rules', 'Automation'],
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
    const groups = navigation('owner');
    expect(currentNavigation(groups, `${base}${path}`)?.label).toBe(label);
    expect(
      groups
        .flatMap((group) => group.items)
        .filter((item) => isNavigationCurrent(item, `${base}${path}`)),
    ).toHaveLength(1);
  });

  it('matches complete path segments and the current organization', () => {
    expect(currentNavigation(navigation('owner'), `${base}/workforce`)).toBeNull();
    expect(currentNavigation(navigation('owner'), '/o/a-different-organization/work')).toBeNull();
    expect(currentNavigation(navigation('owner'), base)?.label).toBe('Home');
  });
});
