// The app's dictionary in one piece (ADR-075). Only the server loads this file: a page is sent the words it says and
// a client component the words of its area, so nobody downloads a dictionary. The menu's words stay in lib/i18n.ts
// (ADR-050) and are not written twice.
import { say, type Language } from '../i18n';
import { ENGLISH, textFrom, wordsIn, type Phrases, type Text, type Words } from '../text';
import { SHARED } from './shared';
import { SHELL } from './shell';
import { SIGN_IN } from './sign-in';
import { SECURITY } from './security';
import { WORK_LIST } from './work-list';
import { WORK_ITEM } from './work-item';
import { DECISIONS } from './decisions';
import { NOTIFICATIONS } from './notifications';
import { RELATIONSHIPS } from './relationships';
import { KNOWLEDGE } from './knowledge';
import { ACCOUNT } from './account';
import { MESSAGES } from './messages';
import { NOTIFICATION_TITLES } from './notification-titles';
import { PEOPLE } from './people';
import { COMPANY_ACCOUNT } from './company-account';
import { COMPANY_DATA } from './company-data';
import { AUTOMATION } from './automation';
import { CONNECTIONS } from './connections';
import { STUDIO } from './studio';
import { PROCESSES } from './processes';
import { ASSISTANTS } from './assistants';
import { MODELS } from './models';
import { INFORMATION } from './information';
import { MEETINGS } from './meetings';
import { OUTSIDE } from './outside';
import { PAGES } from './pages';
import { PERSONAL } from './personal';
import { PLACES } from './places';
import { VIEWS } from './views';
import { CLIENT_WORDS, type ClientArea } from './client';

export const DICTIONARIES: Readonly<Record<string, Phrases>> = {
  shared: SHARED,
  shell: SHELL,
  'sign-in': SIGN_IN,
  security: SECURITY,
  'work-list': WORK_LIST,
  'work-item': WORK_ITEM,
  decisions: DECISIONS,
  notifications: NOTIFICATIONS,
  relationships: RELATIONSHIPS,
  knowledge: KNOWLEDGE,
  account: ACCOUNT,
  messages: MESSAGES,
  'notification-titles': NOTIFICATION_TITLES,
  people: PEOPLE,
  'company-account': COMPANY_ACCOUNT,
  'company-data': COMPANY_DATA,
  automation: AUTOMATION,
  connections: CONNECTIONS,
  studio: STUDIO,
  processes: PROCESSES,
  assistants: ASSISTANTS,
  models: MODELS,
  information: INFORMATION,
  meetings: MEETINGS,
  outside: OUTSIDE,
  pages: PAGES,
  personal: PERSONAL,
  places: PLACES,
  views: VIEWS,
};

type Other = Exclude<Language, 'en'>;

const everything = (language: Other) => {
  const words = new Map(
    Object.values(DICTIONARIES).flatMap((area) => Object.entries(wordsIn(language, area))),
  );
  return (key: string): Words[string] | undefined => {
    const found = words.get(key);
    if (found !== undefined) return found;
    const inTheMenu = say(language, key);
    return inTheMenu === key ? undefined : inTheMenu;
  };
};

const FIND: Readonly<Record<Other, (key: string) => Words[string] | undefined>> = {
  uz: everything('uz'),
  ru: everything('ru'),
};

const TEXT: Readonly<Record<Language, Text>> = {
  en: ENGLISH,
  uz: textFrom('uz', FIND.uz),
  ru: textFrom('ru', FIND.ru),
};

/** The words of one language, for a page or a server component. */
export const textIn = (language: Language): Text => TEXT[language];

const wanted = (area: ClientArea): readonly string[] => CLIENT_WORDS[area];

/** The words of the named areas in one language, to hand to the client components that say them. */
export function clientWords(
  language: Other,
  areas: readonly ClientArea[],
): Partial<Record<ClientArea, Words>> {
  return Object.fromEntries(
    areas.map((area) => [
      area,
      Object.fromEntries(
        wanted(area).flatMap((key) => {
          const found = FIND[language](key);
          return found === undefined ? [] : [[key, found]];
        }),
      ),
    ]),
  );
}
