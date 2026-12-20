import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { GUIDE_PAGES } from '../../apps/web/src/generated/guides';
import { blocksFor, languageOf } from '../../apps/web/src/lib/guides';
import {
  docsHrefOf,
  featuredGuides,
  neighboursOf,
  outlineOf,
  readerBlocks,
} from '../../apps/web/src/lib/marketing/docs';
import {
  SITE_LANGUAGE_NAMES,
  SITE_PHRASES,
  languageReturnPath,
  siteDate,
  siteGuideCount,
  siteTranslator,
} from '../../apps/web/src/lib/marketing/i18n';
import { SHOWCASE, showcaseOf } from '../../apps/web/src/lib/marketing/showcase';
import {
  FOOTER_NAV,
  FOUNDERS,
  MODES,
  PAYMENT_PROVIDERS,
  PRIMARY_NAV,
  RELEASES,
  initials,
  isCurrent,
} from '../../apps/web/src/lib/marketing/site';

const WEB_SRC = fileURLToPath(new URL('../../apps/web/src/', import.meta.url));

/** Every source file of the public website: its pages, its components and its data. */
function websiteSources(): { path: string; text: string }[] {
  const roots = ['app/(marketing)', 'components/marketing', 'lib/marketing'].map((root) =>
    join(WEB_SRC, root),
  );
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(ts|tsx)$/.test(name)) files.push(path);
    }
  };
  roots.forEach(walk);
  // Comments explain the rules, and may name what is banned; only what a visitor can see is checked.
  const withoutComments = (text: string) =>
    text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  return files.map((path) => ({ path, text: withoutComments(readFileSync(path, 'utf8')) }));
}

describe('marketing navigation', () => {
  it('marks a link current on its own page and the pages under it, and nowhere else', () => {
    expect(isCurrent('/product', '/product')).toBe(true);
    expect(isCurrent('/docs', '/docs/getting-started')).toBe(true);
    expect(isCurrent('/pro', '/product')).toBe(false);
    expect(isCurrent('/', '/product')).toBe(false);
    expect(isCurrent('/', '/')).toBe(true);
  });

  it('links only to paths on this site', () => {
    const links = [...PRIMARY_NAV, ...FOOTER_NAV.flatMap((group) => group.links)];
    for (const link of links) expect(link.href).toMatch(/^\/[a-z-]*$/);
  });
});

