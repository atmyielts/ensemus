// Every notification title of packages/domain/src/notification-copy.ts, as the inbox shows it.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const NOTIFICATION_TITLES: Phrases = {
  'An approval needs your decision': {
    uz: 'Tasdiqlaş uçun sizning qaroringiz kerak',
    ru: 'Согласование ждёт вашего решения',
  },
  'A review of your work was decided': {
    uz: 'Işingizni kórib çiqiş bóyiça qaror qilindi',
    ru: 'По проверке вашей работы принято решение',
  },
  'A review of your work ran out of time': {
    uz: 'Işingizni kórib çiqiş vaqti tugadi',
    ru: 'Время на проверку вашей работы вышло',
  },
  'A review of your work was closed, because the reviewer lost access': {
    uz: 'Işingizni kórib çiqiş yopildi, çunki kórib çiquvçi kiriş huquqini yóqotdi',
    ru: 'Проверка вашей работы закрыта: проверяющий потерял доступ',
  },
  'A review of your work was closed, because the work changed': {
    uz: 'Işingizni kórib çiqiş yopildi, çunki iş ózgardi',
    ru: 'Проверка вашей работы закрыта: работа изменилась',
  },
  'A review you asked for was closed, because a plan started and asks its own reviewer': {
    uz: 'Siz sóragan kórib çiqiş yopildi, çunki reja boşlandi va u óz kórib çiquvçisidan sóraydi',
    ru: 'Запрошенная вами проверка закрыта: начался план, и он обращается к своему проверяющему',
  },
  'A review you asked for was closed, because the work finished': {
    uz: 'Siz sóragan kórib çiqiş yopildi, çunki iş tugadi',
    ru: 'Запрошенная вами проверка закрыта: работа завершена',
  },
  'A review you asked for was closed, because the work was reopened': {
    uz: 'Siz sóragan kórib çiqiş yopildi, çunki iş qayta oçildi',
    ru: 'Запрошенная вами проверка закрыта: работу открыли заново',
  },
  'A plan you asked to run was withdrawn, because someone moved the work': {
    uz: 'Siz bajarişni sóragan reja qaytarib olindi, çunki kimdir işning holatini ózgartirdi',
    ru: 'План, который вы просили запустить, отозван: кто-то изменил статус работы',
  },
  'Work you own was stopped': { uz: 'Sizning işingiz tóxtatildi', ru: 'Ваша работа остановлена' },
  'Work you own did not finish': {
    uz: 'Sizning işingiz oxiriga yetmadi',
    ru: 'Вашу работу не удалось завершить',
  },
  'You were put on some work': { uz: 'Siz bir işga qóşildingiz', ru: 'Вас добавили в работу' },
  'Someone mentioned you in a comment': {
    uz: 'Kimdir sizni izohda eslab ótdi',
    ru: 'Вас упомянули в комментарии',
  },
  'Another owner chose a new owner for restricted work whose owner was disabled': {
    uz: 'Egasi óçirilgan çeklangan iş uçun boşqa ega yangi egani tanladi',
    ru: 'Другой владелец выбрал нового владельца для ограниченной работы, прежний владелец которой отключён',
  },
  'Some repeating work was paused, and needs you to look': {
    uz: 'Takrorlanadigan işlarning bir qismi pauzaga qóyildi, uni kórişingiz kerak',
    ru: 'Часть повторяющейся работы приостановлена, вам нужно посмотреть',
  },
  'A rule your company set up points you to some work': {
    uz: 'Kompaniyangiz sozlagan qoida sizni bir işga yónaltirmoqda',
    ru: 'Правило вашей компании указывает вам на работу',
  },
  'An assistant run that stopped on a passing problem was tried again: see how it ended': {
    uz: 'Vaqtinçalik nosozlik sabab tóxtagan yordamçi işga tuşirişi qayta urinildi: natijasini kóring',
    ru: 'Запуск ассистента, остановленный временной неполадкой, повторили: посмотрите, чем он закончился',
  },
  'A client commented on work shared with them': {
    uz: 'Mijoz óziga oçilgan işga izoh yozdi',
    ru: 'Клиент прокомментировал работу, которой с ним поделились',
  },
  'Your digest is ready: see what waits for you': {
    uz: 'Xulosangiz tayyor: sizni nima kutayotganini kóring',
    ru: 'Ваша сводка готова: посмотрите, что вас ждёт',
  },
  'An assistant finished, and the next one is ready to take the work on': {
    uz: 'Yordamçi tugatdi, keyingisi işni davom ettirişga tayyor',
    ru: 'Ассистент закончил, следующий готов продолжить работу',
  },
  'You were made the owner of a client': {
    uz: 'Siz mijozga mas’ul qilib tayinlandingiz',
    ru: 'Вас назначили ответственным за клиента',
  },
  'Someone is asking to join, and needs confirming': {
    uz: 'Kimdir qóşilişni sóramoqda, tasdiqlaş kerak',
    ru: 'Кто-то просит присоединиться, нужно подтверждение',
  },
  "We don't know whether something was sent, and it needs you to look": {
    uz: 'Nimadir yuborilgan-yuborilmaganini bilmaymiz, buni kórişingiz kerak',
    ru: 'Неизвестно, отправилось ли кое-что, вам нужно посмотреть',
  },
  'Something you asked to send was not sent': {
    uz: 'Siz yuborişni sóragan narsa yuborilmadi',
    ru: 'То, что вы просили отправить, не отправлено',
  },
  'Something you asked to send was sent': {
    uz: 'Siz yuborişni sóragan narsa yuborildi',
    ru: 'То, что вы просили отправить, отправлено',
  },
  'The answer to your question is ready': {
    uz: 'Savolingizga javob tayyor',
    ru: 'Ответ на ваш вопрос готов',
  },
  'Someone questioned a fact, and it needs checking': {
    uz: 'Kimdir faktga şubha bildirdi, uni tekşiriş kerak',
    ru: 'Кто-то оспорил факт, его нужно проверить',
  },
  'A company fact needs someone to check it': {
    uz: 'Kompaniya haqidagi faktni kimdir tekşirişi kerak',
    ru: 'Факт о компании нужно кому-то проверить',
  },
  'A model passed its test and needs your approval before it is used': {
    uz: 'Model sinovdan ótdi, işlatişdan oldin sizning tasdiǵingiz kerak',
    ru: 'Модель прошла тест, до использования нужно ваше согласование',
  },
  'A department pack is waiting for you to decide what it may do': {
    uz: 'Bólim tóplami nima qila olişini hal qilişingizni kutmoqda',
    ru: 'Пакет отдела ждёт, пока вы решите, что ему разрешено',
  },
  'A change is waiting for your review before it goes live': {
    uz: 'Ózgariş işga tuşişidan oldin sizning kórib çiqişingizni kutmoqda',
    ru: 'Изменение ждёт вашей проверки перед запуском',
  },
  'Your change was reviewed': { uz: 'Ózgarişingiz kórib çiqildi', ru: 'Ваше изменение проверено' },
  'A process you started has finished': {
    uz: 'Siz boşlagan jarayon tugadi',
    ru: 'Запущенный вами процесс завершён',
  },
  'Your consent is needed to use meeting content': {
    uz: 'Uçraşuv mazmunidan foydalaniş uçun roziligingiz kerak',
    ru: 'Нужно ваше согласие на использование материалов встречи',
  },
  'Meeting follow-up items are ready for your review': {
    uz: 'Uçraşuvdan keyingi vazifalar kórib çiqişingizga tayyor',
    ru: 'Задачи по итогам встречи готовы к вашей проверке',
  },
  'Meeting processing stopped and needs your attention': {
    uz: 'Uçraşuvni qayta işlaş tóxtadi, e’tiboringiz kerak',
    ru: 'Обработка встречи остановилась и требует вашего внимания',
  },
  'Meeting content was deleted': {
    uz: 'Uçraşuv mazmuni óçirildi',
    ru: 'Материалы встречи удалены',
  },
  'Another company accepted your sharing invitation': {
    uz: 'Boşqa kompaniya ulaşiş taklifingizni qabul qildi',
    ru: 'Другая компания приняла ваше приглашение к обмену',
  },
  'Company sharing is now active': {
    uz: 'Kompaniyalararo ulaşiş endi faol',
    ru: 'Обмен с другой компанией теперь действует',
  },
  'A company sharing agreement ended': {
    uz: 'Kompaniyalararo ulaşiş kelişuvi tugadi',
    ru: 'Договорённость об обмене с другой компанией закончилась',
  },
  'Another company shared an item with you': {
    uz: 'Boşqa kompaniya siz bilan element ulaşdi',
    ru: 'Другая компания поделилась с вами элементом',
  },
  'A skill version passed verification': {
    uz: 'Kónikma versiyasi tekşiruvdan ótdi',
    ru: 'Версия навыка прошла проверку',
  },
  'A skill version did not pass verification': {
    uz: 'Kónikma versiyasi tekşiruvdan ótmadi',
    ru: 'Версия навыка не прошла проверку',
  },
  'A skill version was withdrawn': {
    uz: 'Kónikma versiyasi qaytarib olindi',
    ru: 'Версия навыка отозвана',
  },
  'A marketplace installation did not finish': {
    uz: 'Marketpleysdan órnatiş tugallanmadi',
    ru: 'Установка из маркетплейса не завершилась',
  },
  'Your company export is ready to download': {
    uz: 'Kompaniyangiz eksporti yuklab olişga tayyor',
    ru: 'Экспорт вашей компании готов к скачиванию',
  },
  'Your company export could not be finished': {
    uz: 'Kompaniyangiz eksportini yakunlab bólmadi',
    ru: 'Экспорт вашей компании не удалось завершить',
  },
  'Your import has finished': { uz: 'Importingiz tugadi', ru: 'Ваш импорт завершён' },
  'You have a new invoice': { uz: 'Sizga yangi hisob-faktura keldi', ru: 'У вас новый счёт' },
  'A payment did not go through': { uz: 'Tólov ótmadi', ru: 'Платёж не прошёл' },
  "We can't yet tell whether a payment went through": {
    uz: 'Tólov ótgan-ótmaganini hali ayta olmaymiz',
    ru: 'Пока неизвестно, прошёл ли платёж',
  },
  'Your credits are running low': {
    uz: 'Kreditlaringiz tugab bormoqda',
    ru: 'Ваши кредиты заканчиваются',
  },
  'Your credits have run out': { uz: 'Kreditlaringiz tugadi', ru: 'Ваши кредиты закончились' },
  "Your company's access to Ensemus changed": {
    uz: 'Kompaniyangizning Ensemus’ga kirişi ózgardi',
    ru: 'Доступ вашей компании к Ensemus изменился',
  },
  "There's news about your company leaving Ensemus": {
    uz: 'Kompaniyangizning Ensemus’dan çiqişi bóyiça yangilik bor',
    ru: 'Есть новости об уходе вашей компании из Ensemus',
  },
  'Support replied to your request': {
    uz: 'Yordam xizmati sórovingizga javob berdi',
    ru: 'Поддержка ответила на ваш запрос',
  },
  'Support asked to look at something in your company': {
    uz: 'Yordam xizmati kompaniyangizda nimanidir kórişni sóradi',
    ru: 'Поддержка попросила посмотреть кое-что в вашей компании',
  },
  'Something needs your attention': {
    uz: 'Nimadir e’tiboringizni talab qilmoqda',
    ru: 'Что-то требует вашего внимания',
  },
};
