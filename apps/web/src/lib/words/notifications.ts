// The inbox, and how a person hears about what is in it.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const NOTIFICATIONS: Phrases = {
  'This browser cannot get alerts. On an iPhone, add Ensemus to your Home Screen from the Share menu, then open it from there and try again.':
    {
      uz: 'Bu brauzer bildirişnomalarni qóllab-quvvatlamaydi. iPhone’da “Ulaşiş” menyusi orqali Ensemus’ni boş ekranga qóşing, uni óşa yerdan oçing va qayta urinib kóring.',
      ru: 'Этот браузер не поддерживает уведомления. На iPhone добавьте Ensemus на экран «Домой» через меню «Поделиться», откройте его оттуда и попробуйте снова.',
    },
  'Notifications are blocked for this site. Allow them in your browser’s settings, then try again.':
    {
      uz: 'Bu sayt uçun bildirişnomalar taqiqlangan. Brauzer sozlamalarida ularga ruxsat bering va qayta urinib kóring.',
      ru: 'Уведомления для этого сайта запрещены. Разрешите их в настройках браузера и попробуйте снова.',
    },
  'Turning on': { uz: 'Yoqilmoqda', ru: 'Включаем' },
  'Get alerts on this device': {
    uz: 'Şu qurilmada bildirişnoma oliş',
    ru: 'Получать уведомления на этом устройстве',
  },
  'Open the link in Telegram and press {strong}. It works once, for 15 minutes. This page shows the chat once it is connected.':
    {
      uz: 'Havolani Telegram’da oçing va {strong} tugmasini bosing. Havola bir martalik va 15 daqiqa amal qiladi. Suhbat ulangaç, şu sahifada kórinadi.',
      ru: 'Откройте ссылку в Telegram и нажмите {strong}. Ссылка одноразовая и действует 15 минут. Когда чат подключится, он появится на этой странице.',
    },
  'Open Telegram': { uz: 'Telegram’ni oçiş', ru: 'Открыть Telegram' },
  'Making a link': { uz: 'Havola tayyorlanmoqda', ru: 'Создаём ссылку' },
  'Connect Telegram': { uz: 'Telegram’ni ulaş', ru: 'Подключить Telegram' },
  'Working from Telegram': { uz: 'Telegram orqali işlaş', ru: 'Работа через Telegram' },
  'With this on, you can send the bot commands from a chat you linked above: add work, see what waits for you, comment, and approve or reject simple steps. To do that, the bot sends work titles and step names to the chat, and Telegram keeps them. Steps that send something outside, use a connection, or concern confidential work are still decided in Ensemus.':
    {
      uz: 'Bu yoqilgan bólsa, yuqorida ulangan suhbatdan botga buyruq yuborişingiz mumkin: vazifa qóşiş, sizni kutayotgan işlarni kóriş, izoh yoziş, oddiy qadamlarni tasdiqlaş yoki rad etiş. Buning uçun bot vazifa va qadam nomlarini suhbatga yuboradi va ular Telegram’da saqlanib qoladi. Taşqariga biror narsa yuboradigan, ulanişdan foydalanadigan yoki maxfiy vazifalarga oid qadamlar bóyiça qaror avvalgidek Ensemus’da qabul qilinadi.',
      ru: 'Если это включено, вы можете отправлять боту команды из подключённого выше чата: добавлять задачи, смотреть, что вас ждёт, оставлять комментарии, согласовывать или отклонять простые шаги. Для этого бот отправляет в чат названия задач и шагов, и они сохраняются в Telegram. Решения по шагам, которые отправляют что-то наружу, используют подключение или касаются конфиденциальных задач, по-прежнему принимаются в Ensemus.',
    },
  'For the whole company: {detail}.': {
    uz: 'Butun kompaniya uçun: {detail}.',
    ru: 'Для всей компании: {detail}.',
  },
  allowed: { uz: 'ruxsat berilgan', ru: 'разрешено' },
  'not allowed': { uz: 'ruxsat berilmagan', ru: 'не разрешено' },
  Saving: { uz: 'Saqlanmoqda', ru: 'Сохранение' },
  'Stop work in Telegram': {
    uz: 'Telegram orqali işlaşni óçiriş',
    ru: 'Отключить работу через Telegram',
  },
  'Allow work in Telegram': {
    uz: 'Telegram orqali işlaşga ruxsat beriş',
    ru: 'Разрешить работу через Telegram',
  },
  'Your company has not allowed work in Telegram.': {
    uz: 'Kompaniyangizda Telegram orqali işlaşga ruxsat berilmagan.',
    ru: 'В вашей компании работа через Telegram не разрешена.',
  },
  'Link a Telegram chat above first.': {
    uz: 'Avval yuqorida Telegram suhbatini ulang.',
    ru: 'Сначала подключите чат Telegram выше.',
  },
  '{detail} A chat takes commands for one company at a time.': {
    uz: '{detail} Bitta suhbat bir vaqtda faqat bitta kompaniya uçun buyruq qabul qiladi.',
    ru: '{detail} Один чат принимает команды только для одной компании.',
  },
  'Takes your commands.': { uz: 'Buyruqlaringizni qabul qiladi.', ru: 'Принимает ваши команды.' },
  'Alerts only.': { uz: 'Faqat bildirişnomalar keladi.', ru: 'Приходят только уведомления.' },
  'Stop taking commands': { uz: 'Buyruqlarni qabul qilmaslik', ru: 'Не принимать команды' },
  'Take commands here': {
    uz: 'Şu suhbatda buyruqlarni qabul qiliş',
    ru: 'Принимать команды в этом чате',
  },
  Commands: { uz: 'Buyruqlar', ru: 'Команды' },
  '{code} and a title: new work for you': {
    uz: '{code} va vazifa nomi: ózingizga yangi vazifa qóşiş',
    ru: '{code} и название: новая задача для вас',
  },
  '{code}: what waits for you, each with a code for a day': {
    uz: '{code}: sizni kutayotgan işlar, har birining bir kun amal qiladigan kodi bor',
    ru: '{code}: что вас ждёт, у каждого пункта свой код, он действует один день',
  },
  '{code}, a code and your text: a comment on that work': {
    uz: '{code}, kod va matn: óşa vazifaga izoh qoldiriş',
    ru: '{code}, код и ваш текст: комментарий к этой задаче',
  },
  '{code} and a code, or {code2}, a code and why': {
    uz: '{code} va kod: tasdiqlaş; {code2}, kod va sababi: rad etiş',
    ru: '{code} и код: согласовать; {code2}, код и причина: отклонить',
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
    uz: 'Hamkorlik taklifingiz qabul qilindi',
    ru: 'Приглашение к сотрудничеству принято',
  },
  'An organization shared an item with you': {
    uz: 'Boşqa taşkilot sizga ma’lumot oçib berdi',
    ru: 'Другая организация открыла вам доступ к материалу',
  },
  'Review requests and work updates. Reminders come first, followed by unread items.': {
    uz: 'Tekşiruv sórovlari va vazifalar bóyiça yangiliklar. Avval eslatmalar, keyin óqilmagan xabarlar turadi.',
    ru: 'Запросы на проверку и новости по задачам. Сначала напоминания, затем непрочитанные сообщения.',
  },
  'Email settings': { uz: 'Elektron poçta sozlamalari', ru: 'Настройки почты' },
  'You are all caught up': { uz: 'Yangi xabar yóq', ru: 'Новых сообщений нет' },
  'Nothing here. When a decision needs you, or something you own changes, it appears here.': {
    uz: 'Hozirça bu yer bóş. Sizning qaroringiz kerak bólsa yoki siz mas’ul bólgan işda ózgariş bólsa, xabar şu yerda kórinadi.',
    ru: 'Пока здесь пусто. Когда понадобится ваше решение или изменится то, за что вы отвечаете, сообщение появится здесь.',
  },
  'Opening notification': { uz: 'Xabar oçilmoqda', ru: 'Открываем сообщение' },
  Reminder: { uz: 'Eslatma', ru: 'Напоминание' },
  New: { uz: 'Yangi', ru: 'Новое' },
  'Email notifications': {
    uz: 'Elektron poçtaga bildirişnomalar',
    ru: 'Уведомления по электронной почте',
  },
  'Approvals and reviews': { uz: 'Tasdiqlaş va tekşiruvlar', ru: 'Согласования и проверки' },
  'A decision waiting for you, reminders about one, and what was decided about your work.': {
    uz: 'Sizdan qaror kutilganda, bu haqda eslatma kelganda va vazifangiz bóyiça qaror qabul qilinganda.',
    ru: 'Когда нужно ваше решение, когда приходит напоминание о нём и когда приняли решение по вашей задаче.',
  },
  'Answers and mentions': { uz: 'Javoblar va izohda tilga olişlar', ru: 'Ответы и упоминания' },
  'When the answer to a question you asked is ready, or someone mentions you in a comment.': {
    uz: 'Savolingizga javob tayyor bólganda yoki kimdir izohda sizni tilga olganda.',
    ru: 'Когда готов ответ на ваш вопрос или вас упомянули в комментарии.',
  },
  Billing: { uz: 'Tólovlar', ru: 'Оплата' },
  'New invoices, and payments that did not go through. Usually only owners get these.': {
    uz: 'Yangi hisob-fakturalar va ótmagan tólovlar. Odatda bunday xabarlarni faqat taşkilot egalari oladi.',
    ru: 'Новые счета и непрошедшие платежи. Обычно такие сообщения получают только владельцы организации.',
  },
  Support: { uz: 'Yordam xizmati', ru: 'Поддержка' },
  'When our support team replies to a request you made.': {
    uz: 'Yordam xizmati murojaatingizga javob berganda.',
    ru: 'Когда служба поддержки отвечает на ваше обращение.',
  },
  'Everything else': { uz: 'Boşqa xabarlar', ru: 'Всё остальное' },
  'Work you were put on, finished exports and imports, and other updates.': {
    uz: 'Siz qóşilgan vazifalar, yakunlangan eksport va importlar hamda boşqa yangiliklar.',
    ru: 'Задачи, в которые вас добавили, завершённые экспорт и импорт и другие новости.',
  },
  'As it happens': { uz: 'Darhol', ru: 'Сразу' },
  'One email for each update.': {
    uz: 'Har bir yangilik uçun alohida xat.',
    ru: 'Отдельное письмо о каждом событии.',
  },
  'Once a day': { uz: 'Kuniga bir marta', ru: 'Раз в день' },
  'One summary in the morning, if anything happened.': {
    uz: 'Yangilik bólsa, ertalab bitta umumiy xat.',
    ru: 'Одна сводка утром, если были новости.',
  },
  'Don’t email me': { uz: 'Xat yuborilmasin', ru: 'Не присылать писем' },
  'It still appears in your inbox.': {
    uz: 'Xabar baribir “Xabarlar” bólimida kórinadi.',
    ru: 'Сообщение всё равно появится во «Входящих».',
  },
  'Choose what we email you about in this company. Everything still appears in your inbox, whatever you choose here.':
    {
      uz: 'Şu kompaniya bóyiça qaysi xabarlar elektron poçtangizga kelişini tanlang. Nimani tanlasangiz ham, barça xabarlar “Xabarlar” bólimida kórinadi.',
      ru: 'Выберите, о чём писать вам на почту в этой компании. Во «Входящих» появится всё, что бы вы ни выбрали.',
    },
  'Your email settings are saved.': {
    uz: 'Elektron poçta sozlamalari saqlandi.',
    ru: 'Настройки почты сохранены.',
  },
  'Email isn’t set up here yet, so for now everything comes to your inbox. Your choices are kept for when it is.':
    {
      uz: 'Elektron poçta hali sozlanmagan, şuning uçun hozirça barça xabarlar “Xabarlar” bólimiga keladi. Tanlovingiz saqlanadi va poçta sozlangaç kuçga kiradi.',
      ru: 'Отправка писем ещё не настроена, поэтому пока всё приходит во «Входящие». Ваш выбор сохранится и начнёт действовать, когда её настроят.',
    },
  'We only email addresses that have been confirmed, so nothing is sent to you yet.': {
    uz: 'Xatlar faqat tasdiqlangan manzillarga yuboriladi, şuning uçun sizga hozirça xat kelmaydi.',
    ru: 'Письма отправляются только на подтверждённые адреса, поэтому пока вы их не получаете.',
  },
  'How to email you about {topic}': {
    uz: 'Elektron poçtaga xat yuboriş: {topic}',
    ru: 'Письма на почту: {topic}',
  },
  'A few emails always come, because they are about your company’s access to Ensemus: when someone from support asks to look at something, or your company’s account changes.':
    {
      uz: 'Ayrim xatlar har doim keladi, çunki ular kompaniyangizning Ensemus’dan foydalaniş huquqiga taalluqli: yordam xizmati biror ma’lumotni kóriş uçun ruxsat sóraganda yoki kompaniya hisobi ózgarganda.',
      ru: 'Некоторые письма приходят всегда, потому что касаются доступа вашей компании к Ensemus: когда служба поддержки просит разрешения что-то посмотреть или когда меняется аккаунт компании.',
    },
  'Save email settings': {
    uz: 'Elektron poçta sozlamalarini saqlaş',
    ru: 'Сохранить настройки почты',
  },
  'Telegram and phone alerts': {
    uz: 'Telegram va telefonga bildirişnomalar',
    ru: 'Уведомления в Telegram и на телефоне',
  },
  'Other activity': { uz: 'Boşqa yangiliklar', ru: 'Другие события' },
  'It stopped because the Ensemus bot was blocked in Telegram.': {
    uz: 'Bildirişnomalar tóxtadi, çunki Ensemus boti Telegram’da bloklangan.',
    ru: 'Уведомления остановлены, потому что бота Ensemus заблокировали в Telegram.',
  },
  'It stopped because Telegram could no longer find the chat.': {
    uz: 'Bildirişnomalar tóxtadi, çunki Telegram bu suhbatni topa olmadi.',
    ru: 'Уведомления остановлены, потому что Telegram больше не находит этот чат.',
  },
  'It stopped because this device no longer accepts alerts from Ensemus.': {
    uz: 'Bildirişnomalar tóxtadi, çunki qurilma endi ularni Ensemus’dan qabul qilmayapti.',
    ru: 'Уведомления остановлены, потому что устройство больше не принимает их от Ensemus.',
  },
  'It stopped because the device named a service Ensemus does not send to.': {
    uz: 'Bildirişnomalar tóxtadi, çunki qurilma Ensemus işlamaydigan bildirişnoma xizmatidan foydalanadi.',
    ru: 'Уведомления остановлены, потому что устройство использует службу уведомлений, с которой Ensemus не работает.',
  },
  'Telegram chat': { uz: 'Telegram suhbati', ru: 'Чат Telegram' },
  'Device with alerts on': {
    uz: 'Bildirişnomalar yoqilgan qurilma',
    ru: 'Устройство с включёнными уведомлениями',
  },
  'Waiting for you to press Start in Telegram': {
    uz: 'Telegram’da “Start” tugmasini bosing, ulaniş şuni kutmoqda',
    ru: 'Осталось нажать «Start» в Telegram',
  },
  'The link ran out before it was used': {
    uz: 'Havola muddati tugagan, undan foydalanilmagan',
    ru: 'Срок действия ссылки истёк, ею не воспользовались',
  },
  'It stopped.': { uz: 'Bildirişnomalar tóxtagan.', ru: 'Уведомления остановлены.' },
  'A short alert when something needs you, sent as it happens. It says only what kind of thing is waiting and links to your inbox. Nothing about the work itself is sent.':
    {
      uz: 'Sizning iştirokingiz kerak bólganda darhol keladigan qisqa bildirişnoma. Unda faqat qanday masala kutayotgani va “Xabarlar” bólimiga havola bóladi. Vazifaning ózi haqida heç narsa yuborilmaydi.',
      ru: 'Короткое уведомление приходит сразу, когда нужно ваше участие. В нём указано только, какого рода вопрос вас ждёт, и есть ссылка на «Входящие». О самой задаче ничего не отправляется.',
    },
  'Saved.': { uz: 'Saqlandi.', ru: 'Сохранено.' },
  'Removed. Nothing more is sent there.': {
    uz: 'Olib taşlandi. U yerga endi heç narsa yuborilmaydi.',
    ru: 'Убрано. Туда больше ничего не отправляется.',
  },
  'Alerts aren’t set up here yet, so everything comes to your inbox and by email.': {
    uz: 'Bildirişnomalar hali sozlanmagan, şuning uçun hammasi “Xabarlar” bólimiga va elektron poçtangizga keladi.',
    ru: 'Уведомления ещё не настроены, поэтому всё приходит во «Входящие» и на почту.',
  },
  'Where you get alerts': {
    uz: 'Bildirişnomalar keladigan joylar',
    ru: 'Куда приходят уведомления',
  },
  'Alerts come for the topics you get by email as they happen, and only those ticked here. A few about your company’s access always come.':
    {
      uz: 'Bildirişnomalar elektron poçtaga “Darhol” tanlangan mavzular bóyiça va faqat şu yerda belgilanganlari uçun keladi. Kompaniyangizning Ensemus’dan foydalaniş huquqiga oid ayrim bildirişnomalar har doim keladi.',
      ru: 'Уведомления приходят по темам, для которых в настройках почты выбрано «Сразу», и только по отмеченным здесь. Некоторые уведомления о доступе вашей компании приходят всегда.',
    },
  'since {when}': { uz: '(ulangan vaqti: {when})', ru: '(подключено: {when})' },
  'Alert me about': { uz: 'Nimalar haqida bildirişnoma kelsin', ru: 'О чём присылать уведомления' },
  'Save topics': { uz: 'Mavzularni saqlaş', ru: 'Сохранить темы' },
  'Remove {label}': { uz: 'Olib taşlaş: {label}', ru: 'Убрать: {label}' },
  'Nothing more is sent there. To get alerts there again, connect it again.': {
    uz: 'U yerga endi heç narsa yuborilmaydi. Bildirişnomalarni yana oliş uçun uni qaytadan ulaysiz.',
    ru: 'Туда больше ничего не будет приходить. Чтобы снова получать уведомления, подключите его заново.',
  },
  Telegram: { uz: 'Telegram', ru: 'Telegram' },
  'Alerts come from the bot @{telegramBot}. Telegram keeps what it is sent, which is why an alert never says more than what kind of thing is waiting.':
    {
      uz: 'Bildirişnomalarni @{telegramBot} boti yuboradi. Yuborilgan xabarlar Telegram’da saqlanib qoladi, şuning uçun bildirişnomada faqat qanday masala kutayotgani yoziladi.',
      ru: 'Уведомления присылает бот @{telegramBot}. Всё отправленное сохраняется в Telegram, поэтому в уведомлении указано только, какого рода вопрос вас ждёт.',
    },
  'This phone or computer': { uz: 'Şu telefon yoki kompyuter', ru: 'Этот телефон или компьютер' },
  'Your browser shows the alert, even when Ensemus isn’t open. Turn it on separately on each device you use.':
    {
      uz: 'Ensemus oçiq bólmasa ham, bildirişnomani brauzer kórsatadi. Uni har bir qurilmangizda alohida yoqing.',
      ru: 'Браузер покажет уведомление, даже если Ensemus закрыт. Включите уведомления отдельно на каждом своём устройстве.',
    },
  'You have {unread} unopened items, and this shows {shown} of them. Each one you open brings the next one up.':
    {
      uz: 'Óqilmagan xabarlar: {unread} ta, şundan {shown} tasi kórsatilgan. Birini oçsangiz, keyingisi çiqadi.',
      ru: 'Непрочитанных сообщений: {unread}, показано: {shown}. Откройте одно, и появится следующее.',
    },
};