describe('what the website states', () => {
  it('names the founders exactly, as co-founders', () => {
    expect(FOUNDERS).toEqual([
      { name: 'Muhammadjaʼfar Gʻofirov', role: 'Co-founder' },
      { name: 'Fazliddin Dehqonov', role: 'Co-founder' },
    ]);
    expect(FOUNDERS.map((founder) => initials(founder.name))).toEqual(['MG', 'FD']);
  });

  it('takes initials from the first two words', () => {
    expect(initials('  ada   lovelace byron ')).toBe('AL');
    expect(initials('')).toBe('');
  });

  it('lists the payment providers that are planned, and no others', () => {
    expect(PAYMENT_PROVIDERS.map((provider) => provider.name)).toEqual([
      'Payme',
      'Click',
      'Paddle',
    ]);
  });

  it('offers the three modes', () => {
    expect(MODES.map((mode) => mode.id)).toEqual(['cloud', 'byom', 'sovereign']);
  });

  it('dates every release with a real day, newest first', () => {
    const dates = RELEASES.map((release) => release.date);
    for (const date of dates) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(date);
    }
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const release of RELEASES) expect(release.items.length).toBeGreaterThan(0);
  });

  it('writes a date out in words, the way each language does', () => {
    expect(siteDate('2026-12-18', 'en')).toBe('18 December 2026');
    expect(siteDate('2026-01-05', 'en')).toBe('5 January 2026');
    expect(siteDate('2026-12-18', 'uz')).toBe('2026-yil 18-dekabr');
    expect(siteDate('2026-12-18', 'ru')).toBe('18 декабря 2026');
    expect(siteDate('not a date', 'ru')).toBe('not a date');
  });

  it('has one showcase card per scene, each findable by its id', () => {
    const ids = SHOWCASE.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(showcaseOf(id).id).toBe(id);
    for (const item of SHOWCASE)
      for (const colour of item.card) expect(colour).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('the website invents nothing', () => {
  const sources = websiteSources();

  it('finds the website’s files', () => {
    expect(sources.length).toBeGreaterThan(10);
  });

  it('states no price, statistic, certification, customer or testimonial', () => {
    const banned = [
      /\$\s?\d/, // a price
      /\d+(\.\d+)?\s?%/, // a statistic
      /\b(SOC ?2|ISO ?27001|HIPAA|GDPR[- ]compliant|certified)\b/i,
      /\btestimonial/i,
      /\btrusted by\b/i,
      /\buptime of\b|\b99\.\d/i,
      /\bsolo founder\b/i,
    ];
    for (const { path, text } of sources) {
      for (const pattern of banned)
        expect({ path, match: pattern.exec(text)?.[0] }).toEqual({ path, match: undefined });
    }
  });

  it('ships no fill-in placeholders', () => {
    for (const { path, text } of sources) {
      expect({
        path,
        match: /\[(?:[A-Z][a-z]+ ?){1,4}\]|\bTODO\b|\bTBD\b|lorem ipsum/.exec(text)?.[0],
      }).toEqual({
        path,
        match: undefined,
      });
    }
  });

  it('says prices are to be announced', () => {
    const pricing = sources.find(({ path }) => path.includes('pricing'))?.text ?? '';
    expect(pricing).toContain('Price to be announced');
  });
});

describe('the docs reader', () => {
  const quote = (text: string) => ({
    b: 'quote' as const,
    inline: [{ t: 'strong' as const, v: text }],
  });
  const para = (text: string) => ({ b: 'p' as const, inline: [{ t: 'text' as const, v: text }] });
  const heading = (text: string, level = 2) => ({
    b: 'h' as const,
    level,
    inline: [{ t: 'text' as const, v: text }],
  });

  it('leaves out the note on how far a guide was tested, and nothing else', () => {
    const blocks = [
      quote('Not yet tested end to end.'),
      para('Hello'),
      quote('Keep this in mind.'),
    ];
    expect(readerBlocks(blocks)).toEqual([para('Hello'), quote('Keep this in mind.')]);
  });

  it('opens other guides in the reader, keeps headings on the page, and allows nothing else', () => {
    expect(docsHrefOf('getting-started')).toBe('/docs/getting-started');
    expect(docsHrefOf('approvals#who-decides')).toBe('/docs/approvals#who-decides');
    expect(docsHrefOf('#steps')).toBe('#steps');
    expect(docsHrefOf('https://example.com')).toBe('/docs');
    expect(docsHrefOf('../secrets')).toBe('/docs');
  });

  it('outlines the second-level headings', () => {
    expect(
      outlineOf([
        heading('Get an account'),
        para('x'),
        heading('Details', 3),
        heading('Get an account'),
      ]),
    ).toEqual([
      { id: 'get-an-account', text: 'Get an account' },
      { id: 'get-an-account-1', text: 'Get an account' },
    ]);
  });

  it('finds the guides either side', () => {
    const order = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }];
    expect(neighboursOf(order, 'a')).toEqual({ previous: undefined, next: { slug: 'b' } });
    expect(neighboursOf(order, 'c')).toEqual({ previous: { slug: 'b' }, next: undefined });
    expect(neighboursOf(order, 'z')).toEqual({ previous: undefined, next: undefined });
  });

  it('features guides that exist, in order, and counts guides in words', () => {
    const offered = [
      { slug: 'approvals', title: 'Approvals' },
      { slug: 'getting-started', title: 'Getting started' },
    ];
    expect(featuredGuides(offered).map(({ page }) => page.slug)).toEqual([
      'getting-started',
      'approvals',
    ]);
    expect(siteGuideCount(1, 'en')).toBe('1 guide');
    expect(siteGuideCount(4, 'en')).toBe('4 guides');
    expect(siteGuideCount(4, 'uz')).toBe('4 ta qóllanma');
    expect(siteGuideCount(1, 'ru')).toBe('1 руководство');
    expect(siteGuideCount(3, 'ru')).toBe('3 руководства');
    expect(siteGuideCount(12, 'ru')).toBe('12 руководств');
    expect(siteGuideCount(21, 'ru')).toBe('21 руководство');
  });
});

