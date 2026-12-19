// The app's words in Uzbek and Russian (ADR-075), held to the source that asks for them. What this cannot tell is
// whether a translation reads well: a native speaker has to.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { notificationTitle, TITLED_NOTIFICATION_KINDS } from '@ensemus/domain/notification-copy';
import { LANGUAGES, say, translatedPhrases } from '../../apps/web/src/lib/i18n';
import { knownMessages, messageFor } from '../../apps/web/src/lib/messages';
import {
  bytesText,
  dayText,
  localText,
  longDayText,
  monthText,
  numberText,
  utcText,
  weekColumns,
  zonedText,
} from '../../apps/web/src/lib/moment-words';
import { ENGLISH, textFrom, type CountedRussian } from '../../apps/web/src/lib/text';
import { isTranslatedRoute, TRANSLATED_ROUTES } from '../../apps/web/src/lib/translated-routes';
import { clientWords, DICTIONARIES, textIn } from '../../apps/web/src/lib/words';
import { CLIENT_WORDS, type ClientArea } from '../../apps/web/src/lib/words/client';
import { appPhrases, browserModules, clientNeeds, phrasesIn } from '../helpers/app-phrases';
import { unhandedAreas } from '../helpers/handed-words';
import { plainEnglish, plainEnglishIn } from '../helpers/plain-english';
import { spokenForm, spokenNames, spokenNamesIn } from '../helpers/spoken-names';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const files = appPhrases(repoRoot);
const inSource = files.flatMap(({ asked }) => asked);
const messages = knownMessages();
const titles = [...TITLED_NOTIFICATION_KINDS, 'a.kind.nobody.named'].map(notificationTitle);
const asked = new Set([...inSource.map(({ key }) => key), ...messages, ...titles]);

const entries = Object.entries(DICTIONARIES).flatMap(([area, words]) =>
  Object.entries(words).map(([key, words]) => ({ area, key, ...words })),
);
const translated = new Map(entries.map((entry) => [entry.key, entry]));
const inTheMenu = new Set(translatedPhrases('uz'));
const formsOf = (words: string | CountedRussian) =>
  typeof words === 'string' ? [words] : [words.one, words.few, words.many];
const placeholders = (words: string) =>
  [...new Set([...words.matchAll(/\{(\w+)\}/g)].map((found) => found[1]))].sort();

