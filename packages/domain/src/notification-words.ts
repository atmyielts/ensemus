// Every notification title of notification-copy.ts in Uzbek and Russian, for the inbox and for email alike. The
// English is the key. The words follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still
// has to check them (ADR-075).
import type { MessageLanguage } from './mail-words';

export const NOTIFICATION_TITLE_WORDS: Readonly<Record<string, { uz: string; ru: string }>> = {
  'An approval needs your decision': {
    uz: 'Tasdiq sórovi qaroringizni kutmoqda',
    ru: 'Запрос на согласование ждёт вашего решения',
  },
  'A review of your work was decided': {
    uz: 'Vazifangiz tekşiruvi bóyiça qaror qabul qilindi',
    ru: 'По проверке вашей задачи принято решение',
  },
  'A review of your work ran out of time': {
    uz: 'Vazifangizni tekşiriş muddati tugadi',
    ru: 'Срок проверки вашей задачи истёк',
  },
  'A review of your work was closed, because the reviewer lost access': {
    uz: 'Vazifangiz tekşiruvi yopildi: tekşiruvçida ruxsat qolmagan',
    ru: 'Проверка вашей задачи закрыта: у проверяющего больше нет доступа',
  },
  'A review of your work was closed, because the work changed': {
    uz: 'Vazifangiz tekşiruvi yopildi: vazifa ózgargan',
    ru: 'Проверка вашей задачи закрыта: задача изменилась',
  },
  'A review you asked for was closed, because a plan started and asks its own reviewer': {
    uz: 'Siz sóragan tekşiruv yopildi: reja işga tuşdi, uning óz tekşiruvçisi bor',
    ru: 'Проверка, которую вы запросили, закрыта: запущен план, и в нём есть свой проверяющий',
  },
  'A review you asked for was closed, because the work finished': {
    uz: 'Siz sóragan tekşiruv yopildi: vazifa yakunlangan',
    ru: 'Проверка, которую вы запросили, закрыта: задача завершена',
  },
  'A review you asked for was closed, because the work was reopened': {
    uz: 'Siz sóragan tekşiruv yopildi: vazifa qayta oçilgan',
    ru: 'Проверка, которую вы запросили, закрыта: задачу открыли заново',
  },
  'A plan you asked to run was withdrawn, because someone moved the work': {
    uz: 'Siz sóragan rejani işga tuşiriş bekor qilindi: kimdir vazifa holatini ózgartirdi',
    ru: 'План, который вы просили запустить, отозван: кто-то изменил статус задачи',
  },
  'Work you own was stopped': {
    uz: 'Siz mas’ul bólgan vazifa tóxtatildi',
    ru: 'Задача, за которую вы отвечаете, остановлена',
  },
  'Work you own did not finish': {
    uz: 'Siz mas’ul bólgan vazifa bajarilmadi',
    ru: 'Задача, за которую вы отвечаете, не выполнена',
  },
  'You were put on some work': { uz: 'Siz vazifaga qóşildingiz', ru: 'Вас добавили в задачу' },
  'Someone commented on work you gave them': {
    uz: 'Siz vazifa bergan hamkasbingiz izoh yozdi',
    ru: 'Коллега оставил комментарий к задаче, которую вы ему поручили',
  },
  'Someone mentioned you in a comment': {
    uz: 'Kimdir izohda sizni belgiladi',
    ru: 'Вас упомянули в комментарии',
  },
  'Another owner chose a new owner for restricted work whose owner was disabled': {
    uz: 'Taşkilotning boşqa egasi qat’iy maxfiy vazifaga yangi mas’ul tanladi: avvalgisining kirişi yopilgan',
    ru: 'Другой владелец организации назначил нового ответственного за строго конфиденциальную задачу: прежнему доступ закрыт',
  },
  'Some repeating work was paused, and needs you to look': {
    uz: 'Ayrim takrorlanuvçi vazifalar tóxtatib turildi, e’tiboringiz kerak',
    ru: 'Часть регулярных задач приостановлена, нужно ваше внимание',
  },
  'A rule your company set up points you to some work': {
    uz: 'Kompaniya qoidasi bóyiça sizga bir vazifa haqida xabar berildi',
    ru: 'По правилу компании вам сообщают об одной из задач',
  },
  'An assistant run that stopped on a passing problem was tried again: see how it ended': {
    uz: 'Yordamçi vaqtinçalik nosozlik sabab tóxtagan edi, u qayta işga tuşirildi: natijasini kóring',
    ru: 'Ассистент остановился из-за временного сбоя, его запустили ещё раз: посмотрите результат',
  },
  'A client commented on work shared with them': {
    uz: 'Mijoz óziga oçilgan vazifaga izoh qoldirdi',
    ru: 'Клиент оставил комментарий к задаче, открытой для него',
  },
  'Your digest is ready: see what waits for you': {
    uz: 'Xulosangiz tayyor: sizni kutayotgan işlarni kóring',
    ru: 'Ваша сводка готова: посмотрите, что вас ждёт',
  },
  'An assistant finished, and the next one is ready to take the work on': {
    uz: 'Yordamçi óz qismini tugatdi, keyingisi vazifani davom ettirişga tayyor',
    ru: 'Ассистент закончил свою часть, следующий готов продолжить',
  },
  'You were made the owner of a client': {
    uz: 'Endi bir mijozga siz mas’ulsiz',
    ru: 'Вас назначили ответственным за клиента',
  },
  'Someone is asking to join, and needs confirming': {
    uz: 'Taşkilotga qóşiliş uçun sórov keldi, uni tasdiqlaş kerak',
    ru: 'Поступил запрос на вступление в организацию, его нужно подтвердить',
  },
  "We don't know whether something was sent, and it needs you to look": {
    uz: 'Yuborildimi yoki yóqmi, noma’lum: tekşirib kóring',
    ru: 'Неизвестно, выполнена ли отправка, проверьте это',
  },
  'Something you asked to send was not sent': {
    uz: 'Siz yuborişni sóragan narsa yuborilmadi',
    ru: 'Отправка, которую вы запросили, не выполнена',
  },
  'Something you asked to send was sent': {
    uz: 'Siz yuborişni sóragan narsa yuborildi',
    ru: 'Отправка, которую вы запросили, выполнена',
  },
  'The answer to your question is ready': {
    uz: 'Savolingizga javob tayyor',
    ru: 'Ответ на ваш вопрос готов',
  },
  'Someone questioned a fact, and it needs checking': {
    uz: 'Kimdir faktning tóǵriligiga şubha bildirdi, uni tekşiriş kerak',
    ru: 'Кто-то усомнился в факте, его нужно проверить',
  },
  'A company fact needs someone to check it': {
    uz: 'Kompaniya haqidagi faktni tekşiriş kerak',
    ru: 'Нужно проверить факт о компании',
  },
  'A model passed its test and needs your approval before it is used': {
    uz: 'AI modeli sinovdan ótdi, undan foydalaniş uçun tasdiǵingiz kerak',
    ru: 'Модель ИИ прошла проверку, для её использования нужно ваше согласование',
  },
  'A department pack is waiting for you to decide what it may do': {
    uz: 'Bólim uçun tayyor yeçimga nimalarga ruxsat berişni hal qiling',
    ru: 'Решите, что разрешено готовому решению для отдела',
  },
  'A change is waiting for your review before it goes live': {
    uz: 'Ózgariş işga tuşişidan oldin tekşiruvingizni kutmoqda',
    ru: 'Изменение ждёт вашей проверки, прежде чем вступить в силу',
  },
  'Your change was reviewed': { uz: 'Ózgarişingiz tekşirildi', ru: 'Ваше изменение проверено' },
  'A process you started has finished': {
    uz: 'Siz işga tuşirgan jarayon tugadi',
    ru: 'Запущенный вами процесс завершён',
  },
  'Your consent is needed to use meeting content': {
    uz: 'Uçraşuv materiallaridan foydalaniş uçun roziligingiz kerak',
    ru: 'Нужно ваше согласие на использование материалов встречи',
  },
  'Meeting follow-up items are ready for your review': {
    uz: 'Uçraşuv yakunlari bóyiça vazifalar tekşiruvingizni kutmoqda',
    ru: 'Задачи по итогам встречи ждут вашей проверки',
  },
  'Meeting processing stopped and needs your attention': {
    uz: 'Uçraşuv materiallarini qayta işlaş tóxtadi, e’tiboringiz kerak',
    ru: 'Обработка материалов встречи остановилась, нужно ваше внимание',
  },
  'Meeting content was deleted': {
    uz: 'Uçraşuv materiallari óçirildi',
    ru: 'Материалы встречи удалены',
  },
  'Another company accepted your sharing invitation': {
    uz: 'Boşqa kompaniya ma’lumot almaşiş taklifingizni qabul qildi',
    ru: 'Другая компания приняла ваше приглашение к обмену данными',
  },
  'Company sharing is now active': {
    uz: 'Boşqa kompaniya bilan ma’lumot almaşiş boşlandi',
    ru: 'Обмен данными с другой компанией начал действовать',
  },
  'A company sharing agreement ended': {
    uz: 'Boşqa kompaniya bilan ma’lumot almaşiş kelişuvi tugadi',
    ru: 'Соглашение об обмене данными с другой компанией завершено',
  },
  'Another company shared an item with you': {
    uz: 'Boşqa kompaniya sizga ma’lumot oçib berdi',
    ru: 'Другая компания открыла вам доступ к материалу',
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
    uz: 'Yeçimlar katalogidan órnatiş oxiriga yetmadi',
    ru: 'Установка из каталога решений не завершилась',
  },
  'Your company export is ready to download': {
    uz: 'Kompaniya ma’lumotlari eksport qilindi, faylni yuklab oliş mumkin',
    ru: 'Экспорт данных компании готов к скачиванию',
  },
  'Your company export could not be finished': {
    uz: 'Kompaniya ma’lumotlarini eksport qilib bólmadi',
    ru: 'Не удалось завершить экспорт данных компании',
  },
  'Your import has finished': { uz: 'Import yakunlandi', ru: 'Импорт завершён' },
  'You have a new invoice': { uz: 'Sizga yangi hisob-faktura keldi', ru: 'У вас новый счёт' },
  'A payment did not go through': { uz: 'Tólov ótmadi', ru: 'Платёж не прошёл' },
  "We can't yet tell whether a payment went through": {
    uz: 'Tólov ótdimi yoki yóqmi, hozirça noma’lum',
    ru: 'Пока неизвестно, прошёл ли платёж',
  },
  'Your credits are running low': {
    uz: 'Kreditlaringiz tugab bormoqda',
    ru: 'Кредиты на вашем балансе заканчиваются',
  },
  'Your credits have run out': {
    uz: 'Kreditlaringiz tugadi',
    ru: 'Кредиты на вашем балансе закончились',
  },
  "Your company's access to Ensemus changed": {
    uz: 'Kompaniyangizning Ensemus’dan foydalaniş huquqi ózgardi',
    ru: 'Доступ вашей компании к Ensemus изменился',
  },
  "There's news about your company leaving Ensemus": {
    uz: 'Kompaniyangizning Ensemus’dan çiqişi bóyiça yangilik bor',
    ru: 'Есть новости о прекращении работы вашей компании с Ensemus',
  },
  'Support replied to your request': {
    uz: 'Yordam xizmati murojaatingizga javob berdi',
    ru: 'Служба поддержки ответила на ваше обращение',
  },
  'Support asked to look at something in your company': {
    uz: 'Yordam xizmati kompaniyangiz ma’lumotlarini kóriş uçun ruxsat sóradi',
    ru: 'Служба поддержки просит разрешения посмотреть данные вашей компании',
  },
  'Something needs your attention': {
    uz: 'E’tiboringiz kerak bólgan narsa bor',
    ru: 'Есть вопрос, который требует вашего внимания',
  },
};

/** One title in a language. A title nobody has translated stays as it is written. */
export function notificationTitleIn(language: MessageLanguage, title: string): string {
  if (language === 'en' || !Object.hasOwn(NOTIFICATION_TITLE_WORDS, title)) return title;
  return NOTIFICATION_TITLE_WORDS[title]?.[language] ?? title;
}
