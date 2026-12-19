// Pages outside an organization: the client’s page, status, unsubscribe, and the pages shown when one fails.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const OUTSIDE: Phrases = {
  'If someone sent you this link, check that it is complete, or ask them to share it with you again.':
    {
      uz: 'Agar havolani kimdir yuborgan bólsa, u tóliq ekanini tekşiring yoki qayta yuborişni sórang.',
      ru: 'Если ссылку вам прислали, проверьте, что она скопирована целиком, или попросите прислать её ещё раз.',
    },
  'More help': { uz: 'Qóşimça yordam', ru: 'Дополнительная помощь' },
  'Not signed in yet? {link} and try the link again.': {
    uz: 'Hali kirmadingizmi? {link} va havolani qayta oçing.',
    ru: 'Ещё не вошли? {link} и откройте ссылку снова.',
  },
  'Table: {columns}': { uz: 'Jadval: {columns}', ru: 'Таблица: {columns}' },
  Table: { uz: 'Jadval', ru: 'Таблица' },
  'This version of Ensemus has no help pages yet. If you need help now, ask an administrator in your organization.':
    {
      uz: 'Ensemus’ning bu versiyasida hali yordam sahifalari yóq. Hozir yordam kerak bólsa, taşkilotingiz administratoriga murojaat qiling.',
      ru: 'В этой версии Ensemus пока нет страниц справки. Если помощь нужна сейчас, обратитесь к администратору вашей организации.',
    },
  'Security and reporting': {
    uz: 'Xavfsizlik bóyiça murojaat',
    ru: 'Безопасность: как сообщить о проблеме',
  },
  'How to tell us about a security concern, and what happens after you do.': {
    uz: 'Xavfsizlikka oid muammo haqida qanday xabar beriş va undan keyin nima bólişi.',
    ru: 'Как сообщить о проблеме с безопасностью и что произойдёт дальше.',
  },
  'Service status': { uz: 'Xizmat holati', ru: 'Состояние сервиса' },
  'Report a concern': { uz: 'Muammo haqida xabar beriş', ru: 'Сообщить о проблеме' },
  'If you have an Ensemus account, open your organization’s Account, then Support, and choose Security. Say briefly what you found, which part of Ensemus it affects, and how it can be seen safely. Leave out passwords, keys and customer content.':
    {
      uz: 'Ensemus’da hisobingiz bólsa, taşkilotingizning “Hisob” bólimida yordam xizmatiga murojaat oçing va xavfsizlik mavzusini tanlang. Nima topganingizni, Ensemus’ning qaysi qismiga tegişli ekanini va uni qanday xavfsiz kóriş mumkinligini qisqaça yozing. Parol, kalit va mijozlar ma’lumotlarini yozmang.',
      ru: 'Если у вас есть аккаунт в Ensemus, откройте раздел «Аккаунт» вашей организации, создайте обращение в поддержку и выберите тему безопасности. Коротко напишите, что вы обнаружили, какой части Ensemus это касается и как это безопасно увидеть. Не указывайте пароли, ключи и данные клиентов.',
    },
  'If you cannot sign in, write to {address}. Say only that you have a security concern, and ask for a secure way to send the details. Please do not publish them or any confidential data.':
    {
      uz: 'Tizimga kira olmasangiz, {address} manziliga yozing. Faqat xavfsizlikka oid muammo borligini ayting va tafsilotlarni yuboriş uçun xavfsiz yól sórang. Iltimos, tafsilotlarni va maxfiy ma’lumotlarni e’lon qilmang.',
      ru: 'Если вы не можете войти, напишите на {address}. Сообщите только, что речь о проблеме с безопасностью, и спросите, как безопасно передать подробности. Пожалуйста, не публикуйте их и любые конфиденциальные данные.',
    },
  'Whoever runs Ensemus for your company has not yet published an external security contact. If you cannot sign in, contact them the way you usually would and ask for a secure way to report it. Please do not publish the details or any confidential data.':
    {
      uz: 'Kompaniyangizda Ensemus’ni boşqaradigan mutaxassis xavfsizlik bóyiça aloqa manzilini hali e’lon qilmagan. Tizimga kira olmasangiz, unga odatdagi yól bilan murojaat qiling va xabarni xavfsiz yuboriş yólini sórang. Iltimos, tafsilotlarni va maxfiy ma’lumotlarni e’lon qilmang.',
      ru: 'Специалист, который обслуживает Ensemus в вашей компании, ещё не указал контакт для сообщений о безопасности. Если вы не можете войти, свяжитесь с ним обычным способом и спросите, как безопасно передать сообщение. Пожалуйста, не публикуйте подробности и любые конфиденциальные данные.',
    },
  'What happens next': { uz: 'Keyin nima bóladi', ru: 'Что будет дальше' },
  'The person responsible records your report privately, confirms they have it through the channel you agreed, judges how serious it is, and coordinates a fix and anything that needs to be announced. The public status page shows only approved service updates.':
    {
      uz: 'Mas’ul xodim xabaringizni yopiq tarzda qayd etadi, kelişilgan aloqa kanali orqali uni olganini tasdiqlaydi, muammo qançalik jiddiyligini baholaydi, uni bartaraf etişni va zarur e’lonlarni muvofiqlaştiradi. Xizmat holati sahifasida faqat tasdiqlangan xabarlar çiqadi.',
      ru: 'Ответственный сотрудник зафиксирует ваше сообщение в закрытом порядке, подтвердит получение по согласованному каналу, оценит серьёзность проблемы, организует её устранение и, если нужно, публичное сообщение. На странице состояния сервиса появляются только согласованные новости.',
    },
  'No response deadline or certification is claimed on this page.': {
    uz: 'Bu sahifada javob beriş muddati va’da qilinmaydi, sertifikat haqida ham aytilmaydi.',
    ru: 'На этой странице мы не обещаем срок ответа и не заявляем о наличии сертификатов.',
  },
  'Testing boundaries': { uz: 'Tekşiriş çegaralari', ru: 'Что нельзя делать при проверке' },
  'Do not access another organization’s data, disrupt the service, take secrets, or try anything with real consequences. Agree the limits of any test with whoever runs Ensemus for your company first.':
    {
      uz: 'Boşqa taşkilot ma’lumotlariga kirmang, xizmat işiga xalaqit bermang, maxfiy ma’lumotlarni olmang va real oqibatga olib keladigan işlarni qilmang. Har qanday tekşiriş çegaralarini avval kompaniyangizda Ensemus’ni boşqaradigan mutaxassis bilan kelişib oling.',
      ru: 'Не открывайте данные других организаций, не нарушайте работу сервиса, не забирайте секретные данные и не делайте ничего с реальными последствиями. Границы любой проверки заранее согласуйте со специалистом, который обслуживает Ensemus в вашей компании.',
    },
  'Safe harbor terms require legal review and have not been approved. This page does not grant testing authorization or promise legal protection.':
    {
      uz: 'Tekşiruvçilarni huquqiy himoya qiliş şartlari yuridik ekspertizadan ótişi kerak va hali tasdiqlanmagan. Bu sahifa tekşiriş ótkazişga ruxsat bermaydi va huquqiy himoyani va’da qilmaydi.',
      ru: 'Условия правовой защиты исследователей должны пройти юридическую проверку и пока не утверждены. Эта страница не даёт разрешения на проверку и не обещает правовой защиты.',
    },
  'AI model service': { uz: 'AI modeli xizmati', ru: 'Сервис модели ИИ' },
  'A connected service': { uz: 'Ulangan taşqi xizmat', ru: 'Подключённый сервис' },
  'Cause not confirmed yet': { uz: 'Sababi hali aniqlanmagan', ru: 'Причина пока не установлена' },
  Investigating: { uz: 'Sababi órganilmoqda', ru: 'Выясняем причину' },
  'Cause identified': { uz: 'Sababi aniqlandi', ru: 'Причина найдена' },
  Monitoring: { uz: 'Kuzatuvda', ru: 'Наблюдаем' },
  'critical severity': { uz: 'juda jiddiy', ru: 'критическая проблема' },
  'high severity': { uz: 'jiddiy', ru: 'серьёзная проблема' },
  'medium severity': { uz: 'órtaça jiddiy', ru: 'проблема средней серьёзности' },
  'No known problems right now': {
    uz: 'Hozir ma’lum muammolar yóq',
    ru: 'Сейчас известных проблем нет',
  },
  'A service Ensemus relies on is having problems': {
    uz: 'Ensemus foydalanadigan xizmatlardan birida muammo bor',
    ru: 'Неполадки у одного из сервисов, на которые опирается Ensemus',
  },
  'Ensemus is having problems': {
    uz: 'Ensemus işida muammo bor',
    ru: 'В работе Ensemus есть неполадки',
  },
  'We could not confirm the current status': {
    uz: 'Hozirgi holatni aniqlab bólmadi',
    ru: 'Не удалось узнать текущее состояние',
  },
  'Started {time}': { uz: 'Boşlangan vaqti: {time}', ru: 'Начало: {time}' },
  'Resolved {time}': { uz: 'Bartaraf etilgan vaqti: {time}', ru: 'Устранено: {time}' },
  'Problems we know about, and what is being done about them. When the cause is a service Ensemus relies on, this page says which.':
    {
      uz: 'Bizga ma’lum muammolar va ularni bartaraf etiş uçun nima qilinayotgani. Muammo Ensemus foydalanadigan boşqa xizmatda bólsa, qaysi biri ekani şu yerda kórsatiladi.',
      ru: 'Известные нам проблемы и то, что мы делаем для их устранения. Если причина в стороннем сервисе, на который опирается Ensemus, здесь будет указано, в каком.',
    },
  'We could not confirm the current status. Refresh this page to try again.': {
    uz: 'Hozirgi holatni aniqlab bólmadi. Qayta tekşiriş uçun sahifani yangilang.',
    ru: 'Не удалось узнать текущее состояние. Обновите страницу, чтобы проверить ещё раз.',
  },
  'This page lists the problems that have been published. It does not measure uptime or promise availability.':
    {
      uz: 'Bu sahifada e’lon qilingan muammolar keltiriladi. U xizmat qança vaqt uzluksiz işlaganini ólçamaydi va uzluksiz işlaşni va’da qilmaydi.',
      ru: 'Здесь перечислены опубликованные проблемы. Страница не измеряет время бесперебойной работы и не обещает её.',
    },
  'Recently resolved': { uz: 'Yaqinda bartaraf etilganlar', ru: 'Недавно устранено' },
  'Nothing has been resolved recently. Past problems appear here once fixed.': {
    uz: 'Yaqinda bartaraf etilgan muammolar yóq. Hal qilingan muammolar şu yerda kórinadi.',
    ru: 'За последнее время устранённых проблем нет. Решённые проблемы появятся здесь.',
  },
  'Status links': { uz: 'Holat sahifasi havolalari', ru: 'Ссылки страницы состояния' },
  'You won’t get these emails any more': {
    uz: 'Endi bunday xatlar kelmaydi',
    ru: 'Больше вы не будете получать такие письма',
  },
  'That didn’t work': { uz: 'Amal bajarilmadi', ru: 'Не получилось' },
  'We’ve stopped emailing you about {topic}. You can turn them back on from your notification settings in Ensemus.':
    {
      uz: 'Bu mavzudagi xatlar óçirildi: {topic}. Ularni Ensemus’dagi bildirişnoma sozlamalarida qayta yoqişingiz mumkin.',
      ru: 'Мы отключили письма на тему: {topic}. Снова включить их можно в настройках уведомлений в Ensemus.',
    },
  'The link may have run out. Choose what we email you from your notification settings in Ensemus instead.':
    {
      uz: 'Havola muddati tugagan bólişi mumkin. Qaysi xatlarni olişni Ensemus’dagi bildirişnoma sozlamalarida tanlang.',
      ru: 'Возможно, срок действия ссылки истёк. Выбрать, какие письма получать, можно в настройках уведомлений в Ensemus.',
    },
  'Your work with us': { uz: 'Siz uçun bajarayotgan işlarimiz', ru: 'Наша работа для вас' },
  'Not started': { uz: 'Boşlanmagan', ru: 'Ещё не начато' },
  'Waiting on something': { uz: 'Tósiq bor', ru: 'Есть препятствие' },
  'Hello, {name}': { uz: 'Assalomu alaykum, {name}', ru: 'Здравствуйте, {name}' },
  'This is the work we have shared with you. You can comment on it here; the person responsible will see it.':
    {
      uz: 'Bu yerda siz bilan ulaşilgan vazifalar kórinadi. Şu yerning ózida izoh qoldirişingiz mumkin, uni mas’ul xodim kóradi.',
      ru: 'Здесь собраны задачи, которыми мы с вами поделились. Вы можете оставить комментарий, и ответственный сотрудник его увидит.',
    },
  'Sent.': { uz: 'Yuborildi.', ru: 'Отправлено.' },
  'That could not be sent. Check the message and try again.': {
    uz: 'Yuborib bólmadi. Xabarni tekşirib, qayta urinib kóring.',
    ru: 'Не удалось отправить. Проверьте сообщение и попробуйте ещё раз.',
  },
  'Nothing is shared with you yet.': {
    uz: 'Hozirça siz bilan heç narsa ulaşilmagan.',
    ru: 'Пока вам ничего не открыли.',
  },
  '{status}, due {date}.': { uz: '{status}. Muddat: {date}.', ru: '{status}. Срок: {date}.' },
  '{status}.': { uz: '{status}.', ru: '{status}.' },
  Us: { uz: 'Biz', ru: 'Мы' },
  'Your comment': { uz: 'Izohingiz', ru: 'Ваш комментарий' },
  'Stop these emails': { uz: 'Bunday xatlarni olmaslik', ru: 'Не получать такие письма' },
  'Stop these emails?': {
    uz: 'Bunday xatlar kelmasinmi?',
    ru: 'Больше не присылать такие письма?',
  },
  'We’ll stop emailing you about {topic} for this company. You’ll still see everything in your Ensemus inbox, and you can turn emails back on whenever you like.':
    {
      uz: 'Bu kompaniya bóyiça şu mavzudagi xatlar kelmaydi: {topic}. Barçasi Ensemus’dagi “Xabarlar” bólimida qoladi, xatlarni istalgan vaqtda qayta yoqişingiz mumkin.',
      ru: 'По этой компании больше не будут приходить письма на тему: {topic}. Всё по-прежнему будет в разделе «Входящие» в Ensemus, а письма можно снова включить в любой момент.',
    },
  'Choose what we email you from your notification settings in Ensemus instead.': {
    uz: 'Qaysi xatlarni olişni Ensemus’dagi bildirişnoma sozlamalarida tanlang.',
    ru: 'Выбрать, какие письма получать, можно в настройках уведомлений в Ensemus.',
  },
  'problem:Resolved': { uz: 'Bartaraf etildi', ru: 'Устранено' },
  'Being restored': { uz: 'Tiklanmoqda', ru: 'Идёт восстановление' },
  'This organization is being restored': {
    uz: 'Taşkilot ma’lumotlari tiklanmoqda',
    ru: 'Данные организации восстанавливаются',
  },
  'Your administrator is restoring it from a backup, and it stays unavailable until that is finished. Try again later, or ask your administrator how it is going.':
    {
      uz: 'Administrator ma’lumotlarni zaxira nusxasidan tiklamoqda. Bu iş tugaguniça taşkilot sahifalari oçilmaydi. Keyinroq urinib kóring yoki qançalik davom etişini administratordan sórang.',
      ru: 'Администратор восстанавливает данные из резервной копии. Пока он не закончит, страницы организации недоступны. Попробуйте позже или узнайте у администратора, как идёт восстановление.',
    },
};
