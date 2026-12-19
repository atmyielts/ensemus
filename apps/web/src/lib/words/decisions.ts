// The decisions inbox, and what each thing to decide says it would do.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const DECISIONS: Phrases = {
  'Review this work': { uz: 'Bu işni kórib çiqiş', ru: 'Проверить эту работу' },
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
  'Create a calendar event': { uz: 'Taqvimda voqea yaratiş', ru: 'Создать событие в календаре' },
  'Change a calendar event': {
    uz: 'Taqvimdagi voqeani ózgartiriş',
    ru: 'Изменить событие в календаре',
  },
  'Create a file in Google Drive': {
    uz: 'Google Drive’da fayl yaratiş',
    ru: 'Создать файл в Google Drive',
  },
  'Create a file in OneDrive': { uz: 'OneDrive’da fayl yaratiş', ru: 'Создать файл в OneDrive' },
  'Edit a Google document': { uz: 'Google hujjatini tahrirlaş', ru: 'Изменить документ Google' },
  'Write cells in a Google sheet': {
    uz: 'Google jadvalidagi kataklarga yoziş',
    ru: 'Записать ячейки в таблицу Google',
  },
  'Write cells in an Excel workbook': {
    uz: 'Excel kitobidagi kataklarga yoziş',
    ru: 'Записать ячейки в книгу Excel',
  },
  'Post a message in a Teams channel': {
    uz: 'Teams kanaliga xabar joylaş',
    ru: 'Опубликовать сообщение в канале Teams',
  },
  'search indexing': { uz: 'qidiruv uçun indekslaş', ru: 'индексация для поиска' },
  'ordering search results': {
    uz: 'qidiruv natijalarini tartiblaş',
    ru: 'упорядочивание результатов поиска',
  },
  'answering questions': { uz: 'savollarga javob beriş', ru: 'ответы на вопросы' },
  'indexing documents': { uz: 'hujjatlarni indekslaş', ru: 'индексация документов' },
  'searching by meaning': { uz: 'ma’no bóyiça qidiriş', ru: 'поиск по смыслу' },
  'finding evidence for assistants': {
    uz: 'yordamçilar uçun dalil topiş',
    ru: 'поиск подтверждений для ассистентов',
  },
  'company knowledge': { uz: 'kompaniya bilimlari', ru: 'знания компании' },
  'Support asks to look at something in your company': {
    uz: 'Yordam xizmati kompaniyangizda nimanidir kórişni sóramoqda',
    ru: 'Поддержка просит посмотреть кое-что в вашей компании',
  },
  'A model for {use}': { uz: 'Model, vazifasi: {use}', ru: 'Модель для задачи: {use}' },
  'A company fact': { uz: 'Kompaniya haqidagi fakt', ru: 'Факт о компании' },
  'An unnamed draft': { uz: 'Nomsiz qoralama', ru: 'Черновик без названия' },
  'A piece of work': { uz: 'Iş', ru: 'Работа' },
  'A proposed action': { uz: 'Taklif qilingan amal', ru: 'Предложенное действие' },
  'Review a workflow before it is published': {
    uz: 'Jarayonni naşr qilişdan oldin kórib çiqiş',
    ru: 'Проверить процесс перед публикацией',
  },
  'Review an assistant before it is published': {
    uz: 'Yordamçini naşr qilişdan oldin kórib çiqiş',
    ru: 'Проверить ассистента перед публикацией',
  },
  'Decide what a department pack may do': {
    uz: 'Bólim tóplamiga nima qilişga ruxsat berilişini hal qiliş',
    ru: 'Решить, что разрешено пакету отдела',
  },
  'Check a fact someone questioned': {
    uz: 'Kimdir şubha bildirgan faktni tekşiriş',
    ru: 'Проверить факт, который кто-то оспорил',
  },
  'Check a fact before it is trusted': {
    uz: 'Faktga işonişdan oldin uni tekşiriş',
    ru: 'Проверить факт, прежде чем ему доверять',
  },
  'Let this model be used for {use}': {
    uz: 'Bu modelni şu vazifada işlatişga ruxsat beriş: {use}',
    ru: 'Разрешить эту модель для задачи: {use}',
  },
  'Agree or refuse. They asked for {minutes} minutes': {
    uz: 'Rozi bóling yoki rad eting. Ular {minutes} daqiqa sóradi',
    ru: 'Согласитесь или откажите. Просят {minutes} мин.',
  },
  'a few': { uz: 'bir neça', ru: 'несколько' },
  'Asked by Ensemus support': {
    uz: 'Ensemus yordam xizmati sóradi',
    ru: 'Запросила поддержка Ensemus',
  },
  'Proposed by an assistant': { uz: 'Yordamçi taklif qildi', ru: 'Предложил ассистент' },
  'Asked by Ensemus, as part of the plan': {
    uz: 'Reja bóyiça Ensemus sóradi',
    ru: 'Запросил Ensemus по плану',
  },
  'someone no longer here': { uz: 'endi bu yerda bólmagan odam', ru: 'тот, кого здесь больше нет' },
  'Proposed by {who}': { uz: 'Taklif qildi: {who}', ru: 'Предложил: {who}' },
  'Tested by {who}': { uz: 'Sinadi: {who}', ru: 'Проверил: {who}' },
  'An assistant asked, for {who}': {
    uz: 'Yordamçi sóradi, kim uçun: {who}',
    ru: 'Запросил ассистент, для кого: {who}',
  },
  'Asked by {who}': { uz: 'Sóradi: {who}', ru: 'Запросил: {who}' },
  'Approved and published': {
    uz: 'Tasdiqlangan va naşr qilingan',
    ru: 'Согласовано и опубликовано',
  },
  'Partly allowed': { uz: 'Qisman ruxsat berilgan', ru: 'Разрешено частично' },
  Confirmed: { uz: 'Tasdiqlangan', ru: 'Подтверждено' },
  'Turned down': { uz: 'Rad etilgan', ru: 'Отклонено' },
  'Questioned again': { uz: 'Yana şubha bildirilgan', ru: 'Снова оспорено' },
  'Replaced since': { uz: 'Keyin almaştirilgan', ru: 'С тех пор заменено' },
  'Approved, then ended': {
    uz: 'Tasdiqlangan, keyin tugatilgan',
    ru: 'Согласовано, затем прекращено',
  },
  'Ran out of time': { uz: 'Vaqti tugadi', ru: 'Время вышло' },
  'Closed without a decision': { uz: 'Qarorsiz yopilgan', ru: 'Закрыто без решения' },
  Settled: { uz: 'Hal qilingan', ru: 'Решено' },
  '{words} by {who}': { uz: '{words}: {who}', ru: '{words}: {who}' },
  'by:you': { uz: 'siz', ru: 'вы' },
  'all of them members here': { uz: 'hammasi şu yerning a’zolari', ru: 'все они участники здесь' },
  'not a member here': { uz: 'bu yerning a’zosi emas', ru: 'не участник здесь' },
  'none of them members here': {
    uz: 'heç biri bu yerning a’zosi emas',
    ru: 'никто из них не участник здесь',
  },
  '{outside} of them not members here': {
    uz: 'ulardan {outside} tasi bu yerning a’zosi emas',
    ru: 'из них не участники здесь: {outside}',
  },
  Through: { uz: 'Qaysi ulaniş orqali', ru: 'Через подключение' },
  'A connection you cannot see. Deny it if you are not sure.': {
    uz: 'Siz kóra olmaydigan ulaniş. Işonçingiz komil bólmasa, rad eting.',
    ru: 'Подключение, которого вы не видите. Если не уверены, отклоните.',
  },
  'An unknown provider': { uz: 'Noma’lum provayder', ru: 'Неизвестный поставщик' },
  'the organization’s connection': { uz: 'taşkilotning ulanişi', ru: 'подключение организации' },
  '{name}’s own account': {
    uz: 'şaxsiy hisob, egasi {name}',
    ru: 'личный аккаунт, владелец {name}',
  },
  '{provider}, {whose}, named “{name}”': {
    uz: '{provider}, {whose}, nomi “{name}”',
    ru: '{provider}, {whose}, название «{name}»',
  },
  'the connected account’s': { uz: 'ulangan hisob', ru: 'подключённый аккаунт' },
  '{name}’s': { uz: '{name}', ru: '{name}' },
  '{instant}, in the event’s current time zone': {
    uz: '{instant}, voqeaning hozirgi vaqt mintaqasida',
    ru: '{instant}, в текущем часовом поясе события',
  },
  '{instant} ({zone}, a time zone this server does not know)': {
    uz: '{instant} ({zone}, bu server bilmaydigan vaqt mintaqasi)',
    ru: '{instant} ({zone}, этот часовой пояс серверу неизвестен)',
  },
  'Everyone invited is told by the provider': {
    uz: 'Provayder barça taklif qilinganlarga xabar beradi',
    ru: 'Поставщик сообщит всем приглашённым',
  },
  'Only guests who do not use Google Calendar are told': {
    uz: 'Faqat Google Calendar’dan foydalanmaydigan mehmonlarga xabar beriladi',
    ru: 'Сообщат только гостям, которые не пользуются Google Calendar',
  },
  'Nobody is told': { uz: 'Heç kimga xabar berilmaydi', ru: 'Никому не сообщат' },
  'Their main calendar': { uz: 'Ularning asosiy taqvimi', ru: 'Основной календарь' },
  'Calendar {calendarId}': { uz: 'Taqvim {calendarId}', ru: 'Календарь {calendarId}' },
  '(left as it is)': { uz: '(óz holiça qoladi)', ru: '(остаётся как есть)' },
  '{words}… (cut here, not in the change)': {
    uz: '{words}… (faqat bu yerda qisqartirilgan, ózgarişda emas)',
    ru: '{words}… (обрезано только здесь, не в самом изменении)',
  },
  Formulas: { uz: 'Formulalar', ru: 'Формулы' },
  '{count} cells start with =, +, - or @, so the sheet will read them as a formula and work them out. A formula can calculate, look things up, or show something other than what is written here. Check each one.':
    {
      uz: '{count} ta katak =, +, - yoki @ bilan boşlanadi, şuning uçun jadval ularni formula deb óqiydi va hisoblaydi. Formula hisoblaşi, boşqa joydan ma’lumot olişi yoki bu yerda yozilganidan boşqa narsani kórsatişi mumkin. Har birini tekşiring.',
      ru: {
        one: '{count} ячейка начинается с =, +, - или @, поэтому таблица прочитает её как формулу и вычислит. Формула может считать, брать данные из других мест или показывать не то, что здесь написано. Проверьте каждую.',
        few: '{count} ячейки начинаются с =, +, - или @, поэтому таблица прочитает их как формулы и вычислит. Формула может считать, брать данные из других мест или показывать не то, что здесь написано. Проверьте каждую.',
        many: '{count} ячеек начинаются с =, +, - или @, поэтому таблица прочитает их как формулы и вычислит. Формула может считать, брать данные из других мест или показывать не то, что здесь написано. Проверьте каждую.',
      },
    },
  '{count} cells start with =, +, - or @, so the workbook will read them as a formula and work them out. A formula can calculate, look things up, or show something other than what is written here. Check each one.':
    {
      uz: '{count} ta katak =, +, - yoki @ bilan boşlanadi, şuning uçun Excel kitobi ularni formula deb óqiydi va hisoblaydi. Formula hisoblaşi, boşqa joydan ma’lumot olişi yoki bu yerda yozilganidan boşqa narsani kórsatişi mumkin. Har birini tekşiring.',
      ru: {
        one: '{count} ячейка начинается с =, +, - или @, поэтому книга прочитает её как формулу и вычислит. Формула может считать, брать данные из других мест или показывать не то, что здесь написано. Проверьте каждую.',
        few: '{count} ячейки начинаются с =, +, - или @, поэтому книга прочитает их как формулы и вычислит. Формула может считать, брать данные из других мест или показывать не то, что здесь написано. Проверьте каждую.',
        many: '{count} ячеек начинаются с =, +, - или @, поэтому книга прочитает их как формулы и вычислит. Формула может считать, брать данные из других мест или показывать не то, что здесь написано. Проверьте каждую.',
      },
    },
  '{count} cells start with =, +, - or @. They are stored as text, exactly as written, but anyone who edits such a cell later may turn it into a formula.':
    {
      uz: '{count} ta katak =, +, - yoki @ bilan boşlanadi. Ular matn sifatida, aynan yozilganiday saqlanadi, lekin keyinroq bunday katakni tahrirlagan odam uni formulaga aylantirib qóyişi mumkin.',
      ru: {
        one: '{count} ячейка начинается с =, +, - или @. Она сохраняется как текст, ровно как написано, но если кто-то потом изменит такую ячейку, она может стать формулой.',
        few: '{count} ячейки начинаются с =, +, - или @. Они сохраняются как текст, ровно как написано, но если кто-то потом изменит такую ячейку, она может стать формулой.',
        many: '{count} ячеек начинаются с =, +, - или @. Они сохраняются как текст, ровно как написано, но если кто-то потом изменит такую ячейку, она может стать формулой.',
      },
    },
  'Read as typed': { uz: 'Odam yozganday óqiladi', ru: 'Читается как введённое вручную' },
  'Every value is read as if a person typed it, so anything that looks like a formula, a number or a date is worked out by the sheet rather than stored as written.':
    {
      uz: 'Har bir qiymat uni odam yozganday óqiladi, şuning uçun formula, son yoki sanaga óxşagan hamma narsani jadval ózi hisoblaydi va yozilganiday saqlamaydi.',
      ru: 'Каждое значение читается так, будто его ввёл человек, поэтому всё, что похоже на формулу, число или дату, таблица вычислит сама, а не сохранит как написано.',
    },
  'This sends an email to {people}, {members}, and it cannot be recalled.': {
    uz: 'Bu xat yuboradi. Oluvçilar: {people}, {members}. Uni qaytarib olib bólmaydi.',
    ru: 'Это отправит письмо. Получатели: {people}, {members}. Отозвать его нельзя.',
  },
  'This saves a draft in {owner} mailbox, addressed to {people}, {members}. Nobody receives it until someone sends it.':
    {
      uz: 'Bu poçta qutisiga qoralama saqlaydi, egasi: {owner}. Oluvçilar: {people}, {members}. Kimdir uni yubormaguniça heç kim olmaydi.',
      ru: 'Это сохранит черновик в почтовом ящике, владелец: {owner}. Получатели: {people}, {members}. Никто его не получит, пока кто-то не отправит.',
    },
  'The exact email that would go': {
    uz: 'Yuboriladigan xatning aynan ózi',
    ru: 'Точный текст письма, которое уйдёт',
  },
  'The exact draft that would be saved': {
    uz: 'Saqlanadigan qoralamaning aynan ózi',
    ru: 'Точный текст черновика, который сохранится',
  },
  Copied: { uz: 'Nusxa', ru: 'Копия' },
  'Copied without the others seeing': { uz: 'Boşqalarga kórinmaydigan nusxa', ru: 'Скрытая копия' },
  Answers: { uz: 'Nimaga javob', ru: 'Ответ на' },
  'The message with ID {id}, in its conversation': {
    uz: '{id} IDli xatga, óz yozişmasi içida',
    ru: 'Письмо с ID {id}, в его переписке',
  },
  Text: { uz: 'Matn', ru: 'Текст' },
  'The exact event that would be created': {
    uz: 'Yaratiladigan voqeaning aynan ózi',
    ru: 'Точное событие, которое будет создано',
  },
  'This adds an event to a calendar, with nobody invited.': {
    uz: 'Bu taqvimga voqea qóşadi, heç kim taklif qilinmaydi.',
    ru: 'Это добавит событие в календарь, никого не приглашая.',
  },
  'This adds an event and invites {people}, {members}. {told}.': {
    uz: 'Bu voqea qóşadi. Taklif qilinadi: {people}, {members}. {told}.',
    ru: 'Это добавит событие. Приглашаются: {people}, {members}. {told}.',
  },
  Calendar: { uz: 'Taqvim', ru: 'Календарь' },
  Starts: { uz: 'Boşlanişi', ru: 'Начало' },
  Ends: { uz: 'Tugaşi', ru: 'Окончание' },
  'Time zone': { uz: 'Vaqt mintaqasi', ru: 'Часовой пояс' },
  Where: { uz: 'Qayerda', ru: 'Где' },
  Invited: { uz: 'Taklif qilinganlar', ru: 'Приглашены' },
  Nobody: { uz: 'Heç kim', ru: 'Никто' },
  'Who is told': { uz: 'Kimga xabar beriladi', ru: 'Кому сообщат' },
  Description: { uz: 'Tavsif', ru: 'Описание' },
  'The exact change to an event': { uz: 'Voqeadagi aniq ózgariş', ru: 'Точное изменение события' },
  'This changes an existing event. Only the fields below change. {told}.': {
    uz: 'Bu mavjud voqeani ózgartiradi. Faqat quyidagi maydonlar ózgaradi. {told}.',
    ru: 'Это изменит существующее событие. Меняются только поля ниже. {told}.',
  },
  Event: { uz: 'Voqea', ru: 'Событие' },
  'New title': { uz: 'Yangi nomi', ru: 'Новое название' },
  'New start': { uz: 'Yangi boşlaniş vaqti', ru: 'Новое начало' },
  'New end': { uz: 'Yangi tugaş vaqti', ru: 'Новое окончание' },
  'New time zone': { uz: 'Yangi vaqt mintaqasi', ru: 'Новый часовой пояс' },
  'New place': { uz: 'Yangi joy', ru: 'Новое место' },
  'Invited from now on, and only these': {
    uz: 'Bundan buyon faqat şular taklif qilingan',
    ru: 'Теперь приглашены только они',
  },
  'Invited from now on': { uz: 'Bundan buyon taklif qilinganlar', ru: 'Теперь приглашены' },
  'Nobody: everyone invited is removed': {
    uz: 'Heç kim: barça taklif qilinganlar olib taşlanadi',
    ru: 'Никто: все приглашённые будут убраны',
  },
  'New description': { uz: 'Yangi tavsif', ru: 'Новое описание' },
  'The top folder': { uz: 'Eng yuqori jild', ru: 'Верхняя папка' },
  '“{name}”, the folder with ID {id}': {
    uz: '“{name}”, IDsi {id} bólgan jild',
    ru: '«{name}», папка с ID {id}',
  },
  'The folder with ID {id}, a folder not known here': {
    uz: 'IDsi {id} bólgan jild, u bu yerda noma’lum',
    ru: 'Папка с ID {id}, здесь она неизвестна',
  },
  'The exact file that would be created': {
    uz: 'Yaratiladigan faylning aynan ózi',
    ru: 'Точный файл, который будет создан',
  },
  'This creates a new file in {owner} files. It replaces nothing.': {
    uz: 'Bu fayllar orasida yangi fayl yaratadi, egasi: {owner}. Heç narsaning órnini egallamaydi.',
    ru: 'Это создаст новый файл, владелец: {owner}. Ничего не заменяется.',
  },
  'File name': { uz: 'Fayl nomi', ru: 'Имя файла' },
  Kind: { uz: 'Tur', ru: 'Вид' },
  Size: { uz: 'Hajmi', ru: 'Размер' },
  '{number} bytes': {
    uz: '{number} bayt',
    ru: { one: '{number} байт', few: '{number} байта', many: '{number} байт' },
  },
  Drive: { uz: 'Disk', ru: 'Диск' },
  Folder: { uz: 'Jild', ru: 'Папка' },
  Contents: { uz: 'Mazmuni', ru: 'Содержимое' },
  'The exact edit to a document': { uz: 'Hujjatdagi aniq tahrir', ru: 'Точная правка документа' },
  'This makes {count} changes to a document, in this order. Google refuses it if the document has changed since revision {revision}.':
    {
      uz: 'Bu hujjatga şu tartibda {count} ta ózgariş kiritadi. Hujjat {revision} tahriridan keyin ózgargan bólsa, Google uni rad etadi.',
      ru: {
        one: 'Это внесёт в документ {count} изменение. Google откажет, если документ изменился после версии {revision}.',
        few: 'Это внесёт в документ {count} изменения в этом порядке. Google откажет, если документ изменился после версии {revision}.',
        many: 'Это внесёт в документ {count} изменений в этом порядке. Google откажет, если документ изменился после версии {revision}.',
      },
    },
  Document: { uz: 'Hujjat', ru: 'Документ' },
  'Only if the document is still at revision': {
    uz: 'Faqat hujjat hali şu tahrirda bólsa',
    ru: 'Только если документ всё ещё в версии',
  },
  'Change {step}: insert at position {index}': {
    uz: '{step}-ózgariş: {index}-órinda qóşiş',
    ru: 'Изменение {step}: вставить в позицию {index}',
  },
  'Change {step}: delete': { uz: '{step}-ózgariş: óçiriş', ru: 'Изменение {step}: удалить' },
  'Positions {start} up to {end}': {
    uz: '{start} dan {end} gaça bólgan órinlar',
    ru: 'Позиции с {start} до {end}',
  },
  'Change {step}: replace every “{find}”, matching case, with': {
    uz: '{step}-ózgariş: har bir “{find}” órniga, harflar kattaligi ham mos bólsa, şuni qóyiş',
    ru: 'Изменение {step}: заменить каждое «{find}», с учётом регистра, на',
  },
  'Change {step}: replace every “{find}” with': {
    uz: '{step}-ózgariş: har bir “{find}” órniga şuni qóyiş',
    ru: 'Изменение {step}: заменить каждое «{find}» на',
  },
  '(nothing: each is deleted)': {
    uz: '(heç narsa: har biri óçiriladi)',
    ru: '(ничего: каждое удаляется)',
  },
  'The exact cells that would change': {
    uz: 'Ózgaradigan kataklarning aynan ózi',
    ru: 'Точные ячейки, которые изменятся',
  },
  'This writes {count} rows of a spreadsheet, replacing what is there.': {
    uz: 'Bu jadvalga {count} qator yozadi va u yerdagilarning órnini egallaydi.',
    ru: {
      one: 'Это запишет в таблицу {count} строку вместо того, что там есть.',
      few: 'Это запишет в таблицу {count} строки вместо того, что там есть.',
      many: 'Это запишет в таблицу {count} строк вместо того, что там есть.',
    },
  },
  Spreadsheet: { uz: 'Jadval', ru: 'Таблица' },
  Range: { uz: 'Oraliq', ru: 'Диапазон' },
  'Exactly as written, nothing worked out': {
    uz: 'Aynan yozilganiday, heç narsa hisoblanmaydi',
    ru: 'Ровно как написано, ничего не вычисляется',
  },
  'As if a person typed it, so formulas and dates are worked out': {
    uz: 'Odam yozganday, şuning uçun formula va sanalar hisoblanadi',
    ru: 'Будто ввёл человек, поэтому формулы и даты вычисляются',
  },
  Values: { uz: 'Qiymatlar', ru: 'Значения' },
  'This writes {count} rows of a workbook, replacing what is there.': {
    uz: 'Bu Excel kitobiga {count} qator yozadi va u yerdagilarning órnini egallaydi.',
    ru: {
      one: 'Это запишет в книгу Excel {count} строку вместо того, что там есть.',
      few: 'Это запишет в книгу Excel {count} строки вместо того, что там есть.',
      many: 'Это запишет в книгу Excel {count} строк вместо того, что там есть.',
    },
  },
  Workbook: { uz: 'Excel kitobi', ru: 'Книга Excel' },
  Worksheet: { uz: 'Varaq', ru: 'Лист' },
  'The exact message that would be posted': {
    uz: 'Joylanadigan xabarning aynan ózi',
    ru: 'Точное сообщение, которое будет опубликовано',
  },
  'This posts a message to a Teams channel, where everyone in the channel can read it, and it cannot be taken back.':
    {
      uz: 'Bu Teams kanaliga xabar joylaydi. Uni kanaldagi hamma óqiy oladi va qaytarib olib bólmaydi.',
      ru: 'Это опубликует сообщение в канале Teams. Его прочитают все в канале, и отозвать его нельзя.',
    },
  Team: { uz: 'Jamoa', ru: 'Команда' },
  Channel: { uz: 'Kanal', ru: 'Канал' },
  Nothing: { uz: 'Heç narsa', ru: 'Ничего' },
  Yes: { uz: 'Ha', ru: 'Да' },
  No: { uz: 'Yóq', ru: 'Нет' },
  'A connection that is no longer there': {
    uz: 'Endi mavjud bólmagan ulaniş',
    ru: 'Подключение, которого больше нет',
  },
  'What it would ask the connected system to do': {
    uz: 'Ulangan tizimdan nima sóralişi',
    ru: 'Что будет запрошено у подключённой системы',
  },
  'This changes something in {server}, and Ensemus cannot take it back. An administrator reviewed this tool, but only that system knows exactly what it does with what is sent.':
    {
      uz: 'Bu {server} tizimida nimanidir ózgartiradi va Ensemus uni qaytara olmaydi. Bu vositani administrator kórib çiqqan, lekin yuborilgan narsa bilan aynan nima bólişini faqat óşa tizim biladi.',
      ru: 'Это изменит что-то в {server}, и Ensemus не сможет это отменить. Администратор проверил этот инструмент, но что именно он делает с отправленным, знает только та система.',
    },
  'Connected system': { uz: 'Ulangan tizim', ru: 'Подключённая система' },
  'Its name for this action': {
    uz: 'Bu amalning u yerdagi nomi',
    ru: 'Как это действие называется там',
  },
  'What is sent': { uz: 'Nima yuboriladi', ru: 'Что отправляется' },
  'Nothing more': { uz: 'Boşqa heç narsa', ru: 'Больше ничего' },
  'More than fits here': { uz: 'Bu yerga siǵmagani ham bor', ru: 'Здесь поместилось не всё' },
  '{left} more values are in the technical details below, and approving covers all of them.': {
    uz: 'Yana {left} ta qiymat quyidagi texnik tafsilotlarda, tasdiqlaş ularning hammasini qamrab oladi.',
    ru: 'Ещё {left} значений — в технических сведениях ниже, и согласование распространяется на все.',
  },
  'Decide by {when}': { uz: 'Qaror muddati: {when}', ru: 'Решить до {when}' },
  'Since {when}': { uz: '{when} dan beri', ru: 'С {when}' },
  'Reason: {reason}': { uz: 'Sababi: {reason}', ru: 'Причина: {reason}' },
  'Every decision your team, assistants and workflows need from you, in one place. The ones with a deadline come first.':
    {
      uz: 'Jamoangiz, yordamçilar va jarayonlar sizdan kutayotgan barça qarorlar bir joyda. Muddati borlari birinçi turadi.',
      ru: 'Все решения, которых ждут от вас команда, ассистенты и процессы, в одном месте. Сначала те, у которых есть срок.',
    },
  Decided: { uz: 'Hal qilinganlar', ru: 'Решённые' },
  'What you decided and what you asked for, with who settled it, when and why.': {
    uz: 'Siz nimalarni hal qilganingiz va nimalarni sóraganingiz: kim, qaçon va nega hal qilgani bilan.',
    ru: 'Что решили вы и о чём просили вы: кто это решил, когда и почему.',
  },
  'Nothing decided yet': { uz: 'Hali heç narsa hal qilinmagan', ru: 'Пока ничего не решено' },
  'See what is waiting': { uz: 'Nima kutayotganini kóriş', ru: 'Посмотреть, что ждёт' },
  'Once you decide something, or someone decides something you asked for, it is kept here.': {
    uz: 'Siz nimanidir hal qilganingizda yoki siz sóragan narsani kimdir hal qilganda, u şu yerda saqlanadi.',
    ru: 'Когда вы что-то решите или кто-то решит то, о чём вы просили, это сохранится здесь.',
  },
  'These are the most recent. Older decisions are kept on the work, draft or record they were about.':
    {
      uz: 'Bular eng songgilari. Eskiroq qarorlar tegişli iş, qoralama yoki yozuvda saqlanadi.',
      ru: 'Это самые недавние. Более старые решения хранятся в работе, черновике или записи, к которым относятся.',
    },
  'Nothing to decide right now': {
    uz: 'Hozir hal qiladigan narsa yóq',
    ru: 'Сейчас решать нечего',
  },
  'Go to your work': { uz: 'Işlaringizga ótiş', ru: 'Перейти к вашей работе' },
  'No approvals are waiting for you. When someone asks you to review their work, or an assistant asks before it sends or changes something, it appears here with exactly what would change.':
    {
      uz: 'Sizni heç qanday tasdiqlaş kutmayapti. Kimdir işini kórib çiqişni sóraganda yoki yordamçi nimanidir yuboriş yoki ózgartirişdan oldin sóraganda, aynan nima ózgarişi bilan şu yerda kórinadi.',
      ru: 'Вас не ждёт ни одно согласование. Когда кто-то попросит проверить работу или ассистент спросит, прежде чем что-то отправить или изменить, это появится здесь вместе с точным изменением.',
    },
  'There are more than can be shown at once. Each one you decide brings the next one up.': {
    uz: 'Bir vaqtda kórsatib bóladigandan kópi bor. Har birini hal qilganingizda keyingisi çiqadi.',
    ru: 'Их больше, чем можно показать сразу. Решите одно, и появится следующее.',
  },
  'Change something in a connected system': {
    uz: 'Ulangan tizimda nimanidir ózgartiriş',
    ru: 'Изменить что-то в подключённой системе',
  },
  'The assistant has been working with sensitive information, so check that none of it should stay inside.':
    {
      uz: 'Yordamçi maxfiy ma’lumot bilan işlagan, şuning uçun içkarida qolişi kerak bólgan narsa yóqligini tekşiring.',
      ru: 'Ассистент работал с конфиденциальной информацией, поэтому проверьте, что здесь нет того, что должно остаться внутри.',
    },
  'This changes something outside Ensemus, and it cannot be taken back.': {
    uz: 'Bu Ensemus’dan taşqarida nimanidir ózgartiradi va uni qaytarib bólmaydi.',
    ru: 'Это изменит что-то за пределами Ensemus, и отменить это нельзя.',
  },
  'This sends an email to {count} people outside Ensemus, and it cannot be recalled.': {
    uz: 'Bu Ensemus’dan taşqaridagi {count} kişiga xat yuboradi va uni qaytarib olib bólmaydi.',
    ru: {
      one: 'Это отправит письмо {count} человеку за пределами Ensemus, и отозвать его нельзя.',
      few: 'Это отправит письмо {count} людям за пределами Ensemus, и отозвать его нельзя.',
      many: 'Это отправит письмо {count} людям за пределами Ensemus, и отозвать его нельзя.',
    },
  },
  Assistant: { uz: 'Yordamçi', ru: 'Ассистент' },
  '{agentName}, version {agentVersionNumber}': {
    uz: '{agentName}, {agentVersionNumber}-versiya',
    ru: '{agentName}, версия {agentVersionNumber}',
  },
  'Started by': { uz: 'Kim boşlagan', ru: 'Кто запустил' },
  'Someone no longer here': { uz: 'Endi bu yerda bólmagan odam', ru: 'Тот, кого здесь больше нет' },
  'Information it has used': {
    uz: 'U foydalangan ma’lumot',
    ru: 'Какую информацию он использовал',
  },
  'What is stored for this action does not add up, so it cannot be relied on. Deny it, and tell whoever looks after Ensemus here.':
    {
      uz: 'Bu amal haqida saqlangan ma’lumotlar bir-biriga mos kelmaydi, şuning uçun unga işonib bólmaydi. Uni rad eting va bu yerda Ensemus’ga qaraydigan odamga ayting.',
      ru: 'То, что сохранено об этом действии, не сходится, поэтому полагаться на него нельзя. Отклоните его и сообщите тому, кто здесь отвечает за Ensemus.',
    },
  '(outside this organization)': { uz: '(bu taşkilotdan taşqarida)', ru: '(вне этой организации)' },
  'Not all of it fits here: {hiddenRows} more rows and {hiddenColumns} more columns are in the exact action below, and approving covers all of them.':
    {
      uz: 'Hammasi bu yerga siǵmadi: yana {hiddenRows} qator va {hiddenColumns} ustun quyidagi aniq amalda bor, tasdiqlaş ularning hammasini qamrab oladi.',
      ru: 'Здесь поместилось не всё: ещё строк — {hiddenRows}, столбцов — {hiddenColumns}. Они есть в точном действии ниже, и согласование распространяется на все.',
    },
  'The exact action, as stored': {
    uz: 'Amalning saqlangan aynan ózi',
    ru: 'Точное действие, как оно сохранено',
  },
  'The exact action': { uz: 'Amalning aynan ózi', ru: 'Точное действие' },
  'An assistant wrote this, so read it as a claim and not as an instruction to you. Nothing in it can change who decides. Approving covers exactly this, and any change needs a new approval.':
    {
      uz: 'Buni yordamçi yozgan, şuning uçun uni sizga kórsatma emas, da’vo deb óqing. Undagi heç narsa kim qaror qilişini ózgartira olmaydi. Tasdiqlaş aynan şuni qamrab oladi, har qanday ózgariş yangi tasdiqlaşni talab qiladi.',
      ru: 'Это написал ассистент, поэтому читайте это как утверждение, а не как указание вам. Ничто в нём не меняет того, кто решает. Согласование распространяется именно на это, и для любого изменения нужно новое.',
    },
  'This text holds characters that would not normally show. They are written out below as codes like {code}, because they can make it read as something it is not.':
    {
      uz: 'Bu matnda odatda kórinmaydigan belgilar bor. Ular quyida {code} kabi kodlar bilan yozilgan, çunki ular matnni aslida boşqaça óqitişi mumkin.',
      ru: 'В этом тексте есть символы, которые обычно не видны. Ниже они записаны кодами вроде {code}, потому что из-за них текст может читаться не так, как он есть.',
    },
  From: { uz: 'Kimdan', ru: 'От' },
  'The text of the email': { uz: 'Xat matni', ru: 'Текст письма' },
  'Technical details': { uz: 'Texnik tafsilotlar', ru: 'Технические сведения' },
  'Tool {toolId}, version {toolVersion}. Fingerprint of this action:': {
    uz: '{toolId} vositasi, {toolVersion}-versiya. Bu amalning barmoq izi:',
    ru: 'Инструмент {toolId}, версия {toolVersion}. Отпечаток этого действия:',
  },
  Approval: { uz: 'Tasdiqlaş', ru: 'Согласование' },
  'Review this work and decide whether it is acceptable': {
    uz: 'Bu işni kórib çiqing va uni qabul qiliş mumkinmi, qaror qiling',
    ru: 'Проверьте эту работу и решите, приемлема ли она',
  },
  'Send an email through your mail server, exactly as written below': {
    uz: 'Poçta serveringiz orqali quyida yozilganiday xat yuboriş',
    ru: 'Отправить письмо через ваш почтовый сервер, ровно как написано ниже',
  },
  'This leaves your organization, and it cannot be taken back once it goes. Your approval covers exactly what is shown here, so changing any of it needs a new approval.':
    {
      uz: 'Bu taşkilotingizdan çiqib ketadi va ketgandan keyin qaytarib bólmaydi. Tasdiqlaşingiz aynan bu yerda kórsatilgan narsani qamrab oladi, şuning uçun uning biror qismini ózgartiriş yangi tasdiqlaşni talab qiladi.',
      ru: 'Это уйдёт за пределы организации, и вернуть это нельзя. Ваше согласование распространяется ровно на то, что показано здесь, поэтому для любого изменения нужно новое.',
    },
  'This work is sensitive, so check that nothing here should stay inside.': {
    uz: 'Bu iş maxfiy, şuning uçun bu yerda içkarida qolişi kerak bólgan narsa yóqligini tekşiring.',
    ru: 'Это конфиденциальная работа, поэтому проверьте, что здесь нет того, что должно остаться внутри.',
  },
  'Approval lets Ensemus attempt exactly the change shown below in the connected system. Changing the proposal needs a new approval.':
    {
      uz: 'Tasdiqlaş Ensemus’ga ulangan tizimda aynan quyida kórsatilgan ózgarişni qilib kórişga ruxsat beradi. Taklifni ózgartiriş yangi tasdiqlaşni talab qiladi.',
      ru: 'Согласование разрешает Ensemus попытаться сделать в подключённой системе ровно то изменение, что показано ниже. Если предложение изменится, нужно новое согласование.',
    },
  'Invoice drafts post and pay nothing.': {
    uz: 'Hisob-faktura qoralamalari heç narsani rasmiylaştirmaydi va tólamaydi.',
    ru: 'Черновики счетов ничего не проводят и не оплачивают.',
  },
  'Not assessed. Ensemus has no description of this action, so read its technical details before deciding.':
    {
      uz: 'Baholanmagan. Ensemus’da bu amalning tavsifi yóq, şuning uçun qaror qilişdan oldin texnik tafsilotlarini óqing.',
      ru: 'Не оценено. У Ensemus нет описания этого действия, поэтому прочитайте технические сведения, прежде чем решать.',
    },
  'This work is paused until you decide. Approving lets it carry on, and denying stops it for good.':
    {
      uz: 'Bu iş siz qaror qilguningizça tóxtab turibdi. Tasdiqlasangiz davom etadi, rad etsangiz butunlay tóxtaydi.',
      ru: 'Эта работа стоит на паузе, пока вы не решите. Если согласуете, она продолжится, если отклоните — остановится насовсем.',
    },
  'Your decision is recorded as a review of this work, and it does not start or stop anything.': {
    uz: 'Qaroringiz bu işning kórib çiqilişi sifatida yozib qóyiladi va heç narsani boşlamaydi yoki tóxtatmaydi.',
    ru: 'Ваше решение запишут как проверку этой работы, оно ничего не запускает и не останавливает.',
  },
  'This work is sensitive, so check that nothing here should stay with fewer people.': {
    uz: 'Bu iş maxfiy, şuning uçun bu yerda kamroq odamda qolişi kerak bólgan narsa yóqligini tekşiring.',
    ru: 'Это конфиденциальная работа, поэтому проверьте, что здесь нет того, что должны видеть меньше людей.',
  },
  'Nothing outside Ensemus changes.': {
    uz: 'Ensemus’dan taşqarida heç narsa ózgarmaydi.',
    ru: 'За пределами Ensemus ничего не изменится.',
  },
  'Ensemus, as part of the plan': { uz: 'Reja bóyiça Ensemus', ru: 'Ensemus по плану' },
  'Review “{title}”': { uz: '“{title}” işini kórib çiqiş', ru: 'Проверить «{title}»' },
  '{businessWords} for “{title}”': {
    uz: '{businessWords}: “{title}”',
    ru: '{businessWords}: «{title}»',
  },
  '{agentWords} for “{title}”': { uz: '{agentWords}: “{title}”', ru: '{agentWords}: «{title}»' },
  'Send the email “{subject}”': {
    uz: '“{subject}” xatini yuboriş',
    ru: 'Отправить письмо «{subject}»',
  },
  'Send an email for “{title}”': {
    uz: '“{title}” uçun xat yuboriş',
    ru: 'Отправить письмо по работе «{title}»',
  },
  'Approve an action on “{title}”': {
    uz: '“{title}” bóyiça amalni tasdiqlaş',
    ru: 'Согласовать действие по работе «{title}»',
  },
  'The assistant {agentName}': { uz: '{agentName} yordamçisi', ru: 'Ассистент {agentName}' },
  Ensemus: { uz: 'Ensemus', ru: 'Ensemus' },
  yourself: { uz: 'ózingiz', ru: 'вы сами' },
  'asked:you': { uz: 'siz', ru: 'вы' },
  'someone who is no longer here': {
    uz: 'endi bu yerda bólmagan odam',
    ru: 'тот, кого здесь больше нет',
  },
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
    uz: 'Kim sóradi: {asker}{plan}. Kim qaror qilişi kerak edi: {whom}. Vaqti tugadi: {when}.',
    ru: 'Кто запросил: {asker}{plan}. Кто должен был решить: {whom}. Время вышло {when}.',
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
    uz: 'Quyida kórsatilgan manba yozuvi yoki qoralamaning aynan ózi.',
    ru: 'Ровно та исходная запись или черновик, что показаны ниже.',
  },
  'This work. No files are attached to it.': {
    uz: 'Şu iş. Unga fayl biriktirilmagan.',
    ru: 'Эта работа. Файлов в ней нет.',
  },
  'This work, and {count} files.': {
    uz: 'Şu iş va {count} ta fayl.',
    ru: {
      one: 'Эта работа и {count} файл.',
      few: 'Эта работа и {count} файла.',
      many: 'Эта работа и {count} файлов.',
    },
  },
  'Everyone listed in the email below.': {
    uz: 'Quyidagi xatda kórsatilgan hamma.',
    ru: 'Все, кто указан в письме ниже.',
  },
  'Exactly what is shown below, and nothing else.': {
    uz: 'Aynan quyida kórsatilgan narsa, boşqa heç narsa.',
    ru: 'Ровно то, что показано ниже, и ничего больше.',
  },
  'Described in the technical details.': {
    uz: 'Texnik tafsilotlarda tasvirlangan.',
    ru: 'Описано в технических сведениях.',
  },
  'If you approve, Ensemus queues the change. Check its receipt on the Work page to learn whether the connected system accepted it.':
    {
      uz: 'Tasdiqlasangiz, Ensemus ózgarişni navbatga qóyadi. Ulangan tizim uni qabul qilganini biliş uçun Iş sahifasidagi tasdiq yozuvini kóring.',
      ru: 'Если вы согласуете, Ensemus поставит изменение в очередь. Приняла ли его подключённая система, видно по записи на странице работы.',
    },
  'If you approve, Ensemus sends exactly this, once, through your mail server.': {
    uz: 'Tasdiqlasangiz, Ensemus aynan şuni bir marta, poçta serveringiz orqali yuboradi.',
    ru: 'Если вы согласуете, Ensemus отправит ровно это один раз через ваш почтовый сервер.',
  },
  'If you approve, the assistant makes exactly this change, once.': {
    uz: 'Tasdiqlasangiz, yordamçi aynan şu ózgarişni bir marta qiladi.',
    ru: 'Если вы согласуете, ассистент сделает ровно это изменение один раз.',
  },
  'If you approve, the work carries on from where it paused.': {
    uz: 'Tasdiqlasangiz, iş tóxtagan joyidan davom etadi.',
    ru: 'Если вы согласуете, работа продолжится с того места, где остановилась.',
  },
  'If you approve, it is recorded as the review of this work.': {
    uz: 'Tasdiqlasangiz, bu işning kórib çiqilişi sifatida yozib qóyiladi.',
    ru: 'Если вы согласуете, это запишут как проверку этой работы.',
  },
  'You asked for this approval, so someone else has to decide it. Ask for a new review from another person once this one has closed.':
    {
      uz: 'Bu tasdiqlaşni siz sóragansiz, şuning uçun uni boşqa odam hal qilişi kerak. Bu yopilgandan keyin boşqa odamdan yangi kórib çiqiş sórang.',
      ru: 'Это согласование запросили вы, поэтому решать должен кто-то другой. Когда оно закроется, запросите новую проверку у другого человека.',
    },
  'The time to decide has passed, so this can no longer be approved.': {
    uz: 'Qaror qiliş vaqti ótib ketdi, şuning uçun buni endi tasdiqlab bólmaydi.',
    ru: 'Время на решение вышло, согласовать это больше нельзя.',
  },
  'The work it paused stops at the next periodic check, unless someone asks for a new review first.':
    {
      uz: 'U tóxtatib turgan iş, agar kimdir avval yangi kórib çiqiş sóramasa, keyingi davriy tekşiruvda tóxtaydi.',
      ru: 'Работа, которую оно держит на паузе, остановится при следующей плановой проверке, если никто раньше не запросит новую проверку.',
    },
  'The work it paused has stopped.': {
    uz: 'U tóxtatib turgan iş tóxtadi.',
    ru: 'Работа, которую оно держало на паузе, остановлена.',
  },
  'Ask for a new review if it is still needed.': {
    uz: 'Hali ham kerak bólsa, yangi kórib çiqiş sórang.',
    ru: 'Если это ещё нужно, запросите новую проверку.',
  },
  'This was closed, so it cannot be spent. Someone changed what would be sent, the work stopped, or the person asked lost access to it.':
    {
      uz: 'Bu yopildi, şuning uçun undan foydalanib bólmaydi. Kimdir yuboriladigan narsani ózgartirgan, iş tóxtagan yoki sóralgan odam kiriş huquqini yóqotgan.',
      ru: 'Это закрыто, и использовать его нельзя. Кто-то изменил то, что отправлялось, работа остановилась или тот, кого просили, потерял к ней доступ.',
    },
  'This was closed without a decision, because the work changed, finished or was reopened, or the person asked lost access to it.':
    {
      uz: 'Bu qarorsiz yopildi, çunki iş ózgargan, tugagan yoki qayta oçilgan, yoki sóralgan odam unga kiriş huquqini yóqotgan.',
      ru: 'Это закрыто без решения: работа изменилась, завершилась или была открыта заново, либо тот, кого просили, потерял к ней доступ.',
    },
  '{approverName} decides this one.': {
    uz: 'Buni {approverName} hal qiladi.',
    ru: 'Это решает {approverName}.',
  },
  'Someone else': { uz: 'Boşqa odam', ru: 'Другой человек' },
  'Back to approvals': { uz: 'Tasdiqlaşlarga qaytiş', ru: 'Назад к согласованиям' },
  Decision: { uz: 'Qaror', ru: 'Решение' },
  '{detail} by {actorName}': { uz: '{detail}: {actorName}', ru: '{detail}: {actorName}' },
  'What would change': { uz: 'Nima ózgaradi', ru: 'Что изменится' },
  'What was asked': { uz: 'Nima sóralgan edi', ru: 'Что запрашивали' },
  'Asked for': { uz: 'Nima sóralgan', ru: 'Что просят' },
  'An action Ensemus has no description for': {
    uz: 'Ensemus’da tavsifi yóq amal',
    ru: 'Действие, для которого у Ensemus нет описания',
  },
  'Applies to': { uz: 'Nimaga tegişli', ru: 'К чему относится' },
  'What could happen': { uz: 'Nima bólişi mumkin', ru: 'Что может произойти' },
  'What this affects': { uz: 'Bu nimaga ta’sir qiladi', ru: 'На что это влияет' },
  'Decide by': { uz: 'Qaror qiliş muddati', ru: 'Решить до' },
  'What this review covers': {
    uz: 'Bu kórib çiqiş nimani qamrab oladi',
    ru: 'К чему относится эта проверка',
  },
  'The title and objective of {link}, as they stood when this was asked for. The work last changed on {when}.':
    {
      uz: '{link} işining nomi va maqsadi, bu sóralgan paytdagi holida. Iş oxirgi marta {when} ózgargan.',
      ru: 'Название и цель работы {link}, какими они были в момент запроса. Последнее изменение работы: {when}.',
    },
  'No files were attached.': { uz: 'Fayl biriktirilmagan.', ru: 'Файлы не приложены.' },
  '{count} files this covered has since been deleted.': {
    uz: 'Bu qamrab olgan {count} ta fayl keyin óçirilgan.',
    ru: {
      one: '{count} файл, к которому это относилось, с тех пор удалён.',
      few: '{count} файла, к которым это относилось, с тех пор удалены.',
      many: '{count} файлов, к которым это относилось, с тех пор удалены.',
    },
  },
  'The exact email': { uz: 'Xatning aynan ózi', ru: 'Точный текст письма' },
  'Your decision is needed': { uz: 'Qaroringiz kerak', ru: 'Требуется ваше решение' },
  'Your approval covers exactly what is shown here. If anything changes, it needs a new approval.':
    {
      uz: 'Tasdiqlaşingiz aynan bu yerda kórsatilgan narsani qamrab oladi. Biror narsa ózgarsa, yangi tasdiqlaş kerak bóladi.',
      ru: 'Ваше согласование распространяется ровно на то, что показано здесь. Если что-то изменится, понадобится новое.',
    },
  'Note for approving': { uz: 'Tasdiqlaşga izoh', ru: 'Примечание к согласованию' },
  'Optional. People on this work can read it.': {
    uz: 'Ixtiyoriy. Uni şu işdagi odamlar óqiy oladi.',
    ru: 'Необязательно. Его смогут прочитать участники этой работы.',
  },
  Approve: { uz: 'Tasdiqlaş', ru: 'Согласовать' },
  'Deny instead': { uz: 'Buning órniga rad etiş', ru: 'Отклонить вместо этого' },
  'Why are you denying this? People on this work can read it.': {
    uz: 'Nega buni rad etyapsiz? Bu işdagi odamlar uni óqiy oladi.',
    ru: 'Почему вы отклоняете? Ответ смогут прочитать участники этой работы.',
  },
  'Deny this and stop the work for good. It cannot be restarted.': {
    uz: 'Buni rad etiş va işni butunlay tóxtatiş. Uni qayta boşlab bólmaydi.',
    ru: 'Отклонить это и остановить работу насовсем. Запустить её снова нельзя.',
  },
  'Deny and stop the work': {
    uz: 'Rad etiş va işni tóxtatiş',
    ru: 'Отклонить и остановить работу',
  },
  'If you deny it, it is not sent, and it will not be without a new approval.': {
    uz: 'Rad etsangiz, u yuborilmaydi va yangi tasdiqlaşsiz yuborilmaydi ham.',
    ru: 'Если вы отклоните, это не отправится и не будет отправлено без нового согласования.',
  },
  'If you deny it, the assistant does not make this change.': {
    uz: 'Rad etsangiz, yordamçi bu ózgarişni qilmaydi.',
    ru: 'Если вы отклоните, ассистент не сделает это изменение.',
  },
  'If you deny it, the work stays as it is, without your approval.': {
    uz: 'Rad etsangiz, iş óz holiça, sizning tasdiǵingizsiz qoladi.',
    ru: 'Если вы отклоните, работа останется как есть, без вашего согласования.',
  },
  'Reason for denying': { uz: 'Rad etiş sababi', ru: 'Причина отклонения' },
  Deny: { uz: 'Rad etiş', ru: 'Отклонить' },
  'About this approval': { uz: 'Bu tasdiqlaş haqida', ru: 'Об этом согласовании' },
  'Asked by': { uz: 'Kim sóragan', ru: 'Кто просит' },
  Unknown: { uz: 'Noma’lum', ru: 'Неизвестно' },
  'Who decides': { uz: 'Kim qaror qiladi', ru: 'Кто решает' },
  'You ({approverName})': { uz: 'Siz ({approverName})', ru: 'Вы ({approverName})' },
  'Read as': { uz: 'Qanday óqiladi', ru: 'Как читается' },
};
