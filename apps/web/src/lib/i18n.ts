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
  Work: 'Vazifalar',
  'All work': 'Barça vazifalar',
  'Outcome drafts': 'Vazifa qoralamalari',
  'Workflow runs': 'Işga tuşirilgan jarayonlar',
  Approvals: 'Tasdiqlaş',
  'Review requests': 'Tasdiq sórovlari',
  'External actions': 'Taşqi tizimlardagi amallar',
  Meetings: 'Uçraşuvlar',
  'People and teams': 'Xodimlar va jamoalar',
  'Clients and projects': 'Mijozlar va loyihalar',
  'Client onboarding': 'Yangi mijozlar',
  Inbox: 'Xabarlar',
  Knowledge: 'Bilimlar bazasi',
  'Custom records': 'Reyestrlar',
  'Source records': 'Taşqi tizim yozuvlari',
  Assistants: 'Yordamçilar',
  'Skill catalog': 'Kónikmalar katalogi',
  Build: 'Yaratiş',
  'Automation Studio': 'Avtomatlaştiriş studiyasi',
  'Assistant drafts': 'Yordamçi qoralamalari',
  'Workflow drafts': 'Jarayon qoralamalari',
  'Publication reviews': 'E’lon qilişdan oldingi tekşiruv',
  'Assistant versions': 'Yordamçi versiyalari',
  Packs: 'Tayyor yeçimlar',
  Organization: 'Taşkilot',
  Administration: 'Boşqaruv',
  'My connections': 'Mening ulanişlarim',
  'Account and support': 'Hisob va yordam',
  Help: 'Yordam',
  Account: 'Hisob',
  'Skip to content': 'Asosiy qismga ótiş',
  'Sign out': 'Çiqiş',
  'Signing out': 'Çiqilmoqda',
  'Your account security': 'Hisobingiz xavfsizligi',
  'All help pages': 'Yordam bólimining barça sahifalari',
  'Back to your workspace': 'Iş maydoniga qaytiş',
  'Leave this page': 'Sahifadan çiqiş',
};

const RU: Dictionary = {
  Workspace: 'Рабочее пространство',
  Home: 'Главная',
  Overview: 'Обзор',
  'Company Pulse': 'Пульс компании',
  Work: 'Задачи',
  'All work': 'Все задачи',
  'Outcome drafts': 'Черновики задач',
  'Workflow runs': 'Запущенные процессы',
  Approvals: 'Согласования',
  'Review requests': 'Запросы на согласование',
  'External actions': 'Действия во внешних системах',
  Meetings: 'Встречи',
  'People and teams': 'Сотрудники и команды',
  'Clients and projects': 'Клиенты и проекты',
  'Client onboarding': 'Новые клиенты',
  Inbox: 'Входящие',
  Knowledge: 'База знаний',
  'Custom records': 'Реестры',
  'Source records': 'Записи из внешних систем',
  Assistants: 'Ассистенты',
  'Skill catalog': 'Каталог навыков',
  Build: 'Создание',
  'Automation Studio': 'Студия автоматизации',
  'Assistant drafts': 'Черновики ассистентов',
  'Workflow drafts': 'Черновики процессов',
  'Publication reviews': 'Проверка перед публикацией',
  'Assistant versions': 'Версии ассистентов',
  Packs: 'Готовые решения',
  Organization: 'Организация',
  Administration: 'Администрирование',
  'My connections': 'Мои подключения',
  'Account and support': 'Аккаунт и поддержка',
  Help: 'Справка',
  Account: 'Аккаунт',
  'Skip to content': 'Перейти к содержимому',
  'Sign out': 'Выйти',
  'Signing out': 'Выход',
  'Your account security': 'Безопасность вашего аккаунта',
  'All help pages': 'Все страницы справки',
  'Back to your workspace': 'Вернуться к работе',
  'Leave this page': 'Уйти со страницы',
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
