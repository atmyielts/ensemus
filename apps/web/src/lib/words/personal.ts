// Your own assistant, its conversations, and their review by owners and admins.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075, ADR-079).
import type { Phrases } from '../text';

export const PERSONAL: Phrases = {
  'What do you need?': { uz: 'Nima qilib beray?', ru: 'Что нужно сделать?' },
  'For example: reply to the customer about their order': {
    uz: 'Masalan: mijozga buyurtmasi haqida javob yoz',
    ru: 'Например: ответь клиенту о его заказе',
  },
  'Only me, owners and admins': {
    uz: 'Faqat men, egalar va administratorlar',
    ru: 'Только я, владельцы и администраторы',
  },
  'Owners and admins can read this conversation.': {
    uz: 'Bu suhbatni egalar va administratorlar ham óqiy oladi.',
    ru: 'Этот разговор могут прочитать владельцы и администраторы.',
  },
  'Your next message': { uz: 'Keyingi xabaringiz', ru: 'Ваше следующее сообщение' },
  Speak: { uz: 'Gapiriş', ru: 'Сказать голосом' },
  Stop: { uz: 'Tóxtatiş', ru: 'Остановить' },
  Listening: { uz: 'Eşityapman', ru: 'Слушаю' },
  'The microphone could not be used. Check that this site may use it.': {
    uz: 'Mikrofon işlamadi. Brauzerda bu saytga mikrofondan foydalanişga ruxsat bering.',
    ru: 'Микрофон не сработал. Проверьте, разрешён ли он этому сайту.',
  },
  'Your browser’s maker turns the sound into text.': {
    uz: 'Ovozni matnga brauzeringizni işlab çiqqan kompaniya aylantiradi.',
    ru: 'Звук в текст превращает разработчик вашего браузера.',
  },
  'Ready to send': { uz: 'Yuborişga tayyor', ru: 'Готово к отправке' },

  'See exactly what changes': {
    uz: 'Aynan nima ózgarişini kóriş',
    ru: 'Посмотреть, что именно изменится',
  },
  'Rejected from the conversation': { uz: 'Suhbatda rad etildi', ru: 'Отклонено в разговоре' },
  'Approve and send': { uz: 'Tasdiqlaş va yuboriş', ru: 'Согласовать и отправить' },
  'An outside change': { uz: 'Taşqi tizimdagi ózgariş', ru: 'Изменение во внешней системе' },
  Reject: { uz: 'Rad etiş', ru: 'Отклонить' },
  'Do not send it, and end this conversation.': {
    uz: 'Yuborilmasin va suhbat şu yerda tugasin.',
    ru: 'Не отправлять и закончить этот разговор.',
  },
  'Waiting for {name} to approve it.': {
    uz: 'Tasdiqlaşi kutilmoqda: {name}.',
    ru: 'Ждёт согласования: {name}.',
  },
  'Approved by {name}, {when}. {link}': {
    uz: 'Tasdiqladi: {name}, {when}. {link}',
    ru: 'Согласовано: {name}, {when}. {link}',
  },
  'See the receipt': { uz: 'Kvitansiyani kóriş', ru: 'Посмотреть квитанцию' },
  'Given to it:': { uz: 'Foydalanişi uçun berilgan:', ru: 'Ему дали:' },
  '{name}, {when}': { uz: '{name}, {when}', ru: '{name}, {when}' },
  'Nobody has an assistant yet. {link}': {
    uz: 'Hali heç kimda yordamçi yóq. {link}',
    ru: 'Пока ни у кого нет ассистента. {link}',
  },
  'Choose one for everyone': { uz: 'Hamma uçun tanlaş', ru: 'Выбрать для всех' },
  'Your company has not set up personal assistants yet.': {
    uz: 'Kompaniyangiz şaxsiy yordamçilarni hali yoqmagan.',
    ru: 'Ваша компания ещё не включила личных ассистентов.',
  },
  'All conversations': { uz: 'Barça suhbatlar', ru: 'Все разговоры' },
  Conversations: { uz: 'Suhbatlar', ru: 'Разговоры' },
  Conversation: { uz: 'Suhbat', ru: 'Разговор' },
  'Make it yours': { uz: 'Ózingizga moslang', ru: 'Настроить под себя' },
  'What you call it': { uz: 'Ismi', ru: 'Как вы его называете' },
  'How you like it to work': {
    uz: 'Sizga qanday javob bersin?',
    ru: 'Как ему лучше работать с вами',
  },
  'For example: short answers, in Uzbek, signed with my first name.': {
    uz: 'Masalan: qisqa yozsin, ózbekça, oxirida ismim tursin.',
    ru: 'Например: отвечать коротко, по-русски, с моим именем в подписи.',
  },

  'Mark as done': { uz: 'Bajarildi deb belgilaş', ru: 'Отметить выполненной' },
  'This conversation has ended.': { uz: 'Bu suhbat tugagan.', ru: 'Этот разговор закончен.' },
  'Personal assistant': { uz: 'Şaxsiy yordamçi', ru: 'Личный ассистент' },
  'Helps each employee with everyday requests: answers, drafts and replies.': {
    uz: 'Har bir xodimga kundalik işlarda yordam beradi: savolga javob topadi, matn va xat yozib beradi.',
    ru: 'Помогает каждому сотруднику в повседневных делах: отвечает на вопросы, готовит тексты и письма.',
  },
  'Write a reply': { uz: 'Javob xati yoziş', ru: 'Написать ответ' },
  'Overdue requests are flagged': {
    uz: 'Muddati ótgan sórovlar haqida ogohlantiriş',
    ru: 'Предупреждать о просроченных просьбах',
  },
  'Personal assistants': { uz: 'Şaxsiy yordamçilar', ru: 'Личные ассистенты' },
  'One assistant for every employee. It sees only what that person can see.': {
    uz: 'Har bir xodimga bittadan yordamçi. U faqat óşa xodim kóra oladigan narsalarni kóradi.',
    ru: 'По одному ассистенту каждому сотруднику. Он видит только то, что доступно самому сотруднику.',
  },
  'Choose the assistant everyone gets, and who approves its email.': {
    uz: 'Hammaga beriladigan yordamçini va uning xatlarini kim tasdiqlaşini tanlang.',
    ru: 'Выберите ассистента для всех и того, кто согласует его письма.',
  },
  'Only owners and admins can change this.': {
    uz: 'Buni faqat egalar va administratorlar ózgartira oladi.',
    ru: 'Это могут менять только владельцы и администраторы.',
  },
  'Everyone’s assistant': { uz: 'Hammaning yordamçisi', ru: 'Ассистент для всех' },
  'One that is no longer published': {
    uz: 'Endi e’londa yóq yordamçi',
    ru: 'Ассистент, который больше не опубликован',
  },
  'Publish an assistant first. {link}': {
    uz: 'Avval yordamçini e’lon qiling. {link}',
    ru: 'Сначала опубликуйте ассистента. {link}',
  },
  'Open assistant drafts': {
    uz: 'Yordamçi qoralamalarini oçiş',
    ru: 'Открыть черновики ассистентов',
  },
  '{name} cannot write email. To let it, publish a version that may use the email tool.': {
    uz: '{name} xat yoza olmaydi. Yoza olişi uçun xat yuboriş vositasiga ruxsat berilgan versiyasini e’lon qiling.',
    ru: '{name} не может писать письма. Чтобы разрешить это, опубликуйте версию, которой доступен инструмент для писем.',
  },
  'People approve their own assistant’s everyday email': {
    uz: 'Yordamçisi yozgan oddiy xatlarni xodimning ózi tasdiqlaydi',
    ru: 'Сотрудник сам согласует обычные письма своего ассистента',
  },
  'Confidential work, and any email where you require two people, still goes to someone else.': {
    uz: 'Maxfiy işlar va ikki kişi tasdiqlaşi şart bólgan xatlar avvalgidek boşqa odamga boradi.',
    ru: 'Конфиденциальные задачи и письма, для которых нужны двое, по-прежнему согласует другой человек.',
  },
  'Only an owner can turn this on.': {
    uz: 'Buni faqat kompaniya egasi yoqa oladi.',
    ru: 'Включить это может только владелец.',
  },
  'Allow voice': { uz: 'Ovoz bilan sóraşga ruxsat beriş', ru: 'Разрешить голос' },
  'Another company turns the sound into text: the browser’s maker, such as Google or Apple, or for Telegram the speech service this server is set up with.':
    {
      uz: 'Ovozni matnga boşqa kompaniya aylantiradi: saytda brauzer egasi (masalan, Google yoki Apple), Telegramda esa şu serverga ulangan nutqni taniş xizmati.',
      ru: 'Звук в текст превращает другая компания: на сайте это разработчик браузера, например Google или Apple, а в Telegram — сервис распознавания речи, подключённый к этому серверу.',
    },
  'Assistant conversations': { uz: 'Yordamçilar bilan suhbatlar', ru: 'Разговоры с ассистентами' },
  'Read what people ask their assistants, and what came of it.': {
    uz: 'Xodimlar yordamçilaridan nima sóragani va natijasini óqing.',
    ru: 'Посмотрите, о чём сотрудники просят ассистентов и что из этого вышло.',
  },
  'What people ask their assistants, and what comes of it. Each time you open one, it is recorded in the audit log.':
    {
      uz: 'Xodimlar yordamçilaridan nima sóraydi va natijasi qanday. Har safar suhbatni oçganingiz audit jurnaliga yoziladi.',
      ru: 'О чём сотрудники просят ассистентов и что из этого выходит. Каждое открытие разговора записывается в журнал аудита.',
    },
  'Only owners and admins can see this.': {
    uz: 'Buni faqat egalar va administratorlar kóra oladi.',
    ru: 'Это видят только владельцы и администраторы.',
  },
  'Nobody has asked an assistant anything yet.': {
    uz: 'Hali heç kim yordamçidan heç narsa sóramagan.',
    ru: 'Пока никто ни о чём не просил ассистента.',
  },
  '{count} conversations': {
    uz: '{count} ta suhbat',
    ru: { one: '{count} разговор', few: '{count} разговора', many: '{count} разговоров' },
  },
  'There is nothing here that you can read.': {
    uz: 'Bu yerda siz óqiy oladigan suhbat yóq.',
    ru: 'Здесь нет разговоров, доступных вам.',
  },
  'Opening this was recorded in the audit log.': {
    uz: 'Suhbatni oçganingiz audit jurnaliga yozildi.',
    ru: 'То, что вы открыли разговор, записано в журнал аудита.',
  },
};
