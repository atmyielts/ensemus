// What stands around every page: the menus, search, and the notices for news and errors.
// Uzbek and Russian are a first pass, and a native speaker still has to check them (ADR-075).
import type { Phrases } from '../text';

export const SHELL: Phrases = {
  'There is something new here. It waits until you have finished.': {
    uz: 'Bu yerda yangilik bor. U siz tugatguningizça kutadi.',
    ru: 'Здесь есть новое. Оно подождёт, пока вы закончите.',
  },
  'Show it now': { uz: 'Hozir kórsatiş', ru: 'Показать сейчас' },
  Loading: { uz: 'Yuklanmoqda', ru: 'Загрузка' },
  '{count} waiting': { uz: '{count} ta kutmoqda', ru: 'ожидают: {count}' },
  'Workspace shortcuts': {
    uz: 'Iş maydoni tezkor havolalari',
    ru: 'Быстрые ссылки рабочего пространства',
  },
  'Workspace header': { uz: 'Iş maydoni sarlavhasi', ru: 'Шапка рабочего пространства' },
  'Collapse sidebar': { uz: 'Yon panelni yiǵiş', ru: 'Свернуть боковую панель' },
  'Expand sidebar': { uz: 'Yon panelni yoyiş', ru: 'Развернуть боковую панель' },
  'Switch to light theme': { uz: 'Yoruǵ mavzuga ótiş', ru: 'Включить светлую тему' },
  'Switch to dark theme': { uz: 'Qoronǵi mavzuga ótiş', ru: 'Включить тёмную тему' },
  'More workspace options': {
    uz: 'Iş maydonining boşqa bólimlari',
    ru: 'Другие разделы рабочего пространства',
  },
  More: { uz: 'Yana', ru: 'Ещё' },
  'Loading {label}': { uz: 'Yuklanmoqda: {label}', ru: 'Загрузка: {label}' },
  'Loading workspaces…': {
    uz: 'Iş maydonlari yuklanmoqda…',
    ru: 'Загружаются рабочие пространства…',
  },
  'Could not load workspaces.': {
    uz: 'Iş maydonlarini yuklab bólmadi.',
    ru: 'Не удалось загрузить рабочие пространства.',
  },
  'No workspaces available.': {
    uz: 'Iş maydonlari yóq.',
    ru: 'Нет доступных рабочих пространств.',
  },
  'Switch organization': { uz: 'Taşkilotni almaştiriş', ru: 'Сменить организацию' },
  'Your workspaces': { uz: 'Iş maydonlaringiz', ru: 'Ваши рабочие пространства' },
  'Open workspace list': {
    uz: 'Iş maydonlari róyxatini oçiş',
    ru: 'Открыть список рабочих пространств',
  },
  Search: { uz: 'Qidiruv', ru: 'Поиск' },
  'Search the company': { uz: 'Kompaniya bóylab qidiriş', ru: 'Поиск по компании' },
  'Find work, people, clients and document passages you have access to.': {
    uz: 'Ózingiz kóra oladigan işlar, odamlar, mijozlar va hujjat parçalarini toping.',
    ru: 'Найдите работу, людей, клиентов и фрагменты документов, к которым у вас есть доступ.',
  },
  'A name, a word or a phrase': { uz: 'Ism, sóz yoki ibora', ru: 'Имя, слово или фраза' },
  'Esc to close': { uz: 'Yopiş uçun Esc', ru: 'Esc — закрыть' },
  '{count} decisions are waiting for you.': {
    uz: 'Sizni {count} ta qaror kutmoqda.',
    ru: {
      one: 'Вас ждёт {count} решение.',
      few: 'Вас ждут {count} решения.',
      many: 'Вас ждут {count} решений.',
    },
  },
  '{count} unread items in your inbox.': {
    uz: 'Xabarlaringizda {count} ta óqilmagan yozuv bor.',
    ru: {
      one: 'Во входящих {count} непрочитанное.',
      few: 'Во входящих {count} непрочитанных.',
      many: 'Во входящих {count} непрочитанных.',
    },
  },
  'This page could not be shown': {
    uz: 'Bu sahifani kórsatib bólmadi',
    ru: 'Эту страницу не удалось показать',
  },
  'Something went wrong on our side, not because of anything you did.': {
    uz: 'Nosozlik biz tomonda yuz berdi, bu siz qilgan iş tufayli emas.',
    ru: 'Что-то пошло не так у нас, а не из-за ваших действий.',
  },
  'Nothing you saved has been lost, and the rest of Ensemus should still work. Try this page again, or go back to Home and carry on from there.':
    {
      uz: 'Siz saqlagan heç narsa yóqolmadi va Ensemus’ning qolgan qismi işlaşi kerak. Bu sahifani qayta oçib kóring yoki Boş sahifaga qaytib, óşa yerdan davom eting.',
      ru: 'Ничего из сохранённого не потеряно, и остальной Ensemus должен работать. Попробуйте открыть страницу ещё раз или вернитесь на главную и продолжите оттуда.',
    },
  'Try again': { uz: 'Qayta uriniş', ru: 'Попробовать снова' },
  'Go to Home': { uz: 'Boş sahifaga ótiş', ru: 'На главную' },
  'If this keeps happening': { uz: 'Bu takrorlanaversa', ru: 'Если это повторяется' },
  'Give your administrator this reference, so they can find what went wrong: {code}': {
    uz: 'Muammoni topişi uçun administratoringizga şu raqamni bering: {code}',
    ru: 'Передайте администратору этот код, чтобы он нашёл причину: {code}',
  },
  'Workspace sidebar': { uz: 'Iş maydoni yon paneli', ru: 'Боковая панель рабочего пространства' },
  Main: { uz: 'Asosiy', ru: 'Основное' },
  'Mobile main': { uz: 'Asosiy, telefon uçun', ru: 'Основное, для телефона' },
  'Page not found': { uz: 'Sahifa topilmadi', ru: 'Страница не найдена' },
  'This page does not exist, or you do not have access to it.': {
    uz: 'Bu sahifa mavjud emas yoki unga kiriş huquqingiz yóq.',
    ru: 'Этой страницы не существует, или у вас нет к ней доступа.',
  },
  'Go to your home page': { uz: 'Boş sahifangizga ótiş', ru: 'Перейти на главную' },
  'It may have been moved or removed, or it is not shared with you. If someone sent you this link, ask them to check it.':
    {
      uz: 'U kóçirilgan yoki óçirilgan bólişi mumkin, yoki sizga oçilmagan. Havolani kimdir yuborgan bólsa, uni tekşirişini sórang.',
      ru: 'Возможно, страницу перенесли или удалили, или она вам не открыта. Если ссылку вам прислали, попросите её проверить.',
    },
};
