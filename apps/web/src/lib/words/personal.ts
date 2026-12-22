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
  'All conversations': { uz: 'Barça suhbatlar', ru: 'Все разговоры' },
  Conversations: { uz: 'Suhbatlar', ru: 'Разговоры' },
  'Rename this conversation': {
    uz: 'Suhbat nomini ózgartiriş',
    ru: 'Переименовать разговор',
  },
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
  'Until then, what you write here is saved as a task for you.': {
    uz: 'Ungaça şu yerga yozganingiz ózingiz uçun vazifa bólib saqlanadi.',
    ru: 'А пока то, что вы здесь напишете, сохранится как ваша задача.',
  },
  'Hello, {name}. How can I help?': {
    uz: 'Assalomu alaykum, {name}. Qanday yordam beray?',
    ru: 'Здравствуйте, {name}. Чем помочь?',
  },
  'New chat': { uz: 'Yangi suhbat', ru: 'Новый чат' },
  'Ideas to start with': { uz: 'Nimadan boşlaş mumkin', ru: 'С чего можно начать' },
  'You check what it writes. Nothing is sent until someone approves it.': {
    uz: 'Yozganini ózingiz tekşirasiz. Tasdiqlanmagunça heç narsa yuborilmaydi.',
    ru: 'Вы проверяете то, что он написал. Без согласования ничего не отправляется.',
  },
  'You can write again when it has answered.': {
    uz: 'Javob kelgaç, yana yozişingiz mumkin.',
    ru: 'Когда он ответит, можно будет написать снова.',
  },
  'Write a reply to this message:': {
    uz: 'Şu xabarga javob yozib ber:',
    ru: 'Напиши ответ на это сообщение:',
  },
  'Make a text shorter': { uz: 'Matnni qisqartiriş', ru: 'Сократить текст' },
  'Say this in five short lines:': {
    uz: 'Buni beşta qisqa satrda yozib ber:',
    ru: 'Изложи это в пяти коротких строках:',
  },
  'Find an answer in our documents': {
    uz: 'Hujjatlarimizdan javob topiş',
    ru: 'Найти ответ в наших документах',
  },
  'What do our documents say about': {
    uz: 'Hujjatlarimizda şu haqda nima deyilgan:',
    ru: 'Что в наших документах сказано про',
  },
  'Prepare for a meeting': { uz: 'Uçraşuvga tayyorlaniş', ru: 'Подготовиться к встрече' },
  'Write the questions I should ask at a meeting about': {
    uz: 'Uçraşuvda beradigan savollarimni yozib ber. Mavzu:',
    ru: 'Напиши вопросы, которые мне стоит задать на встрече. Тема:',
  },
  'Welcome, {name}': { uz: 'Xuş kelibsiz, {name}', ru: 'Добро пожаловать, {name}' },
  'First steps': { uz: 'Dastlabki qadamlar', ru: 'Первые шаги' },
  'Start with any of these. To take this off your page, press Customize.': {
    uz: 'Şulardan istalganidan boşlang. Bu bólimni sahifangizdan olib taşlaş uçun “Sozlaş” tugmasini bosing.',
    ru: 'Начните с любого из этих дел. Чтобы убрать этот блок со страницы, нажмите «Настроить».',
  },
  'Save as a task': { uz: 'Vazifa qilib saqlaş', ru: 'Сохранить как задачу' },
  'Edit this email': { uz: 'Xatni tahrirlaş', ru: 'Изменить письмо' },
  'Connect an AI model': { uz: 'AI modelini ulang', ru: 'Подключите модель ИИ' },
  'Set a monthly spending limit': {
    uz: 'Oylik xarajat çegarasini belgilang',
    ru: 'Задайте лимит расходов на месяц',
  },
  'Prepare the assistant': { uz: 'Yordamçini tayyorlang', ru: 'Подготовьте ассистента' },
  'Read what it may do, and approve it': {
    uz: 'U nima qila olişini óqib, tasdiqlang',
    ru: 'Прочитайте, что ему можно, и согласуйте',
  },
  'Try it on your AI model': {
    uz: 'Uni AI modelingizda sinab kóring',
    ru: 'Проверьте его на своей модели ИИ',
  },
  'Give it to everyone': { uz: 'Uni hammaga bering', ru: 'Дайте его всем' },
  'Assistants think with an AI model. Use an account your company has, or one it runs itself, and add its key there.':
    {
      uz: 'Yordamçilar AI modeli yordamida işlaydi. Kompaniyangizning AI hisobidan yoki ózi yurgizadigan modeldan foydalaning. Kalitini AI modellari sahifasida kiritasiz.',
      ru: 'Ассистенты работают на модели ИИ. Подойдёт аккаунт компании у поставщика ИИ или модель на своих серверах. Ключ вводится на странице моделей.',
    },
  'The most assistants may spend this month, in US dollars': {
    uz: 'Yordamçilar şu oyda kópi bilan qança sarflasin (AQŞ dollarida)',
    ru: 'Сколько ассистенты могут потратить в этом месяце, в долларах США',
  },
  'They stop when it is reached. You can change it at any time.': {
    uz: 'Şu summaga yetganda ular tóxtaydi. Uni istalgan payt ózgartirasiz.',
    ru: 'На этой сумме они остановятся. Её можно изменить в любой момент.',
  },
  'Set the limit': { uz: 'Çegarani belgilaş', ru: 'Задать лимит' },
  'It is being rehearsed on a made-up example. This takes a moment.': {
    uz: 'Hozir u óylab topilgan misolda sinalmoqda. Bu kóp vaqt olmaydi.',
    ru: 'Сейчас он проходит пробный запуск на вымышленном примере. Это недолго.',
  },
  'The last rehearsal did not pass. {link}': {
    uz: 'Oxirgi sinovdan óta olmadi. {link}',
    ru: 'Последний пробный запуск не пройден. {link}',
  },
  'Open the assistant': { uz: 'Yordamçini oçiş', ru: 'Открыть ассистента' },
  'Ensemus adds a ready-made personal assistant and rehearses it. Nobody can use it yet.': {
    uz: 'Ensemus tayyor şaxsiy yordamçini qóşadi va sinab kóradi. Hozirça undan heç kim foydalana olmaydi.',
    ru: 'Ensemus добавит готового личного ассистента и сделает пробный запуск. Пользоваться им пока никто не сможет.',
  },
  'The most one request may cost, in US dollars': {
    uz: 'Bitta sórov kópi bilan qança turişi mumkin (AQŞ dollarida)',
    ru: 'Сколько может стоить один запрос, в долларах США',
  },
  'It stops at this amount. You can change it later.': {
    uz: 'Yordamçi şu summaga yetganda tóxtaydi. Keyin ózgartirsangiz bóladi.',
    ru: 'На этой сумме ассистент остановится. Её можно изменить позже.',
  },
  'Prepare it': { uz: 'Tayyorlaş', ru: 'Подготовить' },
  'It answers questions and writes drafts, using only what the person asking can see. It cannot send, pay or sign anything.':
    {
      uz: 'U savollarga javob beradi va qoralama yozadi. Faqat sórayotgan xodim kóra oladigan ma’lumotdan foydalanadi. Ózi heç narsa yubora olmaydi, tólay olmaydi va imzolay olmaydi.',
      ru: 'Он отвечает на вопросы и пишет черновики, используя только то, что видит сам спрашивающий. Отправлять, платить и подписывать он не может.',
    },
  'Read or change every detail': {
    uz: 'Barça tafsilotlarni óqiş yoki ózgartiriş',
    ru: 'Прочитать или изменить все подробности',
  },
  'I have read what it may do.': {
    uz: 'U nima qila olişini óqib çiqdim.',
    ru: 'Я прочитал(а), что ему можно делать.',
  },
  Approving: { uz: 'Tasdiqlanmoqda', ru: 'Согласование' },
  'Approve it': { uz: 'Tasdiqlaş', ru: 'Согласовать' },
  'Because of what it may do, a colleague has to approve this one.': {
    uz: 'Uning vakolati kattaroq bólgani uçun buni hamkasbingiz tasdiqlaşi kerak.',
    ru: 'Из-за его полномочий согласовать должен коллега.',
  },
  'Open the review': { uz: 'Tekşiruvni oçiş', ru: 'Открыть проверку' },
  'Ask a colleague to review it': {
    uz: 'Hamkasbdan tekşirişni sóraş',
    ru: 'Попросить коллегу проверить',
  },
  'Every employee, now and later, gets their own “My assistant”. You can change or stop it here at any time.':
    {
      uz: 'Hozirgi va keyin keladigan har bir xodimda óz “Yordamçim” sahifasi bóladi. Uni istalgan payt şu yerda ózgartirasiz yoki tóxtatasiz.',
      ru: 'У каждого сотрудника, и нынешнего, и нового, появится «Мой ассистент». Изменить или отключить его можно здесь в любой момент.',
    },
  'Switching it on': { uz: 'Yoqilmoqda', ru: 'Включение' },
  'Step {step} of {count}. Everything you finish is kept, so you can come back later.': {
    uz: '{count} qadamdan {step}-qadam. Bajarganlaringiz saqlanadi, keyin qaytib davom ettirsangiz bóladi.',
    ru: 'Шаг {step} из {count}. Всё сделанное сохраняется, можно вернуться позже.',
  },
  'step:Done': { uz: 'Bajarildi', ru: 'Готово' },
  'See every check': { uz: 'Barça tekşiruvlarni kóriş', ru: 'Посмотреть все проверки' },
  'Assistants are paused: no spending limit is set for this month.': {
    uz: 'Yordamçilar tóxtab turibdi: bu oy uçun xarajat çegarasi belgilanmagan.',
    ru: 'Ассистенты приостановлены: на этот месяц не задан лимит расходов.',
  },
  'Assistants are paused: no AI model is turned on.': {
    uz: 'Yordamçilar tóxtab turibdi: yoqilgan AI modeli yóq.',
    ru: 'Ассистенты приостановлены: ни одна модель ИИ не включена.',
  },
  'Your company’s assistant is not switched on yet.': {
    uz: 'Kompaniyangizda yordamçi hali yoqilmagan.',
    ru: 'Ассистент вашей компании ещё не включён.',
  },
  'Switch it on step by step': { uz: 'Qadam-baqadam yoqiş', ru: 'Включить по шагам' },
  '{names} can switch it on.': {
    uz: 'Uni yoqa oladi: {names}.',
    ru: 'Включить его может: {names}.',
  },
  'Help me with this task: {title}': {
    uz: 'Şu vazifada yordam ber: {title}',
    ru: 'Помоги мне с этой задачей: {title}',
  },
  'Open My assistant': { uz: 'Yordamçim sahifasini oçiş', ru: 'Открыть «Мой ассистент»' },
  'Everyone in your company has an assistant now. {link}': {
    uz: 'Endi kompaniyangizdagi har bir xodimning yordamçisi bor. {link}',
    ru: 'Теперь ассистент есть у каждого в компании. {link}',
  },
  'Try yours': { uz: 'Ózingiznikini sinab kóring', ru: 'Попробуйте своего' },
  'Assistants you have published appear here. {link}': {
    uz: 'E’lon qilingan yordamçilar şu yerda kórinadi. {link}',
    ru: 'Здесь появятся опубликованные ассистенты. {link}',
  },
  'Get your company ready': {
    uz: 'Kompaniyangizni işga tayyorlang',
    ru: 'Подготовьте компанию к работе',
  },
  '{done} of {all} done': { uz: '{all} tadan {done} tasi bajarildi', ru: 'Готово {done} из {all}' },
  'Switch on the assistant': { uz: 'Yordamçini yoqing', ru: 'Включите ассистента' },
  'Until then, what people write is saved as tasks.': {
    uz: 'Unga qadar yozilgan sórovlar vazifa sifatida saqlanadi.',
    ru: 'До этого написанное сохраняется как задачи.',
  },
  'Make your first table': { uz: 'Birinçi reyestringizni tuzing', ru: 'Создайте первый реестр' },
  'Customers, stock, orders: start from a ready one.': {
    uz: 'Mijozlar, ombor, buyurtmalar: tayyor namunadan boşlang.',
    ru: 'Клиенты, склад, заказы: начните с готового.',
  },
  'They get an assistant of their own.': {
    uz: 'Unga óz yordamçisi beriladi.',
    ru: 'У него появится свой ассистент.',
  },
  'Make it yours: {name}': { uz: 'Ózingizga moslang: {name}', ru: 'Настройте под себя: {name}' },
  'It cannot be renamed while a draft waits for a decision, or after it has ended.': {
    uz: 'Qoralama qaror kutayotganda yoki suhbat tugagaç, nomini ózgartirib bólmaydi.',
    ru: 'Нельзя переименовать, пока черновик ждёт решения или когда разговор завершён.',
  },
  'Back to everyone': { uz: 'Barça xodimlarga qaytiş', ru: 'Назад ко всем сотрудникам' },
  'Choose a person to see what they asked.': {
    uz: 'Nima sóraganini kóriş uçun xodimni tanlang.',
    ru: 'Выберите сотрудника, чтобы увидеть его запросы.',
  },
};
