// Languages a person can choose (ADR-050). English is the source; anything without a translation stays in
// English rather than being guessed. Translations are a first pass and need a native speaker's review.
import type { NavGroup, NavItem } from '../components/navigation-model';
import type { Text } from './text';
import type { Language } from './languages';

export {
  LANGUAGES,
  LANGUAGE_COOKIE,
  LANGUAGE_NAMES,
  parseLanguage,
  type Language,
} from './languages';

type Dictionary = Readonly<Record<string, string>>;

/** The workspace navigation and the words around it, keyed by their English. */
const UZ: Dictionary = {
  'Every day': 'Kundalik işlar',
  'Your company': 'Kompaniya',
  'What you can do': 'Nimalar qilsa bóladi',
  Workspace: 'Iş maydoni',
  Home: 'Boş sahifa',
  'Company Pulse': 'Kompaniya holati',
  Work: 'Vazifalar',
  'All work': 'Barça vazifalar',
  'Work drafts': 'Vazifa qoralamalari',
  'Workflow runs': 'Işga tuşirilgan jarayonlar',
  Approvals: 'Tasdiqlaş',
  'External actions': 'Taşqi tizimlardagi amallar',
  Meetings: 'Uçraşuvlar',
  'People and teams': 'Xodimlar va jamoalar',
  'Clients and projects': 'Mijozlar va loyihalar',
  'Client onboarding': 'Yangi mijozlar',
  Inbox: 'Xabarlar',
  Knowledge: 'Bilimlar bazasi',
  Pages: 'Sahifalar',
  Tables: 'Reyestrlar',
  Activity: 'Faollik',
  Invitations: 'Takliflar',
  'For me': 'Menga berilgan',
  'From me': 'Men bergan',
  'Records from other tools': 'Boşqa dasturlardagi yozuvlar',
  'My assistant': 'Yordamçim',
  Automation: 'Avtomatlaştiriş',
  Assistants: 'Yordamçilar',
  'Assistant work': 'Yordamçilar işi',
  'Skill catalog': 'Kónikmalar katalogi',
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
  'Every day': 'Каждый день',
  'Your company': 'Компания',
  'What you can do': 'Что здесь можно сделать',
  Workspace: 'Рабочее пространство',
  Home: 'Главная',
  'Company Pulse': 'Пульс компании',
  Work: 'Задачи',
  'All work': 'Все задачи',
  'Work drafts': 'Черновики задач',
  'Workflow runs': 'Запущенные процессы',
  Approvals: 'Согласования',
  'External actions': 'Действия во внешних системах',
  Meetings: 'Встречи',
  'People and teams': 'Сотрудники и команды',
  'Clients and projects': 'Клиенты и проекты',
  'Client onboarding': 'Новые клиенты',
  Inbox: 'Входящие',
  Knowledge: 'База знаний',
  Pages: 'Страницы',
  Tables: 'Реестры',
  Activity: 'Активность',
  Invitations: 'Приглашения',
  'For me': 'Мне',
  'From me': 'От меня',
  'Records from other tools': 'Записи из других программ',
  'My assistant': 'Мой ассистент',
  Automation: 'Автоматизация',
  Assistants: 'Ассистенты',
  'Assistant work': 'Работа ассистентов',
  'Skill catalog': 'Каталог навыков',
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

const translateItem = (t: Text, item: NavItem): NavItem => ({
  ...item,
  label: item.named ? item.label : t(item.label),
  ...(item.children ? { children: item.children.map((child) => translateItem(t, child)) } : {}),
  ...(item.tabs ? { tabs: item.tabs.map((tab) => translateItem(t, tab)) } : {}),
});

/**
 * Only the words change: every destination, count and match stays exactly as built. The words come with the page's
 * own, because the menu names many pages by their title and no phrase is written twice.
 */
export function translateNavigation(groups: readonly NavGroup[], t: Text): NavGroup[] {
  if (t.language === 'en') return [...groups];
  return groups.map((group) => ({
    key: group.key,
    label: t(group.label),
    items: group.items.map((item) => translateItem(t, item)),
  }));
}

/** For tests: every English phrase with a translation, per language. */
export const translatedPhrases = (language: Exclude<Language, 'en'>) =>
  Object.keys(DICTIONARIES[language]);
