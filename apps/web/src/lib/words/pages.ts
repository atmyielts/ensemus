// A person's own Home and pages.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075, ADR-077).
import type { Phrases } from '../text';

export const PAGES: Phrases = {
  Customize: { uz: 'Sozlaş', ru: 'Настроить' },
  'finish:Done': { uz: 'Tayyor', ru: 'Готово' },
  Blocks: { uz: 'Bloklar', ru: 'Блоки' },
  'New block': { uz: 'Yangi blok', ru: 'Новый блок' },
  'page:Note': { uz: 'Qayd', ru: 'Заметка' },
  Shortcuts: { uz: 'Tezkor havolalar', ru: 'Быстрые ссылки' },
  'Ask your assistant': { uz: 'Yordamçidan sóraş', ru: 'Спросить ассистента' },
  'Recent clients': { uz: 'Sónggi mijozlar', ru: 'Последние клиенты' },
  'See all': { uz: 'Hammasini kóriş', ru: 'Показать все' },
  'Nothing here yet.': { uz: 'Hozirça bóş.', ru: 'Пока пусто.' },
  Hidden: { uz: 'Yaşirilgan', ru: 'Скрыто' },
  'Move up: {name}': { uz: 'Yuqoriga suriş: {name}', ru: 'Поднять выше: {name}' },
  'Move down: {name}': { uz: 'Pastga suriş: {name}', ru: 'Опустить ниже: {name}' },
  'Hide: {name}': { uz: 'Yaşiriş: {name}', ru: 'Скрыть: {name}' },
  'Show: {name}': { uz: 'Kórsatiş: {name}', ru: 'Показать: {name}' },
  'Remove: {name}': { uz: 'Olib taşlaş: {name}', ru: 'Убрать: {name}' },
  'The note’s text is deleted.': {
    uz: 'Qayd matni óçib ketadi.',
    ru: 'Текст заметки будет удалён.',
  },
  'Back to the standard Home': {
    uz: 'Boş sahifani asl holiga qaytariş',
    ru: 'Вернуть стандартную главную',
  },
  'Your blocks and notes here are deleted.': {
    uz: 'Bu yerdagi bloklar va qaydlar óçib ketadi.',
    ru: 'Ваши блоки и заметки здесь будут удалены.',
  },
  'Yes, go back': { uz: 'Ha, qaytariş', ru: 'Да, вернуть' },
  '# Heading\n- List\n[ ] To do': {
    uz: '# Sarlavha\n- Róyxat\n[ ] Vazifa',
    ru: '# Заголовок\n- Список\n[ ] Задача',
  },
  'New page': { uz: 'Yangi sahifa', ru: 'Новая страница' },
  'My pages': { uz: 'Mening sahifalarim', ru: 'Мои страницы' },
  'No pages yet': { uz: 'Hali sahifa yóq', ru: 'Страниц пока нет' },
  'Shared with the company': { uz: 'Hammaga oçiq', ru: 'Доступно всей компании' },
  'Who can read it': { uz: 'Kim óqiy oladi', ru: 'Кто может читать' },
  'Everyone in the company': { uz: 'Kompaniyadagi hamma', ru: 'Все сотрудники компании' },
  'Delete page': { uz: 'Sahifani óçiriş', ru: 'Удалить страницу' },
  'The page and its text are deleted for good.': {
    uz: 'Sahifa matni bilan birga butunlay óçib ketadi.',
    ru: 'Страница и её текст будут удалены навсегда.',
  },
  'Yes, delete it': { uz: 'Ha, óçiriş', ru: 'Да, удалить' },
  'You already have as many pages as one person can. Delete one you no longer use.': {
    uz: 'Sahifalaringiz soni çegaraga yetdi. Keraksizini óçiring.',
    ru: 'У вас уже максимальное число страниц. Удалите ту, которая больше не нужна.',
  },
};
