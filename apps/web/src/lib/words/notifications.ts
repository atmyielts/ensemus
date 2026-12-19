// The inbox, and how a person hears about what is in it.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const NOTIFICATIONS: Phrases = {
  'This browser cannot get alerts. On an iPhone, add Ensemus to your Home Screen from the Share menu, then open it from there and try again.':
    {
      uz: 'Bu brauzer ogohlantiriş ola olmaydi. iPhone’da Ulaşiş menyusi orqali Ensemus’ni boş ekranga qóşing, keyin uni óşa yerdan oçib, qayta urining.',
      ru: 'Этот браузер не умеет получать оповещения. На iPhone добавьте Ensemus на экран «Домой» из меню «Поделиться», затем откройте его оттуда и попробуйте снова.',
    },
  'Notifications are blocked for this site. Allow them in your browser’s settings, then try again.':
    {
      uz: 'Bu sayt uçun bildirişnomalar taqiqlangan. Brauzer sozlamalarida ularga ruxsat bering, keyin qayta urining.',
      ru: 'Уведомления для этого сайта запрещены. Разрешите их в настройках браузера и попробуйте снова.',
    },
  'Turning on': { uz: 'Yoqilmoqda', ru: 'Включение' },
  'Get alerts on this device': {
    uz: 'Ogohlantirişlarni şu qurilmada oliş',
    ru: 'Получать оповещения на этом устройстве',
  },
  'Open the link in Telegram and press {strong}. It works once, for 15 minutes. This page shows the chat once it is connected.':
    {
      uz: 'Havolani Telegram’da oçing va {strong} tugmasini bosing. U bir marta, 15 daqiqa davomida işlaydi. Suhbat ulangandan keyin şu sahifada kórinadi.',
      ru: 'Откройте ссылку в Telegram и нажмите {strong}. Она действует один раз, в течение 15 минут. Когда чат подключится, он появится на этой странице.',
    },
  'Open Telegram': { uz: 'Telegram’ni oçiş', ru: 'Открыть Telegram' },
  'Making a link': { uz: 'Havola tayyorlanmoqda', ru: 'Создаётся ссылка' },
  'Connect Telegram': { uz: 'Telegram’ni ulaş', ru: 'Подключить Telegram' },
  'Working from Telegram': { uz: 'Telegram’dan işlaş', ru: 'Работа из Telegram' },
  'With this on, you can send the bot commands from a chat you linked above: add work, see what waits for you, comment, and approve or reject simple steps. To do that, the bot sends work titles and step names to the chat, and Telegram keeps them. Steps that send something outside, use a connection, or concern confidential work are still decided in Ensemus.':
    {
      uz: 'Bu yoqilganda, yuqorida ulangan suhbatdan botga buyruq yubora olasiz: iş qóşiş, sizni nima kutayotganini kóriş, izoh yoziş, oddiy qadamlarni tasdiqlaş yoki rad etiş. Buning uçun bot suhbatga iş va qadam nomlarini yuboradi, Telegram esa ularni saqlab qoladi. Taşqariga nimadir yuboradigan, ulanişdan foydalanadigan yoki maxfiy işga tegişli qadamlar avvalgidek Ensemus’da hal qilinadi.',
      ru: 'Когда это включено, вы можете отправлять боту команды из подключённого выше чата: добавлять работу, смотреть, что вас ждёт, комментировать, одобрять или отклонять простые шаги. Для этого бот отправляет в чат названия работ и шагов, и Telegram их хранит. Шаги, которые отправляют что-то наружу, используют подключение или касаются конфиденциальной работы, по-прежнему решаются в Ensemus.',
    },
  'For the whole company: {detail}.': {
    uz: 'Butun kompaniya uçun: {detail}.',
    ru: 'Для всей компании: {detail}.',
  },
  allowed: { uz: 'ruxsat berilgan', ru: 'разрешено' },
  'not allowed': { uz: 'ruxsat berilmagan', ru: 'не разрешено' },
  Saving: { uz: 'Saqlanmoqda', ru: 'Сохранение' },
  'Stop work in Telegram': {
    uz: 'Telegram’da işlaşni tóxtatiş',
    ru: 'Прекратить работу в Telegram',
  },
  'Allow work in Telegram': {
    uz: 'Telegram’da işlaşga ruxsat beriş',
    ru: 'Разрешить работу в Telegram',
  },
  'Your company has not allowed work in Telegram.': {
    uz: 'Kompaniyangiz Telegram’da işlaşga ruxsat bermagan.',
    ru: 'Ваша компания не разрешила работу в Telegram.',
  },
  'Link a Telegram chat above first.': {
    uz: 'Avval yuqorida Telegram suhbatini ulang.',
    ru: 'Сначала подключите чат Telegram выше.',
  },
  '{detail} A chat takes commands for one company at a time.': {
    uz: '{detail} Suhbat bir vaqtda bitta kompaniya uçun buyruq qabul qiladi.',
    ru: '{detail} Чат принимает команды только для одной компании за раз.',
  },
  'Takes your commands.': { uz: 'Buyruqlaringizni qabul qiladi.', ru: 'Принимает ваши команды.' },
  'Alerts only.': { uz: 'Faqat ogohlantirişlar.', ru: 'Только оповещения.' },
  'Stop taking commands': {
    uz: 'Buyruqlarni qabul qilişni tóxtatiş',
    ru: 'Перестать принимать команды',
  },
  'Take commands here': { uz: 'Buyruqlarni şu yerda qabul qiliş', ru: 'Принимать команды здесь' },
  Commands: { uz: 'Buyruqlar', ru: 'Команды' },
  '{code} and a title: new work for you': {
    uz: '{code} va nomi: siz uçun yangi iş',
    ru: '{code} и название: новая работа для вас',
  },
  '{code}: what waits for you, each with a code for a day': {
    uz: '{code}: sizni nima kutayotgani, har biri bir kunlik kod bilan',
    ru: '{code}: что вас ждёт, у каждого пункта код на один день',
  },
  '{code}, a code and your text: a comment on that work': {
    uz: '{code}, kod va matningiz: óşa işga izoh',
    ru: '{code}, код и ваш текст: комментарий к этой работе',
  },
  '{code} and a code, or {code2}, a code and why': {
    uz: '{code} va kod, yoki {code2}, kod va sababi',
    ru: '{code} и код или {code2}, код и причина',
  },
  'Your skill bundle passed verification': {
    uz: 'Kónikmalar tóplamingiz tekşiruvdan ótdi',
    ru: 'Ваш набор навыков прошёл проверку',
  },
  'Your skill bundle did not pass verification': {
    uz: 'Kónikmalar tóplamingiz tekşiruvdan ótmadi',
    ru: 'Ваш набор навыков не прошёл проверку',
  },
  'Your skill version was withdrawn': {
    uz: 'Kónikma versiyangiz qaytarib olindi',
    ru: 'Ваша версия навыка отозвана',
  },
  'A collaboration invitation was accepted': {
    uz: 'Hamkorlik taklifi qabul qilindi',
    ru: 'Приглашение к совместной работе принято',
  },
  'An organization shared an item with you': {
    uz: 'Bir taşkilot siz bilan element ulaşdi',
    ru: 'Другая организация поделилась с вами элементом',
  },
  'Review requests and work updates. Reminders come first, followed by unread items.': {
    uz: 'Kórib çiqiş sórovlari va iş yangiliklari. Avval eslatmalar, keyin óqilmaganlar keladi.',
    ru: 'Запросы на проверку и новости о работе. Сначала напоминания, затем непрочитанное.',
  },
  'Email settings': { uz: 'Elektron poçta sozlamalari', ru: 'Настройки почты' },
  'You are all caught up': { uz: 'Hammasini kórib çiqdingiz', ru: 'Вы всё просмотрели' },
  'Nothing here. When a decision needs you, or something you own changes, it appears here.': {
    uz: 'Bu yerda heç narsa yóq. Sizning qaroringiz kerak bólganda yoki sizga tegişli narsa ózgarganda şu yerda kórinadi.',
    ru: 'Здесь пусто. Когда понадобится ваше решение или изменится что-то ваше, это появится здесь.',
  },
  'Opening notification': { uz: 'Bildirişnoma oçilmoqda', ru: 'Уведомление открывается' },
  Reminder: { uz: 'Eslatma', ru: 'Напоминание' },
  New: { uz: 'Yangi', ru: 'Новое' },
  'Email notifications': { uz: 'Elektron poçta bildirişnomalari', ru: 'Уведомления по почте' },
  'Approvals and reviews': { uz: 'Tasdiqlaşlar va kórib çiqişlar', ru: 'Согласования и проверки' },
  'A decision waiting for you, reminders about one, and what was decided about your work.': {
    uz: 'Sizni kutayotgan qaror, u haqida eslatmalar va işingiz bóyiça nima qaror qilingani.',
    ru: 'Решение, которое ждёт вас, напоминания о нём и то, что решили по вашей работе.',
  },
  'Answers and mentions': { uz: 'Javoblar va eslab ótişlar', ru: 'Ответы и упоминания' },
  'When the answer to a question you asked is ready, or someone mentions you in a comment.': {
    uz: 'Siz bergan savolga javob tayyor bólganda yoki kimdir sizni izohda eslab ótganda.',
    ru: 'Когда готов ответ на ваш вопрос или кто-то упомянул вас в комментарии.',
  },
  Billing: { uz: 'Hisob-kitob', ru: 'Оплата' },
  'New invoices, and payments that did not go through. Usually only owners get these.': {
    uz: 'Yangi hisob-fakturalar va ótmagan tólovlar. Odatda bularni faqat egalar oladi.',
    ru: 'Новые счета и непрошедшие платежи. Обычно их получают только владельцы.',
  },
  Support: { uz: 'Yordam', ru: 'Поддержка' },
  'When our support team replies to a request you made.': {
    uz: 'Yordam xizmatimiz sizning sórovingizga javob berganda.',
    ru: 'Когда наша поддержка отвечает на ваш запрос.',
  },
  'Everything else': { uz: 'Qolgan hammasi', ru: 'Всё остальное' },
  'Work you were put on, finished exports and imports, and other updates.': {
    uz: 'Siz qóşilgan işlar, tugagan eksport va importlar hamda boşqa yangiliklar.',
    ru: 'Работа, в которую вас добавили, завершённые экспорт и импорт и другие новости.',
  },
  'As it happens': { uz: 'Sodir bólişi bilan', ru: 'Сразу' },
  'One email for each update.': {
    uz: 'Har bir yangilik uçun bitta xat.',
    ru: 'Одно письмо на каждую новость.',
  },
  'Once a day': { uz: 'Kuniga bir marta', ru: 'Раз в день' },
  'One summary in the morning, if anything happened.': {
    uz: 'Nimadir bólgan bólsa, ertalab bitta umumiy xat.',
    ru: 'Одна сводка утром, если что-то произошло.',
  },
  'Don’t email me': { uz: 'Menga xat yubormang', ru: 'Не писать мне' },
  'It still appears in your inbox.': {
    uz: 'U bari bir xabarlaringizda kórinadi.',
    ru: 'Это всё равно появится во входящих.',
  },
  'Choose what we email you about in this company. Everything still appears in your inbox, whatever you choose here.':
    {
      uz: 'Bu kompaniyada sizga nima haqida xat yuborişimizni tanlang. Bu yerda nimani tanlasangiz ham, hammasi xabarlaringizda kórinadi.',
      ru: 'Выберите, о чём писать вам по почте в этой компании. Что бы вы ни выбрали, всё появится и во входящих.',
    },
  'Your email settings are saved.': {
    uz: 'Elektron poçta sozlamalaringiz saqlandi.',
    ru: 'Настройки почты сохранены.',
  },
  'Email isn’t set up here yet, so for now everything comes to your inbox. Your choices are kept for when it is.':
    {
      uz: 'Bu yerda elektron poçta hali sozlanmagan, şuning uçun hozirça hammasi xabarlaringizga keladi. Tanlovlaringiz u sozlanguniça saqlanadi.',
      ru: 'Почта здесь пока не настроена, поэтому всё приходит во входящие. Ваш выбор сохранится до её настройки.',
    },
  'We only email addresses that have been confirmed, so nothing is sent to you yet.': {
    uz: 'Biz faqat tasdiqlangan manzillarga xat yuboramiz, şuning uçun sizga hali heç narsa yuborilmayapti.',
    ru: 'Мы пишем только на подтверждённые адреса, поэтому вам пока ничего не отправляется.',
  },
  'How to email you about {topic}': {
    uz: '“{topic}” haqida xat yuboriş tartibi',
    ru: 'Как писать вам о теме «{topic}»',
  },
  'A few emails always come, because they are about your company’s access to Ensemus: when someone from support asks to look at something, or your company’s account changes.':
    {
      uz: 'Bir neça xat doim keladi, çunki ular kompaniyangizning Ensemus’ga kirişi haqida: yordam xizmatidan kimdir nimanidir kórişni sóraganda yoki kompaniyangiz hisobi ózgarganda.',
      ru: 'Несколько писем приходят всегда, потому что они о доступе вашей компании к Ensemus: когда поддержка просит что-то посмотреть или когда меняется аккаунт компании.',
    },
  'Save email settings': {
    uz: 'Elektron poçta sozlamalarini saqlaş',
    ru: 'Сохранить настройки почты',
  },
  'Telegram and phone alerts': {
    uz: 'Telegram va telefon ogohlantirişlari',
    ru: 'Оповещения в Telegram и на телефон',
  },
  'Other activity': { uz: 'Boşqa faoliyat', ru: 'Другие события' },
  'It stopped because the Ensemus bot was blocked in Telegram.': {
    uz: 'Ensemus boti Telegram’da bloklangani uçun tóxtadi.',
    ru: 'Остановлено: бот Ensemus заблокирован в Telegram.',
  },
  'It stopped because Telegram could no longer find the chat.': {
    uz: 'Telegram suhbatni topa olmagani uçun tóxtadi.',
    ru: 'Остановлено: Telegram больше не находит этот чат.',
  },
  'It stopped because this device no longer accepts alerts from Ensemus.': {
    uz: 'Bu qurilma endi Ensemus ogohlantirişlarini qabul qilmagani uçun tóxtadi.',
    ru: 'Остановлено: это устройство больше не принимает оповещения Ensemus.',
  },
  'It stopped because the device named a service Ensemus does not send to.': {
    uz: 'Qurilma Ensemus yubormaydigan xizmatni kórsatgani uçun tóxtadi.',
    ru: 'Остановлено: устройство указало службу, в которую Ensemus не отправляет.',
  },
  'Telegram chat': { uz: 'Telegram suhbati', ru: 'Чат Telegram' },
  'Device with alerts on': {
    uz: 'Ogohlantirişlar yoqilgan qurilma',
    ru: 'Устройство с включёнными оповещениями',
  },
  'Waiting for you to press Start in Telegram': {
    uz: 'Telegram’da Start tugmasini bosişingiz kutilmoqda',
    ru: 'Ждём, пока вы нажмёте Start в Telegram',
  },
  'The link ran out before it was used': {
    uz: 'Havola işlatilmasdan muddati tugadi',
    ru: 'Срок ссылки истёк, её не использовали',
  },
  'It stopped.': { uz: 'U tóxtadi.', ru: 'Остановлено.' },
  'A short alert when something needs you, sent as it happens. It says only what kind of thing is waiting and links to your inbox. Nothing about the work itself is sent.':
    {
      uz: 'Sizga nimadir kerak bólganda darhol yuboriladigan qisqa ogohlantiriş. Unda faqat qanday narsa kutayotgani aytiladi va xabarlaringizga havola bóladi. Işning ózi haqida heç narsa yuborilmaydi.',
      ru: 'Короткое оповещение, которое приходит сразу, когда от вас что-то нужно. В нём только сказано, что именно ждёт, и есть ссылка на входящие. О самой работе ничего не отправляется.',
    },
  'Saved.': { uz: 'Saqlandi.', ru: 'Сохранено.' },
  'Removed. Nothing more is sent there.': {
    uz: 'Olib taşlandi. U yerga endi heç narsa yuborilmaydi.',
    ru: 'Убрано. Туда больше ничего не отправляется.',
  },
  'Alerts aren’t set up here yet, so everything comes to your inbox and by email.': {
    uz: 'Bu yerda ogohlantirişlar hali sozlanmagan, şuning uçun hammasi xabarlaringizga va elektron poçtangizga keladi.',
    ru: 'Оповещения здесь пока не настроены, поэтому всё приходит во входящие и по почте.',
  },
  'Where you get alerts': {
    uz: 'Ogohlantirişlarni qayerda olasiz',
    ru: 'Куда приходят оповещения',
  },
  'Alerts come for the topics you get by email as they happen, and only those ticked here. A few about your company’s access always come.':
    {
      uz: 'Ogohlantirişlar elektron poçta orqali sodir bólişi bilan oladigan mavzularingizdan faqat şu yerda belgilanganlari bóyiça keladi. Kompaniyangizning kirişiga oid bir neçtasi doim keladi.',
      ru: 'Оповещения приходят по темам, о которых вам пишут сразу, и только по отмеченным здесь. Несколько оповещений о доступе компании приходят всегда.',
    },
  'since {when}': { uz: '{when} dan beri', ru: 'с {when}' },
  'Alert me about': { uz: 'Meni nima haqida ogohlantirasiz', ru: 'О чём оповещать' },
  'Save topics': { uz: 'Mavzularni saqlaş', ru: 'Сохранить темы' },
  'Remove {label}': { uz: '{label} — olib taşlaş', ru: 'Убрать: {label}' },
  'Nothing more is sent there. To get alerts there again, connect it again.': {
    uz: 'U yerga endi heç narsa yuborilmaydi. Ogohlantirişlarni yana oliş uçun uni qaytadan ulang.',
    ru: 'Туда больше ничего не будет отправляться. Чтобы снова получать оповещения, подключите его заново.',
  },
  Telegram: { uz: 'Telegram', ru: 'Telegram' },
  'Alerts come from the bot @{telegramBot}. Telegram keeps what it is sent, which is why an alert never says more than what kind of thing is waiting.':
    {
      uz: 'Ogohlantirişlar @{telegramBot} botidan keladi. Telegram unga yuborilgan narsani saqlaydi, şuning uçun ogohlantiriş faqat qanday narsa kutayotganini aytadi.',
      ru: 'Оповещения приходят от бота @{telegramBot}. Telegram хранит всё, что ему отправляют, поэтому в оповещении сказано только, что именно ждёт.',
    },
  'This phone or computer': { uz: 'Şu telefon yoki kompyuter', ru: 'Этот телефон или компьютер' },
  'Your browser shows the alert, even when Ensemus isn’t open. Turn it on separately on each device you use.':
    {
      uz: 'Ensemus oçiq bólmaganda ham brauzer ogohlantirişni kórsatadi. Uni har bir qurilmangizda alohida yoqing.',
      ru: 'Браузер покажет оповещение, даже когда Ensemus закрыт. Включите это отдельно на каждом своём устройстве.',
    },
  'You have {unread} unopened items, and this shows {shown} of them. Each one you open brings the next one up.':
    {
      uz: 'Sizda {unread} ta oçilmagan yozuv bor, bu yerda ulardan {shown} tasi kórsatilgan. Har birini oçganingizda keyingisi çiqadi.',
      ru: 'Неоткрытых записей: {unread}, здесь показано {shown}. Откройте одну, и появится следующая.',
    },
};
