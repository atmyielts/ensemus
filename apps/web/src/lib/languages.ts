// The languages a person can choose (ADR-050), apart from any dictionary, so a client component can name them
// without the browser loading the words of every language.
export const LANGUAGES = ['en', 'uz', 'ru'] as const;
export type Language = (typeof LANGUAGES)[number];
export const LANGUAGE_COOKIE = 'ensemus_lang';

/** Each language named in itself, so a person can find their own. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  uz: 'Ózbekça',
  ru: 'Русский',
};

export const isLanguage = (value: unknown): value is Language =>
  (LANGUAGES as readonly unknown[]).includes(value);

export function parseLanguage(value: unknown): Language {
  return isLanguage(value) ? value : 'en';
}