describe('the website in three languages', () => {
  // Names, brands and dates are the same in every language.
  const UNTRANSLATED = new Set([
    ...FOUNDERS.map((founder) => founder.name),
    ...PAYMENT_PROVIDERS.map((provider) => provider.name),
    ...RELEASES.map((release) => release.date),
    // The name of a key on the keyboard, as the browser reports it. Nobody reads it.
    'Escape',
  ]);

  it('keeps the website and the session out of the not-found page Next.js sends inside every product page', () => {
    const code = readFileSync(join(WEB_SRC, 'app/not-found.tsx'), 'utf8').replace(/\/\/.*$/gm, '');
    expect(code).not.toMatch(/marketing|async|hasSession|requireActor|headers\(/);
  });

  it('has Uzbek and Russian for every phrase a visitor reads', () => {
    const files = [
      ...websiteSources(),
      ...['app/error.tsx', 'app/global-error.tsx'].map((path) => ({
        path,
        text: readFileSync(join(WEB_SRC, path), 'utf8'),
      })),
    ].filter(({ path }) => !path.endsWith('i18n.ts'));
    const missing: string[] = [];
    for (const { path, text } of files) {
      const code = text
        .replace(/^\s*import .*$/gm, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      // Every quoted phrase that starts like a sentence or a label: what a visitor can read.
      for (const [, phrase = ''] of code.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
        if (!/^[A-Z0-9—]/.test(phrase) || !/\p{L}/u.test(phrase) || UNTRANSLATED.has(phrase))
          continue;
        if (!SITE_PHRASES[phrase]) missing.push(`${path}: ${phrase}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('translates every phrase into both languages, Uzbek in its new Latin alphabet', () => {
    for (const [english, { uz, ru }] of Object.entries(SITE_PHRASES)) {
      expect(uz.trim(), english).not.toBe('');
      expect(ru.trim(), english).not.toBe('');
      // The 2021 alphabet: ó, ǵ, ş and ç, never oʻ, gʻ, sh or ch; and no Cyrillic in Uzbek.
      expect(uz, english).not.toMatch(/[oOgG]['’‘ʻ`]|sh|ch/i);
      expect(uz, english).not.toMatch(/[\u0400-\u04FF]/);
      expect(ru, english).toMatch(/[\u0400-\u04FF]|^(Ensemus|Google|Microsoft)/);
    }
    expect(SITE_LANGUAGE_NAMES.uz).toBe('Ózbekça');
  });

  it('shows every guide in both languages, without the note on how far it was tested', () => {
    const notes = (page: (typeof GUIDE_PAGES)[number]) =>
      page.blocks.length - readerBlocks(page.blocks).length;
    expect(GUIDE_PAGES.some((page) => notes(page) > 0)).toBe(true);
    for (const page of GUIDE_PAGES)
      for (const language of ['uz', 'ru'] as const) {
        expect(languageOf(page, language), page.slug).toBe(language);
        const all = blocksFor(page, 'cloud', language);
        const shown = readerBlocks(all, page.blocks);
        expect(all.length - shown.length, page.slug).toBe(notes(page));
        // "On this page" keeps the English addresses, so a link works in every language.
        expect(
          outlineOf(shown).map((heading) => heading.id),
          page.slug,
        ).toEqual(outlineOf(readerBlocks(page.blocks)).map((heading) => heading.id));
      }
  });

  it('falls back to English, and tells apart one English word used twice', () => {
    expect(siteTranslator('en')('Pricing')).toBe('Pricing');
    expect(siteTranslator('uz')('Pricing')).toBe('Narxlar');
    expect(siteTranslator('uz')('Docs')).toBe('Qóllanmalar');
    expect(siteTranslator('ru')('Pricing')).toBe('Цены');
    expect(siteTranslator('ru')('A phrase nobody translated')).toBe('A phrase nobody translated');
    expect(siteTranslator('ru')('Approve')).not.toBe(siteTranslator('ru')('Approve', 'button'));
  });

  it('only ever sends a visitor back to a page on this site', () => {
    expect(languageReturnPath('/pricing')).toBe('/pricing');
    expect(languageReturnPath('/docs/getting-started')).toBe('/docs/getting-started');
    expect(languageReturnPath('/verify-email/ab.cd_e-f')).toBe('/verify-email/ab.cd_e-f');
    // Choosing a language on the way to an invitation still leads to it.
    expect(languageReturnPath('/sign-in?next=%2Finvite%2Fab.c')).toBe(
      '/sign-in?next=%2Finvite%2Fab.c',
    );
    expect(languageReturnPath('/sign-in?next=%2Fo%2Fab%2Fwork%3Fview%3Dboard')).toBe(
      '/sign-in?next=%2Fo%2Fab%2Fwork%3Fview%3Dboard',
    );
    for (const elsewhere of ['%2F%2Fevil.example', 'https%3A%2F%2Fevil.example', '%2F%5Cevil'])
      expect(languageReturnPath(`/sign-in?next=${elsewhere}`)).toBe('/sign-in');
    for (const unsafe of [
      '/sign-in?next=%2Finvite&next=%2Fother',
      '//evil.example',
      '/\\evil.example',
      'https://evil.example',
      '/a?b=1',
      '/a/../b',
      42,
    ])
      expect(languageReturnPath(unsafe)).toBe('/');
  });
});

describe('the website fonts', () => {
  // A browser groups a family's faces by weight range and uses one group, so a second range hides letters.
  it('gives every face of a family the same weight range', () => {
    const css = readFileSync(
        fileURLToPath(
          new URL('../../apps/web/src/components/marketing/marketing.css', import.meta.url),
        ),
        'utf8',
      ),
      weights = new Map<string, Set<string>>();
    for (const [, face = ''] of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
      const family = /font-family:\s*'([^']+)'/.exec(face)?.[1] ?? '',
        weight = /font-weight:\s*([^;]+);/.exec(face)?.[1] ?? '';
      weights.set(family, (weights.get(family) ?? new Set()).add(weight));
    }
    expect(weights.size).toBeGreaterThan(0);
    for (const [family, ranges] of weights) expect([family, ranges.size]).toEqual([family, 1]);
  });
});
