// Asking for words in the chosen language (ADR-050, ADR-075). The English stays in the code where it is used and is
// its own key, so a page still reads as English and anything without a translation is shown as written. This file
// holds no dictionary, so the browser can load it: pages get theirs from server/language.ts, and a client component
// is handed only its own words (components/words.tsx).
import { createElement, Fragment, type ReactNode } from 'react';
import type { Language } from './languages';

/** A phrase that follows a count. Russian has three forms, and Uzbek has one. */
export type CountedRussian = { one: string; few: string; many: string };
export type Phrase = { uz: string; ru: string | CountedRussian };
/** Keyed by the English, or by "context:English" where the same English means two things. */
export type Phrases = Readonly<Record<string, Phrase>>;
/** One language's words, as a client component is handed them. */
export type Words = Readonly<Record<string, string | CountedRussian>>;

type Values = Readonly<Record<string, string | number>>;

export type Text = {
  /** One phrase. `{name}` in it is filled from the values, which are never translated. */
  (english: string, values?: Values, context?: string): string;
  /** The same for a sentence with a link or other markup inside it. */
  parts: (english: string, values: Readonly<Record<string, ReactNode>>) => ReactNode;
  /** "1 person" or "{count} people", counted the way the language counts. */
  count: (count: number, one: string, many: string, values?: Values) => string;
  /** "a, b and c", joined the way the language joins. */
  list: (items: readonly string[]) => string;
  readonly language: Language;
};

/** Marks words chosen at run time, so the check that every phrase is translated can see them. */
export const phrase = <T extends string>(english: T): T => english;
export const phrases = <T>(english: T): T => english;

const PLACEHOLDER = /\{(\w+)\}/g;

const fill = (words: string, values: Values | undefined) =>
  values
    ? words.replace(PLACEHOLDER, (whole, name: string) =>
        Object.hasOwn(values, name) ? String(values[name]) : whole,
      )
    : words;

/** Russian: 1, 21 and 101 take one form, 2 to 4 another, and everything else the third. */
function russian(count: number, forms: CountedRussian) {
  const tens = Math.abs(count) % 100;
  const ones = tens % 10;
  if (tens >= 11 && tens <= 14) return forms.many;
  return ones === 1 ? forms.one : ones >= 2 && ones <= 4 ? forms.few : forms.many;
}

const AND: Record<Language, string> = { en: 'and', uz: 'va', ru: 'и' };

export function textFrom(language: Language, find: (key: string) => Words[string] | undefined) {
  const look = (english: string, context?: string) => {
    if (language === 'en') return english;
    const found = find(context ? `${context}:${english}` : english);
    return typeof found === 'string' ? found : english;
  };
  const text = (english: string, values?: Values, context?: string) =>
    fill(look(english, context), values);
  return Object.assign(text, {
    language,
    parts(english: string, values: Readonly<Record<string, ReactNode>>) {
      // Odd places are the names between the braces. Spread, so React asks for no keys.
      const pieces = look(english)
        .split(PLACEHOLDER)
        .map((piece, at) => (at % 2 === 1 ? values[piece] : piece));
      return createElement(Fragment, null, ...pieces.filter((piece) => piece !== ''));
    },
    count(count: number, one: string, many: string, values?: Values) {
      const all = { count, ...values };
      if (language === 'en') return fill(count === 1 ? one : many, all);
      const found = find(many);
      if (found === undefined) return fill(count === 1 ? one : many, all);
      return fill(typeof found === 'string' ? found : russian(count, found), all);
    },
    list: (items: readonly string[]) =>
      items.length < 2
        ? (items[0] ?? '')
        : `${items.slice(0, -1).join(', ')} ${AND[language]} ${items.at(-1)}`,
  }) satisfies Text;
}

/** The words as written. What a component says when nobody hands it another language. */
export const ENGLISH: Text = textFrom('en', () => undefined);

/** One language out of a dictionary. */
export const wordsIn = (language: Exclude<Language, 'en'>, dictionary: Phrases): Words =>
  Object.fromEntries(Object.entries(dictionary).map(([key, words]) => [key, words[language]]));