describe('the dictionaries of the app (ADR-075)', () => {
  it('reads the phrases out of the source', () => {
    expect(inSource.length).toBeGreaterThan(1000);
    expect(
      phrasesIn(
        'apps/web/src/example.tsx',
        `import { getText } from '@/server/language';
         const a = t(open ? 'Open' : 'Closed', { name });
         const b = t.count(n, '1 file', '{count} files');
         const c = t('you', undefined, 'asked');`,
      ).asked.map(({ key, values, counted }) => ({ key, values, counted })),
    ).toEqual([
      { key: 'Open', values: ['name'], counted: false },
      { key: 'Closed', values: ['name'], counted: false },
      { key: '{count} files', values: ['count'], counted: true },
      { key: 'asked:you', values: [], counted: false },
    ]);
  });

  it('has both languages for every phrase a page asks for', () => {
    expect([...asked].filter((key) => !translated.has(key) && !inTheMenu.has(key))).toEqual([]);
    const empty = entries.filter(({ uz, ru }) => [uz, ...formsOf(ru)].some((each) => !each.trim()));
    expect(empty).toEqual([]);
  });

  it('has no phrase nobody asks for, and none written twice', () => {
    expect(entries.filter(({ key }) => !asked.has(key)).map(({ key }) => key)).toEqual([]);
    const twice = entries.filter(
      ({ area, key }) => inTheMenu.has(key) || translated.get(key)?.area !== area,
    );
    expect(twice.map(({ area, key }) => `${area}: ${key}`)).toEqual([]);
  });

  it('fills the same places in every language, and every place is given', () => {
    const different = entries.filter(({ key, uz, ru }) =>
      [uz, ...formsOf(ru)].some((words) => placeholders(words).join() !== placeholders(key).join()),
    );
    expect(different.map(({ key }) => key)).toEqual([]);
    const notGiven = inSource.filter(
      ({ key, values }) => values && placeholders(key).some((name) => !values.includes(name!)),
    );
    expect(notGiven).toEqual([]);
  });

  it('has the three Russian forms for whatever follows a count, and only for that', () => {
    const counted = new Set(inSource.filter((each) => each.counted).map(({ key }) => key));
    const wrong = entries.filter(({ key, ru }) => (typeof ru !== 'string') !== counted.has(key));
    expect(wrong.map(({ key }) => key)).toEqual([]);
  });

  // ó, ǵ, ş and ç, the same spelling as the menu and the guides (ADR-050 D4).
  it('writes Uzbek in the 2021 alphabet, and Russian in Cyrillic', () => {
    const old = entries.filter(({ uz }) =>
      /[og][ʻʼ‘’`']|sh|ch/i.test(uz.replaceAll(/\{\w+\}/g, '')),
    );
    expect(old.map(({ uz }) => uz)).toEqual([]);
    // A name or a line of nothing but values has no letters of its own.
    const letters = (words: string) => words.replace(/\{\w+\}/g, '').match(/\p{L}/gu) ?? [];
    const latin = entries.filter(({ ru }) =>
      formsOf(ru).some((words) => letters(words).length > 0 && !/\p{Script=Cyrillic}/u.test(words)),
    );
    expect(latin.map(({ key }) => key).sort()).toEqual([
      'Ensemus',
      'Ensemus Cloud',
      'Message-ID: {code}',
      'Telegram',
    ]);
  });
});

describe('what the browser is sent', () => {
  it('hands each client component exactly the words it says', () => {
    const lists = Object.fromEntries(
      Object.entries(CLIENT_WORDS).map(([area, words]) => [area, [...words].sort()]),
    );
    expect(lists).toEqual(clientNeeds(repoRoot));
    const known = new Set<string>(entries.map(({ key }) => key));
    for (const area of Object.keys(CLIENT_WORDS) as ClientArea[]) {
      const wanted: readonly string[] = CLIENT_WORDS[area];
      expect(Object.keys(clientWords('uz', [area])[area] ?? {}).length).toBe(
        wanted.filter((key) => known.has(key) || inTheMenu.has(key)).length,
      );
    }
  });

  it('never loads a dictionary', () => {
    const modules = browserModules(repoRoot);
    expect(modules).toContain('apps/web/src/components/words.tsx');
    expect(modules.filter((file) => file.includes('/lib/words/'))).toEqual([]);
  });

  it('marks as English every organization page that does not ask for its words', () => {
    const pages = files
      .filter(({ asked }) => asked.length > 0)
      .map(({ file }) => /\/o\/\[organizationId\](.*)\/page\.tsx$/.exec(file)?.[1])
      .filter((route) => route !== undefined);
    expect([...TRANSLATED_ROUTES].sort()).toEqual(pages.sort());
    const id = '00000000-0000-4000-8000-000000000000';
    expect(isTranslatedRoute(`/o/${id}`)).toBe(true);
    expect(isTranslatedRoute(`/o/${id}/work/${id}`)).toBe(true);
    expect(isTranslatedRoute(`/o/${id}/people`)).toBe(true);
    // Every page of an organization is translated now. One added later without its words is said to be English.
    const all = readdirSync(join(repoRoot, 'apps/web/src/app/o/[organizationId]'), {
      recursive: true,
      encoding: 'utf8',
    })
      .map((path) => `/${path.replaceAll('\\', '/')}`)
      .filter((path) => path.endsWith('/page.tsx'))
      .map((path) => path.slice(0, -'/page.tsx'.length));
    // These two only send the person on to another page.
    const onwards = ['/account/invoices/[invoiceId]/pay', '/collaboration/received/[itemId]'];
    expect(all.filter((route) => !pages.includes(route)).sort()).toEqual(onwards);
    expect(isTranslatedRoute(`/o/${id}/a-page-nobody-wrote`)).toBe(false);
  });
});

// Words that are the same in every language, or that no page shows. Each line says why; a page's own words never
// belong here.
const THE_SAME_IN_EVERY_LANGUAGE = new Set([
  // Names of companies, products and languages.
  ...['Ensemus', 'ensemus', 'Google Workspace', 'Microsoft 365', 'Google Gemini', 'Azure OpenAI'],
  ...['Amazon Bedrock', 'Ózbekça', 'Русский', 'English'],
  // Buttons and fields of other products, quoted as those products show them.
  ...['Start', 'Message-ID'],
  // Examples of what to type, and shapes of a value.
  ...['support@your-company.uz', 'https://', '/mcp', 'example.com', 'email.send'],
  'YYYY-MM-DDTHH:mm:ssZ',
]);
const NOT_A_PAGE: readonly RegExp[] = [
  // The API answers in English (D4), and so do the provisioning protocol and the routes that send a file.
  /\/server\/(?:api|scim)\.ts$|\/route\.ts$/,
  // Browsers ask for it without saying whose it is, so it cannot follow a choice.
  /\/app\/manifest\.ts$/,
  // Sentences kept for tests of the home page's numbers; no page shows them.
  /\/lib\/work-view\.ts$/,
  // Lists of letters, drawings and internal names.
  /\/font-families\.ts$|\/brand-wordmark\.tsx$|\/server\/(?:actions|business-record-actions|business-revision-actions)\.ts$/,
  // Constants that the component showing them asks for by name: lib/i18n.ts for the menu, main-nav.tsx and ui.tsx
  // for the theme button.
  /\/navigation-model\.ts$|\/theme-toggle\.tsx$/,
];

describe('every page says its words in the chosen language', () => {
  it('finds a word nobody asked for', () => {
    expect(
      plainEnglishIn(
        'apps/web/src/app/example.tsx',
        `export const Example = ({ t, open, name }) => (
           <section aria-label="Left in English">
             <h2>{t('Asked for')}</h2>
             <p className="lede muted">{open ? 'Open now' : name}</p>
             Between tags
           </section>
         );`,
      ).map(({ text }) => text),
    ).toEqual(['Left in English', 'Open now', 'Between tags']);
  });

  it('has no English on a page that the dictionaries were not asked for', () => {
    expect(
      plainEnglish(repoRoot)
        .filter(({ file }) => !NOT_A_PAGE.some((pattern) => pattern.test(file)))
        .filter(({ text }) => !THE_SAME_IN_EVERY_LANGUAGE.has(text))
        // The product's name beside a title that was asked for.
        .filter(({ text }) => !/^(?:… \| Ensemus|Ensemus — …)$/.test(text))
        .map(({ file, line, text }) => `${file}:${line} ${text}`),
    ).toEqual([]);
  });

  it('hands every client component its words on every page that draws it', () => {
    expect(
      unhandedAreas(repoRoot).map(({ page, area, through }) => `${page} ${area}: ${through}`),
    ).toEqual([]);
  });
});

describe('saying them', () => {
  it('says the English as written, in English and when nothing is translated', () => {
    expect(textIn('en')('Due {date}', { date: '1 Dec' })).toBe('Due 1 Dec');
    expect(textIn('en').count(1, '1 file', '{count} files')).toBe('1 file');
    expect(textIn('en').count(0, '1 file', '{count} files')).toBe('0 files');
    expect(ENGLISH.list(['Ana', 'Bo', 'Cy'])).toBe('Ana, Bo and Cy');
    const nothing = textFrom('ru', () => undefined);
    expect(nothing('Nobody wrote this {one}', { one: 1 })).toBe('Nobody wrote this 1');
    expect(nothing.count(2, '1 file', '{count} files')).toBe('2 files');
  });

  it('never translates or fills what a person wrote', () => {
    expect(textIn('uz')('Remove {label}', { label: 'Due {date}' })).toContain('Due {date}');
    expect(textIn('ru')('constructor')).toBe('constructor');
    expect(textIn('ru')('{name}', { other: 'x' })).toBe('{name}');
  });

  it('counts the way Russian does', () => {
    const t = textFrom('ru', () => ({
      one: '{count} файл',
      few: '{count} файла',
      many: '{count} файлов',
    }));
    const said = [0, 1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111].map((count) =>
      t.count(count, '1 file', '{count} files'),
    );
    expect(said).toEqual([
      '0 файлов',
      '1 файл',
      '2 файла',
      '4 файла',
      '5 файлов',
      '11 файлов',
      '12 файлов',
      '14 файлов',
      '21 файл',
      '22 файла',
      '25 файлов',
      '101 файл',
      '111 файлов',
    ]);
  });

  it('reads the menu’s words from the one place they are written', () => {
    for (const language of LANGUAGES)
      expect(textIn(language)('Approvals')).toBe(say(language, 'Approvals'));
  });

  it('translates every message and keeps its code out of it', () => {
    for (const language of ['uz', 'ru'] as const) {
      expect(textIn(language)(messageFor('FORBIDDEN'))).not.toBe(messageFor('FORBIDDEN'));
      expect(textIn(language)(messageFor('__proto__'))).not.toBe(messageFor('__proto__'));
    }
  });
});

describe('the spoken name of a control (WCAG 2.5.3)', () => {
  it('finds a control whose name holds the words on it', () => {
    const source = "<summary aria-label={t('More options')}><b>{t('More')}</b></summary>";
    expect(spokenNamesIn(source, 'a')).toEqual([
      { where: 'a', spoken: { text: 'More options' }, shown: { text: 'More' } },
    ]);
  });

  it('holds the words on the control in Uzbek and in Russian too', () => {
    const pairs = spokenNames(repoRoot);
    expect(pairs.length).toBeGreaterThan(0);
    const apart = pairs.flatMap(({ where, spoken, shown }) =>
      (['uz', 'ru'] as const).flatMap((language) => {
        const t = textIn(language);
        const name = t(spoken.text, undefined, spoken.context);
        const words = t(shown.text, undefined, shown.context);
        return spokenForm(name).includes(spokenForm(words)) ? [] : [`${where}: ${name} / ${words}`];
      }),
    );
    expect(apart).toEqual([]);
  });
});

describe('dates, sizes and numbers', () => {
  const day = new Date('2026-12-19T09:05:07Z');

  it('leaves English as it was', () => {
    expect(dayText(day)).toBe('19 Dec 2026');
    expect(utcText(day)).toBe('19 Dec 2026, 09:05 UTC');
    expect(monthText(day)).toBe('December 2026');
    expect(longDayText(day)).toBe('Saturday 19 December');
    expect(numberText(12_000)).toBe('12,000');
    expect(bytesText(1536)).toBe('1.5 KB');
    expect(weekColumns()[0]).toBe('Mon');
  });

  it('writes them the Uzbek way', () => {
    expect(dayText(day, 'uz')).toBe('19-dek, 2026');
    expect(monthText(day, 'uz')).toBe('2026-yil dekabr');
    expect(longDayText(day, 'uz')).toBe('şanba, 19-dekabr');
    expect(weekColumns('uz')).toEqual(['Duş', 'Seş', 'Çor', 'Pay', 'Jum', 'Şan', 'Yak']);
  });

  it('writes them the Russian way', () => {
    expect(dayText(day, 'ru')).toBe('19 дек. 2026');
    expect(utcText(day, 'ru')).toBe('19 дек. 2026, 09:05 UTC');
    expect(monthText(day, 'ru')).toBe('декабрь 2026');
    expect(longDayText(day, 'ru')).toBe('суббота, 19 декабря');
    expect(bytesText(1536, 'ru')).toBe('1,5 КБ');
    expect(numberText(12_000, 'ru')).toBe('12\u00a0000');
    expect(zonedText('2026-12-19T22:30:00Z', 'Asia/Tashkent', 'ru')).toMatch(
      /^воскресенье, 20 декабря, 2026, 03:30:00 /,
    );
  });

  it('says the year of a moment only when it is not this one', () => {
    const now = new Date('2026-12-20T12:00:00Z');
    expect(localText('2026-12-19T12:00:00Z', 'uz', now)).not.toContain('2026');
    expect(localText('2025-12-19T12:00:00Z', 'uz', now)).toContain('2025');
  });
});
