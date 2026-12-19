// The decisions inbox, and what each thing to decide says it would do.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const DECISIONS: Phrases = {
  'Review this work': { uz: 'Vazifani tekşiriş', ru: 'Проверить задачу' },
  'Send an email': { uz: 'Xat yuboriş', ru: 'Отправить письмо' },
  'Send an email from Gmail': { uz: 'Gmail’dan xat yuboriş', ru: 'Отправить письмо из Gmail' },
  'Save a draft in Gmail': { uz: 'Gmail’da qoralama saqlaş', ru: 'Сохранить черновик в Gmail' },
  'Send an email from Outlook': {
    uz: 'Outlook’dan xat yuboriş',
    ru: 'Отправить письмо из Outlook',
  },
  'Save a draft in Outlook': {
    uz: 'Outlook’da qoralama saqlaş',
    ru: 'Сохранить черновик в Outlook',
  },
  'Create a calendar event': { uz: 'Taqvimda tadbir yaratiş', ru: 'Создать событие в календаре' },
  'Change a calendar event': {
    uz: 'Taqvimdagi tadbirni ózgartiriş',
    ru: 'Изменить событие в календаре',
  },
  'Create a file in Google Drive': {
    uz: 'Google Drive’da fayl yaratiş',
    ru: 'Создать файл в Google Drive',
  },
  'Create a file in OneDrive': { uz: 'OneDrive’da fayl yaratiş', ru: 'Создать файл в OneDrive' },
  'Edit a Google document': { uz: 'Google hujjatini tahrirlaş', ru: 'Изменить документ Google' },
  'Write cells in a Google sheet': {
    uz: 'Google jadvalidagi kataklarni tóldiriş',
    ru: 'Заполнить ячейки в таблице Google',
  },
  'Write cells in an Excel workbook': {
    uz: 'Excel faylidagi kataklarni tóldiriş',
    ru: 'Заполнить ячейки в книге Excel',
  },
  'Post a message in a Teams channel': {
    uz: 'Teams kanaliga xabar joylaş',
    ru: 'Опубликовать сообщение в канале Teams',
  },
  'search indexing': { uz: 'ma’lumotlarni qidiruvga tayyorlaş', ru: 'подготовка данных к поиску' },
  'ordering search results': {
    uz: 'qidiruv natijalarini saralaş',
    ru: 'упорядочивание результатов поиска',
  },
  'answering questions': { uz: 'savollarga javob beriş', ru: 'ответы на вопросы' },
  'indexing documents': {
    uz: 'hujjatlarni qidiruvga tayyorlaş',
    ru: 'подготовка документов к поиску',
  },
  'searching by meaning': { uz: 'ma’no bóyiça qidiruv', ru: 'поиск по смыслу' },
  'finding evidence for assistants': {
    uz: 'yordamçilar uçun ma’lumot topiş',
    ru: 'подбор материалов для ассистентов',
  },
  'company knowledge': { uz: 'bilimlar bazasi', ru: 'база знаний' },
  'Support asks to look at something in your company': {
    uz: 'Yordam xizmati kompaniyangiz ma’lumotlarini kórişga ruxsat sóramoqda',
    ru: 'Служба поддержки просит доступ к данным вашей компании',
  },
  'A model for {use}': { uz: 'AI modeli. Vazifasi: {use}', ru: 'Модель ИИ. Назначение: {use}' },
  'A company fact': { uz: 'Kompaniya haqidagi fakt', ru: 'Факт о компании' },
  'An unnamed draft': { uz: 'Nomsiz qoralama', ru: 'Черновик без названия' },
  'A piece of work': { uz: 'Vazifa', ru: 'Задача' },
  'A proposed action': { uz: 'Taklif qilingan amal', ru: 'Предложенное действие' },
  'Review a workflow before it is published': {
    uz: 'Jarayonni e’lon qilişdan oldin tekşiriş',
    ru: 'Проверить процесс перед публикацией',
  },
  'Review an assistant before it is published': {
    uz: 'Yordamçini e’lon qilişdan oldin tekşiriş',
    ru: 'Проверить ассистента перед публикацией',
  },
  'Decide what a department pack may do': {
    uz: 'Bólim uçun tayyor yeçimga beriladigan ruxsatlarni belgilaş',
    ru: 'Определить, что разрешено готовому решению для отдела',
  },
  'Check a fact someone questioned': {
    uz: 'Şubha bildirilgan faktni tekşiriş',
    ru: 'Проверить факт, в котором усомнились',
  },
  'Check a fact before it is trusted': {
    uz: 'Faktni tasdiqlaşdan oldin tekşiriş',
    ru: 'Проверить факт, прежде чем на него полагаться',
  },
  'Let this model be used for {use}': {
    uz: 'AI modelidan foydalanişga ruxsat beriş: {use}',
    ru: 'Разрешить использовать модель ИИ: {use}',
  },
  'Agree or refuse. They asked for {minutes} minutes': {
    uz: 'Ruxsat bering yoki rad eting. Sóralgan vaqt: {minutes} daqiqa',
    ru: 'Разрешите или отклоните. Запрошенное время: {minutes} мин.',
  },
  'a few': { uz: 'bir neça', ru: 'несколько' },
  'Asked by Ensemus support': {
    uz: 'Ensemus yordam xizmati sórovi',
    ru: 'Запрос службы поддержки Ensemus',
  },
  'Proposed by an assistant': { uz: 'Yordamçi taklifi', ru: 'Предложение ассистента' },
  'Asked by Ensemus, as part of the plan': {
    uz: 'Reja bóyiça Ensemus sórovi',
    ru: 'Запрос Ensemus по плану',
  },
  'someone no longer here': { uz: 'sobiq xodim', ru: 'бывший сотрудник' },
  'Proposed by {who}': { uz: 'Kim taklif qildi: {who}', ru: 'Кто предложил: {who}' },
  'Tested by {who}': { uz: 'Kim sinab kórdi: {who}', ru: 'Кто проверил: {who}' },
  'An assistant asked, for {who}': {
    uz: 'Yordamçi sórovi, kim nomidan: {who}',
    ru: 'Запрос ассистента, от чьего имени: {who}',
  },
  'Asked by {who}': { uz: 'Kim sóradi: {who}', ru: 'Кто запросил: {who}' },
  'Approved and published': {
    uz: 'Tasdiqlangan va e’lon qilingan',
    ru: 'Согласовано и опубликовано',
  },
  'Partly allowed': { uz: 'Qisman ruxsat berilgan', ru: 'Разрешено частично' },
  Confirmed: { uz: 'Tasdiqlangan', ru: 'Подтверждено' },
  'Turned down': { uz: 'Rad etilgan', ru: 'Отклонено' },
  'Questioned again': { uz: 'Yana şubha bildirilgan', ru: 'Снова под сомнением' },
  'Replaced since': { uz: 'Keyinroq yangisi bilan almaştirilgan', ru: 'Позже заменено новым' },
  'Approved, then ended': {
    uz: 'Tasdiqlangan, keyin bekor qilingan',
    ru: 'Согласовано, затем отозвано',
  },
  'Ran out of time': { uz: 'Vaqti tugagan', ru: 'Время истекло' },
  'Closed without a decision': { uz: 'Qarorsiz yopilgan', ru: 'Закрыто без решения' },
  Settled: { uz: 'Hal qilingan', ru: 'Решено' },
  '{words} by {who}': { uz: '{words}. Kim qaror qildi: {who}', ru: '{words}. Кто решил: {who}' },
  'by:you': { uz: 'siz', ru: 'вы' },
  'all of them members here': { uz: 'faqat taşkilotingizdan', ru: 'только из вашей организации' },
  'not a member here': { uz: 'taşkilotingizdan emas', ru: 'не из вашей организации' },
  'none of them members here': {
    uz: 'heç biri taşkilotingizdan emas',
    ru: 'все не из вашей организации',
  },
  '{outside} of them not members here': {
    uz: 'şundan taşkilotingizdan bólmaganlari: {outside}',
    ru: 'из них не из вашей организации: {outside}',
  },
  Through: { uz: 'Qaysi ulaniş orqali', ru: 'Через какое подключение' },
  'A connection you cannot see. Deny it if you are not sure.': {
    uz: 'Bu ulanişni kórişga ruxsatingiz yóq. Işonçingiz komil bólmasa, sórovni rad eting.',
    ru: 'У вас нет доступа к этому подключению. Если не уверены, отклоните запрос.',
  },
  'An unknown provider': { uz: 'Noma’lum xizmat', ru: 'Неизвестный сервис' },
  'the organization’s connection': { uz: 'taşkilot ulanişi', ru: 'подключение организации' },
  '{name}’s own account': { uz: 'şaxsiy hisob: {name}', ru: 'личный аккаунт: {name}' },
  '{provider}, {whose}, named “{name}”': {
    uz: '{provider}, {whose}. Ulaniş nomi: “{name}”',
    ru: '{provider}, {whose}. Название подключения: «{name}»',
  },
  'the connected account’s': { uz: 'ulangan hisobniki', ru: 'подключённого аккаунта' },
  '{name}’s': { uz: '{name}', ru: '{name}' },
  '{instant}, in the event’s current time zone': {
    uz: '{instant}, tadbirning hozirgi vaqt mintaqasi bóyiça',
    ru: '{instant}, в текущем часовом поясе события',
  },
  '{instant} ({zone}, a time zone this server does not know)': {
    uz: '{instant} ({zone}, noma’lum vaqt mintaqasi)',
    ru: '{instant} ({zone}, неизвестный часовой пояс)',
  },
  'Everyone invited is told by the provider': {
    uz: 'Barça taklif qilinganlarga xizmatning ózi xabar yuboradi',
    ru: 'Сервис уведомит всех приглашённых',
  },
  'Only guests who do not use Google Calendar are told': {
    uz: 'Faqat Google Calendar’dan foydalanmaydigan mehmonlarga xabar yuboriladi',
    ru: 'Уведомления получат только гости, которые не пользуются Google Calendar',
  },
  'Nobody is told': {
    uz: 'Heç kimga xabar yuborilmaydi',
    ru: 'Уведомления никому не отправляются',
  },
  'Their main calendar': { uz: 'Asosiy taqvim', ru: 'Основной календарь' },
  'Calendar {calendarId}': { uz: 'Taqvim: {calendarId}', ru: 'Календарь: {calendarId}' },
  '(left as it is)': { uz: '(ózgarişsiz qoladi)', ru: '(без изменений)' },
  '{words}… (cut here, not in the change)': {
    uz: '{words}… (faqat şu sahifada qisqartirilgan, jadvalga tóliq yoziladi)',
    ru: '{words}… (сокращено только на этой странице, в таблицу запишется целиком)',
  },
  Formulas: { uz: 'Formulalar', ru: 'Формулы' },
  '{count} cells start with =, +, - or @, so the sheet will read them as a formula and work them out. A formula can calculate, look things up, or show something other than what is written here. Check each one.':
    {
      uz: '{count} ta katak =, +, - yoki @ bilan boşlanadi, jadval ularni formula deb qabul qilib, hisoblaydi. Formula hisob-kitob qilişi, boşqa joydan ma’lumot olişi yoki bu yerda yozilganidan boşqa natija kórsatişi mumkin. Har birini tekşiring.',
      ru: {
        one: '{count} ячейка начинается с =, +, - или @, поэтому таблица воспримет её как формулу и вычислит. Формула может выполнить расчёт, взять данные из другого места или показать не то, что написано здесь. Проверьте каждую такую ячейку.',
        few: '{count} ячейки начинаются с =, +, - или @, поэтому таблица воспримет их как формулы и вычислит. Формула может выполнить расчёт, взять данные из другого места или показать не то, что написано здесь. Проверьте каждую такую ячейку.',
        many: '{count} ячеек начинаются с =, +, - или @, поэтому таблица воспримет их как формулы и вычислит. Формула может выполнить расчёт, взять данные из другого места или показать не то, что написано здесь. Проверьте каждую такую ячейку.',
      },
    },
  '{count} cells start with =, +, - or @, so the workbook will read them as a formula and work them out. A formula can calculate, look things up, or show something other than what is written here. Check each one.':
    {
      uz: '{count} ta katak =, +, - yoki @ bilan boşlanadi, Excel ularni formula deb qabul qilib, hisoblaydi. Formula hisob-kitob qilişi, boşqa joydan ma’lumot olişi yoki bu yerda yozilganidan boşqa natija kórsatişi mumkin. Har birini tekşiring.',
      ru: {
        one: '{count} ячейка начинается с =, +, - или @, поэтому Excel воспримет её как формулу и вычислит. Формула может выполнить расчёт, взять данные из другого места или показать не то, что написано здесь. Проверьте каждую такую ячейку.',
        few: '{count} ячейки начинаются с =, +, - или @, поэтому Excel воспримет их как формулы и вычислит. Формула может выполнить расчёт, взять данные из другого места или показать не то, что написано здесь. Проверьте каждую такую ячейку.',
        many: '{count} ячеек начинаются с =, +, - или @, поэтому Excel воспримет их как формулы и вычислит. Формула может выполнить расчёт, взять данные из другого места или показать не то, что написано здесь. Проверьте каждую такую ячейку.',
      },
    },
  '{count} cells start with =, +, - or @. They are stored as text, exactly as written, but anyone who edits such a cell later may turn it into a formula.':
    {
      uz: '{count} ta katak =, +, - yoki @ bilan boşlanadi. Ular matn sifatida, yozilganidek saqlanadi, lekin keyinroq kimdir bunday katakni tahrirlasa, u formulaga aylanib qolişi mumkin.',
      ru: {
        one: '{count} ячейка начинается с =, +, - или @. Она сохранится как текст, ровно как написано, но если позже кто-нибудь изменит такую ячейку, она может превратиться в формулу.',
        few: '{count} ячейки начинаются с =, +, - или @. Они сохранятся как текст, ровно как написано, но если позже кто-нибудь изменит такую ячейку, она может превратиться в формулу.',
        many: '{count} ячеек начинаются с =, +, - или @. Они сохранятся как текст, ровно как написано, но если позже кто-нибудь изменит такую ячейку, она может превратиться в формулу.',
      },
    },
  'Read as typed': { uz: 'Qólda kiritilgandek qabul qilinadi', ru: 'Как при вводе вручную' },
  'Every value is read as if a person typed it, so anything that looks like a formula, a number or a date is worked out by the sheet rather than stored as written.':
    {
      uz: 'Jadval har bir qiymatni qólda kiritilgandek qabul qiladi: formula, son yoki sanaga óxşagan qiymatlar yozilganidek saqlanmaydi, jadval ularni ózi hisoblaydi yoki ózgartiradi.',
      ru: 'Таблица воспримет каждое значение так, будто его ввели вручную: всё, что похоже на формулу, число или дату, она вычислит или преобразует, а не сохранит ровно как написано.',
    },
  'This sends an email to {people}, {members}, and it cannot be recalled.': {
    uz: 'Xat yuboriladi va uni qaytarib olib bólmaydi. Oluvçilar: {people}, {members}.',
    ru: 'Письмо будет отправлено, и отозвать его будет нельзя. Получатели: {people}, {members}.',
  },
  'This saves a draft in {owner} mailbox, addressed to {people}, {members}. Nobody receives it until someone sends it.':
    {
      uz: 'Xat qoralamasi poçta qutisida saqlanadi. Kimning qutisi: {owner}. Oluvçilar: {people}, {members}. Kimdir qoralamani yubormaguniça, xat heç kimga bormaydi.',
      ru: 'Черновик письма сохранится в почтовом ящике. Чей ящик: {owner}. Получатели: {people}, {members}. Никто не получит письмо, пока черновик не отправят.',
    },
  'The exact email that would go': {
    uz: 'Yuboriladigan xat',
    ru: 'Письмо, которое будет отправлено',
  },
  'The exact draft that would be saved': {
    uz: 'Saqlanadigan qoralama',
    ru: 'Черновик, который будет сохранён',
  },
  Copied: { uz: 'Nusxa', ru: 'Копия' },
  'Copied without the others seeing': { uz: 'Yaşirin nusxa', ru: 'Скрытая копия' },
  Answers: { uz: 'Qaysi xatga javob', ru: 'Ответ на письмо' },
  'The message with ID {id}, in its conversation': {
    uz: 'Xat kodi: {id}. Javob óşa yozişma içida yuboriladi',
    ru: 'Код письма: {id}. Ответ уйдёт в ту же переписку',
  },
  Text: { uz: 'Matn', ru: 'Текст' },
  'The exact event that would be created': {
    uz: 'Yaratiladigan tadbir',
    ru: 'Событие, которое будет создано',
  },
  'This adds an event to a calendar, with nobody invited.': {
    uz: 'Taqvimga tadbir qóşiladi, heç kim taklif qilinmaydi.',
    ru: 'В календарь будет добавлено событие без приглашённых.',
  },
  'This adds an event and invites {people}, {members}. {told}.': {
    uz: 'Taqvimga tadbir qóşiladi. Taklif qilinadiganlar: {people}, {members}. {told}.',
    ru: 'В календарь будет добавлено событие. Приглашённые: {people}, {members}. {told}.',
  },
  Calendar: { uz: 'Taqvim', ru: 'Календарь' },
  Starts: { uz: 'Boşlaniş vaqti', ru: 'Начало' },
  Ends: { uz: 'Tugaş vaqti', ru: 'Окончание' },
  'Time zone': { uz: 'Vaqt mintaqasi', ru: 'Часовой пояс' },
  Where: { uz: 'Joyi', ru: 'Место' },
  Invited: { uz: 'Taklif qilinganlar', ru: 'Приглашённые' },
  Nobody: { uz: 'Heç kim', ru: 'Никто' },
  'Who is told': { uz: 'Kimga xabar yuboriladi', ru: 'Кто получит уведомление' },
  Description: { uz: 'Tavsif', ru: 'Описание' },
  'The exact change to an event': { uz: 'Tadbirga kiritiladigan ózgariş', ru: 'Изменение события' },
  'This changes an existing event. Only the fields below change. {told}.': {
    uz: 'Mavjud tadbir ózgaradi. Faqat quyidagi maydonlar yangilanadi. {told}.',
    ru: 'Будет изменено существующее событие, и только в полях, указанных ниже. {told}.',
  },
  Event: { uz: 'Tadbir', ru: 'Событие' },
  'New title': { uz: 'Yangi nomi', ru: 'Новое название' },
  'New start': { uz: 'Yangi boşlaniş vaqti', ru: 'Новое начало' },
  'New end': { uz: 'Yangi tugaş vaqti', ru: 'Новое окончание' },
  'New time zone': { uz: 'Yangi vaqt mintaqasi', ru: 'Новый часовой пояс' },
  'New place': { uz: 'Yangi joyi', ru: 'Новое место' },
  'Invited from now on, and only these': {
    uz: 'Taklif qilinganlarning yangi tóliq róyxati',
    ru: 'Новый полный список приглашённых',
  },
  'Invited from now on': {
    uz: 'Taklif qilinganlarning yangi róyxati',
    ru: 'Новый список приглашённых',
  },
  'Nobody: everyone invited is removed': {
    uz: 'Heç kim: avval taklif qilinganlarning hammasi róyxatdan çiqariladi',
    ru: 'Никого: все приглашённые будут убраны из списка',
  },
  'New description': { uz: 'Yangi tavsif', ru: 'Новое описание' },
  'The top folder': { uz: 'Asosiy jild', ru: 'Корневая папка' },
  '“{name}”, the folder with ID {id}': {
    uz: '“{name}”, jild kodi: {id}',
    ru: '«{name}», код папки: {id}',
  },
  'The folder with ID {id}, a folder not known here': {
    uz: 'Ensemus’ga noma’lum jild, kodi: {id}',
    ru: 'Папка, неизвестная Ensemus, код: {id}',
  },
  'The exact file that would be created': {
    uz: 'Yaratiladigan fayl',
    ru: 'Файл, который будет создан',
  },
  'This creates a new file in {owner} files. It replaces nothing.': {
    uz: 'Yangi fayl yaratiladi, mavjud fayllar ózgarmaydi. Kimning fayllari orasida: {owner}.',
    ru: 'Будет создан новый файл, существующие файлы не изменятся. Среди чьих файлов: {owner}.',
  },
  'File name': { uz: 'Fayl nomi', ru: 'Имя файла' },
  Kind: { uz: 'Fayl turi', ru: 'Тип файла' },
  Size: { uz: 'Hajmi', ru: 'Размер' },
  '{number} bytes': {
    uz: '{number} bayt',
    ru: { one: '{number} байт', few: '{number} байта', many: '{number} байт' },
  },
  Drive: { uz: 'Disk', ru: 'Диск' },
  Folder: { uz: 'Jild', ru: 'Папка' },
  Contents: { uz: 'Fayl mazmuni', ru: 'Содержимое' },
  'The exact edit to a document': {
    uz: 'Hujjatga kiritiladigan ózgarişlar',
    ru: 'Правки в документе',
  },
  'This makes {count} changes to a document, in this order. Google refuses it if the document has changed since revision {revision}.':
    {
      uz: 'Hujjatga quyidagi tartibda {count} ta ózgariş kiritiladi. Hujjat {revision} versiyasidan keyin ózgargan bólsa, Google ularni qabul qilmaydi.',
      ru: {
        one: 'В документ будет внесено {count} изменение. Если после версии {revision} документ меняли, Google его не примет.',
        few: 'В документ будут внесены {count} изменения в указанном порядке. Если после версии {revision} документ меняли, Google их не примет.',
        many: 'В документ будет внесено {count} изменений в указанном порядке. Если после версии {revision} документ меняли, Google их не примет.',
      },
    },
  Document: { uz: 'Hujjat', ru: 'Документ' },
  'Only if the document is still at revision': {
    uz: 'Faqat hujjat şu versiyada bólsa',
    ru: 'Только если текущая версия документа',
  },
  'Change {step}: insert at position {index}': {
    uz: '{step}-ózgariş: {index}-óringa matn qóşiş',
    ru: 'Изменение {step}: вставить в позицию {index}',
  },
  'Change {step}: delete': { uz: '{step}-ózgariş: óçiriş', ru: 'Изменение {step}: удалить' },
  'Positions {start} up to {end}': {
    uz: '{start}-órindan {end}-óringaça',
    ru: 'С позиции {start} до {end}',
  },
  'Change {step}: replace every “{find}”, matching case, with': {
    uz: '{step}-ózgariş: barça “{find}” órniga qóyiladi (katta-kiçik harflar farqlanadi)',
    ru: 'Изменение {step}: заменить все «{find}» (с учётом регистра) на',
  },
  'Change {step}: replace every “{find}” with': {
    uz: '{step}-ózgariş: barça “{find}” órniga qóyiladi',
    ru: 'Изменение {step}: заменить все «{find}» на',
  },
  '(nothing: each is deleted)': {
    uz: '(heç narsa: topilganlarning hammasi óçiriladi)',
    ru: '(ничего: все найденные будут удалены)',
  },
  'The exact cells that would change': {
    uz: 'Ózgaradigan kataklar',
    ru: 'Ячейки, которые изменятся',
  },
  'This writes {count} rows of a spreadsheet, replacing what is there.': {
    uz: 'Jadvalga {count} ta qator yoziladi, u yerdagi avvalgi ma’lumot óçib ketadi.',
    ru: {
      one: 'В таблицу будет записана {count} строка, прежние данные на её месте не сохранятся.',
      few: 'В таблицу будут записаны {count} строки, прежние данные на их месте не сохранятся.',
      many: 'В таблицу будет записано {count} строк, прежние данные на их месте не сохранятся.',
    },
  },
  Spreadsheet: { uz: 'Jadval', ru: 'Таблица' },
  Range: { uz: 'Kataklar oraliǵi', ru: 'Диапазон' },
  'Exactly as written, nothing worked out': {
    uz: 'Aynan kórsatilganidek, heç narsa hisoblanmaydi',
    ru: 'Ровно как написано, без вычислений',
  },
  'As if a person typed it, so formulas and dates are worked out': {
    uz: 'Qólda kiritilgandek: formula va sanalar hisoblanadi',
    ru: 'Как при вводе вручную: формулы вычисляются, даты распознаются',
  },
  Values: { uz: 'Qiymatlar', ru: 'Значения' },
  'This writes {count} rows of a workbook, replacing what is there.': {
    uz: 'Excel fayliga {count} ta qator yoziladi, u yerdagi avvalgi ma’lumot óçib ketadi.',
    ru: {
      one: 'В книгу Excel будет записана {count} строка, прежние данные на её месте не сохранятся.',
      few: 'В книгу Excel будут записаны {count} строки, прежние данные на их месте не сохранятся.',
      many: 'В книгу Excel будет записано {count} строк, прежние данные на их месте не сохранятся.',
    },
  },
  Workbook: { uz: 'Excel fayli', ru: 'Книга Excel' },
  Worksheet: { uz: 'Varaq', ru: 'Лист' },
  'The exact message that would be posted': {
    uz: 'Kanalga joylanadigan xabar',
    ru: 'Сообщение, которое будет опубликовано',
  },
  'This posts a message to a Teams channel, where everyone in the channel can read it, and it cannot be taken back.':
    {
      uz: 'Xabar Teams kanaliga joylanadi. Uni kanaldagi hamma óqiy oladi, qaytarib olib bólmaydi.',
      ru: 'Сообщение появится в канале Teams. Его смогут прочитать все в канале, а отозвать его будет нельзя.',
    },
  Team: { uz: 'Jamoa', ru: 'Команда' },
  Channel: { uz: 'Kanal', ru: 'Канал' },
  Nothing: { uz: 'Heç narsa', ru: 'Ничего' },
  Yes: { uz: 'Ha', ru: 'Да' },
  No: { uz: 'Yóq', ru: 'Нет' },
  'A connection that is no longer there': {
    uz: 'ulaniş óçirilgan',
    ru: 'этого подключения больше нет',
  },
  'What it would ask the connected system to do': {
    uz: 'Ulangan tizimga yuboriladigan topşiriq',
    ru: 'Что будет поручено подключённой системе',
  },
  'This changes something in {server}, and Ensemus cannot take it back. An administrator reviewed this tool, but only that system knows exactly what it does with what is sent.':
    {
      uz: 'Ulangan tizimdagi ma’lumotlar ózgaradi: {server}. Ensemus buni bekor qila olmaydi. Administrator bu amalni tekşirgan, lekin yuborilgan ma’lumot bilan aynan nima qilinişi faqat óşa tizimning óziga ma’lum.',
      ru: 'Изменятся данные в подключённой системе: {server}. Ensemus не сможет это отменить. Администратор проверил это действие, но что именно произойдёт с отправленными данными, известно только самой системе.',
    },
  'Connected system': { uz: 'Ulangan tizim', ru: 'Подключённая система' },
  'Its name for this action': {
    uz: 'Bu amalning óşa tizimdagi nomi',
    ru: 'Название действия в этой системе',
  },
  'What is sent': { uz: 'Nima yuboriladi', ru: 'Что отправляется' },
  'Nothing more': { uz: 'Qóşimça ma’lumot yuborilmaydi', ru: 'Дополнительных данных нет' },
  'More than fits here': { uz: 'Hammasi siǵmadi', ru: 'Показано не всё' },
  '{left} more values are in the technical details below, and approving covers all of them.': {
    uz: 'Quyidagi texnik ma’lumotlarda yana {left} ta qiymat bor. Tasdiqlasangiz, ularning hammasini tasdiqlagan bólasiz.',
    ru: 'В технических сведениях ниже есть и другие значения, всего их: {left}. Согласуя запрос, вы согласуете и их.',
  },
  'Decide by {when}': { uz: 'Qaror muddati: {when}', ru: 'Решить до {when}' },
  'Since {when}': { uz: 'Sóralgan vaqti: {when}', ru: 'Ожидает с {when}' },
  'Reason: {reason}': { uz: 'Sababi: {reason}', ru: 'Причина: {reason}' },
  'Every decision your team, assistants and workflows need from you, in one place. The ones with a deadline come first.':
    {
      uz: 'Jamoangiz, yordamçilar va jarayonlar sizdan kutayotgan barça qarorlar şu yerda. Avval muddati borlari kórsatiladi.',
      ru: 'Здесь собраны все решения, которых ждут от вас коллеги, ассистенты и процессы. Сначала показаны те, у которых есть срок.',
    },
  Decided: { uz: 'Qaror qilingan', ru: 'Решение принято' },
  'What you decided and what you asked for, with who settled it, when and why.': {
    uz: 'Siz qabul qilgan qarorlar va sórovlaringizga berilgan javoblar: kim, qaçon va nima sababdan qaror qilgani.',
    ru: 'Ваши решения и ответы на ваши запросы: кто принял решение, когда и почему.',
  },
  'Nothing decided yet': { uz: 'Hozirça qarorlar yóq', ru: 'Решений пока нет' },
  'See what is waiting': { uz: 'Kutayotgan sórovlarni kóriş', ru: 'Посмотреть, что ждёт решения' },
  'Once you decide something, or someone decides something you asked for, it is kept here.': {
    uz: 'Siz qabul qilgan qarorlar va sórovlaringizga berilgan javoblar şu yerda saqlanadi.',
    ru: 'Здесь сохраняются ваши решения и ответы на ваши запросы.',
  },
  'These are the most recent. Older decisions are kept on the work, draft or record they were about.':
    {
      uz: 'Bu yerda eng sónggi qarorlar kórsatilgan. Avvalgilarini tegişli vazifa, qoralama yoki yozuv sahifasida kóriş mumkin.',
      ru: 'Здесь показаны последние решения. Более ранние можно посмотреть на странице задачи, черновика или записи, к которым они относятся.',
    },
  'Nothing to decide right now': {
    uz: 'Hozir sizdan qaror kutilmayapti',
    ru: 'Сейчас решать нечего',
  },
  'Go to your work': { uz: 'Vazifalarga ótiş', ru: 'Перейти к задачам' },
  'No approvals are waiting for you. When someone asks you to review their work, or an assistant asks before it sends or changes something, it appears here with exactly what would change.':
    {
      uz: 'Sizni kutayotgan tasdiq sórovlari yóq. Hamkasbingiz vazifani tekşirişni sóraganda yoki yordamçi biror narsani yuboriş yoki ózgartirişdan oldin ruxsat sóraganda, sórov şu yerda paydo bóladi va unda aynan nima ózgarişi kórsatiladi.',
      ru: 'Запросов на согласование для вас нет. Когда коллега попросит проверить задачу или ассистент запросит разрешение что-то отправить или изменить, запрос появится здесь с точным описанием изменений.',
    },
  'There are more than can be shown at once. Each one you decide brings the next one up.': {
    uz: 'Sórovlar bir sahifaga siǵmadi. Har bir qaroringizdan keyin navbatdagisi paydo bóladi.',
    ru: 'Запросов больше, чем помещается на странице. После каждого решения появится следующий.',
  },
  'Change something in a connected system': {
    uz: 'Ulangan tizimdagi ma’lumotlarni ózgartiriş',
    ru: 'Изменить данные в подключённой системе',
  },
  'The assistant has been working with sensitive information, so check that none of it should stay inside.':
    {
      uz: 'Yordamçi maxfiy ma’lumotlar bilan işlagan. Taşkilotdan taşqariga çiqmasligi kerak bólgan narsa yóqligini tekşiring.',
      ru: 'Ассистент работал с конфиденциальной информацией. Проверьте, нет ли здесь того, что не должно выйти за пределы организации.',
    },
  'This changes something outside Ensemus, and it cannot be taken back.': {
    uz: 'Taşqi tizimdagi ma’lumotlar ózgaradi, buni bekor qilib bólmaydi.',
    ru: 'Изменятся данные во внешней системе, и отменить это будет нельзя.',
  },
  'This sends an email to {count} people outside Ensemus, and it cannot be recalled.': {
    uz: 'Xat Ensemus’dan taşqariga, {count} kişiga yuboriladi va uni qaytarib olib bólmaydi.',
    ru: {
      one: 'Письмо уйдёт за пределы Ensemus, его получит {count} человек. Отозвать его будет нельзя.',
      few: 'Письмо уйдёт за пределы Ensemus, его получат {count} человека. Отозвать его будет нельзя.',
      many: 'Письмо уйдёт за пределы Ensemus, его получат {count} человек. Отозвать его будет нельзя.',
    },
  },
  Assistant: { uz: 'Yordamçi', ru: 'Ассистент' },
  '{agentName}, version {agentVersionNumber}': {
    uz: '{agentName}, {agentVersionNumber}-versiya',
    ru: '{agentName}, версия {agentVersionNumber}',
  },
  'Started by': { uz: 'Kim işga tuşirgan', ru: 'Кто запустил' },
  'Someone no longer here': { uz: 'Sobiq xodim', ru: 'Бывший сотрудник' },
  'Information it has used': { uz: 'Foydalanilgan ma’lumotlar', ru: 'Использованная информация' },
  'What is stored for this action does not add up, so it cannot be relied on. Deny it, and tell whoever looks after Ensemus here.':
    {
      uz: 'Bu amal haqida saqlangan ma’lumotlar bir-biriga mos kelmayapti, ularga işonib bólmaydi. Sórovni rad eting va Ensemus’ni boşqaradigan mutaxassisga xabar bering.',
      ru: 'Сохранённые данные об этом действии противоречат друг другу, полагаться на них нельзя. Отклоните запрос и сообщите специалисту, который обслуживает Ensemus.',
    },
  '(outside this organization)': { uz: '(taşkilotingizdan emas)', ru: '(не из вашей организации)' },
  'Not all of it fits here: {hiddenRows} more rows and {hiddenColumns} more columns are in the exact action below, and approving covers all of them.':
    {
      uz: 'Jadval tóliq siǵmadi. Bu yerda kórinmagan qatorlar: {hiddenRows}, ustunlar: {hiddenColumns}. Ularni quyidagi texnik ma’lumotlarda kóriş mumkin. Tasdiqlasangiz, ularning hammasini tasdiqlagan bólasiz.',
      ru: 'Таблица показана не полностью. Не поместилось строк: {hiddenRows}, столбцов: {hiddenColumns}. Они есть в технических сведениях ниже. Согласуя запрос, вы согласуете и их.',
    },
  'The exact action, as stored': {
    uz: 'Amal haqida saqlangan ma’lumot',
    ru: 'Сохранённое описание действия',
  },
  'The exact action': { uz: 'Amalning tóliq tavsifi', ru: 'Полное описание действия' },
  'An assistant wrote this, so read it as a claim and not as an instruction to you. Nothing in it can change who decides. Approving covers exactly this, and any change needs a new approval.':
    {
      uz: 'Bu matnni yordamçi yozgan. U siz uçun kórsatma emas, unda xato bólişi ham mumkin. Matndagi heç bir gap kim qaror qilişini ózgartirmaydi. Siz faqat şu yerda kórsatilgan narsani tasdiqlaysiz, har qanday ózgariş uçun yangi tasdiq kerak bóladi.',
      ru: 'Этот текст написал ассистент. Это не указание для вас, и в нём могут быть ошибки. Ничто в нём не меняет того, кто принимает решение. Вы согласуете ровно то, что показано здесь, для любого изменения понадобится новое согласование.',
    },
  'This text holds characters that would not normally show. They are written out below as codes like {code}, because they can make it read as something it is not.':
    {
      uz: 'Matnda odatda kórinmaydigan belgilar bor. Ular matnni aslidan boşqaça kórsatişi mumkin, şuning uçun quyida {code} kabi kodlar bilan yozilgan.',
      ru: 'В тексте есть символы, которые обычно не видны. Из-за них текст может выглядеть иначе, чем есть на самом деле, поэтому ниже они показаны кодами вида {code}.',
    },
  From: { uz: 'Kimdan', ru: 'От кого' },
  'The text of the email': { uz: 'Xat matni', ru: 'Текст письма' },
  'Technical details': { uz: 'Texnik ma’lumotlar', ru: 'Технические сведения' },
  'Tool {toolId}, version {toolVersion}. Fingerprint of this action:': {
    uz: 'Amal turi: {toolId}, {toolVersion}-versiya. Amalning nazorat kodi:',
    ru: 'Тип действия: {toolId}, версия {toolVersion}. Контрольный код действия:',
  },
  Approval: { uz: 'Tasdiq sórovi', ru: 'Запрос на согласование' },
  'Review this work and decide whether it is acceptable': {
    uz: 'Vazifani tekşiriş va uni qabul qiliş mumkinligini hal qiliş',
    ru: 'Проверить задачу и решить, можно ли её принять',
  },
  'Send an email through your mail server, exactly as written below': {
    uz: 'Quyidagi xatni ózgarişsiz, taşkilotingiz poçta serveri orqali yuboriş',
    ru: 'Отправить письмо через ваш почтовый сервер в том виде, в каком оно приведено ниже',
  },
  'This leaves your organization, and it cannot be taken back once it goes. Your approval covers exactly what is shown here, so changing any of it needs a new approval.':
    {
      uz: 'Xat taşkilotingizdan taşqariga ketadi, yuborilgaç uni qaytarib bólmaydi. Siz faqat şu yerda kórsatilgan narsani tasdiqlaysiz, har qanday ózgariş uçun yangi tasdiq kerak bóladi.',
      ru: 'Письмо уйдёт за пределы организации, и вернуть его будет нельзя. Вы согласуете ровно то, что показано здесь, для любого изменения понадобится новое согласование.',
    },
  'This work is sensitive, so check that nothing here should stay inside.': {
    uz: 'Vazifa maxfiy. Taşkilotdan taşqariga çiqmasligi kerak bólgan narsa yóqligini tekşiring.',
    ru: 'Задача конфиденциальная. Проверьте, нет ли здесь того, что не должно выйти за пределы организации.',
  },
  'Approval lets Ensemus attempt exactly the change shown below in the connected system. Changing the proposal needs a new approval.':
    {
      uz: 'Tasdiqlasangiz, Ensemus ulangan tizimda faqat quyida kórsatilgan ózgarişni bajarişga urinadi. Taklif ózgarsa, yangi tasdiq kerak bóladi.',
      ru: 'После согласования Ensemus попытается внести в подключённую систему ровно то изменение, которое показано ниже. Если предложение изменится, понадобится новое согласование.',
    },
  'Invoice drafts post and pay nothing.': {
    uz: 'Hisob-faktura qoralamasi buxgalteriyada ótkazilmaydi va u bóyiça pul tólanmaydi.',
    ru: 'Черновик счёта не проводится в бухгалтерии, и деньги по нему не списываются.',
  },
  'Not assessed. Ensemus has no description of this action, so read its technical details before deciding.':
    {
      uz: 'Oqibati baholanmagan. Ensemus’da bu amalning tavsifi yóq, şuning uçun qaror qilişdan oldin texnik ma’lumotlarni óqing.',
      ru: 'Последствия не оценены. В Ensemus нет описания этого действия, поэтому до решения прочитайте технические сведения.',
    },
  'This work is paused until you decide. Approving lets it carry on, and denying stops it for good.':
    {
      uz: 'Vazifa siz qaror qilguningizça tóxtatib turilgan. Tasdiqlasangiz, iş davom etadi, rad etsangiz, vazifa butunlay tóxtatiladi.',
      ru: 'Задача приостановлена до вашего решения. Если вы согласуете, работа продолжится, если отклоните, задача будет остановлена окончательно.',
    },
  'Your decision is recorded as a review of this work, and it does not start or stop anything.': {
    uz: 'Qaroringiz vazifa tekşiruvi sifatida saqlanadi. U heç narsani işga tuşirmaydi va tóxtatmaydi.',
    ru: 'Ваше решение сохранится как результат проверки задачи. Оно ничего не запускает и не останавливает.',
  },
  'This work is sensitive, so check that nothing here should stay with fewer people.': {
    uz: 'Vazifa maxfiy. Faqat torroq doira kórişi kerak bólgan narsa yóqligini tekşiring.',
    ru: 'Задача конфиденциальная. Проверьте, нет ли здесь того, что должен видеть более узкий круг людей.',
  },
  'Nothing outside Ensemus changes.': {
    uz: 'Taşqi tizimlarda heç narsa ózgarmaydi.',
    ru: 'Во внешних системах ничего не изменится.',
  },
  'Ensemus, as part of the plan': { uz: 'Ensemus, reja bóyiça', ru: 'Ensemus, по плану' },
  'Review “{title}”': { uz: 'Tekşiriş: “{title}”', ru: 'Проверить задачу «{title}»' },
  '{businessWords} for “{title}”': {
    uz: '{businessWords}: “{title}”',
    ru: '{businessWords}: «{title}»',
  },
  '{agentWords} for “{title}”': { uz: '{agentWords}: “{title}”', ru: '{agentWords}: «{title}»' },
  'Send the email “{subject}”': {
    uz: 'Xat yuboriş: “{subject}”',
    ru: 'Отправить письмо «{subject}»',
  },
  'Send an email for “{title}”': {
    uz: 'Vazifa bóyiça xat yuboriş: “{title}”',
    ru: 'Отправить письмо по задаче «{title}»',
  },
  'Approve an action on “{title}”': {
    uz: 'Vazifa bóyiça amalni tasdiqlaş: “{title}”',
    ru: 'Согласовать действие по задаче «{title}»',
  },
  'The assistant {agentName}': { uz: '{agentName} yordamçisi', ru: 'ассистент {agentName}' },
  Ensemus: { uz: 'Ensemus', ru: 'Ensemus' },
  yourself: { uz: 'ózingiz', ru: 'вы сами' },
  'asked:you': { uz: 'siz', ru: 'вы' },
  'someone who is no longer here': { uz: 'sobiq xodim', ru: 'бывший сотрудник' },
  ', as part of the plan,': { uz: ' (reja bóyiça)', ru: ' (по плану)' },
  '{asker} asked {whom}{plan} to decide by {when}.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qiladi: {whom}. Muddati: {when}.',
    ru: 'Кто запросил: {asker}{plan}. Кто решает: {whom}. Решить до {when}.',
  },
  '{asker} asked {whom}{plan} to decide, and it was approved on {decided}.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qildi: {whom}. Tasdiqlangan: {decided}.',
    ru: 'Кто запросил: {asker}{plan}. Кто решал: {whom}. Согласовано {decided}.',
  },
  '{asker} asked {whom}{plan} to decide, and it was approved.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qildi: {whom}. Tasdiqlangan.',
    ru: 'Кто запросил: {asker}{plan}. Кто решал: {whom}. Согласовано.',
  },
  '{asker} asked {whom}{plan} to decide, and it was denied on {decided}.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qildi: {whom}. Rad etilgan: {decided}.',
    ru: 'Кто запросил: {asker}{plan}. Кто решал: {whom}. Отклонено {decided}.',
  },
  '{asker} asked {whom}{plan} to decide, and it was denied.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qildi: {whom}. Rad etilgan.',
    ru: 'Кто запросил: {asker}{plan}. Кто решал: {whom}. Отклонено.',
  },
  '{asker} asked {whom}{plan} to decide, and the time ran out on {when}.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qilişi kerak edi: {whom}. Muddat tugagan: {when}.',
    ru: 'Кто запросил: {asker}{plan}. Кто должен был решить: {whom}. Срок истёк {when}.',
  },
  '{asker} asked {whom}{plan} to decide, and it was closed without a decision on {decided}.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qilişi kerak edi: {whom}. Qarorsiz yopilgan: {decided}.',
    ru: 'Кто запросил: {asker}{plan}. Кто должен был решить: {whom}. Закрыто без решения {decided}.',
  },
  '{asker} asked {whom}{plan} to decide, and it was closed without a decision.': {
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qilişi kerak edi: {whom}. Qarorsiz yopilgan.',
    ru: 'Кто запросил: {asker}{plan}. Кто должен был решить: {whom}. Закрыто без решения.',
  },
  'Exactly the source record or draft shown below.': {
    uz: 'Faqat quyida kórsatilgan taşqi tizim yozuvi yoki qoralama.',
    ru: 'Только запись внешней системы или черновик, показанные ниже.',
  },
  'This work. No files are attached to it.': {
    uz: 'Faqat şu vazifa. Unga fayl biriktirilmagan.',
    ru: 'Только эта задача. Файлы к ней не прикреплены.',
  },
  'This work, and {count} files.': {
    uz: 'Şu vazifa va {count} ta fayl.',
    ru: {
      one: 'Эта задача и {count} файл.',
      few: 'Эта задача и {count} файла.',
      many: 'Эта задача и {count} файлов.',
    },
  },
  'Everyone listed in the email below.': {
    uz: 'Quyidagi xatda kórsatilgan barça oluvçilar.',
    ru: 'Все получатели, указанные в письме ниже.',
  },
  'Exactly what is shown below, and nothing else.': {
    uz: 'Faqat quyida kórsatilgan narsa.',
    ru: 'Только то, что показано ниже.',
  },
  'Described in the technical details.': {
    uz: 'Texnik ma’lumotlarda kórsatilgan.',
    ru: 'Указано в технических сведениях.',
  },
  'If you approve, Ensemus queues the change. Check its receipt on the Work page to learn whether the connected system accepted it.':
    {
      uz: 'Tasdiqlasangiz, Ensemus ózgarişni yuboriş navbatiga qóyadi. Ulangan tizim uni qabul qilgan-qilmagani vazifa sahifasidagi taşqi tizim tasdiǵida kórinadi.',
      ru: 'Если вы согласуете, Ensemus поставит изменение в очередь. Приняла ли его подключённая система, будет видно на странице задачи, в подтверждении из внешней системы.',
    },
  'If you approve, Ensemus sends exactly this, once, through your mail server.': {
    uz: 'Tasdiqlasangiz, Ensemus xatni aynan şu kórinişda, bir marta, taşkilotingiz poçta serveri orqali yuboradi.',
    ru: 'Если вы согласуете, Ensemus отправит письмо в этом виде, один раз, через ваш почтовый сервер.',
  },
  'If you approve, the assistant makes exactly this change, once.': {
    uz: 'Tasdiqlasangiz, yordamçi aynan şu amalni bir marta bajaradi.',
    ru: 'Если вы согласуете, ассистент выполнит ровно это действие, один раз.',
  },
  'If you approve, the work carries on from where it paused.': {
    uz: 'Tasdiqlasangiz, iş tóxtagan joyidan davom etadi.',
    ru: 'Если вы согласуете, работа продолжится с того места, где остановилась.',
  },
  'If you approve, it is recorded as the review of this work.': {
    uz: 'Tasdiqlasangiz, bu vazifa tekşiruvi sifatida saqlanadi.',
    ru: 'Если вы согласуете, это сохранится как результат проверки задачи.',
  },
  'You asked for this approval, so someone else has to decide it. Ask for a new review from another person once this one has closed.':
    {
      uz: 'Tasdiqni ózingiz sóragansiz, şuning uçun qarorni boşqa xodim qabul qilişi kerak. Bu sórov yopilgaç, boşqa xodimdan yangi tekşiruv sórang.',
      ru: 'Вы сами запросили это согласование, поэтому решение должен принять другой сотрудник. Когда этот запрос закроется, попросите о проверке кого-нибудь ещё.',
    },
  'The time to decide has passed, so this can no longer be approved.': {
    uz: 'Qaror qiliş muddati ótgan, sórovni endi tasdiqlab bólmaydi.',
    ru: 'Срок для решения истёк, согласовать запрос уже нельзя.',
  },
  'The work it paused stops at the next periodic check, unless someone asks for a new review first.':
    {
      uz: 'Yangi tekşiruv sóralmasa, tóxtatib turilgan vazifa navbatdagi avtomatik tekşiruvda butunlay tóxtatiladi.',
      ru: 'Если никто не запросит новую проверку, приостановленная задача будет остановлена при следующей автоматической проверке.',
    },
  'The work it paused has stopped.': {
    uz: 'Tóxtatib turilgan vazifa butunlay tóxtatildi.',
    ru: 'Приостановленная задача остановлена.',
  },
  'Ask for a new review if it is still needed.': {
    uz: 'Tekşiruv hali ham kerak bólsa, yangisini sórang.',
    ru: 'Если проверка ещё нужна, запросите новую.',
  },
  'This was closed, so it cannot be spent. Someone changed what would be sent, the work stopped, or the person asked lost access to it.':
    {
      uz: 'Sórov yopilgan, undan foydalanib bólmaydi. Sababi: yuboriladigan xat ózgartirilgan, vazifa tóxtatilgan yoki tasdiqlovçi vazifani kóriş huquqini yóqotgan.',
      ru: 'Запрос закрыт, использовать его нельзя: письмо изменили, задачу остановили или согласующий потерял к ней доступ.',
    },
  'This was closed without a decision, because the work changed, finished or was reopened, or the person asked lost access to it.':
    {
      uz: 'Sórov qarorsiz yopilgan. Sababi: vazifa ózgargan, yakunlangan yoki qayta oçilgan, yoki tasdiqlovçi uni kóriş huquqini yóqotgan.',
      ru: 'Запрос закрыт без решения: задача изменилась, завершилась или была открыта заново, либо согласующий потерял к ней доступ.',
    },
  '{approverName} decides this one.': {
    uz: 'Qaror qabul qiladigan xodim: {approverName}.',
    ru: 'Решение принимает {approverName}.',
  },
  'Someone else': { uz: 'boşqa xodim', ru: 'другой сотрудник' },
  'Back to approvals': { uz: 'Tasdiq sórovlariga qaytiş', ru: 'Назад к согласованиям' },
  Decision: { uz: 'Qaror', ru: 'Решение' },
  '{detail} by {actorName}': {
    uz: '{detail}. Kim qaror qildi: {actorName}',
    ru: '{detail}. Кто решил: {actorName}',
  },
  'What would change': { uz: 'Nima ózgaradi', ru: 'Что изменится' },
  'What was asked': { uz: 'Nima sóralgan edi', ru: 'Что было запрошено' },
  'Asked for': { uz: 'Nima sóralgan', ru: 'Что запрошено' },
  'An action Ensemus has no description for': {
    uz: 'Ensemus’da tavsifi yóq amal',
    ru: 'Действие, для которого в Ensemus нет описания',
  },
  'Applies to': { uz: 'Qaysi vazifaga tegişli', ru: 'К какой задаче относится' },
  'What could happen': { uz: 'Oqibati qanday bólişi mumkin', ru: 'Возможные последствия' },
  'What this affects': { uz: 'Nimaga ta’sir qiladi', ru: 'На что повлияет' },
  'Decide by': { uz: 'Qaror muddati', ru: 'Решить до' },
  'What this review covers': { uz: 'Nima tekşiriladi', ru: 'Что проверяется' },
  'The title and objective of {link}, as they stood when this was asked for. The work last changed on {when}.':
    {
      uz: 'Vazifaning tekşiruv sóralgan paytdagi nomi va tafsilotlari: {link}. Vazifa oxirgi marta ózgargan vaqt: {when}.',
      ru: 'Название и описание задачи на момент запроса: {link}. Последнее изменение задачи: {when}.',
    },
  'No files were attached.': { uz: 'Fayl biriktirilmagan.', ru: 'Файлы не прикреплены.' },
  '{count} files this covered has since been deleted.': {
    uz: 'Tekşiruvga kirgan {count} ta fayl keyinroq óçirilgan.',
    ru: {
      one: '{count} файл из этой проверки позже удалили.',
      few: '{count} файла из этой проверки позже удалили.',
      many: '{count} файлов из этой проверки позже удалили.',
    },
  },
  'The exact email': { uz: 'Xatning tóliq matni', ru: 'Полный текст письма' },
  'Your decision is needed': { uz: 'Qaroringiz kerak', ru: 'Нужно ваше решение' },
  'Your approval covers exactly what is shown here. If anything changes, it needs a new approval.':
    {
      uz: 'Siz faqat şu yerda kórsatilgan narsani tasdiqlaysiz. Biror narsa ózgarsa, yangi tasdiq kerak bóladi.',
      ru: 'Вы согласуете ровно то, что показано здесь. Если что-то изменится, понадобится новое согласование.',
    },
  'Note for approving': { uz: 'Tasdiqqa izoh', ru: 'Комментарий к согласованию' },
  'Optional. People on this work can read it.': {
    uz: 'Ixtiyoriy. Vazifa iştirokçilari óqiy oladi.',
    ru: 'Необязательно. Увидят участники задачи.',
  },
  Approve: { uz: 'Tasdiqlaş', ru: 'Согласовать' },
  'Deny instead': { uz: 'Sórovni rad etiş', ru: 'Отклонить запрос' },
  'Why are you denying this? People on this work can read it.': {
    uz: 'Nima uçun rad etyapsiz? Javobingizni vazifa iştirokçilari óqiy oladi.',
    ru: 'Почему вы отклоняете запрос? Ответ увидят участники задачи.',
  },
  'Deny this and stop the work for good. It cannot be restarted.': {
    uz: 'Sórov rad etiladi va vazifa butunlay tóxtatiladi. Uni qayta boşlab bólmaydi.',
    ru: 'Отклонить запрос и окончательно остановить задачу. Запустить её снова будет нельзя.',
  },
  'Deny and stop the work': {
    uz: 'Rad etiş va vazifani tóxtatiş',
    ru: 'Отклонить и остановить задачу',
  },
  'If you deny it, it is not sent, and it will not be without a new approval.': {
    uz: 'Rad etsangiz, heç narsa yuborilmaydi. Yuboriş uçun yangi tasdiq kerak bóladi.',
    ru: 'Если вы отклоните запрос, ничего не будет отправлено. Для отправки понадобится новое согласование.',
  },
  'If you deny it, the assistant does not make this change.': {
    uz: 'Rad etsangiz, yordamçi bu amalni bajarmaydi.',
    ru: 'Если вы отклоните запрос, ассистент не выполнит это действие.',
  },
  'If you deny it, the work stays as it is, without your approval.': {
    uz: 'Rad etsangiz, vazifa ózgarmaydi va tasdiǵingizsiz qoladi.',
    ru: 'Если вы отклоните запрос, задача не изменится и останется без вашего согласования.',
  },
  'Reason for denying': { uz: 'Rad etiş sababi', ru: 'Причина отклонения' },
  Deny: { uz: 'Rad etiş', ru: 'Отклонить' },
  'About this approval': { uz: 'Tasdiq sórovi haqida', ru: 'О запросе' },
  'Asked by': { uz: 'Kim sóragan', ru: 'Кто запросил' },
  Unknown: { uz: 'Noma’lum', ru: 'Неизвестно' },
  'Who decides': { uz: 'Kim qaror qiladi', ru: 'Кто решает' },
  'You ({approverName})': { uz: 'Siz ({approverName})', ru: 'Вы ({approverName})' },
  'Read as': { uz: 'Qiymatlar qanday yoziladi', ru: 'Как записываются значения' },
  'text/plain': { uz: 'Oddiy matn', ru: 'Обычный текст' },
  'text/markdown': { uz: 'Markdown matni', ru: 'Текст Markdown' },
  'text/csv': { uz: 'CSV jadvali', ru: 'Таблица CSV' },
  'asker:You': { uz: 'siz', ru: 'вы' },
  'Job title': { uz: 'Lavozimi', ru: 'Должность' },
  Stage: { uz: 'Bosqiç', ru: 'Этап' },
  'Close on': { uz: 'Bitimni yopiş sanasi', ru: 'Дата закрытия сделки' },
  Priority: { uz: 'Muhimlik darajasi', ru: 'Приоритет' },
  'Assignee ref': { uz: 'Mas’ul xodim kodi', ru: 'Код ответственного' },
  'Due on': { uz: 'Muddat', ru: 'Срок' },
};
