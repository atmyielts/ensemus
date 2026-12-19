// The Account page.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const ACCOUNT: Phrases = {
  'Billing and subscription': { uz: 'Tólovlar va obuna', ru: 'Оплата и подписка' },
  'Billing details, plan changes and cancellation.': {
    uz: 'Tólov ma’lumotlari, tarifni ózgartiriş va bekor qiliş.',
    ru: 'Платёжные данные, смена тарифа и отмена.',
  },
  'Ask for help with your account or its standing.': {
    uz: 'Hisobingiz yoki uning holati bóyiça yordam sórang.',
    ru: 'Попросите помощи с аккаунтом или его статусом.',
  },
  'Export your data': { uz: 'Ma’lumotlaringizni eksport qiliş', ru: 'Экспорт данных' },
  'Prepare and retrieve an encrypted copy, including while service is paused.': {
    uz: 'Şifrlangan nusxani tayyorlaş va oliş, xizmat pauzada bólganda ham.',
    ru: 'Подготовить и получить зашифрованную копию, даже если сервис приостановлен.',
  },
  'Data retention': { uz: 'Ma’lumotlarni saqlaş muddati', ru: 'Срок хранения данных' },
  'Review how long records are kept and set approved retention rules.': {
    uz: 'Yozuvlar qança saqlanişini kóriş va tasdiqlangan saqlaş qoidalarini belgilaş.',
    ru: 'Посмотреть, сколько хранятся записи, и задать утверждённые правила хранения.',
  },
  'Legal holds': { uz: 'Huquqiy saqlaş', ru: 'Юридические запреты на удаление' },
  'Preserve selected records and review existing holds.': {
    uz: 'Tanlangan yozuvlarni saqlab qoliş va mavjudlarini kóriş.',
    ru: 'Сохранить выбранные записи и посмотреть действующие запреты.',
  },
  'Leave Ensemus': { uz: 'Ensemus’dan çiqiş', ru: 'Уйти из Ensemus' },
  'Review the transition and the checks before erasure.': {
    uz: 'Ótiş jarayoni va óçirişdan oldingi tekşiruvlarni kórib çiqing.',
    ru: 'Посмотреть, как проходит уход и что проверяется перед удалением.',
  },
  'Your organization is active': { uz: 'Taşkilotingiz faol', ru: 'Ваша организация активна' },
  'Everything is available. Your plan and each person’s access decide what they can do.': {
    uz: 'Hammasi işlaydi. Kim nima qila olişi tarifingiz va har bir odamning kiriş huquqiga boǵliq.',
    ru: 'Всё доступно. Что может каждый, зависит от тарифа и от его доступа.',
  },
  'Your organization is read-only': {
    uz: 'Taşkilotingiz faqat óqiş rejimida',
    ru: 'Ваша организация доступна только для чтения',
  },
  'You can read existing work. Changes are paused while the account issue is resolved. Your data is kept.':
    {
      uz: 'Mavjud işlarni óqişingiz mumkin. Hisob bóyiça masala hal bólguniça ózgarişlar tóxtatilgan. Ma’lumotlaringiz saqlanadi.',
      ru: 'Существующую работу можно читать. Изменения приостановлены, пока решается вопрос с аккаунтом. Ваши данные сохранены.',
    },
  'Your organization is suspended': {
    uz: 'Taşkilotingiz tóxtatib qóyilgan',
    ru: 'Ваша организация приостановлена',
  },
  'Work and agent activity are paused. Your data is kept. The account options below remain available according to your role.':
    {
      uz: 'Işlar va agentlar faoliyati pauzada. Ma’lumotlaringiz saqlanadi. Quyidagi hisob imkoniyatlari rolingizga qarab işlayveradi.',
      ru: 'Работа и действия агентов на паузе. Ваши данные сохранены. Разделы аккаунта ниже по-прежнему доступны по вашей роли.',
    },
  'Your organization is leaving': {
    uz: 'Taşkilotingiz Ensemus’dan çiqmoqda',
    ru: 'Ваша организация уходит',
  },
  'Work is paused during the transition. The account options available to your role appear below.':
    {
      uz: 'Ótiş davrida iş pauzada. Rolingizga tegişli hisob imkoniyatlari quyida.',
      ru: 'На время перехода работа приостановлена. Разделы аккаунта, доступные вашей роли, показаны ниже.',
    },
  'Your organization’s plan and standing, help from support, and your data.': {
    uz: 'Taşkilotingiz tarifi va holati, yordam xizmati hamda ma’lumotlaringiz.',
    ru: 'Тариф и статус вашей организации, помощь поддержки и ваши данные.',
  },
  'Reason: {value}.': { uz: 'Sababi: {value}.', ru: 'Причина: {value}.' },
  'Changed {when}.': { uz: 'Ózgargan: {when}.', ru: 'Изменено {when}.' },
  'Account settings': { uz: 'Hisob sozlamalari', ru: 'Настройки аккаунта' },
  'Account destinations': { uz: 'Hisob bólimlari', ru: 'Разделы аккаунта' },
  Language: { uz: 'Til', ru: 'Язык' },
  'Saved for this browser.': {
    uz: 'Şu brauzer uçun saqlandi.',
    ru: 'Сохранено для этого браузера.',
  },
  'Language for menus and pages': { uz: 'Menyular va sahifalar tili', ru: 'Язык меню и страниц' },
  'Ózbekça and Русский cover the menus and the pages people use most; the rest stay in English. This browser remembers your choice.':
    {
      uz: 'Ózbekça va Русский menyular hamda eng kóp işlatiladigan sahifalarni qamrab oladi, qolganlari ingliz tilida qoladi. Tanlovingizni şu brauzer eslab qoladi.',
      ru: 'Ózbekça и Русский охватывают меню и самые нужные страницы, остальное пока на английском. Выбор запоминает этот браузер.',
    },
  'Save language': { uz: 'Tilni saqlaş', ru: 'Сохранить язык' },
};
