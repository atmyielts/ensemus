// Meetings, custom records and described outcomes.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const MEETINGS: Phrases = {
  Meeting: { uz: 'Uçraşuv', ru: 'Встреча' },
  'Private notes for the people in the room.': {
    uz: 'Faqat uçraşuv iştirokçilari kóradigan qaydlar.',
    ru: 'Закрытые заметки, которые видят только участники встречи.',
  },
  'Provider approvals': { uz: 'Ruxsat etilgan xizmatlar', ru: 'Разрешённые сервисы' },
  'New meeting': { uz: 'Yangi uçraşuv', ru: 'Новая встреча' },
  'New meetings are switched off.': {
    uz: 'Yangi uçraşuvlar yaratiş óçirilgan.',
    ru: 'Создание новых встреч отключено.',
  },
  'Choose a notice reference in meeting settings to get started.': {
    uz: 'Boşlaş uçun uçraşuv sozlamalarida rozilik matni yozilgan hujjatni kórsating.',
    ru: 'Чтобы начать, укажите в настройках встреч документ с текстом согласия.',
  },
  'An administrator can turn them on.': {
    uz: 'Uni administrator yoqişi mumkin.',
    ru: 'Его может включить администратор.',
  },
  'Meetings list': { uz: 'Uçraşuvlar róyxati', ru: 'Список встреч' },
  'Private meeting': { uz: 'Yopiq uçraşuv', ru: 'Закрытая встреча' },
  'No meetings to show': { uz: 'Hozirça uçraşuvlar yóq', ru: 'Встреч пока нет' },
  'Meetings you organize or attend appear here. Administrators can also see other meetings’ status.':
    {
      uz: 'Siz taşkil etgan yoki qatnaşgan uçraşuvlar şu yerda kórinadi. Administratorlar boşqa uçraşuvlarning holatini ham kóradi.',
      ru: 'Здесь появятся встречи, которые вы организуете или в которых участвуете. Администраторы видят также статус остальных встреч.',
    },
  'More meetings': { uz: 'Yana uçraşuvlar', ru: 'Ещё встречи' },
  '{link} to change meeting settings.': {
    uz: '{link}, keyin uçraşuv sozlamalarini ózgartiring.',
    ru: '{link}, чтобы изменить настройки встреч.',
  },
  '{link} before changing these settings.': {
    uz: '{link}, keyin bu sozlamalarni ózgartiring.',
    ru: '{link}, прежде чем менять эти настройки.',
  },
  'Your entries are kept. {link} before trying again.': {
    uz: 'Kiritganlaringiz yóqolmadi. {link}, keyin qayta urinib kóring.',
    ru: 'Введённые данные не потеряны. {link}, прежде чем попробовать снова.',
  },
  'Reload the current meeting': {
    uz: 'Uçraşuv sahifasini yangilang',
    ru: 'Обновите страницу встречи',
  },
  'Notes stored.': { uz: 'Qaydlar saqlandi.', ru: 'Заметки сохранены.' },
  'Participant added.': { uz: 'Iştirokçi qóşildi.', ru: 'Участник добавлен.' },
  'Meeting settings saved.': {
    uz: 'Uçraşuv sozlamalari saqlandi.',
    ru: 'Настройки встреч сохранены.',
  },
  'Allow new meetings': { uz: 'Yangi uçraşuvlarga ruxsat beriş', ru: 'Разрешить новые встречи' },
  'Notice reference': { uz: 'Rozilik matni yozilgan hujjat', ru: 'Документ с текстом согласия' },
  'Your organization holds the notice itself. Enter its document name or version; Ensemus supplies no legal terms.':
    {
      uz: 'Matnning ózi taşkilotingizda saqlanadi. Hujjat nomini yoki versiyasini yozing: Ensemus yuridik matnlarni taqdim etmaydi.',
      ru: 'Сам текст хранится в вашей организации. Укажите название или версию документа: Ensemus не предоставляет юридических текстов.',
    },
  'Switching this off stops new meetings and notes. Participants can still withdraw. Keep the notice reference available for them.':
    {
      uz: 'Óçirilsa, yangi uçraşuv yaratib va qayd qóşib bólmaydi. Iştirokçilar roziligini baribir qaytarib ola oladi. Ular uçun rozilik matni yozilgan hujjat kórsatilgan holda qolsin.',
      ru: 'Если отключить, новые встречи и заметки добавлять будет нельзя. Отозвать согласие участники смогут по-прежнему. Оставьте для них указание на документ с текстом согласия.',
    },
  'Notes source': { uz: 'Qaydlar manbasi', ru: 'Источник заметок' },
  'Add notes manually': { uz: 'Qaydlarni qólda kiritiş', ru: 'Добавить заметки вручную' },
  'Untitled note': { uz: 'Nomsiz qayd', ru: 'Заметка без названия' },
  'Meeting title': { uz: 'Uçraşuv nomi', ru: 'Название встречи' },
  'When it took place': { uz: 'Uçraşuv vaqti', ru: 'Когда прошла встреча' },
  'The organizer is listed automatically. No notes are stored until everyone listed agrees.': {
    uz: 'Taşkilotçi róyxatga avtomatik qóşiladi. Róyxatdagilarning hammasi rozi bólmaguniça qaydlar saqlanmaydi.',
    ru: 'Организатор попадает в список автоматически. Заметки не сохраняются, пока не согласятся все из списка.',
  },
  'Participant type': { uz: 'Iştirokçi kim', ru: 'Кто участвует' },
  'Company member': { uz: 'Kompaniya xodimi', ru: 'Сотрудник компании' },
  'Someone outside the company': {
    uz: 'Kompaniyada işlamaydigan kişi',
    ru: 'Человек не из компании',
  },
  'Outside participant name': { uz: 'Taşqi iştirokçining ismi', ru: 'Имя внешнего участника' },
  'For someone outside the company, enter their name instead. The organizer records their answer as an attestation.':
    {
      uz: 'Iştirokçi kompaniyada işlamasa, uning ismini şu yerga yozing. Uning javobini taşkilotçi qayd etadi va tasdiqlaydi.',
      ru: 'Если участник не работает в компании, укажите его имя здесь. Его ответ записывает и подтверждает организатор.',
    },
  'Meeting notes': { uz: 'Uçraşuv qaydlari', ru: 'Заметки о встрече' },
  'Stored as a new version. Only the organizer and listed participants can read it. No model or outside provider is called.':
    {
      uz: 'Yangi versiya sifatida saqlanadi. Uni faqat taşkilotçi va róyxatdagi iştirokçilar óqiy oladi. Qaydlar AI modeliga ham, taşqi xizmatga ham yuborilmaydi.',
      ru: 'Заметки сохранятся новой версией. Прочитать их смогут только организатор и участники из списка. Ни модели ИИ, ни внешнему сервису они не отправляются.',
    },
  'Save meeting settings': { uz: 'Uçraşuv sozlamalarini saqlaş', ru: 'Сохранить настройки встреч' },
  'Create meeting': { uz: 'Uçraşuv yaratiş', ru: 'Создать встречу' },
  'Add participant': { uz: 'Iştirokçi qóşiş', ru: 'Добавить участника' },
  'Store notes': { uz: 'Qaydlarni saqlaş', ru: 'Сохранить заметки' },
  'Removed after withdrawal': {
    uz: 'Rozilik qaytarib olingani uçun óçirilgan',
    ru: 'Удалено после отзыва согласия',
  },
  'Everyone agreed': { uz: 'Hamma rozi', ru: 'Все согласны' },
  'Awaiting consent': { uz: 'Rozilik kutilmoqda', ru: 'Ожидается согласие' },
  none_listed: { uz: 'Iştirokçilar hali yóq', ru: 'Участников пока нет' },
  refused: { uz: 'Rozi bólmagan iştirokçi bor', ru: 'Есть отказ' },
  withdrawn: { uz: 'Rozilik qaytarib olingan', ru: 'Согласие отозвано' },
  granted: { uz: 'Rozilik bergan', ru: 'Согласие дано' },
  declined: { uz: 'Rozilik bermagan', ru: 'Отказ' },
  'Hand off meeting': { uz: 'Uçraşuvni topşiriş', ru: 'Передать встречу' },
  'The organizer has left. Choose an active member who was already listed in the meeting. The handoff keeps the existing participants and consent records.':
    {
      uz: 'Taşkilotçi endi kompaniyada işlamaydi. Uning órniga uçraşuv iştirokçilari orasidan amaldagi xodimni tanlang. Iştirokçilar róyxati va ularning roziliklari saqlanib qoladi.',
      ru: 'Организатор больше не работает в компании. Выберите действующего сотрудника из тех, кто уже был в списке участников. Список участников и записи об их согласии сохранятся.',
    },
  'New organizer': { uz: 'Yangi taşkilotçi', ru: 'Новый организатор' },
  'Choose a member': { uz: 'Xodimni tanlang', ru: 'Выберите сотрудника' },
  'You can see this meeting’s status. Its title, participants and notes are private to the people in the room.':
    {
      uz: 'Siz bu uçraşuvning faqat holatini kórasiz. Nomi, iştirokçilari va qaydlarini faqat unda qatnaşganlar kóradi.',
      ru: 'Вам виден только статус этой встречи. Название, список участников и заметки доступны лишь тем, кто в ней участвовал.',
    },
  'Consent was withdrawn. Notes and derived content have been removed. A provider may already have received an earlier copy; withdrawal cannot recall that.':
    {
      uz: 'Rozilik qaytarib olindi. Qaydlar va ular asosida yaratilgan materiallar óçirildi. Taşqi xizmat avvalroq nusxa olgan bólişi mumkin: rozilik qaytarib olinsa ham, uni qaytarib bólmaydi.',
      ru: 'Согласие отозвано. Заметки и материалы, созданные на их основе, удалены. Внешний сервис мог получить копию раньше: отзыв согласия её не вернёт.',
    },
  'Participants and consent': {
    uz: 'Iştirokçilar va ularning roziligi',
    ru: 'Участники и их согласие',
  },
  'Notice reference: {reference}. Your organization holds the notice. Agreement covers storing notes and processing by any separately approved providers, not general administrator access.':
    {
      uz: 'Rozilik matni yozilgan hujjat: {reference}. U taşkilotingizda saqlanadi. Rozilik qaydlarni saqlaşni va alohida ruxsat etilgan xizmatlarda qayta işlaşni qamrab oladi, lekin administratorlarga qaydlarni kóriş huquqini bermaydi.',
      ru: 'Документ с текстом согласия: {reference}. Он хранится в вашей организации. Согласие распространяется на хранение заметок и их обработку отдельно разрешёнными сервисами, но не открывает администраторам общий доступ к заметкам.',
    },
  'Not set': { uz: 'kórsatilmagan', ru: 'не указано' },
  'Your organization changed its notice after people agreed, so everyone who agreed before is asked again. Nothing new is stored or processed until they do. If you don’t agree to the new notice, withdraw, and what was stored is removed.':
    {
      uz: 'Iştirokçilar rozi bólganidan keyin taşkilotingiz rozilik matnini ózgartirdi. Şuning uçun avval rozi bólganlarning hammasidan qayta sóralmoqda. Ular yana rozi bólmaguniça yangi heç narsa saqlanmaydi va qayta işlanmaydi. Yangi matnga rozi bólmasangiz, roziligingizni qaytarib oling: şunda saqlangan ma’lumotlar óçiriladi.',
      ru: 'Организация изменила текст согласия после того, как участники его дали. Поэтому всех, кто соглашался раньше, спрашивают ещё раз. Пока они не согласятся, ничего нового не сохраняется и не обрабатывается. Если вы не согласны с новым текстом, отзовите согласие, и всё сохранённое будет удалено.',
    },
  'Agreed to an earlier notice': {
    uz: 'Avvalgi matnga rozilik bergan',
    ru: 'Согласие дано по прежнему тексту',
  },
  'Not answered': { uz: 'Javob bermagan', ru: 'Нет ответа' },
  'Attested by the organizer for an outside participant.': {
    uz: 'Taşqi iştirokçining javobini taşkilotçi tasdiqlagan.',
    ru: 'Ответ внешнего участника подтвердил организатор.',
  },
  Recording: { uz: 'Qayd etilmoqda', ru: 'Записывается' },
  'Attest agreement to the new notice': {
    uz: 'Iştirokçi yangi matnga rozi ekanini tasdiqlaş',
    ru: 'Подтвердить согласие участника с новым текстом',
  },
  'Attest agreement': {
    uz: 'Iştirokçi rozi ekanini tasdiqlaş',
    ru: 'Подтвердить согласие участника',
  },
  'I agree to the new notice': { uz: 'Yangi matnga roziman', ru: 'Даю согласие по новому тексту' },
  'I agree': { uz: 'Roziman', ru: 'Даю согласие' },
  'Attest refusal': {
    uz: 'Iştirokçi rozi emasligini tasdiqlaş',
    ru: 'Подтвердить отказ участника',
  },
  'Attest withdrawal': {
    uz: 'Iştirokçi roziligini qaytarib olganini tasdiqlaş',
    ru: 'Подтвердить, что участник отозвал согласие',
  },
  'Withdraw consent': { uz: 'Rozilikni qaytarib oliş', ru: 'Отозвать согласие' },
  'Withdraw consent: {name}': {
    uz: 'Rozilikni qaytarib oliş: {name}',
    ru: 'Отозвать согласие: {name}',
  },
  'This permanently removes every version of the meeting’s notes and derived content. People and providers may already have read it. Work someone separately created stays.':
    {
      uz: 'Uçraşuv qaydlarining barça versiyalari va ular asosida yaratilgan materiallar butunlay óçiriladi. Ularni kimdir óqigan yoki taşqi xizmat olgan bólişi mumkin. Alohida yaratilgan vazifalar qoladi.',
      ru: 'Все версии заметок о встрече и материалы, созданные на их основе, будут удалены безвозвратно. Люди и внешние сервисы могли уже их прочитать. Задачи, созданные отдельно, останутся.',
    },
  'Withdraw and remove notes': {
    uz: 'Rozilikni qaytarib oliş va qaydlarni óçiriş',
    ru: 'Отозвать согласие и удалить заметки',
  },
  'Withdraw and remove notes: {name}': {
    uz: 'Rozilikni qaytarib oliş va qaydlarni óçiriş: {name}',
    ru: 'Отозвать согласие и удалить заметки: {name}',
  },
  Removing: { uz: 'Olib taşlanmoqda', ru: 'Удаляется' },
  'Remove participant': { uz: 'Iştirokçini olib taşlaş', ru: 'Убрать участника' },
  Notes: { uz: 'Qaydlar', ru: 'Заметки' },
  'Version {version} · {when}': {
    uz: '{version}-versiya · {when}',
    ru: 'Версия {version} · {when}',
  },
  'No notes stored.': { uz: 'Saqlangan qaydlar yóq.', ru: 'Сохранённых заметок нет.' },
  'Notes removed.': { uz: 'Qaydlar óçirilgan.', ru: 'Заметки удалены.' },
  'Store a new version': { uz: 'Yangi versiyani saqlaş', ru: 'Сохранить новую версию' },
  'Add notes': { uz: 'Qayd qóşiş', ru: 'Добавить заметки' },
  'Everyone listed must agree to the new notice before more notes can be stored.': {
    uz: 'Yangi qaydlarni saqlaş uçun róyxatdagilarning hammasi yangi rozilik matniga rozi bólişi kerak.',
    ru: 'Чтобы сохранять новые заметки, все участники из списка должны согласиться с новым текстом.',
  },
  'Everyone listed must agree before notes can be stored.': {
    uz: 'Qaydlarni saqlaş uçun róyxatdagilarning hammasi rozi bólişi kerak.',
    ru: 'Чтобы сохранить заметки, нужно согласие всех участников из списка.',
  },
  'Meetings are turned off for your company. An administrator can turn them on under Meeting settings.':
    {
      uz: 'Kompaniyangizda uçraşuvlar óçirilgan. Administrator ularni “Uçraşuv sozlamalari” bólimida yoqişi mumkin.',
      ru: 'В вашей компании встречи отключены. Администратор может включить их в разделе «Настройки встреч».',
    },
  'Restricted meeting notes cannot be sent to a model.': {
    uz: 'Qat’iy maxfiy qaydlarni AI modeliga yuborib bólmaydi.',
    ru: 'Строго конфиденциальные заметки нельзя отправлять модели ИИ.',
  },
  'A workspace administrator must approve a model for this meeting’s classification.': {
    uz: 'Bu uçraşuvning maxfiylik darajasi uçun administrator AI modeliga ruxsat berişi kerak.',
    ru: 'Администратор должен разрешить модель ИИ для уровня конфиденциальности этой встречи.',
  },
  'The connection could not read the notes.': {
    uz: 'Ulaniş orqali qaydlarni óqib bólmadi.',
    ru: 'Через подключение не удалось прочитать заметки.',
  },
  'The notes are no longer available to you at the source.': {
    uz: 'Manbadagi qaydlar endi sizga oçiq emas.',
    ru: 'В источнике эти заметки вам больше не доступны.',
  },
  'The source notes exceed the 512 KiB limit.': {
    uz: 'Manbadagi qaydlar hajmi 512 KB çegarasidan oşadi.',
    ru: 'Объём заметок в источнике превышает предел в 512 КБ.',
  },
  'This connection no longer has approval to import the notes.': {
    uz: 'Bu ulaniş orqali qaydlarni import qilişga endi ruxsat yóq.',
    ru: 'Импортировать заметки через это подключение больше не разрешено.',
  },
  'The approval for this connection expired.': {
    uz: 'Bu ulaniş uçun berilgan ruxsat muddati tugagan.',
    ru: 'Срок разрешения для этого подключения истёк.',
  },
  'The source classification prevents this import.': {
    uz: 'Manbaning maxfiylik darajasi qaydlarni import qilişga yól qóymaydi.',
    ru: 'Уровень конфиденциальности источника не позволяет импортировать заметки.',
  },
  'Everyone must agree before the notes can be read.': {
    uz: 'Qaydlarni óqiş uçun hamma rozi bólişi kerak.',
    ru: 'Чтобы прочитать заметки, нужно согласие всех участников.',
  },
  'Someone withdrew their agreement.': {
    uz: 'Iştirokçilardan biri roziligini qaytarib oldi.',
    ru: 'Кто-то из участников отозвал согласие.',
  },
  'The connection is inactive.': { uz: 'Ulaniş faol emas.', ru: 'Подключение неактивно.' },
  'Source · {name}': { uz: 'Manba · {name}', ru: 'Источник · {name}' },
  'Import queued': { uz: 'Import navbatda', ru: 'Импорт в очереди' },
  'Refresh import status': { uz: 'Import holatini yangilaş', ru: 'Обновить статус импорта' },
  'Notes imported': { uz: 'Qaydlar import qilindi', ru: 'Заметки импортированы' },
  'The import ended before notes were stored.': {
    uz: 'Import qaydlar saqlanmasdan tugadi.',
    ru: 'Импорт завершился, но заметки не сохранились.',
  },
  'An administrator must approve this connection before you can import notes.': {
    uz: 'Qaydlarni import qilişdan oldin administrator bu ulanişga ruxsat berişi kerak.',
    ru: 'Чтобы импортировать заметки, администратор должен разрешить это подключение.',
  },
  'The connected source is unavailable or you no longer have access.': {
    uz: 'Ulangan manba işlamayapti yoki unga ruxsatingiz qolmagan.',
    ru: 'Подключённый источник недоступен, или у вас больше нет к нему доступа.',
  },
  'Source approval': { uz: 'Import uçun ruxsat', ru: 'Разрешение на импорт' },
  'Valid through {when}': { uz: 'Amal qiliş muddati: {when}', ru: 'Действует до {when}' },
  'Queuing import': { uz: 'Import navbatga qóyilmoqda', ru: 'Импорт ставится в очередь' },
  'Import new version': { uz: 'Yangi versiyani import qiliş', ru: 'Импортировать новую версию' },
  'Import notes': { uz: 'Qaydlarni import qiliş', ru: 'Импорт заметок' },
  Suggested: { uz: 'Taklif qilingan', ru: 'Предложено' },
  Dismissed: { uz: 'Rad etilgan', ru: 'Отклонено' },
  Summaries: { uz: 'Xulosalar', ru: 'Краткие итоги' },
  'Model-generated': { uz: 'AI tuzgan', ru: 'Составлено ИИ' },
  'Summary removed.': { uz: 'Xulosa óçirilgan.', ru: 'Краткий итог удалён.' },
  'Suggested work and decisions': {
    uz: 'Taklif qilingan vazifalar va qarorlar',
    ru: 'Предложенные задачи и решения',
  },
  'Decision recorded.': { uz: 'Qaror qayd etildi.', ru: 'Решение записано.' },
  'Suggestion dismissed.': { uz: 'Taklif rad etildi.', ru: 'Предложение отклонено.' },
  'Suggestion removed': { uz: 'Taklif óçirilgan', ru: 'Предложение удалено' },
  'Work created': { uz: 'Vazifa yaratildi', ru: 'Задача создана' },
  'Record decision': { uz: 'Qarorni qayd etiş', ru: 'Записать решение' },
  Dismiss: { uz: 'Rad etiş', ru: 'Отклонить' },
  'Dismiss {title}': { uz: 'Rad etiş: {title}', ru: 'Отклонить: {title}' },
  'Dismiss this suggestion from the list of items to review.': {
    uz: 'Taklifni rad etiş va kórib çiqiladiganlar róyxatidan olib taşlaş.',
    ru: 'Отклонить предложение и убрать его из списка на рассмотрение.',
  },
  'Dismiss suggestion': { uz: 'Taklifni rad etiş', ru: 'Отклонить предложение' },
  'Create work from suggestion': {
    uz: 'Taklif asosida vazifa yaratiş',
    ru: 'Создать задачу по предложению',
  },
  Objective: { uz: 'Maqsad', ru: 'Цель' },
  'Optional. The work is late once this day is over.': {
    uz: 'Ixtiyoriy. Şu kun tugagaç, vazifa muddati ótgan hisoblanadi.',
    ru: 'Необязательно. Задача считается просроченной, когда этот день закончится.',
  },
  'Creating work': { uz: 'Vazifa yaratilmoqda', ru: 'Задача создаётся' },
  'Follow-up suggestions': { uz: 'Keyingi qadamlar bóyiça takliflar', ru: 'Предложения по итогам' },
  Processing: { uz: 'Qayta işlanmoqda', ru: 'Обрабатывается' },
  'Everyone listed must agree before notes can be processed.': {
    uz: 'Qaydlarni qayta işlaş uçun róyxatdagilarning hammasi rozi bólişi kerak.',
    ru: 'Чтобы обработать заметки, нужно согласие всех участников из списка.',
  },
  'Someone withdrew consent.': {
    uz: 'Iştirokçilardan biri roziligini qaytarib oldi.',
    ru: 'Кто-то из участников отозвал согласие.',
  },
  'This provider is no longer approved for the request.': {
    uz: 'Bunday sórov uçun bu xizmatga endi ruxsat yóq.',
    ru: 'Этот сервис больше не разрешён для такого запроса.',
  },
  'The provider approval expired.': {
    uz: 'Xizmatga berilgan ruxsat muddati tugagan.',
    ru: 'Срок разрешения для сервиса истёк.',
  },
  'The approval does not cover the classification of these notes.': {
    uz: 'Berilgan ruxsat bu qaydlarning maxfiylik darajasiga taalluqli emas.',
    ru: 'Разрешение не распространяется на уровень конфиденциальности этих заметок.',
  },
  'Workspace policy blocked the model call.': {
    uz: 'Taşkilot qoidalari qaydlarni AI modeliga yuborişga ruxsat bermadi.',
    ru: 'Правила организации не разрешили обратиться к модели ИИ.',
  },
  'The model could not complete the request.': {
    uz: 'AI modeli sórovni bajara olmadi.',
    ru: 'Модель ИИ не смогла выполнить запрос.',
  },
  'The model returned a result Ensemus could not use.': {
    uz: 'AI modeli Ensemus foydalana olmaydigan natija qaytardi.',
    ru: 'Модель ИИ вернула результат, который Ensemus не может использовать.',
  },
  'The model call timed out.': {
    uz: 'AI modeli belgilangan vaqtda javob bermadi.',
    ru: 'Модель ИИ не ответила вовремя.',
  },
  'A newer version of the notes replaced this request.': {
    uz: 'Qaydlarning yangi versiyasi paydo bóldi, şuning uçun bu sórov tóxtatildi.',
    ru: 'Появилась новая версия заметок, поэтому этот запрос остановлен.',
  },
  'The meeting notes were removed.': {
    uz: 'Uçraşuv qaydlari óçirilgan.',
    ru: 'Заметки о встрече удалены.',
  },
  'Meeting processing': { uz: 'Uçraşuv qaydlarini qayta işlaş', ru: 'Обработка заметок о встрече' },
  'Send version {version} of these notes to the approved model you choose.': {
    uz: 'Qaydlarning {version}-versiyasini ruxsat etilgan AI modellaridan biriga yuboring.',
    ru: 'Отправьте версию {version} этих заметок одной из разрешённых моделей ИИ.',
  },
  'Result and provider': { uz: 'Natija va xizmat', ru: 'Результат и сервис' },
  'Choose a result and provider': {
    uz: 'Natija va xizmatni tanlang',
    ru: 'Выберите результат и сервис',
  },
  'Queueing request': { uz: 'Sórov navbatga qóyilmoqda', ru: 'Запрос ставится в очередь' },
  'Queue request': { uz: 'Qayta işlaşga yuboriş', ru: 'Отправить на обработку' },
  'Request submitted.': { uz: 'Sórov yuborildi.', ru: 'Запрос отправлен.' },
  'Recent processing requests': {
    uz: 'Sónggi qayta işlaş sórovlari',
    ru: 'Последние запросы на обработку',
  },
  'Meeting providers': { uz: 'Uçraşuvlar uçun xizmatlar', ru: 'Сервисы для встреч' },
  'Set which services may handle meeting notes and what each one is approved to do.': {
    uz: 'Uçraşuv qaydlari bilan qaysi xizmatlar işlaşi va ularning har biriga nimaga ruxsat berilişini belgilang.',
    ru: 'Укажите, какие сервисы могут работать с заметками о встречах и что разрешено каждому из них.',
  },
  Suggestions: { uz: 'Takliflar', ru: 'Предложения' },
  'Provider approved.': { uz: 'Xizmatga ruxsat berildi.', ru: 'Сервис разрешён.' },
  'Approval revoked.': { uz: 'Ruxsat bekor qilindi.', ru: 'Разрешение отозвано.' },
  'Connect a meeting notes source or activate a model profile to approve it here.': {
    uz: 'Qaydlar manbasini ulang yoki AI modelini yoqing, keyin unga şu yerda ruxsat berişingiz mumkin.',
    ru: 'Подключите источник заметок или включите модель ИИ, и тогда их можно будет разрешить здесь.',
  },
  'provider:Approvals': { uz: 'Berilgan ruxsatlar', ru: 'Выданные разрешения' },
  'provider:Approved': { uz: 'Ruxsat berilgan', ru: 'Разрешено' },
  'No providers approved': {
    uz: 'Heç qaysi xizmatga ruxsat berilmagan',
    ru: 'Разрешённых сервисов пока нет',
  },
  'Approved providers will appear here with their expiry dates.': {
    uz: 'Ruxsat berilgan xizmatlar va ruxsat muddatlari şu yerda kórinadi.',
    ru: 'Здесь появятся разрешённые сервисы и сроки их разрешений.',
  },
  'Model profile': { uz: 'AI modeli', ru: 'Модель ИИ' },
  'Notes connection': { uz: 'Qaydlar uçun ulaniş', ru: 'Подключение для заметок' },
  'Terms {reference}': { uz: 'Şartlar: {reference}', ru: 'Условия: {reference}' },
  'Expires {when}': { uz: 'Amal qiliş muddati: {when}', ru: 'Срок действия: до {when}' },
  'Future runs can no longer use this approval.': {
    uz: 'Keyingi işga tuşirişlarda bu ruxsat amal qilmaydi.',
    ru: 'При следующих запусках это разрешение действовать не будет.',
  },
  'Revoke approval': { uz: 'Ruxsatni bekor qiliş', ru: 'Отозвать разрешение' },
  'Approve a model': { uz: 'AI modeliga ruxsat beriş', ru: 'Разрешить модель ИИ' },
  'Approve a notes connection': {
    uz: 'Qaydlar ulanişiga ruxsat beriş',
    ru: 'Разрешить подключение для заметок',
  },
  'Choose a provider': { uz: 'Xizmatni tanlang', ru: 'Выберите сервис' },
  'Allowed purposes': { uz: 'Nimaga ruxsat beriladi', ru: 'Что разрешено' },
  'Summarize notes': { uz: 'Qaydlardan xulosa tuziş', ru: 'Составлять краткие итоги' },
  'Suggest work and decisions': {
    uz: 'Vazifa va qarorlarni taklif qiliş',
    ru: 'Предлагать задачи и решения',
  },
  'Terms reference': { uz: 'Şartlar hujjati', ru: 'Документ с условиями' },
  'Approval ends': { uz: 'Ruxsat tugaydigan vaqt', ru: 'Разрешение действует до' },
  'Approve provider': { uz: 'Xizmatga ruxsat beriş', ru: 'Разрешить сервис' },
  'Say what you want in a sentence. You get a private preview to check and edit, then decide whether to create the work.':
    {
      uz: 'Nima kerakligini bir gapda yozing. Ensemus faqat ózingizga kórinadigan qoralama tayyorlaydi: uni tekşirib, tuzatasiz va vazifa yaratiş-yaratmaslikni ózingiz hal qilasiz.',
      ru: 'Напишите одним предложением, что вам нужно. Вы получите черновик, который видите только вы: проверьте его, поправьте и решите, создавать ли задачу.',
    },
  'Suggestions come from simple fixed rules, not an AI model. Only you can read these drafts, even when an administrator is viewing the company.':
    {
      uz: 'Takliflar AI modeli emas, oddiy tayyor qoidalar asosida tuziladi. Bu qoralamalarni faqat siz óqiy olasiz, hatto administrator kompaniya ma’lumotlarini kórayotganda ham.',
      ru: 'Подсказки составляются по простым готовым правилам, без модели ИИ. Эти черновики видны только вам, даже когда данные компании просматривает администратор.',
    },
  'Your recent drafts': { uz: 'Sónggi qoralamalaringiz', ru: 'Ваши последние черновики' },
  'Your drafts': { uz: 'Qoralamalaringiz', ru: 'Ваши черновики' },
  'Needs your review': { uz: 'Tekşirişingiz kerak', ru: 'Нужно проверить' },
  Discarded: { uz: 'Voz keçilgan', ru: 'Черновик отменён' },
  'No drafts yet. Each outcome you describe is kept here until you create it or discard it.': {
    uz: 'Hozirça qoralamalar yóq. Siz tasvirlagan har bir natija vazifaga aylantirilguniça yoki undan voz keçguningizça şu yerda saqlanadi.',
    ru: 'Черновиков пока нет. Каждое ваше описание хранится здесь, пока вы не создадите по нему задачу или не откажетесь от него.',
  },
  'What outcome do you want?': {
    uz: 'Sizga qanday natija kerak?',
    ru: 'Какой результат вам нужен?',
  },
  'Write it in your own words. This saves a private preview. Nothing runs and no message is sent.':
    {
      uz: 'Óz sózlaringiz bilan yozing. Faqat ózingizga kórinadigan qoralama saqlanadi. Heç narsa işga tuşmaydi va heç kimga xabar yuborilmaydi.',
      ru: 'Напишите своими словами. Сохранится черновик, который видите только вы. Ничего не запустится, и никому не придёт сообщение.',
    },
  'Today where you are': { uz: 'Sizda bugun qaysi sana', ru: 'Сегодняшняя дата у вас' },
  'Check this date. Words such as tomorrow and Friday use this value.': {
    uz: 'Sanani tekşiring. Matnda tomorrow yoki by Friday kabi inglizça iboralar bólsa, muddat şu sanadan hisoblanadi.',
    ru: 'Проверьте дату. От неё считается срок, если в тексте есть английские слова вроде tomorrow или by Friday.',
  },
  'Preparing the preview': { uz: 'Qoralama tayyorlanmoqda', ru: 'Черновик готовится' },
  'Review a private preview': { uz: 'Qoralamani kóriş', ru: 'Посмотреть черновик' },
  'Review an outcome': { uz: 'Qoralamani tekşiriş', ru: 'Проверка черновика' },
  'Review your outcome': { uz: 'Qoralamani tekşiring', ru: 'Проверьте черновик' },
  'Only you can read this preview. Simple rules suggested a starting point; check it, change what you need, and you decide whether to create the work.':
    {
      uz: 'Bu qoralamani faqat siz óqiy olasiz. U oddiy qoidalar asosida tuzilgan: tekşiring, kerakli joylarini ózgartiring va vazifa yaratiş-yaratmaslikni ózingiz hal qiling.',
      ru: 'Этот черновик видите только вы. Он составлен по простым правилам: проверьте его, измените что нужно и решите, создавать ли задачу.',
    },
  'Previously selected prerequisite is no longer readable. Remove it, or ask its owner to restore access.':
    {
      uz: 'Avval tanlangan vazifa endi sizga kórinmaydi. Uni olib taşlang yoki mas’ul xodimdan ruxsatni qaytarişni sórang.',
      ru: 'Ранее выбранная задача вам больше не видна. Уберите её или попросите ответственного вернуть доступ.',
    },
  'The selected person is no longer active': {
    uz: 'Tanlangan xodim endi kompaniyada işlamaydi',
    ru: 'Выбранный сотрудник больше не работает в компании',
  },
  'Changes saved. Review this version before creating Work.': {
    uz: 'Ózgarişlar saqlandi. Vazifa yaratişdan oldin şu versiyani tekşiring.',
    ru: 'Изменения сохранены. Прежде чем создать задачу, проверьте эту версию.',
  },
  'Saved preview': { uz: 'Saqlangan qoralama', ru: 'Сохранённый черновик' },
  'No date chosen': { uz: 'Sana tanlanmagan', ru: 'Дата не выбрана' },
  'Success requirements': { uz: 'Natijaga qóyiladigan talablar', ru: 'Требования к результату' },
  'File attached; a person checks the requested name and content.': {
    uz: 'Fayl biriktirilgani tekşiriladi, nomi va mazmunini esa xodim kórib çiqadi.',
    ru: 'Автоматически проверяется, что файл прикреплён. Название и содержание проверяет сотрудник.',
  },
  'Manual check; this adds no automatic completion test.': {
    uz: 'Xodim ózi tekşiradi. Vazifani yakunlaş uçun avtomatik tekşiruv qóşilmaydi.',
    ru: 'Проверяет сотрудник. Автоматической проверки перед завершением задачи не будет.',
  },
  'No additional automatic completion tests.': {
    uz: 'Vazifani yakunlaş uçun qóşimça avtomatik tekşiruvlar yóq.',
    ru: 'Дополнительных автоматических проверок перед завершением нет.',
  },
  'Creating this work starts nothing by itself: no assistant, workflow or AI model, and nothing is sent outside Ensemus. Its owner chooses how to do it later.':
    {
      uz: 'Vazifa yaratilganda heç narsa óz-ózidan boşlanmaydi: na yordamçi, na jarayon, na AI modeli. Ensemus’dan taşqariga ham heç narsa yuborilmaydi. Uni qanday bajarişni keyinroq mas’ul xodim tanlaydi.',
      ru: 'Сама по себе созданная задача ничего не запускает: ни ассистента, ни процесс, ни модель ИИ. За пределы Ensemus тоже ничего не отправляется. Как её выполнять, позже решит ответственный.',
    },
  'Your words or the related workflow suggest possible assistant use and an external action. Those would need their own later authorization.':
    {
      uz: 'Tavsifingiz yoki tegişli jarayonga kóra, yordamçi va taşqi tizimdagi amal kerak bólişi mumkin. Ularga keyinroq alohida ruxsat beriş kerak bóladi.',
      ru: 'Судя по вашему описанию или связанному процессу, могут понадобиться ассистент и действие во внешней системе. Разрешение на них нужно будет дать позже и отдельно.',
    },
  'Your words or the related workflow suggest possible assistant use. Those would need their own later authorization.':
    {
      uz: 'Tavsifingiz yoki tegişli jarayonga kóra, yordamçi kerak bólişi mumkin. Unga keyinroq alohida ruxsat beriş kerak bóladi.',
      ru: 'Судя по вашему описанию или связанному процессу, может понадобиться ассистент. Разрешение на это нужно будет дать позже и отдельно.',
    },
  'Your words or the related workflow suggest an external action. Those would need their own later authorization.':
    {
      uz: 'Tavsifingiz yoki tegişli jarayonga kóra, taşqi tizimda amal bajariş kerak bólişi mumkin. Unga keyinroq alohida ruxsat beriş kerak bóladi.',
      ru: 'Судя по вашему описанию или связанному процессу, может понадобиться действие во внешней системе. Разрешение на него нужно будет дать позже и отдельно.',
    },
  'Check {points}.': { uz: 'Tekşirib kóring: {points}.', ru: 'Обратите внимание: {points}.' },
  'the missing or unclear date': {
    uz: 'muddat kórsatilmagan yoki noaniq',
    ru: 'срок не указан или указан неясно',
  },
  'the suggested owner': {
    uz: 'mas’ul xodim taxminan tanlangan',
    ru: 'ответственный выбран предположительно',
  },
  'how success will be checked': {
    uz: 'natija qanday tekşirilişi belgilanmagan',
    ru: 'не указано, как проверить результат',
  },
  'Create this Work': { uz: 'Vazifani yaratiş', ru: 'Создание задачи' },
  'This creates the work exactly as the saved preview above shows it. Save any edits first: changes you have not saved are not included.':
    {
      uz: 'Vazifa yuqoridagi saqlangan qoralamada qanday bólsa, aynan şunday yaratiladi. Avval ózgarişlarni saqlang: saqlanmaganlari vazifaga kirmaydi.',
      ru: 'Задача будет создана точно такой, как в сохранённом черновике выше. Сначала сохраните правки: несохранённые изменения в неё не войдут.',
    },
  'Confirm and create Work': {
    uz: 'Tasdiqlaş va vazifa yaratiş',
    ru: 'Подтвердить и создать задачу',
  },
  'I have reviewed the saved owner, who can see it, date and success requirements.': {
    uz: 'Saqlangan ma’lumotlarni tekşirdim: mas’ul xodim, vazifani kimlar kóra olişi, muddat va natijaga qóyiladigan talablar.',
    ru: 'Сохранённые данные проверены: ответственный, кому видна задача, срок и требования к результату.',
  },
  'Discard this draft': { uz: 'Qoralamadan voz keçiş', ru: 'Отказаться от черновика' },
  'Work was created from this exact preview.': {
    uz: 'Vazifa aynan şu qoralama asosida yaratildi.',
    ru: 'Задача создана точно по этому черновику.',
  },
  'Open the Work': { uz: 'Vazifani oçiş', ru: 'Открыть задачу' },
  'This private draft was discarded. Nothing was created.': {
    uz: 'Bu qoralamadan voz keçilgan. Heç narsa yaratilmagan.',
    ru: 'Вы отказались от этого черновика. Ничего не создано.',
  },
  'File attached; a person checks the requested proposal name and content': {
    uz: 'Taklif fayli biriktirilgan; nomi va mazmunini xodim tekşiradi',
    ru: 'Прикреплён файл с предложением; название и содержание проверяет сотрудник',
  },
  'File attached; a person checks the requested report name and content': {
    uz: 'Hisobot fayli biriktirilgan; nomi va mazmunini xodim tekşiradi',
    ru: 'Прикреплён файл с отчётом; название и содержание проверяет сотрудник',
  },
  'File attached; a person checks the requested brief name and content': {
    uz: 'Topşiriq fayli biriktirilgan; nomi va mazmunini xodim tekşiradi',
    ru: 'Прикреплён файл с заданием; название и содержание проверяет сотрудник',
  },
  'File attached; a person checks the requested summary name and content': {
    uz: 'Xulosa fayli biriktirilgan; nomi va mazmunini xodim tekşiradi',
    ru: 'Прикреплён файл со сводкой; название и содержание проверяет сотрудник',
  },
  'File attached; a person checks the requested document name and content': {
    uz: 'Hujjat fayli biriktirilgan; nomi va mazmunini xodim tekşiradi',
    ru: 'Прикреплён файл с документом; название и содержание проверяет сотрудник',
  },
  'File attached; a person checks the requested draft name and content': {
    uz: 'Qoralama fayli biriktirilgan; nomi va mazmunini xodim tekşiradi',
    ru: 'Прикреплён файл с черновиком; название и содержание проверяет сотрудник',
  },
  'A person approves the result': {
    uz: 'Natijani xodim tasdiqlaydi',
    ru: 'Результат согласует сотрудник',
  },
  'The accountable owner confirms the outcome': {
    uz: 'Natijani mas’ul xodim tasdiqlaydi',
    ru: 'Результат подтверждает ответственный',
  },
  'Client status update': {
    uz: 'Mijozga işning borişi haqida xabar beriş',
    ru: 'Отчёт клиенту о ходе работы',
  },
  'Meeting actions': { uz: 'Uçraşuv yakunlari bóyiça vazifalar', ru: 'Задачи по итогам встречи' },
  'Project invoice handoff': {
    uz: 'Loyihani hisob-faktura uçun topşiriş',
    ru: 'Передача проекта для выставления счёта',
  },
  'New employee onboarding': {
    uz: 'Yangi xodimni işga moslaştiriş',
    ru: 'Адаптация нового сотрудника',
  },
  'Opportunity won': { uz: 'Muvaffaqiyatli bitim', ru: 'Успешная сделка' },
  'Edit the preview': { uz: 'Qoralamani tahrirlaş', ru: 'Редактирование черновика' },
  Outcome: { uz: 'Kutilayotgan natija', ru: 'Ожидаемый результат' },
  'Due date (optional)': { uz: 'Muddat (ixtiyoriy)', ru: 'Срок (необязательно)' },
  'A date without a time. Unclear dates stay empty until you choose one.': {
    uz: 'Faqat sana, vaqtsiz. Matndagi sana noaniq bólsa, ózingiz tanlamaguningizça maydon bóş turadi.',
    ru: 'Только дата, без времени. Если из текста она неясна, поле останется пустым, пока вы её не выберете.',
  },
  'Previously selected person is no longer active': {
    uz: 'Avval tanlangan xodim endi kompaniyada işlamaydi',
    ru: 'Ранее выбранный сотрудник больше не работает в компании',
  },
  'Related workflow suggestion (optional)': {
    uz: 'Mos keladigan jarayon (ixtiyoriy)',
    ru: 'Подходящий процесс (необязательно)',
  },
  'No workflow suggestion': { uz: 'Jarayon taklif qilinmagan', ru: 'Без процесса' },
  'A suggestion for later. Confirming this preview creates ordinary Work and does not start this workflow.':
    {
      uz: 'Bu keyingi qadam uçun taklif. Qoralama tasdiqlansa, oddiy vazifa yaratiladi, jarayon esa boşlanmaydi.',
      ru: 'Это подсказка на будущее. После подтверждения черновика появится обычная задача, а сам процесс не запустится.',
    },
  'File attached; a person checks the requested name and content. Approval is required only if you select reviewer approval. A manual check adds no automatic completion test.':
    {
      uz: 'Fayl tanlansa, uning biriktirilgani avtomatik tekşiriladi, nomi va mazmunini esa xodim kórib çiqadi. Tasdiqlaş faqat “Vazifani tekşiruvçi tasdiqlaydi” tanlanganda talab qilinadi. Xodim ózi tekşirsa, avtomatik tekşiruv qóşilmaydi.',
      ru: 'Если выбран файл, автоматически проверяется только то, что он прикреплён, а название и содержание проверяет сотрудник. Согласование требуется, только если выбрать «Задачу согласует проверяющий». Проверка сотрудником не добавляет автоматической проверки перед завершением.',
    },
  'Requirement {number}': { uz: '{number}-talab', ru: 'Требование {number}' },
  'Add a requirement (optional)': {
    uz: 'Talab qóşiş (ixtiyoriy)',
    ru: 'Добавить требование (необязательно)',
  },
  'How requirement {number} is checked': {
    uz: '{number}-talab qanday tekşiriladi',
    ru: 'Как проверяется требование {number}',
  },
  'A person checks it': { uz: 'Xodim tekşiradi', ru: 'Проверяет сотрудник' },
  'A file is attached; a person checks it': {
    uz: 'Fayl biriktiriladi, uni xodim tekşiradi',
    ru: 'Прикреплён файл, его проверяет сотрудник',
  },
  'A reviewer approves the work': {
    uz: 'Vazifani tekşiruvçi tasdiqlaydi',
    ru: 'Задачу согласует проверяющий',
  },
  'Keep requirement {number}': {
    uz: '{number}-talabni qoldiriş',
    ru: 'Оставить требование {number}',
  },
  'Work that must finish first': {
    uz: 'Avval yakunlanişi kerak bólgan vazifalar',
    ru: 'Задачи, которые нужно завершить сначала',
  },
  'Browse 50 readable items at a time. Saved selections remain shown on every page. Save changes before browsing; access is checked again when you save and confirm.':
    {
      uz: 'Bir sahifada ózingizga oçiq 50 tagaça vazifa kórsatiladi. Saqlangan tanlovlaringiz har bir sahifada kórinib turadi. Keyingi sahifaga ótişdan oldin ózgarişlarni saqlang. Saqlaş va tasdiqlaşda ruxsatlar qayta tekşiriladi.',
      ru: 'На странице показано до 50 доступных вам задач. Сохранённый выбор виден на каждой странице. Прежде чем листать дальше, сохраните изменения. При сохранении и подтверждении доступ проверяется ещё раз.',
    },
  'No readable Work is available to select.': {
    uz: 'Tanlaş uçun sizga oçiq vazifalar yóq.',
    ru: 'Доступных вам задач для выбора нет.',
  },
  'Browse the next prerequisites (save changes first)': {
    uz: 'Keyingi vazifalar (avval ózgarişlarni saqlang)',
    ru: 'Следующие задачи (сначала сохраните изменения)',
  },
  'Saving the preview': { uz: 'Qoralama saqlanmoqda', ru: 'Черновик сохраняется' },
  'Save changes and review again': {
    uz: 'Ózgarişlarni saqlab, qayta tekşiriş',
    ru: 'Сохранить и проверить ещё раз',
  },
  'A custom record is a list your company keeps in its own shape, such as suppliers or equipment, with the fields your team chooses.':
    {
      uz: 'Reyestr — kompaniyangiz óziga mos şaklda yuritadigan róyxat, masalan, yetkazib beruvçilar yoki uskunalar. Maydonlarini jamoangiz tanlaydi.',
      ru: 'Реестр — это список, который компания ведёт в удобном ей виде, например поставщики или оборудование. Поля для него выбирает ваша команда.',
    },
  'Create record type': { uz: 'Reyestr yaratiş', ru: 'Создать реестр' },
  'Record types': { uz: 'Reyestrlar róyxati', ru: 'Список реестров' },
  'Open a type to see its records or add one.': {
    uz: 'Yozuvlarni kóriş yoki yangisini qóşiş uçun reyestrni oçing.',
    ru: 'Откройте реестр, чтобы посмотреть записи или добавить новую.',
  },
  '{count} fields · field layout version {version}': {
    uz: '{count} ta maydon · maydonlar tóplami, {version}-versiya',
    ru: {
      one: '{count} поле · набор полей, версия {version}',
      few: '{count} поля · набор полей, версия {version}',
      many: '{count} полей · набор полей, версия {version}',
    },
  },
  'No record types yet': { uz: 'Hali reyestrlar yóq', ru: 'Реестров пока нет' },
  'Create a type, such as Suppliers or Equipment, and choose the fields your team fills in for each one.':
    {
      uz: 'Reyestr yarating, masalan, “Yetkazib beruvçilar” yoki “Uskunalar”, va jamoangiz har bir yozuvda tóldiradigan maydonlarni tanlang.',
      ru: 'Создайте реестр, например «Поставщики» или «Оборудование», и выберите поля, которые команда будет заполнять в каждой записи.',
    },
  'An administrator can set up record types, such as Suppliers or Equipment, for your team to fill in.':
    {
      uz: 'Jamoangiz tóldirişi uçun administrator reyestrlar yaratişi mumkin, masalan, “Yetkazib beruvçilar” yoki “Uskunalar”.',
      ru: 'Администратор может создать реестры, например «Поставщики» или «Оборудование», чтобы ваша команда их заполняла.',
    },
  'Create custom type': { uz: 'Yangi reyestr', ru: 'Новый реестр' },
  'Back to custom records': { uz: 'Reyestrlarga qaytiş', ru: 'Назад к реестрам' },
  'Name the kind of record, such as Suppliers or Equipment, and choose the fields your team fills in. You can add more fields later.':
    {
      uz: 'Reyestrga nom bering, masalan, “Yetkazib beruvçilar” yoki “Uskunalar”, va jamoangiz tóldiradigan maydonlarni tanlang. Maydonlarni keyin ham qóşiş mumkin.',
      ru: 'Назовите реестр, например «Поставщики» или «Оборудование», и выберите поля, которые будет заполнять команда. Добавить поля можно и позже.',
    },
  'Creating record types is not part of your role': {
    uz: 'Rolingiz reyestr yaratişga ruxsat bermaydi',
    ru: 'Ваша роль не позволяет создавать реестры',
  },
  'Ask an administrator in your organization to set up the record type.': {
    uz: 'Reyestr yaratişni taşkilotingiz administratoridan sórang.',
    ru: 'Попросите администратора вашей организации создать реестр.',
  },
  'Edit custom type': { uz: 'Reyestrni tahrirlaş', ru: 'Редактирование реестра' },
  'type:Back to {name}': { uz: '“{name}” reyestriga qaytiş', ru: 'Назад к реестру «{name}»' },
  'Edit {name}': { uz: 'Tahrirlaş: {name}', ru: 'Изменить: {name}' },
  'Saving creates a new version of the fields. Existing records keep what they hold while they are updated in the background.':
    {
      uz: 'Saqlaganda maydonlar tóplamining yangi versiyasi yaratiladi. Mavjud yozuvlar birin-ketin yangilanadi, ulardagi ma’lumotlar yóqolmaydi.',
      ru: 'При сохранении появится новая версия набора полей. Существующие записи обновятся постепенно, их данные сохранятся.',
    },
  'Changing record types is not part of your role': {
    uz: 'Rolingiz reyestrlarni ózgartirişga ruxsat bermaydi',
    ru: 'Ваша роль не позволяет менять реестры',
  },
  'Ask an administrator in your organization to change these fields.': {
    uz: 'Bu maydonlarni ózgartirişni taşkilotingiz administratoridan sórang.',
    ru: 'Попросите администратора вашей организации изменить эти поля.',
  },
  'Create record': { uz: 'Yozuv qóşiş', ru: 'Добавить запись' },
  'New {name} record': {
    uz: '“{name}” reyestriga yangi yozuv',
    ru: 'Новая запись в реестре «{name}»',
  },
  'The record will be yours. You choose who else can see it, within the limits of this type.': {
    uz: 'Yozuv uçun siz mas’ul bólasiz. Uni yana kimlar kórişini reyestr ruxsat bergan doirada ózingiz tanlaysiz.',
    ru: 'Ответственным за запись будете вы. Кому ещё она видна, вы выберете сами в пределах, заданных реестром.',
  },
  'This type is archived': { uz: 'Bu reyestr arxivda', ru: 'Этот реестр в архиве' },
  'It no longer takes new records. Its existing records are still there to read.': {
    uz: 'Unga endi yangi yozuv qóşib bólmaydi. Mavjud yozuvlarni óqiş mumkin.',
    ru: 'Новые записи в него больше не добавляются. Существующие можно читать.',
  },
  'It no longer takes new records.': {
    uz: 'Unga endi yangi yozuv qóşib bólmaydi.',
    ru: 'Новые записи в него больше не добавляются.',
  },
  'Custom type': { uz: 'Reyestr', ru: 'Реестр' },
  'Each record here follows the same fields. Open one to see or change it.': {
    uz: 'Bu yerdagi barça yozuvlarning maydonlari bir xil. Kóriş yoki ózgartiriş uçun yozuvni oçing.',
    ru: 'У всех записей здесь одинаковые поля. Откройте запись, чтобы посмотреть или изменить её.',
  },
  'Edit type fields': { uz: 'Maydonlarni ózgartiriş', ru: 'Изменить поля' },
  'The new version is saved. Existing records are updated in the background; a record that cannot be updated keeps its earlier version.':
    {
      uz: 'Yangi versiya saqlandi. Mavjud yozuvlar birin-ketin yangilanadi. Yangilab bólmagan yozuv avvalgi versiyada qoladi.',
      ru: 'Новая версия сохранена. Существующие записи обновляются постепенно. Если запись обновить не удастся, она останется в прежней версии.',
    },
  'Who can see records, at the least': {
    uz: 'Yozuvlarning eng past maxfiylik darajasi',
    ru: 'Минимальный уровень конфиденциальности записей',
  },
  Fields: { uz: 'Maydonlar', ru: 'Поля' },
  'Field layout version': { uz: 'Maydonlar tóplami versiyasi', ru: 'Версия набора полей' },
  Records: { uz: 'Yozuvlar', ru: 'Записи' },
  'Filter by': { uz: 'Qaysi maydon bóyiça', ru: 'Поле для отбора' },
  Equals: { uz: 'Qiymati', ru: 'Значение' },
  'Filter records': { uz: 'Yozuvlarni filtrlaş', ru: 'Отобрать записи' },
  'Clear filter': { uz: 'Filtrni tozalaş', ru: 'Сбросить фильтр' },
  'Readable {name} records': {
    uz: '“{name}” reyestridagi ózingizga oçiq yozuvlar',
    ru: 'Доступные вам записи реестра «{name}»',
  },
  'Field layout': { uz: 'Maydonlar tóplami', ru: 'Набор полей' },
  'Version {version}': { uz: '{version}-versiya', ru: 'Версия {version}' },
  'Version {version} (earlier)': {
    uz: '{version}-versiya (avvalgi)',
    ru: 'Версия {version} (прежняя)',
  },
  'No records match this filter': {
    uz: 'Bu filtrga mos yozuvlar yóq',
    ru: 'По этому фильтру ничего не найдено',
  },
  'No records yet': { uz: 'Hali yozuvlar yóq', ru: 'Записей пока нет' },
  'Try another value, or clear the filter to see every record you can read.': {
    uz: 'Boşqa qiymatni kiriting yoki ózingizga oçiq barça yozuvlarni kóriş uçun filtrni tozalang.',
    ru: 'Укажите другое значение или сбросьте фильтр, чтобы увидеть все доступные вам записи.',
  },
  'Records you create, and records others share with you, appear here.': {
    uz: 'Siz qóşgan va boşqalar siz uçun oçgan yozuvlar şu yerda kórinadi.',
    ru: 'Здесь появятся записи, которые добавите вы или откроют для вас другие.',
  },
  'This type has been archived, so it no longer takes new records.': {
    uz: 'Reyestr arxivga olingan, şuning uçun unga yangi yozuv qóşib bólmaydi.',
    ru: 'Реестр перенесён в архив, поэтому новые записи в него не добавляются.',
  },
  'Updates to existing records': {
    uz: 'Mavjud yozuvlarni yangilaş',
    ru: 'Обновление существующих записей',
  },
  'When you change the fields, existing records are updated in the background. A record that cannot be updated keeps its earlier version, and its owner can correct it before you retry.':
    {
      uz: 'Maydonlarni ózgartirganingizda mavjud yozuvlar birin-ketin yangilanadi. Yangilab bólmagan yozuv avvalgi versiyada qoladi. Qayta urinişdan oldin uni mas’ul xodim tuzatişi mumkin.',
      ru: 'Когда вы меняете поля, существующие записи обновляются постепенно. Если запись обновить не удалось, она остаётся в прежней версии. Ответственный может исправить её, прежде чем вы повторите обновление.',
    },
  'Version {from} → {to}': { uz: 'Versiya: {from} → {to}', ru: 'Версия {from} → {to}' },
  '{updated} updated · {failed} could not be updated and keep their earlier version': {
    uz: 'Yangilandi: {updated} · avvalgi versiyada qoldi: {failed}',
    ru: 'Обновлено: {updated} · не удалось обновить, остались в прежней версии: {failed}',
  },
  'Retry remaining records': {
    uz: 'Qolgan yozuvlarni qayta yangilaş',
    ru: 'Повторить для оставшихся записей',
  },
  'The fields have not changed since this type was created.': {
    uz: 'Reyestr yaratilganidan beri maydonlar ózgarmagan.',
    ru: 'С момента создания реестра поля не менялись.',
  },
  'Make records of this type more private': {
    uz: 'Reyestr yozuvlarining maxfiyligini oşiriş',
    ru: 'Повысить конфиденциальность записей реестра',
  },
  'This also moves existing records up to the new level. Their owners keep them, and people who no longer qualify lose access. You cannot undo this for this type.':
    {
      uz: 'Mavjud yozuvlar ham yangi darajaga ótadi. Mas’ul xodimlar óz yozuvlarini kóraveradi, yangi darajaga mos kelmaydiganlar esa ularni kóra olmay qoladi. Bu reyestr uçun ózgarişni ortga qaytarib bólmaydi.',
      ru: 'Существующие записи тоже перейдут на новый уровень. У ответственных доступ останется, а те, кому новый уровень не положен, его потеряют. Отменить это для реестра нельзя.',
    },
  'New lowest level': { uz: 'Yangi eng past daraja', ru: 'Новый минимальный уровень' },
  'This record still uses an earlier version of the fields. What it holds is shown below. If an update fails, that version stays as it is.':
    {
      uz: 'Bu yozuvda hali maydonlarning avvalgi versiyasi işlatiladi. Undagi ma’lumotlar quyida kórsatilgan. Yangilab bólmasa, şu versiya óz holiça qoladi.',
      ru: 'В этой записи пока прежняя версия набора полей. Её данные показаны ниже. Если обновить запись не удастся, эта версия останется без изменений.',
    },
  'Not specified': { uz: 'Kórsatilmagan', ru: 'Не указано' },
  'This type has no fields beyond the record name.': {
    uz: 'Bu reyestrda yozuv nomidan boşqa maydon yóq.',
    ru: 'В этом реестре нет других полей, кроме названия записи.',
  },
  'Related record': { uz: 'Boǵlangan yozuv', ru: 'Связанная запись' },
  Unlink: { uz: 'Boǵlanişni uziş', ru: 'Убрать связь' },
  'Unlink {name}': { uz: 'Boǵlanişni uziş: {name}', ru: 'Убрать связь: {name}' },
  'Records connected to this one that you can read appear here.': {
    uz: 'Şu yozuvga boǵlangan va ózingizga oçiq yozuvlar şu yerda kórinadi.',
    ru: 'Здесь появятся доступные вам записи, связанные с этой.',
  },
  'This type does not connect to other records.': {
    uz: 'Bu reyestr boşqa yozuvlar bilan boǵlanmaydi.',
    ru: 'Этот реестр не связан с другими записями.',
  },
  'Next readable relations': { uz: 'Keyingi boǵlangan yozuvlar', ru: 'Следующие связанные записи' },
  'Add {label}': { uz: 'Qóşiş: {label}', ru: 'Добавить: {label}' },
  'Choose a readable record': { uz: 'Yozuvni tanlang', ru: 'Выберите запись' },
  'Link record': { uz: 'Yozuvni boǵlaş', ru: 'Связать запись' },
  'Next readable choices': { uz: 'Keyingi yozuvlar', ru: 'Показать следующие записи' },
  'There are no records you can read to connect yet.': {
    uz: 'Boǵlaş uçun ózingizga oçiq yozuvlar hozirça yóq.',
    ru: 'Доступных вам записей для связи пока нет.',
  },
  'record:Type': { uz: 'Reyestr', ru: 'Реестр' },
  'Remove this record': { uz: 'Yozuvni óçiriş', ru: 'Удаление записи' },
  'It stops appearing in custom records and in anything made from it. A marker that it was removed is kept, with its earlier field layout.':
    {
      uz: 'Yozuv reyestrda va u asosida yaratilgan materiallarda kórinmay qoladi. Óçirilgani haqidagi belgi va avvalgi maydonlar tóplami saqlanadi.',
      ru: 'Запись исчезнет из реестра и из всего, что создано на её основе. Останутся отметка об удалении и прежний набор полей.',
    },
  'Remove record': { uz: 'Yozuvni óçiriş', ru: 'Удалить запись' },
  'Your unsaved values are still below. Reload to discard them and open the current record.': {
    uz: 'Saqlanmagan ma’lumotlaringiz hali quyida turibdi. Sahifani yangilasangiz, ular óçib, yozuvning hozirgi versiyasi oçiladi.',
    ru: 'Несохранённые данные пока ниже. Если обновить страницу, они пропадут и откроется текущая версия записи.',
  },
  'Your unsaved values are still below. Reload to discard them and open the current record type.': {
    uz: 'Saqlanmagan ma’lumotlaringiz hali quyida turibdi. Sahifani yangilasangiz, ular óçib, reyestrning hozirgi versiyasi oçiladi.',
    ru: 'Несохранённые данные пока ниже. Если обновить страницу, они пропадут и откроется текущая версия реестра.',
  },
  'Reload current version': { uz: 'Hozirgi versiyani oçiş', ru: 'Открыть текущую версию' },
  'Verify identity in another tab': {
    uz: 'Şaxsingizni boşqa oynada tasdiqlaş',
    ru: 'Подтвердить личность в другой вкладке',
  },
  'Then return here and save. Your typed values stay on this page.': {
    uz: 'Keyin şu yerga qaytib, saqlang. Kiritganlaringiz sahifada qoladi.',
    ru: 'Затем вернитесь сюда и сохраните. Введённые данные останутся на этой странице.',
  },
  'Record name': { uz: 'Yozuv nomi', ru: 'Название записи' },
  'This record is less private than its type now asks for, so saving it raises it to at least {level}.':
    {
      uz: 'Yozuvning maxfiylik darajasi reyestr hozir talab qiladigan darajadan past. Saqlanganda u kamida “{level}” darajasiga kótariladi.',
      ru: 'Уровень конфиденциальности записи ниже, чем теперь требует реестр. При сохранении он повысится как минимум до уровня «{level}».',
    },
  'It can be more private than this type asks for, but not less.': {
    uz: 'Maxfiylik reyestr talab qilganidan yuqori bólişi mumkin, past bólişi mumkin emas.',
    ru: 'Уровень конфиденциальности может быть выше, чем требует реестр, но не ниже.',
  },
  'You can make it more private. Only an administrator who can see it can make it less private.': {
    uz: 'Siz maxfiylik darajasini oşira olasiz. Uni faqat yozuvni kóra oladigan administrator pasaytira oladi.',
    ru: 'Вы можете повысить уровень конфиденциальности. Понизить его может только администратор, которому видна эта запись.',
  },
  'Making it less private asks you to confirm it is you, and it cannot go below what this type asks for.':
    {
      uz: 'Maxfiylik darajasini pasaytiriş uçun şaxsingizni tasdiqlaysiz. Uni reyestr talab qiladigan darajadan pastga tuşirib bólmaydi.',
      ru: 'Чтобы понизить уровень конфиденциальности, нужно подтвердить, что это вы. Сделать его ниже, чем требует реестр, нельзя.',
    },
  '{label} (required)': { uz: '{label} (majburiy)', ru: '{label} (обязательно)' },
  'For example 2026-03-31, or a date and time with its time zone.': {
    uz: 'Masalan, 2026-03-31 yoki vaqt mintaqasi kórsatilgan sana va vaqt.',
    ru: 'Например, 2026-03-31 или дата и время с часовым поясом.',
  },
  'Choose a value': { uz: 'Qiymatni tanlang', ru: 'Выберите значение' },
  'Save record': { uz: 'Yozuvni saqlaş', ru: 'Сохранить запись' },
  'Edit record': { uz: 'Yozuvni tahrirlaş', ru: 'Изменить запись' },
  'Everyone in the company, and fine to share outside it.': {
    uz: 'Kompaniyadagi barça xodimlar. Taşqariga ham berişga ruxsat bor.',
    ru: 'Все сотрудники компании. Можно делиться и за её пределами.',
  },
  'Everyone in the company.': {
    uz: 'Kompaniyadagi barça xodimlar.',
    ru: 'Все сотрудники компании.',
  },
  'The person who owns the record and the company’s administrators.': {
    uz: 'Yozuvga mas’ul xodim va kompaniya administratorlari.',
    ru: 'Ответственный за запись и администраторы компании.',
  },
  'Only the person who owns the record.': {
    uz: 'Faqat yozuvga mas’ul xodim.',
    ru: 'Только ответственный за запись.',
  },
  'Retry adding the field': { uz: 'Maydonni qayta qóşiş', ru: 'Добавить поле ещё раз' },
  'Retry adding the connection': { uz: 'Boǵlanişni qayta qóşiş', ru: 'Добавить связь ещё раз' },
  'Retry these changes': { uz: 'Ózgarişlarni qayta yuboriş', ru: 'Отправить изменения ещё раз' },
  'Company sign-in needed': {
    uz: 'Korporativ hisob orqali kiriş kerak',
    ru: 'Нужен корпоративный вход',
  },
  'Your submitted values are held on this page. No changes have been saved. Verify company sign-in in another tab, then return here to retry with the original version.':
    {
      uz: 'Yuborgan ma’lumotlaringiz şu sahifada turibdi. Heç qanday ózgariş saqlanmagan. Boşqa oynada korporativ hisobingiz orqali kiring, keyin şu yerga qaytib, dastlabki versiya bilan qayta yuboring.',
      ru: 'Отправленные вами данные остались на этой странице. Изменения не сохранены. Войдите через корпоративный аккаунт в другой вкладке, затем вернитесь сюда и повторите отправку с исходной версией.',
    },
  'Verify company sign-in before opening this editor. No record or field layout has been loaded.': {
    uz: 'Bu sahifani oçişdan oldin korporativ hisobingiz orqali kiring. Yozuv ham, maydonlar ham hali yuklanmagan.',
    ru: 'Прежде чем открыть редактор, войдите через корпоративный аккаунт. Ни запись, ни набор полей ещё не загружены.',
  },
  'Verify company sign-in in another tab': {
    uz: 'Boşqa oynada korporativ hisob orqali kiriş',
    ru: 'Войти через корпоративный аккаунт в другой вкладке',
  },
  'Verify company sign-in': {
    uz: 'Korporativ hisobingiz orqali kiring',
    ru: 'Войдите через корпоративный аккаунт',
  },
  'Review the submitted values': {
    uz: 'Yuborilgan ma’lumotlarni kóriş',
    ru: 'Посмотреть отправленные данные',
  },
  'These are the values you submitted, without loading the saved record or field layout.': {
    uz: 'Bu yerda faqat siz yuborgan ma’lumotlar kórsatilgan. Saqlangan yozuv va maydonlar yuklanmagan.',
    ru: 'Здесь только данные, которые отправили вы. Сохранённая запись и набор полей не загружались.',
  },
  Blank: { uz: 'Bóş', ru: 'Пусто' },
  'Retry submitted changes': {
    uz: 'Yuborilgan ózgarişlarni qayta yuboriş',
    ru: 'Повторить отправку изменений',
  },
  'Checking sign-in and retrying': {
    uz: 'Kiriş tekşirilmoqda va qayta yuborilmoqda',
    ru: 'Вход проверяется, отправка повторяется',
  },
  'Discard submitted values and open the original page': {
    uz: 'Yuborilgan ma’lumotlardan voz keçib, dastlabki sahifani oçiş',
    ru: 'Отказаться от отправленных данных и открыть исходную страницу',
  },
  'Open the original page after verification': {
    uz: 'Kirgandan keyin dastlabki sahifani oçiş',
    ru: 'Открыть исходную страницу после входа',
  },
  'Resume record editor': { uz: 'Tahrirlaşni davom ettiriş', ru: 'Продолжение редактирования' },
  'You can no longer edit this record': {
    uz: 'Bu yozuvni endi tahrirlay olmaysiz',
    ru: 'Вы больше не можете изменять эту запись',
  },
  'Open the original page to see what you can do with it now.': {
    uz: 'Endi u bilan nima qila olişingizni dastlabki sahifada kóring.',
    ru: 'Откройте исходную страницу, чтобы увидеть, что с ней можно сделать сейчас.',
  },
  'Ask an administrator in your organization to make this change.': {
    uz: 'Bu ózgarişni kiritişni taşkilotingiz administratoridan sórang.',
    ru: 'Попросите администратора вашей организации внести это изменение.',
  },
  'Original editor': { uz: 'Dastlabki sahifa', ru: 'Исходная страница' },
  'Short text': { uz: 'Qisqa matn', ru: 'Короткий текст' },
  'Long text': { uz: 'Uzun matn', ru: 'Длинный текст' },
  'Yes or no': { uz: 'Ha yoki yóq', ru: 'Да или нет' },
  Date: { uz: 'Sana', ru: 'Дата' },
  Choice: { uz: 'Róyxatdan tanlaş', ru: 'Выбор из списка' },
  'Web address': { uz: 'Veb-manzil', ru: 'Веб-адрес' },
  'Field {number}': { uz: '{number}-maydon', ru: 'Поле {number}' },
  Label: { uz: 'Maydon nomi', ru: 'Название поля' },
  'Advanced field settings': {
    uz: 'Maydonning qóşimça sozlamalari',
    ru: 'Дополнительные настройки поля',
  },
  'Field key': { uz: 'Maydonning xizmat nomi', ru: 'Служебное имя поля' },
  'Ensemus makes a key from the label for you. Once saved, a key never changes.': {
    uz: 'Ensemus xizmat nomini maydon nomidan ózi tuzadi. Saqlangandan keyin u ózgarmaydi.',
    ru: 'Ensemus сам составит служебное имя из названия. После сохранения оно не меняется.',
  },
  'Field type': { uz: 'Maydon turi', ru: 'Тип поля' },
  Required: { uz: 'Tóldiriş majburiy', ru: 'Обязательно для заполнения' },
  'Allow filtering by this field': {
    uz: 'Şu maydon bóyiça filtrlaşga ruxsat beriş',
    ru: 'Разрешить отбор по этому полю',
  },
  'Up to eight fields. Long text cannot be filtered.': {
    uz: 'Kópi bilan sakkizta maydon. Uzun matn bóyiça filtrlab bólmaydi.',
    ru: 'Не более восьми полей. По длинному тексту отбор невозможен.',
  },
  'Choices, one per line': {
    uz: 'Variantlar, har biri alohida qatorda',
    ru: 'Варианты, каждый с новой строки',
  },
  'Only for a Choice field.': {
    uz: 'Faqat “Róyxatdan tanlaş” turidagi maydon uçun.',
    ru: 'Только для поля типа «Выбор из списка».',
  },
  'Text length limit (optional)': {
    uz: 'Matn uzunligi çegarasi (ixtiyoriy)',
    ru: 'Ограничение длины текста (необязательно)',
  },
  'Relation {number}': { uz: '{number}-boǵlaniş', ru: 'Связь {number}' },
  'Relation label': { uz: 'Boǵlaniş nomi', ru: 'Название связи' },
  'Advanced connection settings': {
    uz: 'Boǵlanişning qóşimça sozlamalari',
    ru: 'Дополнительные настройки связи',
  },
  'Relation key': { uz: 'Boǵlanişning xizmat nomi', ru: 'Служебное имя связи' },
  'Ensemus makes a key from the label for you.': {
    uz: 'Ensemus xizmat nomini boǵlaniş nomidan ózi tuzadi.',
    ru: 'Ensemus сам составит служебное имя из названия.',
  },
  'Related type': { uz: 'Boǵlanadigan reyestr', ru: 'Связанный реестр' },
  'Choose a type': { uz: 'Reyestrni tanlang', ru: 'Выберите реестр' },
  'How many': { uz: 'Neçta yozuv boǵlaş mumkin', ru: 'Сколько записей можно связать' },
  'Multiple records': { uz: 'Bir neçta yozuv', ru: 'Несколько записей' },
  'One record': { uz: 'Bitta yozuv', ru: 'Одну запись' },
  'Field added. Complete its details below.': {
    uz: 'Maydon qóşildi. Quyida uni tóldiring.',
    ru: 'Поле добавлено. Заполните его данные ниже.',
  },
  'Connection added. Choose its details below.': {
    uz: 'Boǵlaniş qóşildi. Quyida uni sozlang.',
    ru: 'Связь добавлена. Настройте её ниже.',
  },
  'Type name': { uz: 'Reyestr nomi', ru: 'Название реестра' },
  'Advanced type settings': {
    uz: 'Reyestrning qóşimça sozlamalari',
    ru: 'Дополнительные настройки реестра',
  },
  'Type key': { uz: 'Reyestrning xizmat nomi', ru: 'Служебное имя реестра' },
  'Optional. A unique stable key is generated when you create this record type. Choose your own only if an integration needs one.':
    {
      uz: 'Ixtiyoriy. Reyestr yaratilganda unga takrorlanmaydigan doimiy nom avtomatik beriladi. Ózingiznikini faqat boşqa tizim bilan ulaş uçun kerak bólsa kiriting.',
      ru: 'Необязательно. При создании реестра ему автоматически присваивается уникальное постоянное имя. Задавайте своё, только если оно нужно для связи с другой системой.',
    },
  'Who can see its records': { uz: 'Yozuvlarni kimlar kóra oladi', ru: 'Кому видны записи' },
  'Every record of this type is at least this private. You can make it stricter later, but not looser.':
    {
      uz: 'Reyestrdagi har bir yozuvning maxfiyligi kamida şu darajada bóladi. Keyinroq uni oşiriş mumkin, pasaytiriş mumkin emas.',
      ru: 'Уровень конфиденциальности каждой записи будет не ниже этого. Позже его можно повысить, но не понизить.',
    },
  'The details your team fills in for each record. A saved field keeps its kind; you can add fields and choices later. Allow filtering on the fields people look things up by.':
    {
      uz: 'Jamoangiz har bir yozuvda tóldiradigan ma’lumotlar. Saqlangan maydonning turi ózgarmaydi, lekin keyinroq yangi maydon va variantlar qóşiş mumkin. Kóp qidiriladigan maydonlar bóyiça filtrlaşga ruxsat bering.',
      ru: 'Данные, которые команда заполняет в каждой записи. Тип сохранённого поля не меняется, но позже можно добавить поля и варианты. Разрешите отбор по тем полям, по которым обычно ищут.',
    },
  'Connections to other records': {
    uz: 'Boşqa yozuvlar bilan boǵlanişlar',
    ru: 'Связи с другими записями',
  },
  'Choose the other kinds of record this type can connect to. Each record keeps its own rules about who can see it.':
    {
      uz: 'Bu reyestr qaysi reyestrlar bilan boǵlanişini tanlang. Har bir yozuvni kim kóra olişi avvalgidek óz qoidasi bóyiça belgilanadi.',
      ru: 'Выберите реестры, с которыми можно связать этот. Кому видна каждая запись, по-прежнему определяют её собственные настройки.',
    },
  'Save a new version': { uz: 'Yangi versiyani saqlaş', ru: 'Сохранить новую версию' },
  'Adding field': { uz: 'Maydon qóşilmoqda', ru: 'Поле добавляется' },
  'Add another field': { uz: 'Yana maydon qóşiş', ru: 'Добавить ещё поле' },
  'Adding connection': { uz: 'Boǵlaniş qóşilmoqda', ru: 'Связь добавляется' },
  'meeting:Add someone': { uz: 'Iştirokçi qóşiş', ru: 'Добавить участника' },
  'meeting:Summary': { uz: 'Xulosa', ru: 'Краткий итог' },
  'record:Related records': { uz: 'Boǵlangan yozuvlar', ru: 'Связанные записи' },
  'record:Add a connection': { uz: 'Boǵlaniş qóşiş', ru: 'Добавить связь' },
  'field:Number': { uz: 'Son', ru: 'Число' },
  'first:Confirm your identity': { uz: 'Şaxsingizni tasdiqlang', ru: 'Подтвердите, что это вы' },
  'consent:Decline': { uz: 'Rozi emasman', ru: 'Не даю согласия' },
  'provider:Revoke': { uz: 'Bekor qiliş', ru: 'Отозвать' },
  'provider:Revoke {name}': {
    uz: 'Ruxsatni bekor qiliş: {name}',
    ru: 'Отозвать разрешение: {name}',
  },
};
