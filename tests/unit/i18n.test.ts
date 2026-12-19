import { describe, expect, it } from 'vitest';
import { workspaceNavigation, type NavGroup } from '../../apps/web/src/components/navigation-model';
import {
  LANGUAGES,
  parseLanguage,
  say,
  translateNavigation,
  translatedPhrases,
} from '../../apps/web/src/lib/i18n';

const everything = workspaceNavigation({
  base: '/o/00000000-0000-4000-8000-000000000000',
  role: 'owner',
  unread: 3,
  pending: 1,
  hidden: new Set(),
});

const labels = (groups: readonly NavGroup[]) =>
  groups.flatMap((group) => [
    group.label,
    ...group.items.flatMap((item) => [item.label, ...(item.children ?? []).map((c) => c.label)]),
  ]);
const shape = (groups: readonly NavGroup[]) =>
  JSON.stringify(groups, (key, value: unknown) => (key === 'label' ? undefined : value));

describe('languages (ADR-050)', () => {
  it('treats anything unknown as English', () => {
    expect(parseLanguage(undefined)).toBe('en');
    expect(parseLanguage('de')).toBe('en');
    expect(parseLanguage('uz')).toBe('uz');
    expect(LANGUAGES).toEqual(['en', 'uz', 'ru']);
  });

  it.each(['uz', 'ru'] as const)('translates every sidebar label into %s', (language) => {
    const missing = labels(everything).filter((label) => say(language, label) === label);
    expect(missing).toEqual([]);
  });

  it.each(['uz', 'ru'] as const)(
    'changes only the words in %s, never a link or count',
    (language) => {
      const translated = translateNavigation(everything, language);
      expect(shape(translated)).toBe(shape(everything));
      expect(labels(translated)).not.toEqual(labels(everything));
    },
  );

  it('keeps both languages covering the same phrases', () => {
    expect([...translatedPhrases('uz')].sort()).toEqual([...translatedPhrases('ru')].sort());
  });

  it('leaves English as it is', () => {
    expect(translateNavigation(everything, 'en')).toEqual(everything);
  });
});
