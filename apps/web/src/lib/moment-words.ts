// Dates and times the way each language writes them (ADR-075). English is en-GB, as it always was. Uzbek and Russian
// are written out here: browsers carry different language data from the server, some have no Uzbek at all, and what
// they have is in the older alphabet. Pure and small, so the browser can load it.
import type { Language } from './languages';

type Other = Exclude<Language, 'en'>;

const MONTHS: Record<Other, readonly string[]> = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
  ru: [
    'янв.',
    'февр.',
    'мар.',
    'апр.',
    'мая',
    'июн.',
    'июл.',
    'авг.',
    'сент.',
    'окт.',
    'нояб.',
    'дек.',
  ],
};

/** From Sunday, as a Date counts them. */
const WEEKDAYS: Record<Other, readonly string[]> = {
  uz: ['Yak', 'Duş', 'Seş', 'Çor', 'Pay', 'Jum', 'Şan'],
  ru: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
};

const two = (value: number) => String(value).padStart(2, '0');

function day(language: Other, date: number, month: number, year?: number) {
  const name = MONTHS[language][month] ?? '';
  if (language === 'uz') return `${date}-${name}${year === undefined ? '' : `, ${year}`}`;
  return `${date} ${name}${year === undefined ? '' : ` ${year}`}`;
}

const englishDay = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const englishMoment = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

/** A calendar day, such as a due date. Days are stored as whole UTC days, so they are shown as that day. */
export function dayText(value: Date, language: Language = 'en') {
  if (language === 'en') return englishDay.format(value);
  return day(language, value.getUTCDate(), value.getUTCMonth(), value.getUTCFullYear());
}

/** A moment in UTC, which is what a page says before the browser knows better. */
export function utcText(value: Date, language: Language = 'en') {
  if (language === 'en') return `${englishMoment.format(value)} UTC`;
  return `${dayText(value, language)}, ${two(value.getUTCHours())}:${two(value.getUTCMinutes())} UTC`;
}

/** A moment in the reader's own time zone. The year is said only when it is not this one. */
export function localText(iso: string, language: Language = 'en', now = new Date()) {
  const value = new Date(iso);
  const sameYear = value.getFullYear() === now.getFullYear();
  if (language === 'en')
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      ...(sameYear ? {} : { year: 'numeric' }),
      hour: '2-digit',
      minute: '2-digit',
    }).format(value);
  const date = day(
    language,
    value.getDate(),
    value.getMonth(),
    sameYear ? undefined : value.getFullYear(),
  );
  const time = `${two(value.getHours())}:${two(value.getMinutes())}`;
  return `${WEEKDAYS[language][value.getDay()] ?? ''}, ${date}, ${time}`;
}

const LONG_MONTHS: Record<Other, readonly string[]> = {
  uz: [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ],
  // "1 декабря", and the month on its own below.
  ru: [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ],
};
const RUSSIAN_MONTHS_ALONE = [
  'январь',
  'февраль',
  'март',
  'апрель',
  'май',
  'июнь',
  'июль',
  'август',
  'сентябрь',
  'октябрь',
  'ноябрь',
  'декабрь',
];
const LONG_WEEKDAYS: Record<Other, readonly string[]> = {
  uz: ['yakşanba', 'duşanba', 'seşanba', 'çorşanba', 'payşanba', 'juma', 'şanba'],
  ru: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
};

const englishMonth = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const englishLongDay = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

/** The heading over a calendar month, such as "December 2026". */
export function monthText(value: Date, language: Language = 'en') {
  if (language === 'en') return englishMonth.format(value);
  const month = value.getUTCMonth();
  const year = value.getUTCFullYear();
  return language === 'uz'
    ? `${year}-yil ${LONG_MONTHS.uz[month] ?? ''}`
    : `${RUSSIAN_MONTHS_ALONE[month] ?? ''} ${year}`;
}

/** One day of a calendar, said in full, such as "Saturday 19 December". */
export function longDayText(value: Date, language: Language = 'en') {
  if (language === 'en') return englishLongDay.format(value);
  const month = LONG_MONTHS[language][value.getUTCMonth()] ?? '';
  const date = value.getUTCDate();
  const weekday = LONG_WEEKDAYS[language][value.getUTCDay()] ?? '';
  return `${weekday}, ${date}${language === 'uz' ? '-' : ' '}${month}`;
}

/** The short names over a calendar's columns, from Monday. */
export function weekColumns(language: Language = 'en'): readonly string[] {
  if (language === 'en') return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const [sunday = '', ...rest] = WEEKDAYS[language];
  return [...rest, sunday];
}

/** A whole number with its thousands apart: "12,000" in English, "12 000" in Uzbek and Russian. */
export function numberText(value: number, language: Language = 'en') {
  const english = value.toLocaleString('en-GB');
  return language === 'en' ? english : english.replaceAll(',', '\u00a0').replace('.', ',');
}

/** An instant as a clock in the zone named reads it, in full. Throws for a zone this runtime does not know. */
export function zonedText(instant: string, zone: string, language: Language = 'en') {
  const value = new Date(instant);
  if (language === 'en')
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      dateStyle: 'full',
      timeStyle: 'long',
    }).format(value);
  const part = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'short',
    })
      .formatToParts(value)
      .map(({ type, value: words }) => [type, words]),
  );
  // The same calendar day in UTC, so the names of its weekday and month can be looked up.
  const onThatDay = new Date(Date.UTC(Number(part.year), Number(part.month) - 1, Number(part.day)));
  return `${longDayText(onThatDay, language)}, ${part.year}, ${part.hour}:${part.minute}:${part.second} ${part.timeZoneName}`;
}

/** How large a file is. */
export function bytesText(size: number, language: Language = 'en') {
  const [b, kb, mb] = language === 'ru' ? ['Б', 'КБ', 'МБ'] : ['B', 'KB', 'MB'];
  const one = (value: number) =>
    language === 'en' ? value.toFixed(1) : value.toFixed(1).replace('.', ',');
  if (size < 1024) return `${size} ${b}`;
  if (size < 1024 * 1024) return `${one(size / 1024)} ${kb}`;
  return `${one(size / (1024 * 1024))} ${mb}`;
}
