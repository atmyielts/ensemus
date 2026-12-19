// The Account page.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const ACCOUNT: Phrases = {
  'Billing and subscription': { uz: 'Tólovlar va obuna', ru: 'Оплата и подписка' },
  'Billing details, plan changes and cancellation.': {
    uz: 'Tólov ma’lumotlari, tarifni almaştiriş va bekor qiliş.',
    ru: 'Платёжные данные, смена и отмена тарифа.',
  },
  'Ask for help with your account or its standing.': {
    uz: 'Hisobingiz yoki uning holati bóyiça savol bólsa, bizga yozing.',
    ru: 'Напишите нам, если есть вопрос об аккаунте или его статусе.',
  },
  'Export your data': { uz: 'Ma’lumotlarni eksport qiliş', ru: 'Экспорт данных' },
  'Prepare and retrieve an encrypted copy, including while service is paused.': {
    uz: 'Ma’lumotlarning şifrlangan nusxasini tayyorlaş va yuklab oliş. Xizmat tóxtatib turilganda ham işlaydi.',
    ru: 'Подготовить и скачать зашифрованную копию. Доступно, даже когда обслуживание приостановлено.',
  },
  'Data retention': { uz: 'Ma’lumotlarni saqlaş muddati', ru: 'Сроки хранения данных' },
  'Review how long records are kept and set approved retention rules.': {
    uz: 'Ma’lumotlar qança vaqt saqlanişini kóriş va tasdiqlangan saqlaş qoidalarini belgilaş.',
    ru: 'Посмотреть, сколько хранятся данные, и задать утверждённые правила хранения.',
  },
  'Legal holds': { uz: 'Óçirişga huquqiy taqiqlar', ru: 'Юридические запреты на удаление' },
  'Preserve selected records and review existing holds.': {
    uz: 'Tanlangan ma’lumotlarni óçirişni taqiqlaş va amaldagi taqiqlarni kóriş.',
    ru: 'Запретить удаление выбранных данных и посмотреть действующие запреты.',
  },
  'Leave Ensemus': {
    uz: 'Ensemus’dan foydalanişni tóxtatiş',
    ru: 'Прекратить пользоваться Ensemus',
  },
  'Review the transition and the checks before erasure.': {
    uz: 'Bu qanday keçişini va ma’lumotlar óçirilişidan oldin nimalar tekşirilişini kóriş.',
    ru: 'Узнать, как это происходит и что проверяется перед удалением данных.',
  },
  'Your organization is active': { uz: 'Taşkilotingiz faol', ru: 'Ваша организация активна' },
  'Everything is available. Your plan and each person’s access decide what they can do.': {
    uz: 'Barça imkoniyatlar oçiq. Har bir xodim nimalar qila olişi tarifingiz va uning ruxsatlariga boǵliq.',
    ru: 'Все возможности доступны. Что может делать каждый сотрудник, зависит от вашего тарифа и его прав доступа.',
  },
  'Your organization is read-only': {
    uz: 'Taşkilotda hozir faqat kóriş mumkin',
    ru: 'В организации сейчас доступен только просмотр',
  },
  'You can read existing work. Changes are paused while the account issue is resolved. Your data is kept.':
    {
      uz: 'Mavjud vazifalarni kórişingiz mumkin. Hisobga oid masala hal bólguniça ózgartiriş kiritib bólmaydi. Ma’lumotlaringiz saqlanib turibdi.',
      ru: 'Вы можете просматривать существующие задачи. Вносить изменения нельзя, пока не решён вопрос с аккаунтом. Ваши данные сохранены.',
    },
  'Your organization is suspended': {
    uz: 'Taşkilotga xizmat kórsatiş tóxtatib turilgan',
    ru: 'Обслуживание организации приостановлено',
  },
  'Work and agent activity are paused. Your data is kept. The account options below remain available according to your role.':
    {
      uz: 'Iş va AI yordamçilar faoliyati tóxtatib turilgan. Ma’lumotlaringiz saqlanib turibdi. Quyidagi hisob bólimlaridan rolingizga qarab foydalanişingiz mumkin.',
      ru: 'Работа и действия ИИ-ассистентов приостановлены. Ваши данные сохранены. Разделы аккаунта ниже по-прежнему доступны в соответствии с вашей ролью.',
    },
  'Your organization is leaving': {
    uz: 'Taşkilotingiz Ensemus’dan foydalanişni tóxtatmoqda',
    ru: 'Ваша организация прекращает пользоваться Ensemus',
  },
  'Work is paused during the transition. The account options available to your role appear below.':
    {
      uz: 'Bu jarayon davomida iş tóxtatib turiladi. Rolingiz uçun oçiq hisob bólimlari quyida.',
      ru: 'На это время работа приостановлена. Ниже показаны разделы аккаунта, доступные для вашей роли.',
    },
  'Your organization’s plan and standing, help from support, and your data.': {
    uz: 'Taşkilotingiz tarifi va holati, yordam xizmati va ma’lumotlaringiz.',
    ru: 'Тариф и статус организации, помощь службы поддержки и ваши данные.',
  },
  'Reason: {value}.': { uz: 'Sababi: {value}.', ru: 'Причина: {value}.' },
  'Changed {when}.': { uz: 'Ózgartirilgan vaqti: {when}.', ru: 'Изменено: {when}.' },
  'Account settings': { uz: 'Hisob sozlamalari', ru: 'Настройки аккаунта' },
  'Account destinations': { uz: 'Hisob bólimlari', ru: 'Разделы аккаунта' },
  Language: { uz: 'Til', ru: 'Язык' },
  'Language for menus and pages': { uz: 'Menyular va sahifalar tili', ru: 'Язык меню и страниц' },
  'Save language': { uz: 'Tilni saqlaş', ru: 'Сохранить язык' },
  'collection read only': { uz: 'tólov muddati ótgan', ru: 'просрочена оплата' },
  'collection suspend': { uz: 'tólov muddati ótgan', ru: 'просрочена оплата' },
  'collection cleared': { uz: 'qarzdorlik yopilgan', ru: 'задолженность погашена' },
  'plan limit exceeded': {
    uz: 'xodimlar soni tarifda belgilanganidan oşib ketgan',
    ru: 'сотрудников больше, чем позволяет тариф',
  },
  'offboarding requested': {
    uz: 'Ensemus’dan foydalanişni tóxtatiş sóralgan',
    ru: 'подан запрос на прекращение работы с Ensemus',
  },
  'offboarding cancelled': {
    uz: 'Ensemus’dan foydalanişni tóxtatiş sórovi bekor qilingan',
    ru: 'запрос на прекращение работы с Ensemus отменён',
  },
  'Language saved.': { uz: 'Til saqlandi.', ru: 'Язык сохранён.' },
  'Pages and the emails we send you follow this choice. What people write stays as they wrote it.':
    {
      uz: 'Sahifalar va biz yuboradigan xatlar şu tilda bóladi. Odamlar yozgan matnlar ózgarmaydi.',
      ru: 'Страницы и наши письма будут на выбранном языке. То, что написали люди, остаётся как есть.',
    },
};
