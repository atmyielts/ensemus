// Languages a person can choose (ADR-050). English is the source; anything without a translation stays in
// English rather than being guessed. Translations are a first pass and need a native speaker's review.
import type { NavGroup, NavItem } from '@/components/navigation-model';

export const LANGUAGES = ['en', 'uz', 'ru'] as const;
export type Language = (typeof LANGUAGES)[number];
export const LANGUAGE_COOKIE = 'ensemus_lang';

/** Each language named in itself, so a person can find their own. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  uz: 'Ózbekça',
  ru: 'Русский',
};

export function parseLanguage(value: string | undefined | null): Language {
  return (LANGUAGES as readonly string[]).includes(value ?? '') ? (value as Language) : 'en';
}

type Dictionary = Readonly<Record<string, string>>;

/** The workspace navigation and the words around it, keyed by their English. */
const UZ: Dictionary = {
  Workspace: 'Iş maydoni',
  Home: 'Boş sahifa',
  Overview: 'Umumiy kóriniş',
  'Company Pulse': 'Kompaniya holati',
  Work: 'Işlar',
  'All work': 'Barça işlar',
  'Outcome drafts': 'Natija qoralamalari',
  'Workflow runs': 'Jarayonlar ijrosi',
  Approvals: 'Tasdiqlaşlar',
  'Review requests': 'Kórib çiqiş sórovlari',
  'External actions': 'Taşqi amallar',
  Meetings: 'Uçraşuvlar',
  'People and teams': 'Odamlar va jamoalar',
  'Clients and projects': 'Mijozlar va loyihalar',
  'Client onboarding': 'Yangi mijozlarni ulaş',
  Inbox: 'Xabarlar',
  Knowledge: 'Bilimlar',
  'Custom records': 'Maxsus yozuvlar',
  'Source records': 'Manba yozuvlari',
  Assistants: 'Yordamçilar',
  'Skill catalog': 'Kónikmalar katalogi',
  Build: 'Yaratiş',
  'Automation Studio': 'Avtomatlaştiriş studiyasi',
  'Assistant drafts': 'Yordamçi qoralamalari',
  'Workflow drafts': 'Jarayon qoralamalari',
  'Publication reviews': 'Naşr tekşiruvlari',
  'Assistant versions': 'Yordamçi versiyalari',
  Packs: 'Tóplamlar',
  Organization: 'Taşkilot',
  Administration: 'Boşqaruv',
  'My connections': 'Mening ulanişlarim',
  'Account and support': 'Hisob va yordam',
  Help: 'Qóllanma',
  Account: 'Hisob',
  'Skip to content': 'Asosiy qismga ótiş',
  'Sign out': 'Çiqiş',
  'Signing out': 'Çiqilmoqda',
  'Your account security': 'Hisobingiz xavfsizligi',
  'All help pages': 'Barça qóllanmalar',
  'Back to your workspace': 'Iş maydoniga qaytiş',
  'Leave this page': 'Bu sahifadan çiqiş',
};

const RU: Dictionary = {
  Workspace: 'Рабочее пространство',
  Home: 'Главная',
  Overview: 'Обзор',
  'Company Pulse': 'Пульс компании',
  Work: 'Работа',
  'All work': 'Вся работа',
  'Outcome drafts': 'Черновики результатов',
  'Workflow runs': 'Запуски процессов',
  Approvals: 'Согласования',
  'Review requests': 'Запросы на проверку',
  'External actions': 'Внешние действия',
  Meetings: 'Встречи',
  'People and teams': 'Люди и команды',
  'Clients and projects': 'Клиенты и проекты',
  'Client onboarding': 'Подключение клиентов',
  Inbox: 'Входящие',
  Knowledge: 'Знания',
  'Custom records': 'Свои записи',
  'Source records': 'Исходные записи',
  Assistants: 'Ассистенты',
  'Skill catalog': 'Каталог навыков',
  Build: 'Создание',
  'Automation Studio': 'Студия автоматизации',
  'Assistant drafts': 'Черновики ассистентов',
  'Workflow drafts': 'Черновики процессов',
  'Publication reviews': 'Проверки публикаций',
  'Assistant versions': 'Версии ассистентов',
  Packs: 'Пакеты',
  Organization: 'Организация',
  Administration: 'Администрирование',
  'My connections': 'Мои подключения',
  'Account and support': 'Аккаунт и поддержка',
  Help: 'Справка',
  Account: 'Аккаунт',
  'Skip to content': 'Перейти к содержимому',
  'Sign out': 'Выйти',
  'Signing out': 'Выход',
  'Your account security': 'Безопасность аккаунта',
  'All help pages': 'Все страницы справки',
  'Back to your workspace': 'Вернуться в рабочее пространство',
  'Leave this page': 'Уйти с этой страницы',
};

const DICTIONARIES: Record<Exclude<Language, 'en'>, Dictionary> = { uz: UZ, ru: RU };

/** The words in the chosen language, or the English when there is no translation yet. */
export function say(language: Language, english: string): string {
  return language === 'en' ? english : (DICTIONARIES[language][english] ?? english);
}

const translateItem = (language: Language, item: NavItem): NavItem => ({
  ...item,
  label: say(language, item.label),
  ...(item.children
    ? { children: item.children.map((child) => translateItem(language, child)) }
    : {}),
});

/** Only the words change: every destination, count and match stays exactly as built. */
export function translateNavigation(groups: readonly NavGroup[], language: Language): NavGroup[] {
  if (language === 'en') return [...groups];
  return groups.map((group) => ({
    label: say(language, group.label),
    items: group.items.map((item) => translateItem(language, item)),
  }));
}

/** For tests: every English phrase with a translation, per language. */
export const translatedPhrases = (language: Exclude<Language, 'en'>) =>
  Object.keys(DICTIONARIES[language]);
