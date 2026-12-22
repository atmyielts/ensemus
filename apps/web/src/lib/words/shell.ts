// What stands around every page: the menus, search, and the notices for news and errors.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const SHELL: Phrases = {
  'There is something new here. It waits until you have finished.': {
    uz: 'Sahifada yangilik bor. Işingizni tugatib, keyin kórsangiz ham bóladi.',
    ru: 'На этой странице есть обновления. Их можно посмотреть, когда вы закончите.',
  },
  'Show it now': { uz: 'Hozir kórsatiş', ru: 'Показать сейчас' },
  Today: { uz: 'Bugun', ru: 'Сегодня' },
  Yesterday: { uz: 'Keça', ru: 'Вчера' },
  Earlier: { uz: 'Avvalroq', ru: 'Раньше' },
  Loading: { uz: 'Yuklanmoqda', ru: 'Загрузка' },
  '{count} waiting': { uz: 'Kutmoqda: {count}', ru: 'Ожидают: {count}' },
  'Workspace shortcuts': { uz: 'Tezkor havolalar', ru: 'Быстрые ссылки' },
  'Workspace header': { uz: 'Sahifaning yuqori qismi', ru: 'Верхняя панель' },
  'Collapse sidebar': { uz: 'Yon panelni yiǵiş', ru: 'Свернуть боковую панель' },
  'Expand sidebar': { uz: 'Yon panelni oçiş', ru: 'Развернуть боковую панель' },
  'Switch to light theme': { uz: 'Yoruǵ rejimga ótiş', ru: 'Включить светлую тему' },
  'Switch to dark theme': { uz: 'Qoronǵi rejimga ótiş', ru: 'Включить тёмную тему' },
  'More workspace options': { uz: 'Yana: boşqa bólimlar', ru: 'Ещё: другие разделы' },
  More: { uz: 'Yana', ru: 'Ещё' },
  'Loading {label}': { uz: 'Yuklanmoqda: {label}', ru: 'Загрузка: {label}' },
  'Loading workspaces…': { uz: 'Taşkilotlar yuklanmoqda…', ru: 'Организации загружаются…' },
  'Could not load workspaces.': {
    uz: 'Taşkilotlar yuklanmadi.',
    ru: 'Не удалось загрузить организации.',
  },
  'No workspaces available.': {
    uz: 'Hozirça taşkilot yóq.',
    ru: 'Нет доступных организаций.',
  },
  'Switch organization': { uz: 'Boşqa taşkilotga ótiş', ru: 'Сменить организацию' },
  'Your workspaces': { uz: 'Taşkilotlaringiz', ru: 'Ваши организации' },
  'Open workspace list': { uz: 'Taşkilotlar róyxatini oçiş', ru: 'Открыть список организаций' },
  Search: { uz: 'Qidiruv', ru: 'Поиск' },
  'Search the company': { uz: 'Kompaniya bóyiça qidiruv', ru: 'Поиск по компании' },
  'Find work, people, clients and document passages you have access to.': {
    uz: 'Ózingiz kóra oladigan vazifalar, xodimlar, mijozlar va hujjatlar içidan qidiring.',
    ru: 'Ищите среди доступных вам задач, сотрудников, клиентов и документов.',
  },
  'A name, a word or a phrase': { uz: 'Ism, sóz yoki ibora', ru: 'Имя, слово или фраза' },
  'Esc to close': { uz: 'Yopiş — Esc', ru: 'Esc — закрыть' },
  '{count} decisions are waiting for you.': {
    uz: '{count} ta masala qaroringizni kutmoqda.',
    ru: {
      one: '{count} вопрос ждёт вашего решения.',
      few: '{count} вопроса ждут вашего решения.',
      many: '{count} вопросов ждут вашего решения.',
    },
  },
  '{count} unread items in your inbox.': {
    uz: '{count} ta óqilmagan xabaringiz bor.',
    ru: {
      one: 'У вас {count} непрочитанное сообщение.',
      few: 'У вас {count} непрочитанных сообщения.',
      many: 'У вас {count} непрочитанных сообщений.',
    },
  },
  'This page could not be shown': {
    uz: 'Sahifa oçilmadi',
    ru: 'Не удалось открыть страницу',
  },
  'Something went wrong on our side, not because of anything you did.': {
    uz: 'Xatolik biz tomonda yuz berdi, sizda ayb yóq.',
    ru: 'Ошибка произошла на нашей стороне, вы ни при чём.',
  },
  'Nothing you saved has been lost, and the rest of Ensemus should still work. Try this page again, or go back to Home and carry on from there.':
    {
      uz: 'Saqlangan ma’lumotlaringiz joyida, Ensemus’ning boşqa bólimlari işlaşi kerak. Sahifani qayta oçib kóring yoki boş sahifaga qaytib, işni davom ettiring.',
      ru: 'Сохранённые данные не потеряны, остальные разделы Ensemus должны работать. Попробуйте открыть страницу ещё раз или вернитесь на главную и продолжите работу.',
    },
  'Try again': { uz: 'Qayta uriniş', ru: 'Попробовать ещё раз' },
  'Go to Home': { uz: 'Boş sahifaga ótiş', ru: 'На главную' },
  'If this keeps happening': { uz: 'Xatolik takrorlansa', ru: 'Если ошибка повторяется' },
  'Give your administrator this reference, so they can find what went wrong: {code}': {
    uz: 'Administratorga şu murojaat kodini yuboring, u sababini topişga yordam beradi: {code}',
    ru: 'Передайте администратору этот код обращения, по нему можно найти причину: {code}',
  },
  'Workspace sidebar': { uz: 'Yon panel', ru: 'Боковая панель' },
  Main: { uz: 'Asosiy menyu', ru: 'Основное меню' },
  'Mobile main': { uz: 'Asosiy menyu, telefon uçun', ru: 'Основное меню для телефона' },
  'Page not found': { uz: 'Sahifa topilmadi', ru: 'Страница не найдена' },
  'This page does not exist, or you do not have access to it.': {
    uz: 'Bunday sahifa yóq yoki uni kórişga ruxsatingiz yóq.',
    ru: 'Такой страницы нет, или у вас нет к ней доступа.',
  },
  'Go to your home page': { uz: 'Boş sahifaga ótiş', ru: 'Перейти на главную' },
  'It may have been moved or removed, or it is not shared with you. If someone sent you this link, ask them to check it.':
    {
      uz: 'Sahifa kóçirilgan, óçirilgan yoki sizga oçilmagan bólişi mumkin. Havolani kimdir yuborgan bólsa, tóǵriligini undan sórang.',
      ru: 'Возможно, страницу перенесли, удалили или не открыли для вас. Если ссылку вам прислали, попросите отправителя её проверить.',
    },
  Close: { uz: 'Yopiş', ru: 'Закрыть' },
  'Go to': { uz: 'Bólimlar', ru: 'Разделы' },
  'No work, people or documents match that search.': {
    uz: 'Bunday vazifa, xodim yoki hujjat topilmadi.',
    ru: 'Задач, сотрудников и документов по этому запросу нет.',
  },
  'Go straight to': { uz: 'Tóǵridan-tóǵri ótiş', ru: 'Перейти сразу' },
  'Options for {title}': {
    uz: '“{title}” suhbati amallari',
    ru: 'Действия с разговором «{title}»',
  },
};
