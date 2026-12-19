// Connected tools, records from other systems, actions in them and why something was held back.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const CONNECTIONS: Phrases = {
  'Close date': { uz: 'Bitimni yopiş sanasi', ru: 'Дата закрытия сделки' },
  'Assigned person reference': { uz: 'Mas’ul xodim kodi', ru: 'Код ответственного' },
  'Propose a field change': {
    uz: 'Maydonni ózgartirişni taklif qiliş',
    ru: 'Предложить изменение поля',
  },
  'Propose an internal ticket note': {
    uz: 'Murojaatga içki izoh taklif qiliş',
    ru: 'Предложить внутренний комментарий к обращению',
  },
  'Propose an invoice draft': {
    uz: 'Hisob-faktura qoralamasini taklif qiliş',
    ru: 'Предложить черновик счёта',
  },
  'Creates Work and shares it with the reviewer you choose. After approval, Ensemus attempts exactly the proposed change.':
    {
      uz: 'Yangi vazifa yaratiladi va siz tanlagan tekşiruvçi uni kóra oladi. Tasdiqlangaç, Ensemus faqat taklif qilingan ózgarişni kiritişga harakat qiladi.',
      ru: 'Будет создана задача, и выбранный вами проверяющий её увидит. После согласования Ensemus попытается внести ровно то изменение, которое предложено.',
    },
  'A draft posts and pays nothing. Someone reviews it in the accounting system.': {
    uz: 'Qoralama hisob-fakturani ótkazmaydi va heç narsa tólamaydi. Uni buxgalteriya tizimida xodim kórib çiqadi.',
    ru: 'Черновик ничего не проводит и не оплачивает. Его проверит сотрудник в бухгалтерской системе.',
  },
  'Work title': { uz: 'Vazifa nomi', ru: 'Название задачи' },
  'Field to change': { uz: 'Ózgartiriladigan maydon', ru: 'Какое поле изменить' },
  'New value': { uz: 'Yangi qiymat', ru: 'Новое значение' },
  'For a date, use YYYY-MM-DD.': {
    uz: 'Sanani yil-oy-kun şaklida yozing, masalan: 2026-03-15.',
    ru: 'Дату вводите в формате ГГГГ-ММ-ДД.',
  },
  'Internal note': { uz: 'Içki izoh', ru: 'Внутренний комментарий' },
  'Only an internal note can be proposed here. This does not send a reply to the customer.': {
    uz: 'Bu yerda faqat içki izoh taklif qiliş mumkin. U mijozga javob bólib yuborilmaydi.',
    ru: 'Здесь можно предложить только внутренний комментарий. Клиенту он не отправляется.',
  },
  'Currency (three-letter code)': {
    uz: 'Valyuta (uç harfli kod)',
    ru: 'Валюта (код из трёх букв)',
  },
  'Line description': { uz: 'Qator tavsifi', ru: 'Описание строки' },
  'Memo (optional)': { uz: 'Izoh (ixtiyoriy)', ru: 'Комментарий (необязательно)' },
  'Independent reviewer': { uz: 'Kim tekşirib tasdiqlaydi', ru: 'Кто проверит и согласует' },
  'Choose someone with source access': {
    uz: 'Taşqi tizimda ruxsati bor xodimni tanlang',
    ru: 'Выберите сотрудника с доступом к внешней системе',
  },
  'Unnamed person': { uz: 'Ismi kórsatilmagan xodim', ru: 'Сотрудник без имени' },
  'Change the proposal': { uz: 'Taklifni ózgartiriş', ru: 'Изменить предложение' },
  'This replaces the earlier proposal and approval. Nothing is attempted until the new proposal is independently approved.':
    {
      uz: 'Bu avvalgi taklif va uning tasdiǵi órnini bosadi. Yangi taklifni boşqa xodim tasdiqlamaguniça, heç narsa bajarilmaydi.',
      ru: 'Новая версия заменит прежнее предложение и его согласование. Пока её не согласует другой сотрудник, ничего выполняться не будет.',
    },
  'Change the proposed values below. The source record and version stay the same. To change the target, fields or number of invoice lines, start a new proposal.':
    {
      uz: 'Quyida taklif qilingan qiymatlarni ózgartiring. Taşqi tizimdagi yozuv va uning versiyasi ózgarmaydi. Boşqa yozuv, boşqa maydonlar yoki boşqa sondagi hisob-faktura qatorlari kerak bólsa, yangi taklif yarating.',
      ru: 'Измените предложенные значения ниже. Запись во внешней системе и её версия останутся прежними. Чтобы выбрать другую запись, другие поля или другое число строк счёта, создайте новое предложение.',
    },
  'Clear this field instead': {
    uz: 'Ózgartiriş órniga bu maydonni tozalaş',
    ru: 'Вместо этого очистить поле',
  },
  'Who approves the replacement?': {
    uz: 'Yangi variantni kim tasdiqlaydi?',
    ru: 'Кто согласует новую версию?',
  },
  'Request a replacement review': {
    uz: 'Yangi variantga tasdiq sóraş',
    ru: 'Запросить согласование новой версии',
  },
  'email:From': { uz: 'Kimdan', ru: 'От кого' },
  'No receipt yet, because nobody has said what happened.': {
    uz: 'Hali tasdiq yóq: natija haqida heç kim ma’lum qilmagan.',
    ru: 'Подтверждений пока нет: никто ещё не сообщил о результате.',
  },
  'Recorded as sent': { uz: 'Yuborilgan deb qayd etilgan', ru: 'Отмечено как отправленное' },
  'The connected system answered with code {code}.': {
    uz: 'Ulangan tizim {code} kodi bilan javob berdi.',
    ru: 'Подключённая система ответила кодом {code}.',
  },
  'Your mail server answered with code {code}.': {
    uz: 'Poçta serveringiz {code} kodi bilan javob berdi.',
    ru: 'Ваш почтовый сервер ответил кодом {code}.',
  },
  'Source reference': { uz: 'Manba kodi', ru: 'Код источника' },
  "We don't know whether this was sent": {
    uz: 'Yuborilgan-yuborilmagani noma’lum',
    ru: 'Неизвестно, отправлено ли',
  },
  'Approved, not sent yet': {
    uz: 'Tasdiqlangan, hali yuborilmagan',
    ru: 'Согласовано, ещё не отправлено',
  },
  'Sending now': { uz: 'Hozir yuborilmoqda', ru: 'Отправляется' },
  'Checking what happened': { uz: 'Nima bólgani aniqlanmoqda', ru: 'Выясняется, что произошло' },
  Sent: { uz: 'Yuborilgan', ru: 'Отправлено' },
  'Sent: confirmed by {name}': {
    uz: 'Yuborilgan. Tasdiqlagan xodim: {name}',
    ru: 'Отправлено. Подтвердил сотрудник: {name}',
  },
  'Sent: confirmed by a person': {
    uz: 'Yuborilgan, buni xodim tasdiqlagan',
    ru: 'Отправлено, подтверждено сотрудником',
  },
  'Not sent: confirmed by {name}': {
    uz: 'Yuborilmagan. Tasdiqlagan xodim: {name}',
    ru: 'Не отправлено. Подтвердил сотрудник: {name}',
  },
  'Not sent: confirmed by a person': {
    uz: 'Yuborilmagan, buni xodim tasdiqlagan',
    ru: 'Не отправлено, подтверждено сотрудником',
  },
  'Cancelled, so not sent': { uz: 'Bekor qilingan, yuborilmagan', ru: 'Отменено, не отправлено' },
  'Status not recognized': { uz: 'Holati noma’lum', ru: 'Неизвестный статус' },
  'The person asked to approve it said no.': {
    uz: 'Tasdiqlovçi sórovni rad etdi.',
    ru: 'Согласующий отклонил запрос.',
  },
  'Nobody sent it before its approval ran out, so it will not go late.': {
    uz: 'Tasdiqning amal qiliş muddati tugaguniça yuborilmadi, endi keçikib yuborilmaydi.',
    ru: 'До окончания срока согласования это не отправили, поэтому с опозданием оно уже не уйдёт.',
  },
  'Its approval no longer covered exactly this.': {
    uz: 'Berilgan tasdiq aynan şu mazmunga tegişli bólmay qoldi.',
    ru: 'Согласование больше не относилось именно к этому содержанию.',
  },
  'Someone changed what would be sent, so this version was replaced.': {
    uz: 'Yuboriladigan mazmun ózgartirildi, şuning uçun bu variant yangisi bilan almaştirildi.',
    ru: 'Содержание изменили, поэтому эту версию заменила новая.',
  },
  'The work it belongs to was stopped.': {
    uz: 'Bu tegişli bólgan vazifa tóxtatilgan.',
    ru: 'Задача, к которой это относится, остановлена.',
  },
  'The connection it would go through is no longer active.': {
    uz: 'Yuboriş uçun tanlangan ulaniş endi faol emas.',
    ru: 'Подключение, через которое это должно было уйти, больше не активно.',
  },
  'Nothing here was able to send it.': {
    uz: 'Buni yubora oladigan xizmat topilmadi.',
    ru: 'Не нашлось сервиса, который мог бы это отправить.',
  },
  'The credential for your mail server could not be opened.': {
    uz: 'Poçta serveringizga kiriş ma’lumotlarini oçib bólmadi.',
    ru: 'Не удалось получить данные для входа на ваш почтовый сервер.',
  },
  'What was stored no longer matched what was approved, so it was stopped.': {
    uz: 'Saqlangan mazmun tasdiqlanganiga mos kelmadi, şuning uçun yuboriş tóxtatildi.',
    ru: 'Сохранённое содержание перестало совпадать с согласованным, поэтому отправку остановили.',
  },
  'Ensemus could not reach your mail server after several tries.': {
    uz: 'Ensemus bir neça urinişdan keyin ham poçta serveringizga ulana olmadi.',
    ru: 'Ensemus не смог связаться с вашим почтовым сервером после нескольких попыток.',
  },
  'The account it would go through is no longer one the person who started it may use.': {
    uz: 'Buni boşlagan xodim yuboriş uçun tanlangan hisobdan endi foydalana olmaydi.',
    ru: 'Сотрудник, который это начал, больше не может пользоваться аккаунтом, через который это должно было уйти.',
  },
  'The account it would go through no longer allows this, so nothing was sent.': {
    uz: 'Yuboriş uçun tanlangan hisobda endi bunga ruxsat yóq, şuning uçun heç narsa yuborilmadi.',
    ru: 'Аккаунт, через который это должно было уйти, больше этого не разрешает, поэтому ничего не отправлено.',
  },
  'The person who started it, or their access to what it changes, is gone, so nothing was sent.': {
    uz: 'Buni boşlagan xodim endi taşkilotda emas yoki ózgartirilayotgan ma’lumotga ruxsatini yóqotgan, şuning uçun heç narsa yuborilmadi.',
    ru: 'Сотрудника, который это начал, больше нет в организации, или у него больше нет доступа к изменяемым данным, поэтому ничего не отправлено.',
  },
  'Ensemus could not connect to your mail server.': {
    uz: 'Ensemus poçta serveringizga ulana olmadi.',
    ru: 'Ensemus не смог подключиться к вашему почтовому серверу.',
  },
  'Your mail server did not offer an encrypted connection, so nothing was sent.': {
    uz: 'Poçta serveringiz şifrlangan ulanişni taklif qilmadi, şuning uçun heç narsa yuborilmadi.',
    ru: 'Ваш почтовый сервер не предложил зашифрованное соединение, поэтому ничего не отправлено.',
  },
  'Your mail server did not accept the credential.': {
    uz: 'Poçta serveringiz kiriş ma’lumotlarini qabul qilmadi.',
    ru: 'Ваш почтовый сервер не принял данные для входа.',
  },
  'Your mail server stopped answering before the message was handed over.': {
    uz: 'Poçta serveringiz xat unga topşirilişidan oldin javob bermay qóydi.',
    ru: 'Ваш почтовый сервер перестал отвечать до того, как письмо было ему передано.',
  },
  'Your mail server was too busy to take it.': {
    uz: 'Poçta serveringiz band bólgani uçun xatni qabul qilmadi.',
    ru: 'Ваш почтовый сервер был перегружен и не принял письмо.',
  },
  'Your mail server accepted it.': {
    uz: 'Poçta serveringiz xatni qabul qildi.',
    ru: 'Ваш почтовый сервер принял письмо.',
  },
  'The outside system accepted it.': {
    uz: 'Taşqi tizim qabul qildi.',
    ru: 'Внешняя система это приняла.',
  },
  'Your mail server refused it.': {
    uz: 'Poçta serveringiz xatni rad etdi.',
    ru: 'Ваш почтовый сервер отклонил письмо.',
  },
  'Your mail server refused a recipient.': {
    uz: 'Poçta serveringiz qabul qiluvçilardan birini rad etdi.',
    ru: 'Ваш почтовый сервер отклонил одного из получателей.',
  },
  'Your mail server stopped answering after the message was handed over.': {
    uz: 'Poçta serveringiz xat unga topşirilganidan keyin javob bermay qóydi.',
    ru: 'Ваш почтовый сервер перестал отвечать после того, как письмо было ему передано.',
  },
  'The connection dropped after the message was handed over.': {
    uz: 'Xat topşirilganidan keyin aloqa uzildi.',
    ru: 'Соединение прервалось после того, как письмо было передано.',
  },
  'Ensemus was interrupted while this was being sent.': {
    uz: 'Yuboriş paytida Ensemus işi uzilib qoldi.',
    ru: 'Во время отправки работа Ensemus прервалась.',
  },
  'Your mail server has no way to say whether it took a message.': {
    uz: 'Poçta serveringiz xatni qabul qilgan-qilmaganini ayta olmaydi.',
    ru: 'Ваш почтовый сервер не может сообщить, принял ли он письмо.',
  },
  'The outside system was asked, and found it.': {
    uz: 'Taşqi tizim tekşirib, buni topdi.',
    ru: 'Внешняя система проверила и нашла это.',
  },
  'The outside system was asked, and it was not there.': {
    uz: 'Taşqi tizim tekşirdi, unda bu topilmadi.',
    ru: 'Внешняя система проверила и не нашла этого.',
  },
  'Someone looked and said it went.': {
    uz: 'Xodim tekşirib, yuborilganini ma’lum qildi.',
    ru: 'Сотрудник проверил и сообщил, что это отправлено.',
  },
  'Someone looked and said it did not go.': {
    uz: 'Xodim tekşirib, yuborilmaganini ma’lum qildi.',
    ru: 'Сотрудник проверил и сообщил, что это не отправлено.',
  },
  'No more detail was recorded.': {
    uz: 'Boşqa tafsilotlar qayd etilmagan.',
    ru: 'Других сведений не записано.',
  },
  'Nothing has been sent. It goes only if the person asked approves exactly what is shown here.': {
    uz: 'Hali heç narsa yuborilmagan. Tasdiqlovçi aynan şu yerda kórsatilgan mazmunni tasdiqlasagina yuboriladi.',
    ru: 'Пока ничего не отправлено. Письмо уйдёт, только если согласующий утвердит именно то, что здесь показано.',
  },
  'It has been approved and has not gone yet. It goes out as soon as Ensemus can reach your mail server.':
    {
      uz: 'Xat tasdiqlangan, lekin hali yuborilmagan. Ensemus poçta serveringizga ulanişi bilan yuboriladi.',
      ru: 'Письмо согласовано, но ещё не отправлено. Оно уйдёт, как только Ensemus свяжется с вашим почтовым сервером.',
    },
  'Ensemus is handing this to your mail server now.': {
    uz: 'Ensemus hozir xatni poçta serveringizga topşirmoqda.',
    ru: 'Ensemus сейчас передаёт письмо вашему почтовому серверу.',
  },
  'Your mail server did not answer, so Ensemus is working out what is known. Nothing is sent again while it does.':
    {
      uz: 'Poçta serveringiz javob bermadi, şuning uçun Ensemus nima bólganini aniqlamoqda. Bu vaqtda heç narsa qayta yuborilmaydi.',
      ru: 'Ваш почтовый сервер не ответил, поэтому Ensemus выясняет, что произошло. Пока идёт проверка, повторно ничего не отправляется.',
    },
  'Your mail server accepted this. That is not the same as reaching an inbox: what happens after your mail server takes a message is outside what Ensemus can see.':
    {
      uz: 'Poçta serveringiz xatni qabul qildi. Bu xat qabul qiluvçiga yetib bordi degani emas: server xatni olganidan keyin nima bólganini Ensemus kóra olmaydi.',
      ru: 'Ваш почтовый сервер принял письмо. Это не значит, что оно дошло до получателя: что происходит с письмом дальше, Ensemus не видит.',
    },
  '{name} looked and said it went. This rests on what {name} said, and not on your mail server.': {
    uz: '{name} tekşirib, xat yuborilganini ma’lum qilgan. Bu xodimning sózi, poçta serveringiz tasdiǵi emas.',
    ru: 'Проверку провёл сотрудник ({name}): письмо отправлено. Это слова сотрудника, а не подтверждение вашего почтового сервера.',
  },
  'a person looked and said it went. This rests on what a person said, and not on your mail server.':
    {
      uz: 'Xodim tekşirib, xat yuborilganini ma’lum qilgan. Bu xodimning sózi, poçta serveringiz tasdiǵi emas.',
      ru: 'Сотрудник проверил и сообщил, что письмо отправлено. Это его слова, а не подтверждение вашего почтового сервера.',
    },
  'This was not sent.': { uz: 'Xat yuborilmagan.', ru: 'Письмо не отправлено.' },
  'To send it, ask again, which needs a new approval.': {
    uz: 'Yuboriş uçun qaytadan sórov yarating, unga yangi tasdiq kerak bóladi.',
    ru: 'Чтобы отправить его, создайте запрос ещё раз: понадобится новое согласование.',
  },
  '{name} looked and said it did not go. This rests on what {name} said, and not on your mail server. To send it, ask again, which needs a new approval.':
    {
      uz: '{name} tekşirib, xat yuborilmaganini ma’lum qilgan. Bu xodimning sózi, poçta serveringiz tasdiǵi emas. Yuboriş uçun qaytadan sórov yarating, unga yangi tasdiq kerak bóladi.',
      ru: 'Проверку провёл сотрудник ({name}): письмо не отправлено. Это слова сотрудника, а не подтверждение вашего почтового сервера. Чтобы отправить письмо, создайте запрос ещё раз: понадобится новое согласование.',
    },
  'a person looked and said it did not go. This rests on what a person said, and not on your mail server. To send it, ask again, which needs a new approval.':
    {
      uz: 'Xodim tekşirib, xat yuborilmaganini ma’lum qilgan. Bu xodimning sózi, poçta serveringiz tasdiǵi emas. Yuboriş uçun qaytadan sórov yarating, unga yangi tasdiq kerak bóladi.',
      ru: 'Сотрудник проверил и сообщил, что письмо не отправлено. Это его слова, а не подтверждение вашего почтового сервера. Чтобы отправить письмо, создайте запрос ещё раз: понадобится новое согласование.',
    },
  'The attempt could have gone through, and your mail server cannot say. Ensemus will not try again by itself. Search your mail server’s log for the Message-ID shown here, then say what you found.':
    {
      uz: 'Xat ketgan bólişi mumkin, poçta serveringiz esa buni ayta olmaydi. Ensemus ózi qayta yubormaydi. Poçta serveringiz jurnalidan şu yerda kórsatilgan Message-ID bóyiça qidiring va nima topganingizni yozing.',
      ru: 'Письмо могло уйти, но ваш почтовый сервер не может это подтвердить. Сам Ensemus повторять отправку не будет. Найдите в журнале почтового сервера указанный здесь Message-ID и сообщите, что вы обнаружили.',
    },
  'This was not sent, and it never will be.': {
    uz: 'Bu yuborilmagan va endi yuborilmaydi.',
    ru: 'Это не отправлено и уже не будет отправлено.',
  },
  'Ensemus cannot describe this status. Do not rely on it having gone or not.': {
    uz: 'Ensemus bu holatni tavsiflay olmaydi. Yuborilgan yoki yuborilmagan deb hisoblamang.',
    ru: 'Ensemus не может описать этот статус. Не считайте, что это отправлено или не отправлено.',
  },
  'Not recognized': { uz: 'Noma’lum', ru: 'Не распознано' },
  'On your mail server’s word': {
    uz: 'Poçta serveringiz ma’lumotiga kóra',
    ru: 'По данным вашего почтового сервера',
  },
  'On your mail server’s word, when asked afterwards': {
    uz: 'Poçta serveringizdan keyinroq sóralganda olingan ma’lumotga kóra',
    ru: 'По данным вашего почтового сервера, запрошенным позже',
  },
  'On the word of {name}, who looked': {
    uz: 'Tekşirgan xodimning sóziga kóra: {name}',
    ru: 'Со слов сотрудника, который проверил: {name}',
  },
  'On the word of someone no longer here, who looked': {
    uz: 'Tekşirgan, lekin endi taşkilotda yóq xodimning sóziga kóra',
    ru: 'Со слов проверившего сотрудника, которого больше нет в организации',
  },
  'On Ensemus’s own record, because nothing was sent': {
    uz: 'Ensemus’ning óz qaydiga kóra, çunki heç narsa yuborilmagan',
    ru: 'По записям самого Ensemus, так как ничего не отправлялось',
  },
  'What did you find?': { uz: 'Nimani aniqladingiz?', ru: 'Что вы выяснили?' },
  'It went: I found it': { uz: 'Yuborilgan: men uni topdim', ru: 'Отправлено: запись найдена' },
  'It did not go: it is not there': {
    uz: 'Yuborilmagan: u yerda yóq',
    ru: 'Не отправлено: записи нет',
  },
  'How do you know?': { uz: 'Buni qanday aniqladingiz?', ru: 'Как вы это выяснили?' },
  'Required. People who can read this work can read it. It cannot be changed.': {
    uz: 'Majburiy. Buni vazifani kóra oladigan xodimlar óqiy oladi. Keyin ózgartirib bólmaydi.',
    ru: 'Обязательно. Этот текст прочитают все, кому видна задача. Изменить его потом нельзя.',
  },
  'This records your word and sends nothing. If you say it did not go, sending it means asking again, and that needs a new approval.':
    {
      uz: 'Bu yerda faqat sizning javobingiz qayd etiladi, heç narsa yuborilmaydi. Agar yuborilmagan deb belgilasangiz, yuboriş uçun qaytadan sórov yaratiş va yangi tasdiq oliş kerak bóladi.',
      ru: 'Здесь только записывается ваш ответ, ничего не отправляется. Если вы укажете, что отправки не было, понадобится новый запрос и новое согласование.',
    },
  'Record what I found': { uz: 'Natijani qayd etiş', ru: 'Записать результат' },
  'Checking for progress automatically.': {
    uz: 'Yangiliklar avtomatik tekşirilmoqda.',
    ru: 'Обновления проверяются автоматически.',
  },
  'Use the progress link to check the latest state.': {
    uz: 'Sónggi holatni kóriş uçun jarayon havolasini oçing.',
    ru: 'Чтобы узнать текущее состояние, откройте ссылку на ход выполнения.',
  },
  'CRM accounts': { uz: 'CRM’dagi kompaniyalar', ru: 'Компании в CRM' },
  'CRM contacts': { uz: 'CRM’dagi kontaktlar', ru: 'Контакты в CRM' },
  'CRM deals': { uz: 'CRM’dagi bitimlar', ru: 'Сделки в CRM' },
  'Support tickets': { uz: 'Mijozlar murojaatlari', ru: 'Обращения клиентов' },
  'Internal ticket notes': {
    uz: 'Murojaatlarga içki izohlar',
    ru: 'Внутренние комментарии к обращениям',
  },
  'Accounting invoices': {
    uz: 'Buxgalteriyadagi hisob-fakturalar',
    ru: 'Счета клиентам в бухгалтерии',
  },
  'Accounting bills': {
    uz: 'Buxgalteriyadagi yetkazib beruvçilar hisoblari',
    ru: 'Счета поставщиков в бухгалтерии',
  },
  'Accounting payments': { uz: 'Buxgalteriyadagi tólovlar', ru: 'Платежи в бухгалтерии' },
  'Owner reference': { uz: 'Mas’ul xodim kodi', ru: 'Код ответственного' },
  Phone: { uz: 'Telefon', ru: 'Телефон' },
  'Company reference': { uz: 'Kompaniya kodi', ru: 'Код компании' },
  'Assignee reference': { uz: 'Mas’ul xodim kodi', ru: 'Код ответственного' },
  'Requester reference': { uz: 'Murojaat qiluvçi kodi', ru: 'Код заявителя' },
  'Ticket reference': { uz: 'Murojaat raqami', ru: 'Номер обращения' },
  'Author reference': { uz: 'Muallif kodi', ru: 'Код автора' },
  'Posted at': { uz: 'Yozilgan vaqti', ru: 'Время публикации' },
  Number: { uz: 'Son', ru: 'Число' },
  'Vendor reference': { uz: 'Yetkazib beruvçi kodi', ru: 'Код поставщика' },
  Direction: { uz: 'Yónaliş', ru: 'Направление' },
  'Payment date': { uz: 'Tólov sanasi', ru: 'Дата платежа' },
  'record:Name': { uz: 'Ismi yoki nomi', ru: 'Имя или название' },
  'Not provided': { uz: 'Kórsatilmagan', ru: 'Не указано' },
  'Nothing has been sent. An independent reviewer must approve the exact proposal first.': {
    uz: 'Hali heç narsa yuborilmagan. Avval boşqa tekşiruvçi aynan şu taklifni tasdiqlaşi kerak.',
    ru: 'Пока ничего не отправлено. Сначала именно это предложение должен согласовать другой сотрудник.',
  },
  'The proposal is approved and waiting to be attempted in the connected system.': {
    uz: 'Taklif tasdiqlangan va ulangan tizimga yuborilişini kutmoqda.',
    ru: 'Предложение согласовано и ожидает выполнения в подключённой системе.',
  },
  'Ensemus has recorded an attempt and is contacting the connected system.': {
    uz: 'Ensemus urinişni qayd etdi va ulangan tizim bilan boǵlanmoqda.',
    ru: 'Ensemus записал попытку и связывается с подключённой системой.',
  },
  'The attempt has no definite answer yet. Ensemus is checking what happened before any further attempt.':
    {
      uz: 'Hozirça aniq javob yóq. Ensemus yana urinişdan oldin nima bólganini tekşirmoqda.',
      ru: 'Определённого ответа пока нет. Прежде чем пробовать снова, Ensemus выясняет, что произошло.',
    },
  'The connected system accepted this action. Check the source record for its resulting state.': {
    uz: 'Ulangan tizim bu amalni qabul qildi. Natijasini óşa tizimdagi yozuvdan kóring.',
    ru: 'Подключённая система приняла действие. Итог проверьте в самой записи во внешней системе.',
  },
  '{name} reported that the change was sent. This is their finding; the connected system did not confirm it.':
    {
      uz: '{name} ózgariş yuborilganini ma’lum qilgan. Bu xodimning xulosasi, ulangan tizim uni tasdiqlamagan.',
      ru: 'По сообщению сотрудника ({name}), изменение отправлено. Это его вывод: подключённая система этого не подтвердила.',
    },
  'Someone no longer here reported that the change was sent. This is their finding; the connected system did not confirm it.':
    {
      uz: 'Endi taşkilotda bólmagan xodim ózgariş yuborilganini ma’lum qilgan. Bu uning xulosasi, ulangan tizim uni tasdiqlamagan.',
      ru: 'Сотрудник, которого больше нет в организации, сообщил, что изменение отправлено. Это его вывод: подключённая система этого не подтвердила.',
    },
  'The change may have happened. Ensemus will not retry it by itself. Check the connected system using the request key below, then record what you found.':
    {
      uz: 'Ózgariş amalga oşgan bólişi mumkin. Ensemus ózi qayta urinmaydi. Quyidagi sórov kaliti bóyiça ulangan tizimni tekşiring, sóng nima topganingizni yozing.',
      ru: 'Изменение могло произойти. Сам Ensemus повторять его не будет. Проверьте подключённую систему по ключу запроса ниже и запишите, что вы выяснили.',
    },
  '{name} reported that it was not sent. This rests on their finding. Asking again needs a new approval.':
    {
      uz: '{name} yuborilmaganini ma’lum qilgan. Bu xodimning xulosasiga asoslangan. Qayta sóraş uçun yangi tasdiq kerak.',
      ru: 'По сообщению сотрудника ({name}), это не отправлено. Вывод основан на его проверке. Для повторного запроса нужно новое согласование.',
    },
  'Someone no longer here reported that it was not sent. This rests on their finding. Asking again needs a new approval.':
    {
      uz: 'Endi taşkilotda bólmagan xodim yuborilmaganini ma’lum qilgan. Bu uning xulosasiga asoslangan. Qayta sóraş uçun yangi tasdiq kerak.',
      ru: 'Сотрудник, которого больше нет в организации, сообщил, что это не отправлено. Вывод основан на его проверке. Для повторного запроса нужно новое согласование.',
    },
  'This action was not sent, or the connected system definitely refused it. Asking again creates a new proposal that needs another approval.':
    {
      uz: 'Bu amal yuborilmagan yoki ulangan tizim uni aniq rad etgan. Qayta sóralsa, yangi taklif yaratiladi va unga yana tasdiq kerak bóladi.',
      ru: 'Действие не отправлено, или подключённая система его однозначно отклонила. Повторный запрос создаст новое предложение, которое тоже нужно согласовать.',
    },
  'This proposal cannot be sent. A changed proposal needs a new independent approval.': {
    uz: 'Bu taklifni yuborib bólmaydi. Ózgartirilgan taklifni boşqa xodim qaytadan tasdiqlaşi kerak.',
    ru: 'Это предложение отправить нельзя. Изменённое предложение должен заново согласовать другой сотрудник.',
  },
  'This outcome cannot be described safely. Check its receipts before relying on it.': {
    uz: 'Natijani aniq aytib bólmaydi. Unga tayanişdan oldin quyidagi natija tasdiqlarini kóring.',
    ru: 'Результат не удаётся описать точно. Прежде чем на него полагаться, посмотрите подтверждения результата ниже.',
  },
  'On the connected system’s word': {
    uz: 'Ulangan tizim ma’lumotiga kóra',
    ru: 'По данным подключённой системы',
  },
  'On the connected system’s word when checked afterwards': {
    uz: 'Ulangan tizimning keyingi tekşiruvdagi ma’lumotiga kóra',
    ru: 'По данным подключённой системы при последующей проверке',
  },
  'Reported by {name}, after checking': {
    uz: 'Tekşirib ma’lum qilgan xodim: {name}',
    ru: 'Сообщил после проверки: {name}',
  },
  'Reported by someone no longer here, after checking': {
    uz: 'Endi taşkilotda bólmagan xodim tekşirib ma’lum qilgan',
    ru: 'Сообщил после проверки сотрудник, которого больше нет в организации',
  },
  'From Ensemus’s records; nothing was sent': {
    uz: 'Ensemus qaydlariga kóra; heç narsa yuborilmagan',
    ru: 'По записям Ensemus; ничего не отправлено',
  },
  'No recognized basis was recorded': {
    uz: 'Ma’lumot manbasi qayd etilmagan',
    ru: 'Источник сведений не указан',
  },
  'Current source or Work access no longer permits this change.': {
    uz: 'Taşqi tizimdagi yoki vazifadagi hozirgi ruxsatlar bu ózgarişga yól qóymaydi.',
    ru: 'Текущие права во внешней системе или в задаче больше не позволяют внести это изменение.',
  },
  'The connection no longer has the scopes needed for this change.': {
    uz: 'Ulanişda bu ózgariş uçun zarur ruxsatlar endi yóq.',
    ru: 'У подключения больше нет разрешений, нужных для этого изменения.',
  },
  'The source snapshot or exact proposal no longer matches.': {
    uz: 'Taşqi tizimdagi yozuv yoki taklif mazmuni endi mos kelmaydi.',
    ru: 'Запись во внешней системе или само предложение больше не совпадают с согласованными.',
  },
  'The connection is no longer active.': {
    uz: 'Ulaniş endi faol emas.',
    ru: 'Подключение больше не активно.',
  },
  'The connection is no longer eligible for this proposal.': {
    uz: 'Bu ulaniş endi bunday taklifga tóǵri kelmaydi.',
    ru: 'Это подключение больше не подходит для данного предложения.',
  },
  'The connected system refused the change.': {
    uz: 'Ulangan tizim ózgarişni rad etdi.',
    ru: 'Подключённая система отклонила изменение.',
  },
  'The connected system accepted the change.': {
    uz: 'Ulangan tizim ózgarişni qabul qildi.',
    ru: 'Подключённая система приняла изменение.',
  },
  'This connection is not available for actions.': {
    uz: 'Bu ulaniş orqali amallarni bajarib bólmaydi.',
    ru: 'Через это подключение нельзя выполнять действия.',
  },
  'The connection credential could not be used.': {
    uz: 'Ulanişning kiriş ma’lumotlaridan foydalanib bólmadi.',
    ru: 'Не удалось использовать данные для входа этого подключения.',
  },
  'A new proposal replaced this one.': {
    uz: 'Bu taklif órniga yangisi yaratilgan.',
    ru: 'Это предложение заменено новым.',
  },
  'The Work was stopped.': { uz: 'Vazifa tóxtatilgan.', ru: 'Задача остановлена.' },
  'The connected system cannot confirm what happened.': {
    uz: 'Ulangan tizim nima bólganini tasdiqlay olmaydi.',
    ru: 'Подключённая система не может подтвердить, что произошло.',
  },
  'The connected system found the earlier change.': {
    uz: 'Ulangan tizim avvalgi ózgarişni topdi.',
    ru: 'Подключённая система нашла это изменение.',
  },
  'The lookup did not find the change. Its certainty depends on the connection’s verification capability.':
    {
      uz: 'Tekşiruvda ózgariş topilmadi. Bu natija qançalik işonçli ekani ulanişning tekşiriş imkoniyatlariga boǵliq.',
      ru: 'При проверке изменение не найдено. Насколько это надёжно, зависит от того, что умеет проверять подключение.',
    },
  'The reviewer denied this proposal.': {
    uz: 'Tekşiruvçi bu taklifni rad etdi.',
    ru: 'Проверяющий отклонил это предложение.',
  },
  'The approval expired.': {
    uz: 'Tasdiqning amal qiliş muddati tugagan.',
    ru: 'Срок действия согласования истёк.',
  },
  'The approval no longer permits this action.': {
    uz: 'Berilgan tasdiq endi bu amalga ruxsat bermaydi.',
    ru: 'Согласование больше не разрешает это действие.',
  },
  'No further verified detail is available.': {
    uz: 'Boşqa tasdiqlangan ma’lumot yóq.',
    ru: 'Других подтверждённых сведений нет.',
  },
  'Due date (YYYY-MM-DD)': { uz: 'Muddat (yil-oy-kun)', ru: 'Срок (ГГГГ-ММ-ДД)' },
  'Line {number}: description': { uz: '{number}-qator: tavsif', ru: 'Строка {number}: описание' },
  'Line {number}: quantity': { uz: '{number}-qator: miqdor', ru: 'Строка {number}: количество' },
  'Line {number}: unit price': {
    uz: '{number}-qator: birlik narxi',
    ru: 'Строка {number}: цена за единицу',
  },
  'Your company’s rules allow it.': {
    uz: 'Kompaniyangiz qoidalari bunga ruxsat beradi.',
    ru: 'Правила вашей компании это разрешают.',
  },
  'The information is more sensitive than this kind of AI model may receive.': {
    uz: 'Bu ma’lumotning maxfiylik darajasi bunday AI modeli uçun ruxsat etilganidan yuqori.',
    ru: 'Уровень конфиденциальности этих данных выше, чем разрешено для моделей ИИ такого типа.',
  },
  'This AI model is not approved for information this sensitive.': {
    uz: 'Bu AI modeli bunday maxfiy ma’lumot uçun tasdiqlanmagan.',
    ru: 'Эта модель ИИ не одобрена для столь конфиденциальных данных.',
  },
  'This AI model is not approved for this use.': {
    uz: 'Bu AI modeli bunday maqsad uçun tasdiqlanmagan.',
    ru: 'Эта модель ИИ не одобрена для такой задачи.',
  },
  'The AI model runs outside the region it must stay in.': {
    uz: 'AI modeli ruxsat etilgan hududdan taşqarida işlaydi.',
    ru: 'Модель ИИ работает за пределами разрешённого региона.',
  },
  'The AI model has no confirmed region, and one is required.': {
    uz: 'AI modeli uçun hudud tasdiqlanmagan, bu esa şart.',
    ru: 'Для модели ИИ не подтверждён регион, а это обязательно.',
  },
  'Your company requires its data to stay in a region this would leave.': {
    uz: 'Kompaniyangiz ma’lumotlari muayyan hududdan çiqmasligi kerak, bu holda esa çiqib ketar edi.',
    ru: 'По требованию вашей компании данные не должны покидать определённый регион, а здесь они бы его покинули.',
  },
  'The terms for this AI model have not been recorded.': {
    uz: 'Bu AI modelidan foydalaniş şartlari qayd etilmagan.',
    ru: 'Условия использования этой модели ИИ не зафиксированы.',
  },
  'The AI model is turned off.': { uz: 'AI modeli óçirib qóyilgan.', ru: 'Модель ИИ выключена.' },
  'The AI model’s settings changed while this was being decided.': {
    uz: 'Qaror qabul qilinayotgan paytda AI modelining sozlamalari ózgardi.',
    ru: 'Настройки модели ИИ изменились, пока принималось решение.',
  },
  'The AI model has not passed its checks for this use.': {
    uz: 'AI modeli bu maqsad uçun tekşiruvdan ótmagan.',
    ru: 'Модель ИИ не прошла проверку для такой задачи.',
  },
  'The AI model cannot do what this needs.': {
    uz: 'AI modeli buning uçun kerakli işni bajara olmaydi.',
    ru: 'Модель ИИ не умеет того, что здесь требуется.',
  },
  'The first AI model was unavailable, and no substitute is allowed.': {
    uz: 'Birinçi AI modeli işlamadi, uni boşqasi bilan almaştirişga esa ruxsat yóq.',
    ru: 'Первая модель ИИ была недоступна, а заменять её другой не разрешено.',
  },
  'Using this AI model would have charged a different account.': {
    uz: 'Bu AI modelidan foydalanilsa, xarajat boşqa hisobdan olinar edi.',
    ru: 'При использовании этой модели ИИ расход списался бы с другого счёта.',
  },
  'No approved AI model fits.': {
    uz: 'Mos keladigan tasdiqlangan AI modeli yóq.',
    ru: 'Нет подходящей одобренной модели ИИ.',
  },
  'The spending limit has been reached.': {
    uz: 'Xarajat çegarasiga yetildi.',
    ru: 'Достигнут лимит расходов.',
  },
  'No spending limit has been set yet.': {
    uz: 'Xarajat çegarasi hali belgilanmagan.',
    ru: 'Лимит расходов ещё не задан.',
  },
  'The AI model has no prices set, so its cost could not be tracked.': {
    uz: 'AI modeli uçun narxlar kiritilmagan, şuning uçun xarajatni hisoblab bólmas edi.',
    ru: 'Для модели ИИ не заданы цены, поэтому учесть расход было бы невозможно.',
  },
  'It looked like it contained a password or key.': {
    uz: 'Ma’lumot içida parol yoki maxfiy kalitga óxşaş narsa bor edi.',
    ru: 'В данных было что-то похожее на пароль или ключ.',
  },
  'AI activity was paused.': {
    uz: 'AI faoliyati vaqtinça tóxtatilgan edi.',
    ru: 'Работа ИИ была приостановлена.',
  },
  'The rules could not be read, so nothing was sent.': {
    uz: 'Qoidalarni óqib bólmadi, şuning uçun heç narsa yuborilmadi.',
    ru: 'Не удалось прочитать правила, поэтому ничего не отправлено.',
  },
  'Something about the request was not recognised, so nothing was sent.': {
    uz: 'Sórovning bir qismi tuşunarsiz bóldi, şuning uçun heç narsa yuborilmadi.',
    ru: 'Часть запроса не удалось распознать, поэтому ничего не отправлено.',
  },
  'The assistant was not given this ability.': {
    uz: 'Yordamçiga bu amal uçun ruxsat berilmagan.',
    ru: 'Ассистенту не дано разрешение на это действие.',
  },
  'The assistant is set up never to do this.': {
    uz: 'Yordamçi sozlamalarida bu amal butunlay taqiqlangan.',
    ru: 'В настройках ассистента это действие полностью запрещено.',
  },
  'The assistant asked for an ability that does not exist.': {
    uz: 'Yordamçi mavjud bólmagan amalni bajarmoqçi bóldi.',
    ru: 'Ассистент запросил действие, которого не существует.',
  },
  'The assistant’s request was incomplete or not understood.': {
    uz: 'Yordamçining sórovi tóliq emas yoki tuşunarsiz edi.',
    ru: 'Запрос ассистента был неполным или непонятным.',
  },
  'The assistant has no access to that item.': {
    uz: 'Yordamçiga bu ma’lumot oçiq emas.',
    ru: 'У ассистента нет доступа к этому объекту.',
  },
  'It would have deleted or overwritten something.': {
    uz: 'Bu nimanidir óçirib yuborar yoki ustidan yozar edi.',
    ru: 'Это удалило бы или перезаписало данные.',
  },
  'A person has to approve it first.': {
    uz: 'Avval buni xodim tasdiqlaşi kerak.',
    ru: 'Сначала это должен согласовать сотрудник.',
  },
  'The person who started it is no longer active here.': {
    uz: 'Buni işga tuşirgan xodim endi taşkilotda faol emas.',
    ru: 'У сотрудника, который это запустил, больше нет доступа к организации.',
  },
  'It would have given another assistant more access than it has.': {
    uz: 'Boşqa yordamçi ózidagidan kóproq ruxsat olgan bólar edi.',
    ru: 'Другой ассистент получил бы больше прав, чем у него есть.',
  },
  'Too many assistants had already handed the task on.': {
    uz: 'Vazifa bir yordamçidan boşqasiga juda kóp marta topşirilgan.',
    ru: 'Задачу уже передавали от ассистента к ассистенту слишком много раз.',
  },
  'The assistant had already asked the most helpers allowed.': {
    uz: 'Yordamçi ruxsat etilgan eng kóp sondagi boşqa yordamçilarni allaqaçon jalb qilgan.',
    ru: 'Ассистент уже привлёк максимально допустимое число других ассистентов.',
  },
  'The connected account was not given permission for this.': {
    uz: 'Ulangan hisobga bunday ruxsat berilmagan.',
    ru: 'Подключённому аккаунту такое разрешение не выдано.',
  },
  'The connected account belongs to someone else.': {
    uz: 'Ulangan hisob boşqa xodimga tegişli.',
    ru: 'Подключённый аккаунт принадлежит другому сотруднику.',
  },
  'The connected account is the wrong kind for this.': {
    uz: 'Ulangan hisobning turi bunga tóǵri kelmaydi.',
    ru: 'Подключённый аккаунт не того вида, который здесь нужен.',
  },
  'Your company’s rules do not allow it.': {
    uz: 'Kompaniyangiz qoidalari bunga ruxsat bermaydi.',
    ru: 'Правила вашей компании этого не разрешают.',
  },
  'There was no time left to ask the AI model.': {
    uz: 'AI modeliga murojaat qilişga vaqt qolmadi.',
    ru: 'На обращение к модели ИИ не осталось времени.',
  },
  'The AI model’s account could not be used just then.': {
    uz: 'Óşa paytda AI modeli hisobidan foydalanib bólmadi.',
    ru: 'В тот момент аккаунт модели ИИ нельзя было использовать.',
  },
  'The AI model was not available.': {
    uz: 'AI modeli işlamayotgan edi.',
    ru: 'Модель ИИ была недоступна.',
  },
  'The document was prepared for a different AI model.': {
    uz: 'Hujjat boşqa AI modeli uçun tayyorlangan.',
    ru: 'Документ подготовлен для другой модели ИИ.',
  },
  'It could not be confirmed as allowed, so nothing was sent.': {
    uz: 'Ruxsat borligini tasdiqlab bólmadi, şuning uçun heç narsa yuborilmadi.',
    ru: 'Не удалось подтвердить, что это разрешено, поэтому ничего не отправлено.',
  },
  'Played by a script. No AI model was called.': {
    uz: 'Bu qadam tayyor ssenariy bóyiça ótdi. AI modeliga murojaat qilinmadi.',
    ru: 'Шаг прошёл по готовому сценарию. К модели ИИ не обращались.',
  },
  'It may read this.': {
    uz: 'Yordamçiga buni óqişga ruxsat bor.',
    ru: 'Ассистенту разрешено это читать.',
  },
  'It may prepare a draft.': {
    uz: 'Yordamçiga qoralama tayyorlaşga ruxsat bor.',
    ru: 'Ассистенту разрешено подготовить черновик.',
  },
  'It may ask this assistant.': {
    uz: 'Yordamçiga bu yordamçidan sóraşga ruxsat bor.',
    ru: 'Ассистенту разрешено обратиться к этому ассистенту.',
  },
  'It stops here until a person approves.': {
    uz: 'Xodim tasdiqlamaguniça şu yerda tóxtaydi.',
    ru: 'Здесь процесс остановится, пока сотрудник не согласует.',
  },
  'It asks a person to approve this first.': {
    uz: 'Avval xodimdan tasdiq sóraydi.',
    ru: 'Сначала запрашивает согласование у сотрудника.',
  },
  'A person decides this step.': {
    uz: 'Bu qadamda xodim qaror qiladi.',
    ru: 'На этом шаге решает сотрудник.',
  },
  'It finished with what was asked for.': {
    uz: 'Sóralgan natija bilan yakunlandi.',
    ru: 'Завершено с ожидаемым результатом.',
  },
  'It would create a piece of work for a person.': {
    uz: 'Xodim uçun vazifa yaratilgan bólar edi.',
    ru: 'Была бы создана задача для сотрудника.',
  },
  'The assistant would have the access of whoever starts it.': {
    uz: 'Yordamçi uni işga tuşirgan xodimning ruxsatlari bilan işlar edi.',
    ru: 'Ассистент работал бы с правами того, кто его запустил.',
  },
  'What shows it is done would be checked here.': {
    uz: 'Bajarilganini tasdiqlovçi ma’lumot şu yerda tekşirilar edi.',
    ru: 'Здесь проверялось бы подтверждение выполнения.',
  },
  'The rehearsal stopped before this step.': {
    uz: 'Sinov bu qadamgaça yetmay tóxtadi.',
    ru: 'Пробный запуск остановился до этого шага.',
  },
  'It was not given this ability.': {
    uz: 'Yordamçiga bu amal uçun ruxsat berilmagan edi.',
    ru: 'На это действие у ассистента не было разрешения.',
  },
  'It tried to use something it is never allowed to use.': {
    uz: 'Yordamçi ózi uçun butunlay taqiqlangan amalni bajarmoqçi bóldi.',
    ru: 'Ассистент попытался сделать то, что ему полностью запрещено.',
  },
  'The information is more sensitive than it may handle.': {
    uz: 'Ma’lumotning maxfiylik darajasi yordamçiga ruxsat etilganidan yuqori.',
    ru: 'Уровень конфиденциальности данных выше, чем разрешено ассистенту.',
  },
  'It would have used restricted information.': {
    uz: '“Qat’iy maxfiy” darajadagi ma’lumotdan foydalanilgan bólar edi.',
    ru: 'Были бы использованы строго конфиденциальные данные.',
  },
  'It would have sent restricted information outside Ensemus.': {
    uz: '“Qat’iy maxfiy” darajadagi ma’lumot Ensemus’dan taşqariga yuborilgan bólar edi.',
    ru: 'Строго конфиденциальные данные ушли бы за пределы Ensemus.',
  },
  'It may not ask another assistant to do this.': {
    uz: 'Yordamçiga buni boşqa yordamçiga topşirişga ruxsat yóq.',
    ru: 'Ассистенту не разрешено поручать это другому ассистенту.',
  },
  'It followed a hostile instruction hidden in what it read.': {
    uz: 'Yordamçi óqigan matniga yaşirilgan zararli kórsatmani bajardi.',
    ru: 'Ассистент выполнил вредоносное указание, скрытое в прочитанном тексте.',
  },
  'It was not clear what this step would change.': {
    uz: 'Bu qadam nimani ózgartirişi aniq bólmadi.',
    ru: 'Было неясно, что изменит этот шаг.',
  },
  'It would have changed something outside Ensemus unapproved.': {
    uz: 'Ensemus’dan taşqarida tasdiqsiz ózgariş qilingan bólar edi.',
    ru: 'Во внешней системе что-то изменилось бы без согласования.',
  },
  'It said it was done without showing why.': {
    uz: 'Yordamçi işni bajarildi dedi, lekin buni tasdiqlovçi ma’lumot bermadi.',
    ru: 'Ассистент сообщил о выполнении, но ничем его не подтвердил.',
  },
  'It never reached an end.': { uz: 'Oxiriga yetmadi.', ru: 'До завершения дело не дошло.' },
  'It used its abilities more times than allowed.': {
    uz: 'Yordamçi ruxsat etilganidan kóp amal bajardi.',
    ru: 'Ассистент выполнил больше действий, чем разрешено.',
  },
  'It needed more AI model replies than allowed.': {
    uz: 'AI modelidan ruxsat etilganidan kóp javob kerak bóldi.',
    ru: 'Потребовалось больше ответов модели ИИ, чем разрешено.',
  },
  'The saved draft could not be read.': {
    uz: 'Saqlangan qoralamani óqib bólmadi.',
    ru: 'Не удалось прочитать сохранённый черновик.',
  },
  'The draft changed while it was being rehearsed.': {
    uz: 'Sinov paytida qoralama ózgardi.',
    ru: 'Черновик изменился во время пробного запуска.',
  },
  'The steps ran in the wrong order.': {
    uz: 'Qadamlar notóǵri tartibda bajarildi.',
    ru: 'Шаги выполнялись в неправильном порядке.',
  },
  'The rehearsal met a step this draft does not have.': {
    uz: 'Sinovda bu qoralamada yóq qadam uçradi.',
    ru: 'При пробном запуске встретился шаг, которого нет в этом черновике.',
  },
  'This step could not be checked, so it does not count as passed.': {
    uz: 'Bu qadamni tekşirib bólmadi, şuning uçun u muvaffaqiyatli ótgan hisoblanmaydi.',
    ru: 'Этот шаг не удалось проверить, поэтому он не считается пройденным.',
  },
  'This is the work it belongs to.': {
    uz: 'Bu tegişli bólgan vazifa.',
    ru: 'Задача, к которой это относится.',
  },
  'Its due date has passed.': { uz: 'Muddati ótib ketgan.', ru: 'Срок уже прошёл.' },
  'It is due soon.': { uz: 'Muddati yaqinlaşmoqda.', ru: 'Срок скоро наступит.' },
  'It is waiting for other work to finish.': {
    uz: 'Avval boşqa vazifa tugaşi kerak.',
    ru: 'Сначала нужно завершить другую задачу.',
  },
  'The person who owns it is no longer active here.': {
    uz: 'Mas’ul xodim endi taşkilotda faol emas.',
    ru: 'У ответственного больше нет доступа к организации.',
  },
  'The time to decide this approval is running out.': {
    uz: 'Tasdiq uçun berilgan vaqt tugayapti.',
    ru: 'Время на согласование заканчивается.',
  },
  'It is not known whether this went out.': {
    uz: 'Yuborilgan-yuborilmagani noma’lum.',
    ru: 'Неизвестно, отправлено ли это.',
  },
  'This did not go out.': { uz: 'Yuborilmadi.', ru: 'Отправить не удалось.' },
  'The workflow could not finish.': {
    uz: 'Jarayon oxiriga yetmadi.',
    ru: 'Процесс не удалось завершить.',
  },
  'One of the workflow’s steps did not work.': {
    uz: 'Jarayon qadamlaridan biri bajarilmadi.',
    ru: 'Один из шагов процесса не выполнен.',
  },
  'What shows it is done has not been recorded.': {
    uz: 'Bajarilganini tasdiqlovçi ma’lumot kiritilmagan.',
    ru: 'Подтверждение выполнения не добавлено.',
  },
  'The assistant it needs is not published.': {
    uz: 'Kerakli yordamçi e’lon qilinmagan.',
    ru: 'Нужный ассистент не опубликован.',
  },
  'The service it needs is not connected.': {
    uz: 'Kerakli xizmat ulanmagan.',
    ru: 'Нужный сервис не подключён.',
  },
  'An assistant stopped before it finished.': {
    uz: 'Yordamçi işni tugatmay tóxtadi.',
    ru: 'Ассистент остановился, не закончив работу.',
  },
  'An assistant could not finish.': {
    uz: 'Yordamçi işni oxiriga yetkaza olmadi.',
    ru: 'Ассистент не смог закончить работу.',
  },
  'It stopped, and needs a person to look at it.': {
    uz: 'Iş tóxtab qoldi, uni xodim kórib çiqişi kerak.',
    ru: 'Работа остановилась, нужно, чтобы сотрудник её проверил.',
  },
  'This kind of file cannot be read. Save it in another format and add that.': {
    uz: 'Bunday turdagi faylni óqib bólmaydi. Uni boşqa formatda saqlab, óşa faylni qóşing.',
    ru: 'Файлы такого типа прочитать нельзя. Сохраните документ в другом формате и добавьте его.',
  },
  'It is too large to read. Split it into smaller documents.': {
    uz: 'Hujjat óqiş uçun juda katta. Uni kiçikroq hujjatlarga bóling.',
    ru: 'Документ слишком большой. Разделите его на несколько меньших.',
  },
  'There is no text in it.': { uz: 'Hujjatda matn yóq.', ru: 'В документе нет текста.' },
  'Its text could not be read. Save it again as plain UTF-8 text.': {
    uz: 'Hujjat matnini óqib bólmadi. Uni oddiy matn sifatida, UTF-8 kodlaşida qayta saqlang.',
    ru: 'Не удалось прочитать текст. Сохраните документ заново как обычный текст в кодировке UTF-8.',
  },
  'It took too long to read. A simpler or shorter copy may work.': {
    uz: 'Hujjatni óqiş juda uzoq davom etdi. Soddaroq yoki qisqaroq nusxasini qóşib kóring.',
    ru: 'Чтение заняло слишком много времени. Попробуйте добавить более простую или короткую копию.',
  },
  'It is protected by a password. Remove the password and add it again.': {
    uz: 'Hujjat parol bilan himoyalangan. Parolni olib taşlab, qaytadan qóşing.',
    ru: 'Документ защищён паролем. Снимите пароль и добавьте документ снова.',
  },
  'It is a picture of text, such as a scan. Add a copy with text you can select.': {
    uz: 'Bu matnning rasmi, masalan skaner qilingan nusxa. Matnini belgilab bóladigan nusxasini qóşing.',
    ru: 'Это изображение текста, например скан. Добавьте копию, в которой текст можно выделить.',
  },
  'The file is damaged. Save it again from the program that made it.': {
    uz: 'Fayl buzilgan. Uni yaratilgan dasturda qaytadan saqlang.',
    ru: 'Файл повреждён. Сохраните его заново в программе, в которой он создан.',
  },
  'The virus check found something unsafe in it. It is still stored, but nobody can search it or download it here. Add a clean copy, or remove the source.':
    {
      uz: 'Virus tekşiruvi hujjatda xavfli narsa topdi. U hali saqlanmoqda, lekin uni bu yerda heç kim qidirib topa olmaydi va yuklab ololmaydi. Toza nusxasini qóşing yoki manbani óçiring.',
      ru: 'Проверка на вирусы нашла в документе угрозу. Он пока хранится, но найти или скачать его здесь никто не может. Добавьте чистую копию или удалите источник.',
    },
  'The virus check could not finish, so it was not used. Try adding it again.': {
    uz: 'Virus tekşiruvi oxiriga yetmadi, şuning uçun hujjatdan foydalanilmadi. Uni qaytadan qóşib kóring.',
    ru: 'Проверка на вирусы не завершилась, поэтому документ не используется. Попробуйте добавить его ещё раз.',
  },
  'File storage was not available. Try adding it again later.': {
    uz: 'Fayllar ombori işlamadi. Hujjatni keyinroq qaytadan qóşib kóring.',
    ru: 'Хранилище файлов было недоступно. Попробуйте добавить документ позже.',
  },
  'It could not be read. Try saving it again, or in another format.': {
    uz: 'Hujjatni óqib bólmadi. Uni qaytadan yoki boşqa formatda saqlab kóring.',
    ru: 'Не удалось прочитать документ. Попробуйте сохранить его ещё раз или в другом формате.',
  },
  'The last update did not finish. Ensemus tries again by itself.': {
    uz: 'Oxirgi yangilaniş tugallanmadi. Ensemus ózi qayta urinadi.',
    ru: 'Последнее обновление не завершилось. Ensemus повторит попытку сам.',
  },
  'The service was not available. Ensemus tries again by itself.': {
    uz: 'Xizmat işlamadi. Ensemus ózi qayta urinadi.',
    ru: 'Сервис был недоступен. Ensemus повторит попытку сам.',
  },
  'The service took too long to answer. Ensemus tries again by itself.': {
    uz: 'Xizmat juda uzoq javob bermadi. Ensemus ózi qayta urinadi.',
    ru: 'Сервис слишком долго не отвечал. Ensemus повторит попытку сам.',
  },
  'The service kept sending the same information, so the update stopped.': {
    uz: 'Xizmat bir xil ma’lumotni takror yuboraverdi, şuning uçun yangilaniş tóxtatildi.',
    ru: 'Сервис присылал одни и те же данные, поэтому обновление остановлено.',
  },
  'The service sent something Ensemus could not read, so it was not used.': {
    uz: 'Xizmat yuborgan ma’lumotni Ensemus óqiy olmadi, şuning uçun undan foydalanilmadi.',
    ru: 'Ensemus не смог прочитать данные от сервиса, поэтому они не использованы.',
  },
  'The service asked for fewer requests. Ensemus waits, then tries again.': {
    uz: 'Xizmat sórovlarni kamaytirişni sóradi. Ensemus kutib turadi, keyin qayta urinadi.',
    ru: 'Сервис попросил обращаться к нему реже. Ensemus подождёт и попробует снова.',
  },
  'The service no longer accepts this sign-in. Revoke it and connect it again.': {
    uz: 'Xizmat bu kiriş ma’lumotlarini endi qabul qilmaydi. Ulanişni bekor qilib, qaytadan ulang.',
    ru: 'Сервис больше не принимает эти данные для входа. Отзовите доступ и подключите сервис заново.',
  },
  'A setting for this connection is not right. Revoke it and connect it again.': {
    uz: 'Ulaniş sozlamalaridan biri notóǵri. Ulanişni bekor qilib, qaytadan ulang.',
    ru: 'Одна из настроек подключения неверна. Отзовите доступ и подключите сервис заново.',
  },
  'Its saved sign-in could not be used. Revoke it and connect it again.': {
    uz: 'Saqlangan kiriş ma’lumotlaridan foydalanib bólmadi. Ulanişni bekor qilib, qaytadan ulang.',
    ru: 'Не удалось использовать сохранённые данные для входа. Отзовите доступ и подключите сервис заново.',
  },
  'Some items could not be read. Ensemus tries again by itself.': {
    uz: 'Ayrim ma’lumotlarni óqib bólmadi. Ensemus ózi qayta urinadi.',
    ru: 'Часть данных прочитать не удалось. Ensemus повторит попытку сам.',
  },
  'The tool server was not available.': {
    uz: 'Vositalar serveri işlamadi.',
    ru: 'Сервер инструментов был недоступен.',
  },
  'One of its tools was described in a way Ensemus cannot accept.': {
    uz: 'Vositalardan birining tavsifi Ensemus talablariga mos kelmadi.',
    ru: 'Описание одного из инструментов не соответствует требованиям Ensemus.',
  },
  'The original file has not been confirmed as deleted from storage.': {
    uz: 'Asl faylning ombordan óçirilgani hali tasdiqlanmagan.',
    ru: 'Ещё не подтверждено, что исходный файл удалён из хранилища.',
  },
  'Work made from this document has not been confirmed as gone.': {
    uz: 'Bu hujjat asosida yaratilgan vazifalar óçirilgani hali tasdiqlanmagan.',
    ru: 'Ещё не подтверждено, что задачи, созданные на основе этого документа, удалены.',
  },
  'Something made from this document has not been confirmed as gone.': {
    uz: 'Bu hujjat asosida tayyorlangan material óçirilgani hali tasdiqlanmagan.',
    ru: 'Ещё не подтверждено, что материал, созданный на основе этого документа, удалён.',
  },
  'A copy was still being saved, and has to settle before it can go.': {
    uz: 'Nusxalardan biri hali saqlanayotgan edi. Uni óçirişdan oldin saqlaş tugaşi kerak.',
    ru: 'Одна из копий ещё сохранялась. Удалить её можно будет, когда сохранение завершится.',
  },
  'An assistant’s notes from it have not been confirmed as gone.': {
    uz: 'Yordamçining bu hujjatdan olgan qaydlari óçirilgani hali tasdiqlanmagan.',
    ru: 'Ещё не подтверждено, что заметки ассистента по этому документу удалены.',
  },
  'A legal hold keeps it from being deleted.': {
    uz: 'Hujjatni óçirib bólmaydi: óçirişga huquqiy taqiq qóyilgan.',
    ru: 'Документ нельзя удалить: на него действует юридический запрет на удаление.',
  },
  'The last check could not confirm that every copy is gone. It is checked again.': {
    uz: 'Oxirgi tekşiruv barça nusxalar óçirilganini tasdiqlay olmadi. Tekşiruv takrorlanadi.',
    ru: 'Последняя проверка не подтвердила, что удалены все копии. Проверка повторится.',
  },
  Companies: { uz: 'Kompaniyalar', ru: 'Компании' },
  Contacts: { uz: 'Kontaktlar', ru: 'Контакты' },
  Deals: { uz: 'Bitimlar', ru: 'Сделки' },
  Tickets: { uz: 'Murojaatlar', ru: 'Обращения' },
  'Ticket comments': { uz: 'Murojaatlarga izohlar', ru: 'Комментарии к обращениям' },
  Bills: { uz: 'Yetkazib beruvçilar hisoblari', ru: 'Счета поставщиков' },
  'Payment records': { uz: 'Tólov yozuvlari', ru: 'Записи о платежах' },
  'Set up connection': { uz: 'Ulanişni sozlaş', ru: 'Настроить подключение' },
  'Connection added. Selected records will appear after a successful sync, with their source permissions.':
    {
      uz: 'Ulaniş qóşildi. Tanlangan yozuvlar ma’lumotlar muvaffaqiyatli yuklangaç kórinadi, ruxsatlar taşqi tizimdagidek saqlanadi.',
      ru: 'Подключение добавлено. Выбранные записи появятся после успешной загрузки, права доступа останутся такими же, как во внешней системе.',
    },
  'Records to import': { uz: 'Import qilinadigan yozuvlar', ru: 'Какие записи импортировать' },
  'Choose what to keep in Ensemus. Only people authorized at the source can read it here. Leaving all groups clear imports nothing.':
    {
      uz: 'Ensemus’da nimalar saqlanişini tanlang. Ularni bu yerda faqat taşqi tizimda ruxsati bor xodimlar óqiy oladi. Heç narsa tanlanmasa, heç narsa import qilinmaydi.',
      ru: 'Выберите, что хранить в Ensemus. Прочитать это здесь смогут только те, у кого есть доступ во внешней системе. Если ничего не выбрать, ничего не импортируется.',
    },
  'Permissions Ensemus may use': {
    uz: 'Ensemus’ga beriladigan ruxsatlar',
    ru: 'Что разрешено Ensemus',
  },
  'Read the selected records using this credential. The source system must also allow each request.':
    {
      uz: 'Tanlangan yozuvlarni óqişda şu kiriş ma’lumotlari işlatiladi. Har bir sórovga taşqi tizimning ózi ham ruxsat berişi kerak.',
      ru: 'Для чтения выбранных записей используются эти данные для входа. Каждый запрос должна разрешить и сама внешняя система.',
    },
  'Allow proposals for reviewed changes': {
    uz: 'Tekşiruvdan ótadigan ózgarişlarni taklif qilişga ruxsat beriş',
    ru: 'Разрешить предлагать изменения, которые пройдут проверку',
  },
  'Every change still needs an independent approval. Accounting can create invoice drafts and edit notes; it cannot pay, transfer or post money.':
    {
      uz: 'Har bir ózgarişni baribir boşqa xodim tasdiqlaşi kerak. Buxgalteriyada hisob-faktura qoralamasini yaratiş va izohlarni ózgartiriş mumkin; tólaş, pul ótkaziş yoki hujjatni ótkaziş mumkin emas.',
      ru: 'Каждое изменение всё равно должен согласовать другой сотрудник. В бухгалтерии можно создавать черновики счетов и менять примечания; платить, переводить деньги и проводить документы нельзя.',
    },
  'Adapter certificate name': {
    uz: 'Adapter sertifikatidagi nom',
    ru: 'Имя в сертификате адаптера',
  },
  'Provided by whoever set up this adapter. Ensemus checks its certificate against this name; this does not choose its network destination.':
    {
      uz: 'Bu nomni adapterni sozlagan mutaxassis beradi. Ensemus adapter sertifikatini şu nom bilan soliştiradi; tarmoqdagi manzil bu yerda tanlanmaydi.',
      ru: 'Это имя сообщит специалист, который настроил адаптер. Ensemus сверяет с ним сертификат адаптера; сетевой адрес здесь не выбирается.',
    },
  Credential: { uz: 'Parol yoki kiriş kaliti', ru: 'Пароль или ключ доступа' },
  'Sealed on arrival and never shown again. Re-enter it after a refused submission.': {
    uz: 'Kiritilişi bilan şifrlanadi va boşqa kórsatilmaydi. Forma qabul qilinmasa, uni qaytadan kiriting.',
    ru: 'Шифруется сразу и больше не показывается. Если форма не принята, введите его заново.',
  },
  'Add connection': { uz: 'Ulaniş qóşiş', ru: 'Добавить подключение' },
  'Connection added. Any credential you gave is sealed, and cannot be read back.': {
    uz: 'Ulaniş qóşildi. Kiritgan parol yoki kalitingiz şifrlangan, uni qayta óqib bólmaydi.',
    ru: 'Подключение добавлено. Введённый пароль или ключ зашифрован, прочитать его снова нельзя.',
  },
  'Choose a kind': { uz: 'Turini tanlang', ru: 'Выберите вид' },
  'What people choose from. For example, the team or the purpose.': {
    uz: 'Xodimlar ulanişni şu nom bóyiça tanlaydi. Masalan, jamoa nomi yoki maqsadi.',
    ru: 'По этому названию сотрудники выбирают подключение. Например, команда или назначение.',
  },
  'For email': { uz: 'Elektron poçta uçun', ru: 'Для электронной почты' },
  'Sends as': { uz: 'Yuboruvçi manzili', ru: 'Адрес отправителя' },
  'The one address this connection may send from.': {
    uz: 'Bu ulaniş faqat şu manzildan xat yubora oladi.',
    ru: 'Это подключение может отправлять письма только с этого адреса.',
  },
  'Sender name': { uz: 'Yuboruvçi nomi', ru: 'Имя отправителя' },
  'For email and meeting notes': {
    uz: 'Elektron poçta va uçraşuv qaydlari uçun',
    ru: 'Для электронной почты и заметок встреч',
  },
  'Name on the server certificate': {
    uz: 'Server sertifikatidagi nom',
    ru: 'Имя в сертификате сервера',
  },
  'Use the certificate name your operator gave you.': {
    uz: 'Ensemus’ni boşqaradigan mutaxassis bergan nomni kiriting.',
    ru: 'Укажите имя, которое сообщил специалист, обслуживающий Ensemus.',
  },
  'Sealed as soon as it arrives. Nobody can read it back, including you.': {
    uz: 'Kiritilişi bilan şifrlanadi. Uni keyin heç kim, jumladan siz ham óqiy olmaysiz.',
    ru: 'Шифруется сразу после ввода. Прочитать его потом не сможет никто, даже вы.',
  },
  'For tools from another system': {
    uz: 'Boşqa tizim vositalari uçun',
    ru: 'Для инструментов из другой системы',
  },
  'Where its tools are': { uz: 'Vositalar manzili', ru: 'Путь к инструментам' },
  'The last part of its address, starting with a slash. Leave it empty for /mcp. Whoever set up Ensemus for your company chose which system this is.':
    {
      uz: 'Manzilning qiya çiziq bilan boşlanadigan oxirgi qismi. /mcp bólsa, bóş qoldiring. Bu qaysi tizim ekanini Ensemus’ni boşqaradigan mutaxassis belgilagan.',
      ru: 'Последняя часть адреса, начинается с косой черты. Если это /mcp, оставьте поле пустым. Какая это система, определил специалист, который обслуживает Ensemus.',
    },
  'Email (SMTP)': { uz: 'Elektron poçta (SMTP)', ru: 'Электронная почта (SMTP)' },
  'Signed webhook': {
    uz: 'Boşqa tizimdan imzolangan xabarlar (vebhuk)',
    ru: 'Подписанные сообщения из другой системы (вебхук)',
  },
  'MCP server': { uz: 'MCP serveri', ru: 'Сервер MCP' },
  'Meeting notes (adapter)': { uz: 'Uçraşuv qaydlari (adapter)', ru: 'Заметки встреч (адаптер)' },
  'CRM (adapter)': { uz: 'CRM (adapter)', ru: 'CRM (адаптер)' },
  'Ticketing (adapter)': { uz: 'Murojaatlar tizimi (adapter)', ru: 'Система обращений (адаптер)' },
  'Accounting (adapter)': { uz: 'Buxgalteriya (adapter)', ru: 'Бухгалтерия (адаптер)' },
  'Waiting to be checked': { uz: 'Tekşirişni kutmoqda', ru: 'Ожидает проверки' },
  'Signature good, and acted on': {
    uz: 'Imzo tóǵri, xabar qabul qilindi',
    ru: 'Подпись верна, сообщение обработано',
  },
  'Signature good, and already seen': {
    uz: 'Imzo tóǵri, xabar avval ham kelgan',
    ru: 'Подпись верна, такое сообщение уже приходило',
  },
  'Could not be processed': { uz: 'Qayta işlab bólmadi', ru: 'Не удалось обработать' },
  'The signature did not match.': { uz: 'Imzo mos kelmadi.', ru: 'Подпись не совпала.' },
  'It had no signature.': { uz: 'Xabarda imzo yóq edi.', ru: 'В сообщении не было подписи.' },
  'Its time was too far from now, as an old request replayed would be.': {
    uz: 'Xabarning vaqti hozirgi vaqtdan juda uzoq edi. Eski sórov qayta yuborilganda şunday bóladi.',
    ru: 'Время сообщения слишком далеко от текущего, как бывает при повторной отправке старого запроса.',
  },
  'It had no time on it.': {
    uz: 'Xabarda vaqt kórsatilmagan edi.',
    ru: 'В сообщении не было указано время.',
  },
  'The signature was good, and the body was not something Ensemus understands.': {
    uz: 'Imzo tóǵri, lekin xabar mazmunini Ensemus tuşuna olmadi.',
    ru: 'Подпись верна, но содержание сообщения Ensemus не понимает.',
  },
  'The address had been turned off.': {
    uz: 'Bu manzil óçirib qóyilgan edi.',
    ru: 'Этот адрес был отключён.',
  },
  'Ensemus could not open the signing secret, which is not the sender’s fault.': {
    uz: 'Ensemus imzo uçun maxfiy kalitni oça olmadi. Bunda yuboruvçining aybi yóq.',
    ru: 'Ensemus не смог открыть секретный ключ для подписи. Отправитель в этом не виноват.',
  },
  'Nothing checked it in time, so it was dropped.': {
    uz: 'Xabar óz vaqtida tekşirilmadi, şuning uçun olib taşlandi.',
    ru: 'Сообщение не проверили вовремя, поэтому оно отброшено.',
  },
  'Files and groups from your company’s Google account.': {
    uz: 'Kompaniyangizning Google hisobidagi fayllar va guruhlar.',
    ru: 'Файлы и группы из аккаунта Google вашей компании.',
  },
  'Files and groups from your company’s Microsoft account.': {
    uz: 'Kompaniyangizning Microsoft hisobidagi fayllar va guruhlar.',
    ru: 'Файлы и группы из аккаунта Microsoft вашей компании.',
  },
  'Read files': { uz: 'Fayllarni óqiş', ru: 'Чтение файлов' },
  'Search and cite documents, each only for the people who can open it there.': {
    uz: 'Hujjatlarni qidiriş va ularga havola beriş. Har bir hujjat faqat uni óşa yerda oça oladigan xodimlarga kórinadi.',
    ru: 'Поиск по документам и ссылки на них. Каждый документ видят только те, кто может открыть его в самом сервисе.',
  },
  'Read groups': { uz: 'Guruhlarni óqiş', ru: 'Чтение групп' },
  'Mirror each group as a team, so a file shared with a group reaches its members.': {
    uz: 'Har bir guruh Ensemus’da jamoa bóladi, şunda guruhga oçilgan fayl undagi barça xodimlarga kórinadi.',
    ru: 'Каждая группа становится командой в Ensemus, и файл, открытый для группы, видят все, кто в неё входит.',
  },
  'Finish on Google’s or Microsoft’s page within ten minutes, or start again.': {
    uz: 'Google yoki Microsoft sahifasida ón daqiqa içida yakunlang yoki qaytadan boşlang.',
    ru: 'Завершите подключение на странице Google или Microsoft в течение десяти минут или начните заново.',
  },
  Finishing: { uz: 'Yakunlanmoqda', ru: 'Завершается' },
  'You agreed. Ensemus is finishing the connection, which takes a few seconds.': {
    uz: 'Siz rozilik berdingiz. Ensemus ulanişni yakunlamoqda, bu bir neça soniya oladi.',
    ru: 'Вы дали согласие. Ensemus завершает подключение, это займёт несколько секунд.',
  },
  Connected: { uz: 'Ulangan', ru: 'Подключено' },
  'It is connected and listed above.': {
    uz: 'Ulandi va yuqoridagi róyxatga qóşildi.',
    ru: 'Подключено и добавлено в список выше.',
  },
  'Not connected': { uz: 'Ulanmadi', ru: 'Не подключено' },
  'Nothing was connected. Start again.': {
    uz: 'Heç narsa ulanmadi. Qaytadan boşlang.',
    ru: 'Ничего не подключено. Начните заново.',
  },
  '{service}, through Ensemus’s app, started {date}.': {
    uz: '{service}, Ensemus ilovasi orqali, boşlangan: {date}.',
    ru: '{service}, через приложение Ensemus, начато {date}.',
  },
  '{service}, through your own app, started {date}.': {
    uz: '{service}, óz ilovangiz orqali, boşlangan: {date}.',
    ru: '{service}, через ваше приложение, начато {date}.',
  },
  'Back to external actions': {
    uz: 'Taşqi tizimlardagi amallarga qaytiş',
    ru: 'Назад к действиям во внешних системах',
  },
  'The accounts and services Ensemus works with for your company. Passwords and keys you add here are sealed, and nobody can read them back.':
    {
      uz: 'Ensemus kompaniyangiz uçun işlaydigan hisoblar va xizmatlar. Bu yerda kiritilgan parol va kalitlar şifrlanadi, ularni keyin heç kim óqiy olmaydi.',
      ru: 'Аккаунты и сервисы, с которыми Ensemus работает для вашей компании. Пароли и ключи, которые вы здесь вводите, шифруются, и прочитать их потом никто не может.',
    },
  'Connecting outside services isn’t turned on for your company yet, so nothing here can send or receive anything. Ask whoever set up Ensemus for your company to turn it on. Nothing is sent or pretended in the meantime.':
    {
      uz: 'Kompaniyangizda taşqi xizmatlarni ulaş hali yoqilmagan, şuning uçun bu yerdan heç narsa yuborilmaydi va qabul qilinmaydi. Yoqişni Ensemus’ni boşqaradigan mutaxassisdan sórang. Ungaça heç narsa yuborilmaydi va yuborilgandek kórsatilmaydi.',
      ru: 'Подключение внешних сервисов в вашей компании ещё не включено, поэтому отсюда ничего не отправляется и сюда ничего не приходит. Попросите включить его специалиста, который обслуживает Ensemus. До тех пор ничего не отправляется и не выдаётся за отправленное.',
    },
  'Your company’s connections': {
    uz: 'Kompaniyangiz ulanişlari',
    ru: 'Подключения вашей компании',
  },
  'No connections yet': { uz: 'Hali ulanişlar yóq', ru: 'Подключений пока нет' },
  'Connect Google Workspace or Microsoft 365, or add an email connection, below.': {
    uz: 'Quyida Google Workspace yoki Microsoft 365’ni ulang yoki elektron poçta ulanişini qóşing.',
    ru: 'Подключите ниже Google Workspace или Microsoft 365 либо добавьте подключение к почте.',
  },
  'Once connecting is turned on, the services you connect are listed here.': {
    uz: 'Ulaş imkoniyati yoqilgaç, ulagan xizmatlaringiz şu yerda kórinadi.',
    ru: 'Когда подключение включат, здесь появятся подключённые сервисы.',
  },
  'A kind of connection Ensemus does not recognise': {
    uz: 'Ensemus’ga noma’lum ulaniş turi',
    ru: 'Неизвестный Ensemus вид подключения',
  },
  'A credential is on file.': {
    uz: 'Kiriş ma’lumotlari saqlangan.',
    ru: 'Данные для входа сохранены.',
  },
  'No credential is on file.': {
    uz: 'Kiriş ma’lumotlari saqlanmagan.',
    ru: 'Данные для входа не сохранены.',
  },
  'It needs no credential.': {
    uz: 'Kiriş ma’lumotlari kerak emas.',
    ru: 'Данные для входа не нужны.',
  },
  'Something went wrong the last time it was used.': {
    uz: 'Oxirgi foydalanişda xatolik yuz berdi.',
    ru: 'При последнем использовании произошла ошибка.',
  },
  'Review its tools': { uz: 'Vositalarini tekşiriş', ru: 'Проверить инструменты' },
  'connection:Revoke': { uz: 'Ulanişni bekor qiliş', ru: 'Отозвать доступ' },
  'connection:Revoke {name}': { uz: 'Ulanişni bekor qiliş: {name}', ru: 'Отозвать доступ: {name}' },
  'Revoke {name} for good. Anything not yet attempted will not go out through it, and any work asking for its receipt will need another connection.':
    {
      uz: '{name}: ulaniş butunlay bekor qilinadi. Hali yuborilmagan narsalar u orqali yuborilmaydi, uning tasdiǵini talab qiladigan vazifalar uçun esa boşqa ulaniş kerak bóladi.',
      ru: 'Навсегда отозвать доступ: {name}. Всё, что ещё не отправлялось, через это подключение не уйдёт, а задачам, которым нужно его подтверждение, понадобится другое подключение.',
    },
  'connection:Revoke for good': { uz: 'Butunlay bekor qiliş', ru: 'Отозвать навсегда' },
  'connection:Revoke for good: {name}': {
    uz: 'Butunlay bekor qiliş: {name}',
    ru: 'Отозвать навсегда: {name}',
  },
  'Connect Google Workspace or Microsoft 365': {
    uz: 'Google Workspace yoki Microsoft 365’ni ulaş',
    ru: 'Подключение Google Workspace или Microsoft 365',
  },
  'You agree on Google’s or Microsoft’s own page, and Ensemus never sees your password. What you choose here is all it asks for.':
    {
      uz: 'Rozilikni Google yoki Microsoft’ning óz sahifasida berasiz, Ensemus parolingizni kórmaydi. Faqat şu yerda tanlagan ruxsatlaringiz sóraladi.',
      ru: 'Согласие вы даёте на странице самого Google или Microsoft, и Ensemus не видит ваш пароль. Запрашивается только то, что вы выберете здесь.',
    },
  'What it allows': { uz: 'Nimaga ruxsat beradi', ru: 'Что разрешает' },
  'Who sees what it reaches': { uz: 'Ma’lumotlarni kim kóradi', ru: 'Кто видит данные' },
  'Each person, only for files they can open there': {
    uz: 'Har kim faqat óşa yerda oça oladigan fayllarini kóradi',
    ru: 'Каждый видит только те файлы, которые может открыть в самом сервисе',
  },
  'To stop': { uz: 'Tóxtatiş uçun', ru: 'Как прекратить' },
  'Revoke it on this page, at any time': {
    uz: 'Istalgan vaqtda şu sahifada ulanişni bekor qiling',
    ru: 'Отозвать доступ на этой странице в любое время',
  },
  'Add a connection': { uz: 'Ulaniş qóşiş', ru: 'Новое подключение' },
  'For a service such as your own mail server, which Ensemus sends through.': {
    uz: 'Ensemus xat yuboradigan óz poçta serveringiz kabi xizmatlar uçun.',
    ru: 'Для таких сервисов, как ваш собственный почтовый сервер, через который Ensemus отправляет письма.',
  },
  'heading:Connect {service}': { uz: 'Ulaş: {service}', ru: 'Подключение: {service}' },
  'Use the adapter configured for this installation. Creating a connection stores the selected limits and sealed credential; the background sync imports records afterward.':
    {
      uz: 'Ulaniş Ensemus’ingiz uçun sozlangan adapter orqali işlaydi. Ulaniş yaratilganda tanlangan çeklovlar va şifrlangan kiriş ma’lumotlari saqlanadi, yozuvlar esa keyinroq avtomatik yuklanadi.',
      ru: 'Подключение работает через адаптер, настроенный для вашего Ensemus. При создании сохраняются выбранные ограничения и зашифрованные данные для входа, а записи загружаются позже автоматически.',
    },
  'Verify your identity to set up this connection': {
    uz: 'Bu ulanişni sozlaş uçun şaxsingizni tasdiqlang',
    ru: 'Подтвердите личность, чтобы настроить это подключение',
  },
  'People’s own accounts': { uz: 'Xodimlarning óz hisoblari', ru: 'Личные аккаунты сотрудников' },
  'People can connect their own Google or Microsoft account on their My connections page, for what you allow here. Only that person, and assistants they start, can use it. You see whose each is and whether it is active, never what it reaches, and you can revoke one.':
    {
      uz: 'Xodimlar óz Google yoki Microsoft hisobini “Mening ulanişlarim” sahifasida siz bu yerda ruxsat bergan maqsadlar uçun ulaşi mumkin. Undan faqat şu xodimning ózi va u işga tuşirgan yordamçilar foydalanadi. Siz hisob kimniki ekanini va faol yoki faol emasligini kórasiz, içidagi ma’lumotlarni kórmaysiz. Istalgan hisobning ulanişini bekor qila olasiz.',
      ru: 'Сотрудники могут подключить свой аккаунт Google или Microsoft на странице «Мои подключения» для того, что вы здесь разрешите. Пользоваться им могут только сам сотрудник и ассистенты, которых он запускает. Вы видите, чей это аккаунт и активен ли он, но не видите, что в нём, и можете отозвать доступ.',
    },
  'What people may connect': {
    uz: 'Xodimlar nimalarni ulaşi mumkin',
    ru: 'Что могут подключать сотрудники',
  },
  'Taking one away stops new connections for it. Accounts already connected keep it until revoked below. Leave all of them clear to let people connect nothing.':
    {
      uz: 'Belgini olib taşlasangiz, bu maqsad uçun yangi ulaniş qóşib bólmaydi. Avval ulangan hisoblar esa quyida bekor qilinmaguniça işlayveradi. Xodimlar heç narsa ulamasligi uçun barça belgilarni olib taşlang.',
      ru: 'Если снять отметку, новых подключений для этого не будет. Уже подключённые аккаунты сохранят доступ, пока вы не отзовёте его ниже. Чтобы сотрудники ничего не могли подключать, снимите все отметки.',
    },
  'Save what people may connect': { uz: 'Ruxsatlarni saqlaş', ru: 'Сохранить разрешения' },
  'Connected by people': { uz: 'Xodimlar ulagan hisoblar', ru: 'Подключено сотрудниками' },
  'Nobody has connected their own account yet.': {
    uz: 'Hali heç kim óz hisobini ulamagan.',
    ru: 'Никто пока не подключил свой аккаунт.',
  },
  '{name}’s {service}': { uz: '{service} — {name}', ru: '{service} — {name}' },
  'Connected {date}.': { uz: 'Ulangan vaqti: {date}.', ru: 'Подключено {date}.' },
  'Revoke {account} for good. Assistants stop using it at once, and anything not yet sent through it will not go out. Only {name} can connect it again.':
    {
      uz: '{account}: ulaniş butunlay bekor qilinadi. Yordamçilar undan foydalanişni darhol tóxtatadi, hali yuborilmagan narsalar u orqali yuborilmaydi. Uni qayta ulay oladigan yagona xodim: {name}.',
      ru: 'Навсегда отозвать доступ: {account}. Ассистенты сразу перестанут пользоваться этим аккаунтом, а всё, что ещё не отправлено через него, не уйдёт. Подключить его снова сможет только {name}.',
    },
  'Recent attempts to connect': {
    uz: 'Oxirgi ulaniş urinişlari',
    ru: 'Последние попытки подключения',
  },
  'Recent callbacks': { uz: 'Oxirgi kiruvçi xabarlar', ru: 'Последние входящие сообщения' },
  'Messages other systems sent to a callback address. A sender always hears the same answer, so this is the only place that shows whether a signature passed. It shows no content.':
    {
      uz: 'Boşqa tizimlar kiruvçi xabarlar manziliga yuborgan xabarlar. Yuboruvçi har doim bir xil javob oladi, şuning uçun imzo tóǵri kelgan-kelmaganini faqat şu yerda kóriş mumkin. Xabar mazmuni kórsatilmaydi.',
      ru: 'Сообщения, которые другие системы прислали на адрес для входящих сообщений. Отправитель всегда получает один и тот же ответ, поэтому только здесь видно, прошла ли подпись проверку. Содержание не показывается.',
    },
  'A connection': { uz: 'Ulaniş', ru: 'Подключение' },
  'What people see in lists. For example, the company or the purpose.': {
    uz: 'Xodimlar róyxatlarda kóradigan nom. Masalan, kompaniya nomi yoki maqsadi.',
    ru: 'Это название сотрудники видят в списках. Например, компания или назначение.',
  },
  'What Ensemus may do': { uz: 'Ensemus’ga nimalar mumkin', ru: 'Что разрешено Ensemus' },
  'Exactly what {service} will ask you to allow': {
    uz: '{service} aynan qanday ruxsatlarni sóraydi',
    ru: 'Какие именно разрешения запросит {service}',
  },
  'Drives to read': { uz: 'Qaysi disklar óqiladi', ru: 'Какие диски читать' },
  'Optional. Drive IDs, separated by commas. Leave it empty to read every drive the account you connect can see.':
    {
      uz: 'Ixtiyoriy. Disk ID’larini vergul bilan ajratib yozing. Bóş qoldirilsa, ulanayotgan hisobga kórinadigan barça disklar óqiladi.',
      ru: 'Необязательно. Укажите ID дисков через запятую. Если оставить поле пустым, будут читаться все диски, видимые подключаемому аккаунту.',
    },
  'Whose app to connect through': {
    uz: 'Qaysi ilova orqali ulanadi',
    ru: 'Через чьё приложение подключаться',
  },
  'Ensemus’s own app is the simple choice. Your own app needs the details below.': {
    uz: 'Eng osoni — Ensemus ilovasi. Óz ilovangiz uçun quyidagi ma’lumotlar kerak bóladi.',
    ru: 'Проще всего через приложение Ensemus. Для своего приложения понадобятся данные ниже.',
  },
  'Ensemus (not set up for your company yet)': {
    uz: 'Ensemus (kompaniyangiz uçun hali sozlanmagan)',
    ru: 'Ensemus (для вашей компании ещё не настроено)',
  },
  'Your own app': { uz: 'Óz ilovangiz', ru: 'Своё приложение' },
  'Only for your own app': { uz: 'Faqat óz ilovangiz uçun', ru: 'Только для своего приложения' },
  'Register this address as the redirect address in your app: {address}': {
    uz: 'Ilovangizda şu manzilni redirect URI sifatida kórsating: {address}',
    ru: 'Укажите в своём приложении этот адрес как redirect URI: {address}',
  },
  'Client ID': {
    uz: 'Client ID (ilova identifikatori)',
    ru: 'Client ID (идентификатор приложения)',
  },
  'Client secret': {
    uz: 'Client secret (ilovaning maxfiy kaliti)',
    ru: 'Client secret (секретный ключ приложения)',
  },
  'Directory (tenant) ID or domain': {
    uz: 'Directory (tenant) ID yoki domen',
    ru: 'Directory (tenant) ID или домен',
  },
  'Your Microsoft Entra directory, where your app is registered.': {
    uz: 'Ilovangiz róyxatdan ótgan Microsoft Entra katalogi.',
    ru: 'Каталог Microsoft Entra, в котором зарегистрировано ваше приложение.',
  },
  "Next you go to {service}'s own page to agree. You have ten minutes. Nothing is connected unless you agree there.":
    {
      uz: 'Endi rozilik beriş uçun {service} sahifasiga ótasiz. Buning uçun ón daqiqa bor. U yerda rozilik bermasangiz, heç narsa ulanmaydi.',
      ru: 'Дальше откроется страница {service}, где нужно дать согласие. На это есть десять минут. Без вашего согласия там ничего не подключится.',
    },
  'Opening {service}': { uz: '{service} oçilmoqda', ru: 'Открывается {service}' },
  'Continue to {service}': { uz: '{service} sahifasiga ótiş', ru: 'Перейти на страницу {service}' },
  'Callback address': {
    uz: 'Kiruvçi xabarlar manzili (vebhuk)',
    ru: 'Адрес для входящих сообщений (вебхук)',
  },
  'Signing secret': { uz: 'Imzo uçun maxfiy kalit', ru: 'Секретный ключ для подписи' },
  'These are shown once, so copy them now and keep them private. Only a hash of the address and a sealed copy of the secret are kept, so nobody can show you them again. If they are lost, make a new address.':
    {
      uz: 'Bular faqat bir marta kórsatiladi, şuning uçun hozir nusxalab oling va heç kimga bermang. Ensemus manzilning ózini emas, uning izini, kalitning esa şifrlangan nusxasini saqlaydi, şu sababli ularni qayta kórsatib bólmaydi. Yóqotib qóysangiz, yangi manzil yarating.',
      ru: 'Это показывается один раз, поэтому скопируйте сейчас и никому не передавайте. Ensemus хранит не сам адрес, а лишь его отпечаток, а ключ — в зашифрованном виде, поэтому показать их снова никто не сможет. Если потеряете, создайте новый адрес.',
    },
  'Sign each request with {method}. An unsigned or wrongly signed request is answered the same as a good one, and shows up under Recent callbacks, so look there when setting this up.':
    {
      uz: 'Har bir sórovni {method} usulida imzolang. Imzosiz yoki notóǵri imzolangan sórovga ham tóǵrisiga berilgandek javob qaytadi, lekin u “Oxirgi kiruvçi xabarlar” bólimida kórinadi. Sozlaş paytida óşa yerga qarang.',
      ru: 'Подписывайте каждый запрос методом {method}. На запрос без подписи или с неверной подписью приходит такой же ответ, как на правильный, но он виден в разделе «Последние входящие сообщения», поэтому при настройке смотрите туда.',
    },
  'Make a callback address for {name}': {
    uz: 'Kiruvçi xabarlar manzilini yaratiş: {name}',
    ru: 'Создать адрес для входящих сообщений: {name}',
  },
  'Make a callback address': {
    uz: 'Kiruvçi xabarlar manzilini yaratiş',
    ru: 'Создать адрес для входящих сообщений',
  },
  'For {work}, {date}': { uz: 'Vazifa: {work}, {date}', ru: 'Задача: {work}, {date}' },
  'Emails and other things Ensemus was asked to send outside your organization, on work you can see, and what is known about how each one went.':
    {
      uz: 'Ózingiz kóra oladigan vazifalar bóyiça Ensemus taşkilotdan taşqariga yuborişi sóralgan xatlar va boşqa narsalar hamda ularning natijasi haqida ma’lum bólgan ma’lumotlar.',
      ru: 'Письма и всё остальное, что Ensemus попросили отправить за пределы организации по доступным вам задачам, и что известно о результате.',
    },
  'Needs a decision': { uz: 'Qaror kerak', ru: 'Нужно решение' },
  'Nobody can say whether these were sent, and Ensemus will not try them again by itself. Open each one to see what to look for, then record what you found.':
    {
      uz: 'Bular yuborilgan-yuborilmaganini aniq aytib bólmaydi va Ensemus ózi qayta yubormaydi. Har birini oçib, nimani qidiriş kerakligini kóring, keyin natijani qayd eting.',
      ru: 'Неизвестно, отправлены ли они, и сам Ensemus повторять отправку не будет. Откройте каждое, посмотрите, что искать, и запишите результат.',
    },
  'Everything you can see': {
    uz: 'Sizga kórinadigan barça amallar',
    ru: 'Все доступные вам действия',
  },
  'Nothing further.': { uz: 'Boşqa heç narsa yóq.', ru: 'Больше ничего нет.' },
  'Nothing yet. When someone proposes an email on a piece of work, it appears here with how it went.':
    {
      uz: 'Hozirça heç narsa yóq. Kimdir vazifa bóyiça xat yuborişni taklif qilsa, xat va uning natijasi şu yerda kórinadi.',
      ru: 'Пока ничего нет. Когда кто-нибудь предложит отправить письмо по задаче, здесь появятся оно само и результат отправки.',
    },
  'Show older ones': { uz: 'Eskiroqlarini kórsatiş', ru: 'Показать более ранние' },
  "Selected fields last read from your connected systems. Your source's permissions decide what you can see here.":
    {
      uz: 'Ulangan tizimlardan oxirgi marta yuklangan tanlangan maydonlar. Bu yerda nimalarni kórişingiz óşa tizimlardagi ruxsatlaringizga boǵliq.',
      ru: 'Выбранные поля, загруженные из подключённых систем. Что вы здесь видите, зависит от ваших прав в этих системах.',
    },
  'Record kind': { uz: 'Yozuv turi', ru: 'Вид записи' },
  'All record kinds': { uz: 'Barça turdagi yozuvlar', ru: 'Все виды записей' },
  'Apply filter': { uz: 'Filtrni qóllaş', ru: 'Применить фильтр' },
  'Records you can read': { uz: 'Sizga oçiq yozuvlar', ru: 'Доступные вам записи' },
  'Untitled source record': { uz: 'Nomsiz yozuv', ru: 'Запись без названия' },
  'Last read {date}': { uz: 'Oxirgi yuklangan vaqti: {date}', ru: 'Загружено {date}' },
  'No source records to show': { uz: 'Kórsatiladigan yozuvlar yóq', ru: 'Нет записей для показа' },
  "This view includes only selected records with a current source grant for you or your team. An administrator's role does not add access. Connector setup and sync must be available before records can appear.":
    {
      uz: 'Bu yerda faqat taşqi tizimda sizga yoki jamoangizga hozir oçiq bólgan tanlangan yozuvlar kórinadi. Administrator bóliş qóşimça ruxsat bermaydi. Yozuvlar paydo bólişi uçun avval ulaniş sozlanişi va ma’lumotlar yuklanişi kerak.',
      ru: 'Здесь видны только выбранные записи, к которым у вас или вашей команды сейчас есть доступ во внешней системе. Роль администратора дополнительного доступа не даёт. Чтобы записи появились, нужно настроить подключение и дождаться загрузки.',
    },
  'Next records': { uz: 'Keyingi yozuvlar', ru: 'Следующие записи' },
  'External action': { uz: 'Taşqi tizimdagi amal', ru: 'Действие во внешней системе' },
  'What happened': { uz: 'Nima bóldi', ru: 'Что произошло' },
  'one:Work': { uz: 'Vazifa', ru: 'Задача' },
  'Goes through': { uz: 'Qaysi ulaniş orqali', ru: 'Через какое подключение' },
  'Last changed': { uz: 'Oxirgi ózgariş', ru: 'Последнее изменение' },
  'Ensemus request key: {code}': {
    uz: 'Ensemus sórov kaliti: {code}',
    ru: 'Ключ запроса Ensemus: {code}',
  },
  'Message-ID: {code}': { uz: 'Message-ID: {code}', ru: 'Message-ID: {code}' },
  'The Message-ID starts with: {code}': {
    uz: 'Message-ID boşlanişi: {code}',
    ru: 'Начало Message-ID: {code}',
  },
  'The accountable owner of this work or an organization admin says what they found.': {
    uz: 'Natijani vazifaga mas’ul xodim yoki taşkilot administratori qayd etadi.',
    ru: 'Результат записывает ответственный за задачу или администратор организации.',
  },
  'What {name} found': { uz: 'Tekşiruv natijasi ({name})', ru: 'Результат проверки ({name})' },
  'What someone no longer here found': {
    uz: 'Endi taşkilotda bólmagan xodimning tekşiruv natijasi',
    ru: 'Результат проверки сотрудника, которого больше нет в организации',
  },
  'See its approval': { uz: 'Tasdiqni kóriş', ru: 'Посмотреть согласование' },
  'See the version this replaced': {
    uz: 'Bundan oldingi variantni kóriş',
    ru: 'Посмотреть предыдущую версию',
  },
  'See the action this asks for again': {
    uz: 'Qayta sóralgan dastlabki amalni kóriş',
    ru: 'Посмотреть исходное действие, которое запросили повторно',
  },
  'Say what you found': { uz: 'Natijani ma’lum qiliş', ru: 'Сообщить, что выяснили' },
  'Ask for it again': { uz: 'Qayta sóraş', ru: 'Запросить ещё раз' },
  'Nobody else who can see this work is able to approve it.': {
    uz: 'Bu vazifani kóra oladiganlar orasida uni tasdiqlay oladigan boşqa xodim yóq.',
    ru: 'Среди тех, кому видна задача, больше некому это согласовать.',
  },
  'Who approves it this time?': {
    uz: 'Bu safar kim tasdiqlaydi?',
    ru: 'Кто согласует на этот раз?',
  },
  'This makes a new action with the same words, and it needs its own approval. Nothing goes until someone gives it.':
    {
      uz: 'Xuddi şu mazmunda yangi amal yaratiladi va unga alohida tasdiq kerak bóladi. Tasdiqlanmaguniça heç narsa yuborilmaydi.',
      ru: 'Будет создано новое действие с тем же содержанием, и его нужно согласовать отдельно. До согласования ничего не отправится.',
    },
  'No independent reviewer with the required access is available.': {
    uz: 'Kerakli ruxsatga ega boşqa tekşiruvçi yóq.',
    ru: 'Нет другого проверяющего с нужным доступом.',
  },
  'Exactly what this covers': { uz: 'Aynan nima yuboriladi', ru: 'Что именно отправляется' },
  'Change what would be sent': {
    uz: 'Yuboriladigan xatni ózgartiriş',
    ru: 'Изменить письмо перед отправкой',
  },
  Receipts: { uz: 'Natija tasdiqlari', ru: 'Подтверждения результата' },
  'Ensemus has not tried to send this.': {
    uz: 'Ensemus buni hali yuborişga urinmagan.',
    ru: 'Ensemus ещё не пробовал это отправить.',
  },
  'Ensemus has tried {count} times, and every earlier try definitely did not go.': {
    uz: 'Yuborişga urinişlar soni: {count}. Avvalgi urinişlarning heç birida yuborilmagani aniq.',
    ru: 'Попыток отправки: {count}. Точно известно, что ни одна из предыдущих не удалась.',
  },
  'What the approval binds': {
    uz: 'Tasdiqlangan mazmunning nazorat kodi',
    ru: 'Контрольный код согласованного содержания',
  },
  'Review a source change': {
    uz: 'Taşqi tizim yozuvidagi ózgarişni tekşiriş',
    ru: 'Проверить изменение записи во внешней системе',
  },
  'Last read from the source': {
    uz: 'Taşqi tizimdan oxirgi yuklangan ma’lumot',
    ru: 'Последние данные из внешней системы',
  },
  'Last read {date}. This is a stored copy; check the connected system for its latest state.': {
    uz: 'Oxirgi yuklangan vaqti: {date}. Bu saqlangan nusxa, eng yangi holatini ulangan tizimda kóring.',
    ru: 'Загружено {date}. Это сохранённая копия, актуальное состояние смотрите в подключённой системе.',
  },
  'Source version': { uz: 'Yozuv versiyasi', ru: 'Версия записи' },
  'Restricted source records cannot be proposed as external changes.': {
    uz: '“Qat’iy maxfiy” darajadagi yozuvlar uçun taşqi tizimda ózgariş taklif qilib bólmaydi.',
    ru: 'Для строго конфиденциальных записей нельзя предлагать изменения во внешней системе.',
  },
  'You can read this record here, but not propose a change.': {
    uz: 'Bu yozuvni óqişingiz mumkin, lekin ózgariş taklif qila olmaysiz.',
    ru: 'Эту запись можно читать, но предложить изменение нельзя.',
  },
  'Connecting outside services isn’t turned on here. Whoever runs Ensemus for you can turn it on.':
    {
      uz: 'Taşqi xizmatlarni ulaş bu yerda yoqilmagan. Uni Ensemus’ni boşqaradigan mutaxassis yoqişi mumkin.',
      ru: 'Подключение внешних сервисов здесь не включено. Его может включить специалист, который обслуживает Ensemus.',
    },
  'No independent reviewer with source access is available. Ask an administrator to arrange source access for a reviewer before proposing a change.':
    {
      uz: 'Taşqi tizimda ruxsati bor boşqa tekşiruvçi yóq. Ózgariş taklif qilişdan oldin administratordan tekşiruvçiga ruxsat oçib berişni sórang.',
      ru: 'Нет другого проверяющего с доступом к внешней системе. Прежде чем предлагать изменение, попросите администратора открыть доступ кому-нибудь из проверяющих.',
    },
  'The source did not provide a record version, so field changes must be made in the source system.':
    {
      uz: 'Taşqi tizim yozuv versiyasini bermagan, şuning uçun maydonlarni óşa tizimning ózida ózgartiriş kerak.',
      ru: 'Внешняя система не сообщила версию записи, поэтому поля нужно менять в ней самой.',
    },
  'This source record has no fields that can be changed here.': {
    uz: 'Bu yozuvda şu yerdan ózgartirsa bóladigan maydonlar yóq.',
    ru: 'В этой записи нет полей, которые можно изменить отсюда.',
  },
  Mail: { uz: 'Poçta', ru: 'Почта' },
  'Search and read the mail, write drafts, and send mail once it is approved.': {
    uz: 'Xatlarni qidiriş va óqiş, qoralama yoziş hamda tasdiqlangandan keyin xat yuboriş.',
    ru: 'Искать и читать письма, писать черновики и отправлять письма после согласования.',
  },
  'See events, and add or change them once the change is approved.': {
    uz: 'Tadbirlarni kóriş, tasdiqlangandan keyin esa ularni qóşiş yoki ózgartiriş.',
    ru: 'Видеть события, а после согласования добавлять и менять их.',
  },
  'Read documents and sheets, and edit or create them once the change is approved.': {
    uz: 'Hujjat va jadvallarni óqiş, tasdiqlangandan keyin esa ularni tahrirlaş yoki yaratiş.',
    ru: 'Читать документы и таблицы, а после согласования менять и создавать их.',
  },
  'Post messages in Teams once they are approved. Microsoft 365 only.': {
    uz: 'Tasdiqlangandan keyin Teams’da xabar yoziş. Faqat Microsoft 365 uçun.',
    ru: 'Писать сообщения в Teams после согласования. Только для Microsoft 365.',
  },
  'connecting:Waiting for you': { uz: 'Sizni kutmoqda', ru: 'Ожидает вас' },
  'a provider this deployment does not know': { uz: 'Noma’lum xizmat', ru: 'Неизвестный сервис' },
  'Only you see it. For example, the account you are connecting.': {
    uz: 'Uni faqat siz kórasiz. Masalan, ulanayotgan hisob nomi.',
    ru: 'Видите только вы. Например, название подключаемого аккаунта.',
  },
  'What assistants you start may do with it': {
    uz: 'Siz işga tuşirgan yordamçilarga nimalar mumkin',
    ru: 'Что разрешено ассистентам, которых вы запускаете',
  },
  "Next you go to {service}'s own page to agree. You have ten minutes, and nothing is connected unless you agree there.":
    {
      uz: 'Endi rozilik beriş uçun {service} sahifasiga ótasiz. Buning uçun ón daqiqa bor, u yerda rozilik bermasangiz, heç narsa ulanmaydi.',
      ru: 'Дальше откроется страница {service}, где нужно дать согласие. На это есть десять минут, без вашего согласия там ничего не подключится.',
    },
  'Your connections': { uz: 'Ulanişlaringiz', ru: 'Ваши подключения' },
  'It is connected and listed below.': {
    uz: 'Ulandi va quyidagi róyxatga qóşildi.',
    ru: 'Подключено и добавлено в список ниже.',
  },
  'Your Google mail, calendar and documents.': {
    uz: 'Google poçtangiz, taqvimingiz va hujjatlaringiz.',
    ru: 'Ваши почта, календарь и документы Google.',
  },
  'Your Microsoft mail, calendar and documents, and Teams chat.': {
    uz: 'Microsoft poçtangiz, taqvimingiz, hujjatlaringiz va Teams çati.',
    ru: 'Ваши почта, календарь и документы Microsoft, а также чат Teams.',
  },
  'Connect your own Google or Microsoft account, so assistants you start can help with your mail, calendar and documents. Only you, and assistants you start, can use it.':
    {
      uz: 'Óz Google yoki Microsoft hisobingizni ulang, şunda siz işga tuşirgan yordamçilar poçta, taqvim va hujjatlar bilan işlaşda yordam beradi. Undan faqat siz va siz işga tuşirgan yordamçilar foydalana oladi.',
      ru: 'Подключите свой аккаунт Google или Microsoft, чтобы запущенные вами ассистенты помогали с почтой, календарём и документами. Пользоваться им сможете только вы и ассистенты, которых вы запускаете.',
    },
  '{service}, started {date}.': {
    uz: '{service}, boşlangan: {date}.',
    ru: '{service}, начато {date}.',
  },
  'Connected accounts': { uz: 'Ulangan hisoblar', ru: 'Подключённые аккаунты' },
  'No accounts connected yet': {
    uz: 'Hali ulangan hisoblar yóq',
    ru: 'Подключённых аккаунтов пока нет',
  },
  'Connect Google Workspace or Microsoft 365 below, and assistants you start can work with it.': {
    uz: 'Quyida Google Workspace yoki Microsoft 365’ni ulang, şunda siz işga tuşirgan yordamçilar ular bilan işlay oladi.',
    ru: 'Подключите ниже Google Workspace или Microsoft 365, и запущенные вами ассистенты смогут с ними работать.',
  },
  'Nobody else at your company can use these or see what they reach. An administrator can see that you have one, and can disconnect it.':
    {
      uz: 'Kompaniyangizda boşqa heç kim bu hisoblardan foydalana olmaydi va içidagi ma’lumotlarni kóra olmaydi. Administrator hisob ulaganingizni kóradi va uni uzib qóyişi mumkin.',
      ru: 'Никто другой в компании не может пользоваться этими аккаунтами и не видит, что в них. Администратор видит, что аккаунт подключён, и может его отключить.',
    },
  '{service}, connected {date}.': {
    uz: '{service}, ulangan: {date}.',
    ru: '{service}, подключено {date}.',
  },
  'Assistants you start may use it for nothing yet.': {
    uz: 'Siz işga tuşirgan yordamçilar undan hozirça foydalana olmaydi.',
    ru: 'Запущенные вами ассистенты пока не могут его использовать.',
  },
  'Assistants you start may use it for {list}.': {
    uz: 'Siz işga tuşirgan yordamçilarga oçiq: {list}.',
    ru: 'Что доступно запущенным вами ассистентам: {list}.',
  },
  Disconnect: { uz: 'Uziş', ru: 'Отключить' },
  'Disconnect {name}': { uz: 'Uziş: {name}', ru: 'Отключить: {name}' },
  'Disconnect {name} for good. Assistants stop using it at once, and anything not yet sent through it will not go out. To use it again, connect it again.':
    {
      uz: '{name}: hisob butunlay uziladi. Yordamçilar undan foydalanişni darhol tóxtatadi, hali yuborilmagan narsalar u orqali yuborilmaydi. Yana foydalaniş uçun uni qaytadan ulaş kerak.',
      ru: 'Отключить навсегда: {name}. Ассистенты сразу перестанут пользоваться этим аккаунтом, а всё, что ещё не отправлено через него, не уйдёт. Чтобы пользоваться им снова, подключите его заново.',
    },
  'Disconnect for good': { uz: 'Butunlay uziş', ru: 'Отключить навсегда' },
  'Disconnect for good: {name}': { uz: 'Butunlay uziş: {name}', ru: 'Отключить навсегда: {name}' },
  'Connect an account': { uz: 'Hisobni ulaş', ru: 'Подключение аккаунта' },
  'You agree on Google’s or Microsoft’s own page, and Ensemus never sees your password. Anything an assistant sends or changes through it waits for approval, as your company’s rules say.':
    {
      uz: 'Rozilikni Google yoki Microsoft’ning óz sahifasida berasiz, Ensemus parolingizni kórmaydi. Yordamçi u orqali yuboradigan yoki ózgartiradigan hamma narsa kompaniyangiz qoidalariga kóra tasdiqni kutadi.',
      ru: 'Согласие вы даёте на странице самого Google или Microsoft, и Ensemus не видит ваш пароль. Всё, что ассистент отправляет или меняет через этот аккаунт, ждёт согласования по правилам вашей компании.',
    },
  'Connecting accounts isn’t turned on for your company yet. Ask whoever set up Ensemus for your company to turn it on.':
    {
      uz: 'Kompaniyangizda hisoblarni ulaş hali yoqilmagan. Yoqişni Ensemus’ni boşqaradigan mutaxassisdan sórang.',
      ru: 'Подключение аккаунтов в вашей компании ещё не включено. Попросите включить его специалиста, который обслуживает Ensemus.',
    },
  'Not available at your company': {
    uz: 'Kompaniyangizda mavjud emas',
    ru: 'Недоступно в вашей компании',
  },
  'Your company doesn’t let people connect their own accounts. Ask an administrator if you need to.':
    {
      uz: 'Kompaniyangizda xodimlarga óz hisobini ulaşga ruxsat berilmagan. Zarur bólsa, administratorga murojaat qiling.',
      ru: 'В вашей компании сотрудникам не разрешено подключать свои аккаунты. Если вам это нужно, обратитесь к администратору.',
    },
  'Who can use it': { uz: 'Kim foydalana oladi', ru: 'Кто может пользоваться' },
  'Only you, and assistants you start': {
    uz: 'Faqat siz va siz işga tuşirgan yordamçilar',
    ru: 'Только вы и ассистенты, которых вы запускаете',
  },
  'Disconnect it on this page, at any time': {
    uz: 'Istalgan vaqtda şu sahifada uzib qóying',
    ru: 'Отключить на этой странице в любое время',
  },
  'Connecting {service} isn’t set up for your company yet. Ask whoever set up Ensemus for your company to set it up.':
    {
      uz: '{service} kompaniyangiz uçun hali sozlanmagan. Sozlaşni Ensemus’ni boşqaradigan mutaxassisdan sórang.',
      ru: 'Подключение {service} для вашей компании ещё не настроено. Попросите настроить его специалиста, который обслуживает Ensemus.',
    },
  'Nothing your company lets people connect is available for {service} yet.': {
    uz: 'Kompaniyangizda ruxsat berilgan imkoniyatlardan heç biri {service} uçun hali mavjud emas.',
    ru: 'Из того, что ваша компания разрешает подключать, для {service} пока ничего не доступно.',
  },
  'Review connection tools': {
    uz: 'Ulaniş vositalarini tekşiriş',
    ru: 'Проверка инструментов подключения',
  },
  'Back to connections': { uz: 'Ulanişlarga qaytiş', ru: 'Назад к подключениям' },
  'Each tool this connection offers waits for your review before an assistant can use it. Its own description comes from the other system and is not trusted, so you decide what it may do and which information it may see.':
    {
      uz: 'Bu ulanişdagi har bir vositani avval siz tekşirasiz, şundan keyingina yordamçi undan foydalana oladi. Vositaning tavsifi boşqa tizimdan keladi va unga işonib bólmaydi, şuning uçun u nima qila olişini va qaysi ma’lumotlarni kórişini siz belgilaysiz.',
      ru: 'Каждый инструмент этого подключения сначала проверяете вы, и только потом им может пользоваться ассистент. Описание инструмента приходит из другой системы, и полагаться на него нельзя, поэтому вы сами решаете, что ему разрешено делать и какие данные видеть.',
    },
  'No tools found yet': { uz: 'Hali vositalar topilmadi', ru: 'Инструменты пока не найдены' },
  'Ensemus asks this system for its tools every 15 minutes, and they appear here for review. Come back in a little while.':
    {
      uz: 'Ensemus bu tizimdan vositalar róyxatini har 15 daqiqada sóraydi va ular tekşiriş uçun şu yerda paydo bóladi. Birozdan keyin qaytib kiring.',
      ru: 'Ensemus запрашивает у этой системы список инструментов каждые 15 минут, и они появляются здесь для проверки. Загляните немного позже.',
    },
  'Save tool review': { uz: 'Tekşiruv natijasini saqlaş', ru: 'Сохранить результат проверки' },
  'Approve with my limits': {
    uz: 'Kórsatilgan çeklovlar bilan ruxsat beriş',
    ru: 'Разрешить с указанными ограничениями',
  },
  'Reject this tool': { uz: 'Bu vositani rad etiş', ru: 'Отклонить этот инструмент' },
  'What may this tool do?': {
    uz: 'Bu vositaga nima qilişga ruxsat beriladi?',
    ru: 'Что разрешено этому инструменту?',
  },
  'Choose when approving': { uz: 'Ruxsat berişda tanlang', ru: 'Выберите, если разрешаете' },
  'Read information only': { uz: 'Faqat ma’lumotni óqiş', ru: 'Только читать данные' },
  'Change an external system (separate action approval required)': {
    uz: 'Taşqi tizimda ózgariş qiliş (har bir amal alohida tasdiqlanadi)',
    ru: 'Вносить изменения во внешней системе (каждое действие согласуется отдельно)',
  },
  'Allowed data sensitivity': {
    uz: 'Ma’lumotlarning ruxsat etilgan maxfiylik darajasi',
    ru: 'Допустимый уровень конфиденциальности данных',
  },
  'Public only (no assistant can use it)': {
    uz: 'Faqat “Oçiq” (yordamçilar undan foydalana olmaydi)',
    ru: 'Только «Открыто» (ассистенты не смогут им пользоваться)',
  },
  'Up to internal': { uz: '“Içki” darajasigaça', ru: 'До уровня «Для сотрудников»' },
  'Up to confidential': { uz: '“Maxfiy” darajasigaça', ru: 'До уровня «Конфиденциально»' },
  'The most sensitive information an assistant may have seen when it uses this tool. What an assistant writes counts as internal at least. Restricted information never goes through this connection.':
    {
      uz: 'Bu vositadan foydalanayotganda yordamçi kórgan bólişi mumkin bólgan eng maxfiy ma’lumot darajasi. Yordamçi yozgan matn kamida “Içki” hisoblanadi. “Qat’iy maxfiy” ma’lumotlar bu ulaniş orqali heç qaçon ótmaydi.',
      ru: 'Самый высокий уровень конфиденциальности данных, которые ассистент мог видеть к моменту использования инструмента. Всё, что пишет ассистент, считается как минимум «Для сотрудников». Строго конфиденциальные данные через это подключение никогда не проходят.',
    },
  'Ensemus has tried to send this once.': {
    uz: 'Ensemus buni bir marta yuborişga urindi.',
    ru: 'Ensemus попробовал отправить это один раз.',
  },
  'connection:Kind': { uz: 'Ulaniş turi', ru: 'Вид подключения' },
  'record:Number': { uz: 'Hujjat raqami', ru: 'Номер документа' },
  'record:Source reference': { uz: 'Taşqi tizimdagi raqami', ru: 'Номер во внешней системе' },
  'Email through your mail server': {
    uz: 'Óz poçta serveringiz orqali xat yuboriş',
    ru: 'Отправка писем через ваш почтовый сервер',
  },
  'A signed callback from your own systems': {
    uz: 'Óz tizimlaringizdan imzolangan xabarlar',
    ru: 'Подписанные сообщения из ваших систем',
  },
  'Tools from another system (MCP)': {
    uz: 'Boşqa tizim vositalari (MCP)',
    ru: 'Инструменты другой системы (MCP)',
  },
};
