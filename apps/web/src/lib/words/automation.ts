// Automation rules and repeating work.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const AUTOMATION: Phrases = {
  'The clocks go forward that day, so {clock} never happens in {zone}. Choose an earlier or later time.':
    {
      uz: 'Bu kuni soat oldinga suriladi, şuning uçun {zone} vaqtida soat {clock} bólmaydi. Ertaroq yoki keçroq vaqtni tanlang.',
      ru: 'В этот день часы переводят вперёд, поэтому времени {clock} не будет (часовой пояс: {zone}). Выберите время раньше или позже.',
    },
  'This is the one your device uses. Change it if the time above is somewhere else.': {
    uz: 'Qurilmangizdagi vaqt mintaqasi tanlangan. Yuqoridagi vaqt boşqa joyga tegişli bólsa, uni ózgartiring.',
    ru: 'Выбран часовой пояс вашего устройства. Измените его, если время выше указано для другого места.',
  },
  'Choose the place whose clock shows the time above.': {
    uz: 'Yuqoridagi vaqt qaysi joyga tegişli ekanini tanlang.',
    ru: 'Выберите, для какого места указано время выше.',
  },
  'Choose a time zone': { uz: 'Vaqt mintaqasini tanlang', ru: 'Выберите часовой пояс' },
  'The clocks go back that day, so {clock} happens twice. Which one do you mean?': {
    uz: 'Bu kuni soat orqaga suriladi, şuning uçun soat {clock} ikki marta bóladi. Qaysi biri nazarda tutilgan?',
    ru: 'В этот день часы переводят назад, поэтому время {clock} наступит дважды. Какое из них вы имеете в виду?',
  },
  'The first {clock}': { uz: 'Birinçi {clock}', ru: 'Первое {clock}' },
  'Before the clocks go back.': {
    uz: 'Soat orqaga surilişidan oldin.',
    ru: 'До перевода часов назад.',
  },
  'The second {clock}': { uz: 'Ikkinçi {clock}', ru: 'Второе {clock}' },
  'An hour later, after the clocks go back.': {
    uz: 'Bir soatdan keyin, soat orqaga surilgaç.',
    ru: 'Через час, после перевода часов назад.',
  },
  'Work is overdue': { uz: 'Vazifa muddati ótgan', ru: 'Задача просрочена' },
  'Work is due soon': { uz: 'Vazifa muddati yaqinlaşgan', ru: 'Приближается срок задачи' },
  'Work changes status': { uz: 'Vazifa holati ózgargan', ru: 'Изменился статус задачи' },
  'Work gets a new owner': {
    uz: 'Vazifaga yangi mas’ul tayinlangan',
    ru: 'У задачи сменился ответственный',
  },
  'An email arrives in a shared inbox': {
    uz: 'Umumiy poçta qutisiga xat kelgan',
    ru: 'В общий почтовый ящик пришло письмо',
  },
  'Its web address is called': {
    uz: 'Qoidaning veb-manziliga sórov kelgan',
    ru: 'На веб-адрес правила пришёл запрос',
  },
  'Alert someone': { uz: 'Bildirişnoma yuboriş', ru: 'Отправить уведомление' },
  'Give the work to someone': {
    uz: 'Vazifaga boşqa mas’ul tayinlaş',
    ru: 'Назначить другого ответственного',
  },
  'Add a comment': { uz: 'Izoh qóşiş', ru: 'Добавить комментарий' },
  'Move the due date later': { uz: 'Muddatni uzaytiriş', ru: 'Перенести срок на более поздний' },
  'When a shared inbox files an email as invoice': {
    uz: 'Umumiy poçta qutisiga hisob-faktura kelganda',
    ru: 'Когда в общий почтовый ящик приходит счёт',
  },
  'When a shared inbox files an email as order': {
    uz: 'Umumiy poçta qutisiga buyurtma kelganda',
    ru: 'Когда в общий почтовый ящик приходит заказ',
  },
  'When a shared inbox files an email as complaint': {
    uz: 'Umumiy poçta qutisiga şikoyat kelganda',
    ru: 'Когда в общий почтовый ящик приходит жалоба',
  },
  'When a shared inbox files an email as question': {
    uz: 'Umumiy poçta qutisiga savol kelganda',
    ru: 'Когда в общий почтовый ящик приходит вопрос',
  },
  'When a shared inbox files an email as other': {
    uz: 'Umumiy poçta qutisiga boşqa turdagi xat kelganda',
    ru: 'Когда в общий почтовый ящик приходит письмо другого типа',
  },
  'When work is overdue': { uz: 'Vazifa muddati ótganda', ru: 'Когда задача просрочена' },
  'When work is {count} days overdue': {
    uz: 'Vazifa muddatidan {count} kun ótganda',
    ru: {
      one: 'Когда задача просрочена на {count} день',
      few: 'Когда задача просрочена на {count} дня',
      many: 'Когда задача просрочена на {count} дней',
    },
  },
  'When work is due within {count} days': {
    uz: 'Vazifa muddatiga {count} kun yoki undan kam qolganda',
    ru: {
      one: 'Когда до срока задачи остаётся не больше {count} дня',
      few: 'Когда до срока задачи остаётся не больше {count} дней',
      many: 'Когда до срока задачи остаётся не больше {count} дней',
    },
  },
  'When work becomes “{status}”': {
    uz: 'Vazifa “{status}” holatiga ótganda',
    ru: 'Когда задача переходит в статус «{status}»',
  },
  'When work changes status': {
    uz: 'Vazifa holati ózgarganda',
    ru: 'Когда меняется статус задачи',
  },
  'When work gets a new owner': {
    uz: 'Vazifaga yangi mas’ul tayinlanganda',
    ru: 'Когда у задачи меняется ответственный',
  },
  'When an email arrives in a shared inbox': {
    uz: 'Umumiy poçta qutisiga xat kelganda',
    ru: 'Когда в общий почтовый ящик приходит письмо',
  },
  'When its web address is called': {
    uz: 'Qoidaning veb-manziliga sórov kelganda',
    ru: 'Когда на веб-адрес правила приходит запрос',
  },
  'give it to {name}': {
    uz: '{name} mas’ul etib tayinlanadi',
    ru: 'назначить ответственным сотрудника {name}',
  },
  'give it to someone who is not here now': {
    uz: 'endi taşkilotda işlamaydigan xodim mas’ul etib tayinlanadi',
    ru: 'назначить ответственным сотрудника, которого уже нет в организации',
  },
  'alert its owner': {
    uz: 'mas’ul xodimga bildirişnoma yuboriladi',
    ru: 'уведомить ответственного',
  },
  'alert whoever saved this rule': {
    uz: 'qoidani saqlagan xodimga bildirişnoma yuboriladi',
    ru: 'уведомить того, кто сохранил правило',
  },
  'alert {name}': {
    uz: '{name} ismli xodimga bildirişnoma yuboriladi',
    ru: 'уведомить сотрудника {name}',
  },
  'alert someone who is not here now': {
    uz: 'endi taşkilotda işlamaydigan xodimga bildirişnoma yuboriladi',
    ru: 'уведомить сотрудника, которого уже нет в организации',
  },
  'add a comment': { uz: 'izoh qóşiladi', ru: 'добавить комментарий' },
  'move the due date {count} days later': {
    uz: 'muddat {count} kunga uzaytiriladi',
    ru: {
      one: 'перенести срок на {count} день позже',
      few: 'перенести срок на {count} дня позже',
      many: 'перенести срок на {count} дней позже',
    },
  },
  'make work titled "{title}"': {
    uz: '“{title}” nomli vazifa yaratiladi',
    ru: 'создать задачу «{title}»',
  },
  'The comment: {text}': { uz: 'Izoh matni: {text}', ru: 'Текст комментария: {text}' },
  Monday: { uz: 'Duşanba', ru: 'Понедельник' },
  Tuesday: { uz: 'Seşanba', ru: 'Вторник' },
  Wednesday: { uz: 'Çorşanba', ru: 'Среда' },
  Thursday: { uz: 'Payşanba', ru: 'Четверг' },
  Friday: { uz: 'Juma', ru: 'Пятница' },
  Saturday: { uz: 'Şanba', ru: 'Суббота' },
  Sunday: { uz: 'Yakşanba', ru: 'Воскресенье' },
  'every:Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday': {
    uz: 'duşanba, seşanba, çorşanba, payşanba, juma, şanba, yakşanba',
    ru: 'Каждый понедельник, Каждый вторник, Каждую среду, Каждый четверг, Каждую пятницу, Каждую субботу, Каждое воскресенье',
  },
  'and every:Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday': {
    uz: 'duşanba, seşanba, çorşanba, payşanba, juma, şanba, yakşanba',
    ru: 'понедельник, вторник, среду, четверг, пятницу, субботу, воскресенье',
  },
  'on:Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday': {
    uz: 'duşanba, seşanba, çorşanba, payşanba, juma, şanba, yakşanba',
    ru: 'понедельникам, вторникам, средам, четвергам, пятницам, субботам, воскресеньям',
  },
  'Every day at {time}, {zone} time': {
    uz: 'Har kuni soat {time} da, vaqt mintaqasi: {zone}',
    ru: 'Каждый день в {time}, часовой пояс: {zone}',
  },
  'Every {count} days at {time}, {zone} time': {
    uz: 'Har {count} kunda soat {time} da, vaqt mintaqasi: {zone}',
    ru: {
      one: 'Раз в {count} день в {time}, часовой пояс: {zone}',
      few: 'Раз в {count} дня в {time}, часовой пояс: {zone}',
      many: 'Раз в {count} дней в {time}, часовой пояс: {zone}',
    },
  },
  'Every {days} at {time}, {zone} time': {
    uz: 'Har {days} kuni soat {time} da, vaqt mintaqasi: {zone}',
    ru: '{days} в {time}, часовой пояс: {zone}',
  },
  'Every {count} weeks on {days} at {time}, {zone} time': {
    uz: 'Har {count} haftada {days} kuni soat {time} da, vaqt mintaqasi: {zone}',
    ru: {
      one: 'Раз в {count} неделю по {days} в {time}, часовой пояс: {zone}',
      few: 'Раз в {count} недели по {days} в {time}, часовой пояс: {zone}',
      many: 'Раз в {count} недель по {days} в {time}, часовой пояс: {zone}',
    },
  },
  'On the last day of every month at {time}, {zone} time': {
    uz: 'Har oyning oxirgi kuni soat {time} da, vaqt mintaqasi: {zone}',
    ru: 'В последний день каждого месяца в {time}, часовой пояс: {zone}',
  },
  'On the last day of every {count} months at {time}, {zone} time': {
    uz: 'Har {count} oyda, oyning oxirgi kuni soat {time} da, vaqt mintaqasi: {zone}',
    ru: {
      one: 'Раз в {count} месяц, в последний день месяца в {time}, часовой пояс: {zone}',
      few: 'Раз в {count} месяца, в последний день месяца в {time}, часовой пояс: {zone}',
      many: 'Раз в {count} месяцев, в последний день месяца в {time}, часовой пояс: {zone}',
    },
  },
  'On the {day} of every month at {time}, {zone} time': {
    uz: 'Har oyning {day}-kuni soat {time} da, vaqt mintaqasi: {zone}',
    ru: 'Каждый месяц {day}-го числа в {time}, часовой пояс: {zone}',
  },
  'On the {day} of every {count} months at {time}, {zone} time': {
    uz: 'Har {count} oyda, oyning {day}-kuni soat {time} da, vaqt mintaqasi: {zone}',
    ru: {
      one: 'Раз в {count} месяц, {day}-го числа в {time}, часовой пояс: {zone}',
      few: 'Раз в {count} месяца, {day}-го числа в {time}, часовой пояс: {zone}',
      many: 'Раз в {count} месяцев, {day}-го числа в {time}, часовой пояс: {zone}',
    },
  },
  'The person it belongs to is no longer an active member, so nobody was left for it to act as.': {
    uz: 'Bu vazifalar tegişli bólgan xodim endi taşkilotda faol emas, şuning uçun ularni uning nomidan yaratib bólmaydi.',
    ru: 'Сотрудник, от имени которого создаются задачи, больше не активен в организации, поэтому создавать их не от кого.',
  },
  'The person it belongs to may no longer create this work.': {
    uz: 'Bu vazifalar tegişli bólgan xodimda endi bunday vazifa yaratiş huquqi yóq.',
    ru: 'У сотрудника, от имени которого создаются задачи, больше нет права создавать такую задачу.',
  },
  'The person it belongs to may no longer run assistants.': {
    uz: 'Bu vazifalar tegişli bólgan xodimda endi yordamçilarni işga tuşiriş huquqi yóq.',
    ru: 'У сотрудника, от имени которого создаются задачи, больше нет права запускать ассистентов.',
  },
  'That assistant version is no longer published.': {
    uz: 'Yordamçining bu versiyasi endi e’lon qilinmagan.',
    ru: 'Эта версия ассистента больше не опубликована.',
  },
  'That assistant could not be found.': {
    uz: 'Bu yordamçi topilmadi.',
    ru: 'Этот ассистент не найден.',
  },
  'Saved. Have your mail service forward each message to this address as JSON. It is shown only now: keep it secret, like a password.':
    {
      uz: 'Saqlandi. Poçta xizmatingizni har bir xatni şu manzilga JSON kórinişida yuboradigan qilib sozlang. Manzil faqat hozir kórsatiladi: uni parol kabi sir saqlang.',
      ru: 'Сохранено. Настройте почтовый сервис так, чтобы он пересылал каждое письмо на этот адрес в формате JSON. Адрес показывается только сейчас: храните его в секрете, как пароль.',
    },
  'The body is {fields}. The same message sent twice is kept once.': {
    uz: 'Sórov tarkibi: {fields}. Bitta xat ikki marta yuborilsa ham, bir marta saqlanadi.',
    ru: 'Содержимое запроса: {fields}. Если одно письмо придёт дважды, оно сохранится один раз.',
  },
  'Address people write to': { uz: 'Xat yoziladigan manzil', ru: 'Адрес, на который пишут' },
  'Files work as': {
    uz: 'Vazifalar kim nomidan yaratiladi',
    ru: 'От чьего имени создаются задачи',
  },
  'Approves replies (leave empty for no drafted replies)': {
    uz: 'Javoblarni kim tasdiqlaydi (javob qoralamasi kerak bólmasa, bóş qoldiring)',
    ru: 'Кто согласует ответы (не выбирайте, если черновики ответов не нужны)',
  },
  'No drafted replies': { uz: 'Javob qoralamasi tayyorlanmasin', ru: 'Без черновиков ответов' },
  'Replies go out through': {
    uz: 'Javoblar qaysi ulaniş orqali yuboriladi',
    ru: 'Через какое подключение отправлять ответы',
  },
  'Signature on replies': { uz: 'Javob ostidagi imzo', ru: 'Подпись в ответах' },
  'Support team': { uz: 'Yordam xizmati jamoasi', ru: 'Команда поддержки' },
  'Set up inbox': { uz: 'Poçta qutisini sozlaş', ru: 'Настроить почтовый ящик' },
  'Send this link to the contact. It is shown only now, and works for 90 days.': {
    uz: 'Bu havolani mijoz vakiliga yuboring. U faqat hozir kórsatiladi va 90 kun amal qiladi.',
    ru: 'Отправьте эту ссылку контактному лицу. Она показывается только сейчас и действует 90 дней.',
  },
  'Contact’s name': { uz: 'Mijoz vakilining ismi', ru: 'Имя контактного лица' },
  Making: { uz: 'Yaratilmoqda', ru: 'Создание' },
  'Make link': { uz: 'Havola yaratiş', ru: 'Создать ссылку' },
  'Start with when it should happen, such as “If overdue 2 days” or “When an email arrives”.': {
    uz: 'Avval qoida qaçon işlaşini yozing. Hozirça faqat inglizça iboralar tuşuniladi, masalan: “If overdue 2 days” yoki “When an email arrives”.',
    ru: 'Начните с того, когда должно сработать правило. Пока распознаются только английские фразы, например «If overdue 2 days» или «When an email arrives».',
  },
  'After a comma, say what to do: reassign to someone, alert, add a comment, move the due date, or create work.':
    {
      uz: 'Verguldan keyin nima qilişni inglizça yozing: “reassign to …” (boşqa mas’ul tayinlaş), “alert” (bildirişnoma yuboriş), “comment …” (izoh qóşiş), “move due date 2 days” (muddatni uzaytiriş) yoki “create work” (vazifa yaratiş).',
      ru: 'После запятой укажите по-английски, что сделать: «reassign to …» (назначить другого ответственного), «alert» (отправить уведомление), «comment …» (добавить комментарий), «move due date 2 days» (перенести срок) или «create work» (создать задачу).',
    },
  'One of the people named is not a member here, or the name matches more than one.': {
    uz: 'Kórsatilgan xodimlardan biri taşkilotda yóq yoki bunday ismli xodim bir neçta.',
    ru: 'Одного из указанных сотрудников нет в организации, или под это имя подходит несколько человек.',
  },
  'That combination cannot work. Email and webhook rules can only create work and alert.': {
    uz: 'Bunday qoida işlamaydi. Xat yoki vebhuk bilan işga tuşadigan qoidalar faqat vazifa yaratişi va bildirişnoma yuborişi mumkin.',
    ru: 'Такое сочетание не сработает. Правила для писем и вебхуков могут только создавать задачи и отправлять уведомления.',
  },
  'Saved. Send a POST to this address to set the rule off. It is shown only now: keep it secret, like a password.':
    {
      uz: 'Saqlandi. Qoidani işga tuşiriş uçun şu manzilga POST sórovini yuboring. Manzil faqat hozir kórsatiladi: uni parol kabi sir saqlang.',
      ru: 'Сохранено. Чтобы правило сработало, отправьте на этот адрес запрос POST. Адрес показывается только сейчас: храните его в секрете, как пароль.',
    },
  'A JSON body may carry {title} and {from}; they fill the new work’s title.': {
    uz: 'Sórovga JSON kórinişida {title} va {from} maydonlarini qóşiş mumkin, ular yangi vazifa nomiga qóyiladi.',
    ru: 'В запрос можно добавить поля {title} и {from} в формате JSON: они подставятся в название новой задачи.',
  },
  'Saved. The rule starts with the next check, within a minute.': {
    uz: 'Saqlandi. Qoida keyingi tekşiruvdan boşlab, bir daqiqa içida işga tuşadi.',
    ru: 'Сохранено. Правило начнёт работать со следующей проверки, в течение минуты.',
  },
  'Say what should happen': {
    uz: 'Qoidani yozing (hozirça faqat ingliz tilida)',
    ru: 'Опишите правило (пока только на английском)',
  },
  'If overdue 2 days, reassign to Aziz and alert': {
    uz: 'Masalan: If overdue 2 days, reassign to Aziz and alert',
    ru: 'Например: If overdue 2 days, reassign to Aziz and alert',
  },
  'Draft the rule': { uz: 'Qoida qoralamasini tayyorlaş', ru: 'Подготовить черновик правила' },
  'Check the draft below. It acts as you, on work you can change, and only on public or internal work unless you narrow it.':
    {
      uz: 'Quyidagi qoralamani tekşiring. Qoida sizning nomingizdan, siz ózgartira oladigan vazifalarda işlaydi. U faqat “Oçiq” va “Içki” vazifalarga taalluqli, bu doirani yanada toraytiriş mumkin.',
      ru: 'Проверьте черновик ниже. Правило действует от вашего имени и только с задачами, которые вы можете изменять. Оно применяется к задачам с доступом «Открыто» и «Для сотрудников», этот круг можно сузить.',
    },
  'Save rule': { uz: 'Qoidani saqlaş', ru: 'Сохранить правило' },
  Invoices: { uz: 'Hisob-fakturalar', ru: 'Счета' },
  Orders: { uz: 'Buyurtmalar', ru: 'Заказы' },
  Complaints: { uz: 'Şikoyatlar', ru: 'Жалобы' },
  Questions: { uz: 'Savollar', ru: 'Вопросы' },
  'Saved, and the old rule is gone. Send a POST to this address to set the new one off. It is shown only now: keep it secret, like a password.':
    {
      uz: 'Saqlandi, eski qoida óçirildi. Yangisini işga tuşiriş uçun şu manzilga POST sórovini yuboring. Manzil faqat hozir kórsatiladi: uni parol kabi sir saqlang.',
      ru: 'Сохранено, старое правило удалено. Чтобы новое сработало, отправьте на этот адрес запрос POST. Адрес показывается только сейчас: храните его в секрете, как пароль.',
    },
  'Back to rules': { uz: 'Qoidalarga qaytiş', ru: 'Вернуться к правилам' },
  'Save and end the old one': {
    uz: 'Saqlaş va eskisini tóxtatiş',
    ru: 'Сохранить и завершить прежний вариант',
  },
  When: { uz: 'Qaçon', ru: 'Когда' },
  'What sets it off': { uz: 'Qoida qaçon işga tuşadi', ru: 'Что запускает правило' },
  Days: { uz: 'Kunlar soni', ru: 'Количество дней' },
  'Days, for overdue or due soon': {
    uz: 'Kunlar soni (muddat ótgan yoki yaqinlaşgan bólsa)',
    ru: 'Количество дней (если задача просрочена или срок близко)',
  },
  'How many days overdue, or how many days before it is due.': {
    uz: 'Muddatdan neça kun ótgani yoki muddatgaça neça kun qolgani.',
    ru: 'Сколько дней прошло после срока или осталось до него.',
  },
  'To this status': { uz: 'Yangi holat', ru: 'Новый статус' },
  'To this status, when it changes status': {
    uz: 'Yangi holat (vazifa holati ózgargan bólsa)',
    ru: 'Новый статус (если меняется статус задачи)',
  },
  'Any status': { uz: 'Istalgan holat', ru: 'Любой статус' },
  'Only this kind of email': { uz: 'Faqat şu turdagi xatlar', ru: 'Только письма этого типа' },
  'Only this kind of email, when an email arrives': {
    uz: 'Faqat şu turdagi xatlar (xat kelganda)',
    ru: 'Только письма этого типа (если приходит письмо)',
  },
  'Any email': { uz: 'Istalgan xat', ru: 'Любое письмо' },
  'Only work in this project': {
    uz: 'Faqat şu loyihadagi vazifalar',
    ru: 'Только задачи этого проекта',
  },
  'Only work in this project, for work that already exists': {
    uz: 'Faqat şu loyihadagi vazifalar (mavjud vazifalar uçun)',
    ru: 'Только задачи этого проекта (для уже созданных задач)',
  },
  'Any project': { uz: 'Istalgan loyiha', ru: 'Любой проект' },
  'The project it had, which is not in this list': {
    uz: 'Avvalgi loyiha, bu róyxatda yóq',
    ru: 'Прежний проект, которого нет в этом списке',
  },
  'Only work that is': { uz: 'Vazifani kimlar kóra oladi', ru: 'Кому видна задача' },
  'Only work that is, for work that already exists': {
    uz: 'Vazifani kimlar kóra oladi (mavjud vazifalar uçun)',
    ru: 'Кому видна задача (для уже созданных задач)',
  },
  'A rule never acts on confidential or restricted work.': {
    uz: 'Qoidalar maxfiy va qat’iy maxfiy vazifalarga heç qaçon qóllanmaydi.',
    ru: 'Правила никогда не применяются к конфиденциальным и строго конфиденциальным задачам.',
  },
  'Public or internal': { uz: 'Oçiq yoki içki', ru: 'Открыто или для сотрудников' },
  Then: { uz: 'Nima qilinadi', ru: 'Что сделать' },
  'For an email or a web address, one step has to create work, and no step can give work away or move its due date. For the others, no step can create work.':
    {
      uz: 'Qoida xat yoki veb-manzilga kelgan sórov bilan işga tuşsa, qadamlardan biri vazifa yaratişi şart, mas’ulni almaştiriş va muddatni uzaytiriş esa mumkin emas. Boşqa hollarda vazifa yaratib bólmaydi.',
      ru: 'Если правило запускает письмо или запрос на веб-адрес, один из шагов должен создавать задачу, а сменить ответственного или перенести срок нельзя. В остальных случаях создать задачу нельзя.',
    },
  'Step {number}': { uz: '{number}-qadam', ru: 'Шаг {number}' },
  'What it does': { uz: 'Amal', ru: 'Действие' },
  'Choose what it does': { uz: 'Amalni tanlang', ru: 'Выберите действие' },
  Who: { uz: 'Kim', ru: 'Кто' },
  'Who, to alert or give the work to': {
    uz: 'Kim (bildirişnoma oladi yoki mas’ul bóladi)',
    ru: 'Кто (получит уведомление или станет ответственным)',
  },
  'The work’s owner': { uz: 'Vazifa mas’uli', ru: 'Ответственный за задачу' },
  'Someone who is no longer here': {
    uz: 'Endi taşkilotda işlamaydigan xodim',
    ru: 'Сотрудник, которого уже нет в организации',
  },
  'What the comment says': { uz: 'Izoh matni', ru: 'Текст комментария' },
  'Title of the new work': { uz: 'Yangi vazifa nomi', ru: 'Название новой задачи' },
  'What the comment says, or the title of the new work': {
    uz: 'Izoh matni yoki yangi vazifa nomi',
    ru: 'Текст комментария или название новой задачи',
  },
  'In a title, {title} and {from} are filled in from what arrived.': {
    uz: 'Vazifa nomidagi {title} órniga kelgan xat yoki sórov mavzusi, {from} órniga esa yuboruvçi qóyiladi.',
    ru: 'В названии вместо {title} подставится тема письма или запроса, а вместо {from} — отправитель.',
  },
  'Days later': { uz: 'Neça kunga uzaytiriş', ru: 'На сколько дней перенести' },
  'Days later, to move the due date': {
    uz: 'Neça kunga uzaytiriş (muddat uzaytirilsa)',
    ru: 'На сколько дней перенести (если переносится срок)',
  },
  'Saved. This is the API key. It is shown only now: copy it and keep it like a password.': {
    uz: 'Saqlandi. Bu API kaliti. U faqat hozir kórsatiladi: nusxalab oling va parol kabi saqlang.',
    ru: 'Сохранено. Это ключ API. Он показывается только сейчас: скопируйте его и храните как пароль.',
  },
  'Saved. This is the signing secret. It is shown only now: copy it and keep it like a password.': {
    uz: 'Saqlandi. Bu imzo uçun maxfiy kalit. U faqat hozir kórsatiladi: nusxalab oling va parol kabi saqlang.',
    ru: 'Сохранено. Это секретный ключ для подписи. Он показывается только сейчас: скопируйте его и храните как пароль.',
  },
  'Order system': { uz: 'Buyurtmalar tizimi', ru: 'Система заказов' },
  'Reads work as': { uz: 'Vazifalarni kim nomidan óqiydi', ru: 'От чьего имени читает задачи' },
  'For someone else, the key shows only work that both of you can open.': {
    uz: 'Boşqa xodim tanlansa, kalit faqat ikkalangizga ham oçiq vazifalarni kórsatadi.',
    ru: 'Если выбран другой сотрудник, ключ показывает только задачи, доступные вам обоим.',
  },
  'It may also make work and comments, as me': {
    uz: 'Mening nomimdan vazifa yaratişi va izoh yozişi ham mumkin',
    ru: 'Может также создавать задачи и комментарии от моего имени',
  },
  'A key that does this always acts as you, never as anyone else.': {
    uz: 'Bunday kalit har doim faqat sizning nomingizdan işlaydi.',
    ru: 'Такой ключ всегда действует только от вашего имени.',
  },
  'Stops working after (days, leave empty for never)': {
    uz: 'Amal qiliş muddati, kun (muddatsiz bólsa, bóş qoldiring)',
    ru: 'Срок действия в днях (оставьте пустым, если без срока)',
  },
  'Make API key': { uz: 'API kalitini yaratiş', ru: 'Создать ключ API' },
  'Address (https)': { uz: 'Manzil (https)', ru: 'Адрес (https)' },
  'Tell it when': { uz: 'Qaysi hollarda xabar beriladi', ru: 'О чём сообщать' },
  'Add webhook': { uz: 'Vebhuk qóşiş', ru: 'Добавить вебхук' },
  'Read the work': { uz: 'Vazifani óqiş', ru: 'Прочитать задачу' },
  'Read attached files': {
    uz: 'Biriktirilgan fayllarni óqiş',
    ru: 'Прочитать прикреплённые файлы',
  },
  'Prepare a draft file': { uz: 'Fayl qoralamasini tayyorlaş', ru: 'Подготовить черновик файла' },
  'Ask another assistant for help': {
    uz: 'Boşqa yordamçidan yordam sóraş',
    ru: 'Обратиться за помощью к другому ассистенту',
  },
  'Search Gmail': { uz: 'Gmail’dan qidiriş', ru: 'Найти в Gmail' },
  'Read a Gmail conversation': {
    uz: 'Gmail’dagi yozişmani óqiş',
    ru: 'Прочитать переписку в Gmail',
  },
  'Search Google Drive': { uz: 'Google Drive’dan qidiriş', ru: 'Найти в Google Drive' },
  'Read a Google document': { uz: 'Google hujjatini óqiş', ru: 'Прочитать документ Google' },
  'Read a Google sheet': { uz: 'Google jadvalini óqiş', ru: 'Прочитать таблицу Google' },
  'Read the calendar': { uz: 'Taqvimni kóriş', ru: 'Посмотреть календарь' },
  'Search Outlook': { uz: 'Outlook’dan qidiriş', ru: 'Найти в Outlook' },
  'Read an Outlook conversation': {
    uz: 'Outlook’dagi yozişmani óqiş',
    ru: 'Прочитать переписку в Outlook',
  },
  'Search OneDrive': { uz: 'OneDrive’dan qidiriş', ru: 'Найти в OneDrive' },
  'Read a Word document': { uz: 'Word hujjatini óqiş', ru: 'Прочитать документ Word' },
  'Read an Excel workbook': { uz: 'Excel kitobini óqiş', ru: 'Прочитать книгу Excel' },
  'Read something in a connected system': {
    uz: 'Ulangan tizimdan ma’lumot óqiş',
    ru: 'Прочитать данные в подключённой системе',
  },
  Finance: { uz: 'Moliya', ru: 'Финансы' },
  'Accountant assistant': { uz: 'Buxgalter yordamçisi', ru: 'Ассистент бухгалтера' },
  'Checks incoming invoices against the work, and drafts payment notes for a person.': {
    uz: 'Kelgan hisob-fakturalarni vazifa ma’lumotlari bilan soliştiradi va tólov izohi qoralamasini xodim uçun tayyorlaydi.',
    ru: 'Сверяет входящие счета с данными задачи и готовит для сотрудника черновики примечаний к оплате.',
  },
  'Invoice check': { uz: 'Hisob-fakturani tekşiriş', ru: 'Проверка счёта' },
  'Payment note': { uz: 'Tólov izohi', ru: 'Примечание к оплате' },
  'Invoices by email become work': {
    uz: 'Poçtaga kelgan hisob-fakturalar vazifaga aylanadi',
    ru: 'Счета из почты становятся задачами',
  },
  'Overdue finance work is flagged': {
    uz: 'Muddati ótgan moliya vazifalari haqida bildirişnoma keladi',
    ru: 'Уведомления о просроченных финансовых задачах',
  },
  'HR onboarding assistant': {
    uz: 'Yangi xodimlar bóyiça yordamçi',
    ru: 'Ассистент по адаптации сотрудников',
  },
  'Prepares a new starter’s first-week checklist and welcome note for HR to send.': {
    uz: 'Yangi xodimning birinçi haftasi uçun işlar róyxatini va kadrlar bólimi yuboradigan kutib oliş xatini tayyorlaydi.',
    ru: 'Готовит список дел на первую неделю нового сотрудника и приветственное письмо, которое отправит отдел кадров.',
  },
  'First-week checklist': {
    uz: 'Birinçi hafta uçun işlar róyxati',
    ru: 'Список дел на первую неделю',
  },
  'Welcome note': { uz: 'Kutib oliş xati', ru: 'Приветственное письмо' },
  'Onboarding due soon is flagged': {
    uz: 'Yangi xodimlar bóyiça muddati yaqin vazifalar haqida bildirişnoma keladi',
    ru: 'Уведомления о близких сроках по новым сотрудникам',
  },
  Sales: { uz: 'Savdo', ru: 'Продажи' },
  'Sales follow-up assistant': { uz: 'Savdo bólimi yordamçisi', ru: 'Ассистент отдела продаж' },
  'Drafts follow-ups for quiet deals and order requests, for a salesperson to send.': {
    uz: 'Javobsiz qolgan bitimlar va buyurtma sórovlari bóyiça xat qoralamasini tayyorlaydi, uni savdo menejeri yuboradi.',
    ru: 'Готовит черновики писем по затихшим сделкам и запросам на заказ, а отправляет их менеджер по продажам.',
  },
  'Where it stands': { uz: 'Bitimning hozirgi holati', ru: 'Текущее состояние сделки' },
  'Follow-up draft': { uz: 'Eslatma xati qoralamasi', ru: 'Черновик письма-напоминания' },
  'Order requests by email become work': {
    uz: 'Poçtaga kelgan buyurtma sórovlari vazifaga aylanadi',
    ru: 'Запросы на заказ из почты становятся задачами',
  },
  'Quiet sales work is flagged after 2 days': {
    uz: 'Savdo vazifasi muddatidan 2 kun ótsa, bildirişnoma keladi',
    ru: 'Уведомления о задачах продаж, просроченных на 2 дня',
  },
  'Support triage assistant': {
    uz: 'Murojaatlarni saralovçi yordamçi',
    ru: 'Ассистент для разбора обращений',
  },
  'Sorts customer requests, finds the answer in your files, and drafts a reply for review.': {
    uz: 'Mijozlar murojaatlarini saralaydi, javobni fayllaringizdan topadi va tekşiriş uçun javob qoralamasini tayyorlaydi.',
    ru: 'Разбирает обращения клиентов, находит ответ в ваших файлах и готовит черновик ответа на проверку.',
  },
  'Sort the request': { uz: 'Murojaatni saralaş', ru: 'Разбор обращения' },
  'Answer from files': { uz: 'Fayllar asosida javob', ru: 'Ответ по файлам' },
  'Complaints by email become urgent work': {
    uz: 'Poçtaga kelgan şikoyatlar şoşilinç vazifaga aylanadi',
    ru: 'Жалобы из почты становятся срочными задачами',
  },
  'Blocked support work is flagged': {
    uz: 'Murojaat bóyiça vazifada tósiq paydo bólsa, bildirişnoma keladi',
    ru: 'Уведомления о препятствиях в задачах поддержки',
  },
  Procurement: { uz: 'Xaridlar', ru: 'Закупки' },
  'Procurement assistant': { uz: 'Xaridlar bóyiça yordamçi', ru: 'Ассистент по закупкам' },
  'Compares supplier quotes and drafts a purchase request for approval.': {
    uz: 'Yetkazib beruvçilar takliflarini soliştiradi va tasdiqlaş uçun xarid arizasi qoralamasini tayyorlaydi.',
    ru: 'Сравнивает предложения поставщиков и готовит черновик заявки на закупку для согласования.',
  },
  'Compare quotes': { uz: 'Takliflarni soliştiriş', ru: 'Сравнение предложений' },
  'Purchase request': { uz: 'Xarid arizasi', ru: 'Заявка на закупку' },
  'Overdue purchases are flagged': {
    uz: 'Muddati ótgan xaridlar haqida bildirişnoma keladi',
    ru: 'Уведомления о просроченных закупках',
  },
  'department:People': { uz: 'Kadrlar', ru: 'Кадры' },
  '1 means every one, and 2 means every second one, counted in days.': {
    uz: '1 — har kuni, 2 — kun ora, 3 — har uç kunda.',
    ru: '1 — каждый день, 2 — через день, 3 — раз в три дня.',
  },
  '1 means every one, and 2 means every second one, counted in weeks.': {
    uz: '1 — har hafta, 2 — har ikki haftada.',
    ru: '1 — каждую неделю, 2 — раз в две недели.',
  },
  '1 means every one, and 2 means every second one, counted in months.': {
    uz: '1 — har oy, 2 — har ikki oyda.',
    ru: '1 — каждый месяц, 2 — раз в два месяца.',
  },
  'What should be true each time?': {
    uz: 'Har safar qanday natija kutiladi?',
    ru: 'Какой результат нужен каждый раз?',
  },
  'Every piece of work it creates gets this title.': {
    uz: 'Yaratiladigan har bir vazifa şu nom bilan oçiladi.',
    ru: 'Каждая созданная задача получит это название.',
  },
  'The project it had, which takes no new work from you': {
    uz: 'Avvalgi loyiha, unga endi yangi vazifa qóşa olmaysiz',
    ru: 'Прежний проект, в который вы больше не можете добавлять задачи',
  },
  'Assistant to start on it': {
    uz: 'Vazifani boşlaydigan yordamçi',
    ru: 'Ассистент, который начнёт задачу',
  },
  'Optional. Each time, it starts as you, with what you may do that day. If it cannot start, the work is still made and this pauses until you look.':
    {
      uz: 'Ixtiyoriy. Yordamçi har safar sizning nomingizdan, óşa kungi huquqlaringiz doirasida işga tuşadi. Işga tuşa olmasa ham vazifa yaratiladi, keyingilari esa siz tekşirguningizça tóxtatib turiladi.',
      ru: 'Необязательно. Каждый раз ассистент запускается от вашего имени и с теми правами, которые есть у вас в этот день. Если запустить его не удастся, задача всё равно будет создана, а следующие приостановятся, пока вы не проверите.',
    },
  'No assistant': { uz: 'Yordamçisiz', ru: 'Без ассистента' },
  'The assistant it had, which cannot be started now': {
    uz: 'Avvalgi yordamçi, uni hozir işga tuşirib bólmaydi',
    ru: 'Прежний ассистент, которого сейчас нельзя запустить',
  },
  '{name} (version {number})': { uz: '{name} ({number}-versiya)', ru: '{name} (версия {number})' },
  'When it repeats': { uz: 'Takrorlaniş jadvali', ru: 'Расписание' },
  Pattern: { uz: 'Takrorlaniş turi', ru: 'Как повторять' },
  'By day': { uz: 'Kun bóyiça', ru: 'По дням' },
  'By week': { uz: 'Hafta bóyiça', ru: 'По неделям' },
  'By month': { uz: 'Oy bóyiça', ru: 'По месяцам' },
  'How often': { uz: 'Qançalik tez-tez', ru: 'Как часто' },
  '1 means every one, and 2 means every second one.': {
    uz: '1 — har bir kun, hafta yoki oyda, 2 — har ikkinçisida.',
    ru: '1 — каждый день, неделю или месяц, 2 — каждый второй.',
  },
  'On these days': { uz: 'Hafta kunlari', ru: 'Дни недели' },
  'On these days, when it repeats by week': {
    uz: 'Hafta kunlari (hafta bóyiça takrorlansa)',
    ru: 'Дни недели (при повторении по неделям)',
  },
  'Choose at least one day.': {
    uz: 'Kamida bitta kunni tanlang.',
    ru: 'Выберите хотя бы один день.',
  },
  'Day of the month': { uz: 'Oyning kuni', ru: 'Число месяца' },
  'Day of the month, when it repeats by month': {
    uz: 'Oyning kuni (oy bóyiça takrorlansa)',
    ru: 'Число месяца (при повторении по месяцам)',
  },
  'A shorter month uses its last day.': {
    uz: 'Oyda bunday kun bólmasa, uning oxirgi kuni olinadi.',
    ru: 'Если в месяце нет такого числа, берётся его последний день.',
  },
  Time: { uz: 'Vaqt', ru: 'Время' },
  'The work appears within about 15 minutes of this.': {
    uz: 'Vazifa şu vaqtdan taxminan 15 daqiqa içida paydo bóladi.',
    ru: 'Задача появится примерно в течение 15 минут после этого времени.',
  },
  'The place whose clock shows that time.': {
    uz: 'Yuqoridagi vaqt qaysi joyga tegişli ekani.',
    ru: 'Для какого места указано это время.',
  },
  'Starts on': { uz: 'Boşlaniş sanasi', ru: 'Дата начала' },
  'It never falls before this date.': {
    uz: 'Bu sanadan oldin vazifa yaratilmaydi.',
    ru: 'Раньше этой даты задачи создаваться не будут.',
  },
  'Days until it is due': {
    uz: 'Bajariş uçun neça kun beriladi',
    ru: 'Сколько дней на выполнение',
  },
  'Optional. 0 is the day it appears.': {
    uz: 'Ixtiyoriy. 0 — vazifa paydo bólgan kunning ózi.',
    ru: 'Необязательно. 0 — срок в день появления задачи.',
  },
  'It cannot be marked done until what you tick is true. Tick nothing, and you confirm it yourself.':
    {
      uz: 'Belgilangan şartlar bajarilmaguniça vazifani “Bajarildi” deb belgilab bólmaydi. Heç narsa belgilanmasa, bajarilganini ózingiz tasdiqlaysiz.',
      ru: 'Задачу нельзя отметить выполненной, пока не соблюдены отмеченные условия. Если ничего не отметить, выполнение подтверждаете вы сами.',
    },
  'Save repeating work': { uz: 'Takrorlanuvçi vazifani saqlaş', ru: 'Сохранить регулярную задачу' },
  Rules: { uz: 'Qoidalar', ru: 'Правила' },
  'Open rules': { uz: 'Qoidalarni oçiş', ru: 'Открыть правила' },
  'Act on work by itself when it is overdue, due soon, changes, or when an email or a call arrives.':
    {
      uz: 'Vazifa muddati ótganda, yaqinlaşganda, vazifa ózgarganda, xat yoki taşqi tizimdan sórov kelganda kerakli amallar ózi bajariladi.',
      ru: 'Нужные действия выполняются сами, когда задача просрочена, приближается её срок, она меняется либо приходит письмо или запрос из другой системы.',
    },
  'Ready-made assistants': { uz: 'Tayyor yordamçilar', ru: 'Готовые ассистенты' },
  'Open ready-made assistants': {
    uz: 'Tayyor yordamçilarni oçiş',
    ru: 'Открыть готовых ассистентов',
  },
  'Install an accountant, HR onboarding, sales follow-up, support triage or procurement assistant, with its skills and a starter workflow.':
    {
      uz: 'Buxgalteriya, yangi xodimlar, savdo, murojaatlar yoki xaridlar bóyiça yordamçini kónikmalari va boşlanǵiç qoidalari bilan órnating.',
      ru: 'Установите ассистента для бухгалтерии, адаптации сотрудников, продаж, разбора обращений или закупок вместе с навыками и начальным набором правил.',
    },
  'Example tasks': { uz: 'Namunaviy topşiriqlar', ru: 'Примеры заданий' },
  'Open example tasks': { uz: 'Namunaviy topşiriqlarni oçiş', ru: 'Открыть примеры заданий' },
  'Save example tasks for an assistant and check, before publishing, whether a change makes each one better or worse.':
    {
      uz: 'Yordamçi uçun namunaviy topşiriqlarni saqlang va e’lon qilişdan oldin ózgariş har birining natijasini yaxşilagan yoki yomonlaştirganini tekşiring.',
      ru: 'Сохраните примеры заданий для ассистента и перед публикацией проверьте, стал ли после изменений результат каждого лучше или хуже.',
    },
  'Your digests': { uz: 'Xulosalaringiz', ru: 'Ваши сводки' },
  'Open your digests': { uz: 'Xulosalarni oçiş', ru: 'Открыть сводки' },
  'A daily or weekly summary of what waits for you, by email or on Telegram.': {
    uz: 'Sizni kutayotgan masalalar haqida kunlik yoki haftalik xulosa elektron poçta yoki Telegram orqali keladi.',
    ru: 'Ежедневная или еженедельная сводка о том, что вас ждёт, по почте или в Telegram.',
  },
  'Approval rules': { uz: 'Tasdiqlaş qoidalari', ru: 'Правила согласования' },
  'Open approval rules': { uz: 'Tasdiqlaş qoidalarini oçiş', ru: 'Открыть правила согласования' },
  'Ask a second person to agree to some steps, and approve steps like one you just approved for a day.':
    {
      uz: 'Ayrim qadamlar uçun ikkinçi xodimning roziligini talab qiling va hozirgina tasdiqlangan qadamga óxşaşlarini bir kunga oldindan tasdiqlang.',
      ru: 'Требуйте согласия второго сотрудника для некоторых шагов и согласовывайте на день вперёд шаги, похожие на только что согласованный.',
    },
  'Handoffs between assistants': {
    uz: 'Vazifani yordamçidan yordamçiga topşiriş',
    ru: 'Передача задач между ассистентами',
  },
  'Open handoffs between assistants': { uz: 'Topşirişlarni oçiş', ru: 'Открыть передачу задач' },
  'When one assistant finishes, offer the work to the next. Accepting starts it with the usual approvals.':
    {
      uz: 'Bir yordamçi işini tugatgaç, vazifani keyingisiga topşiriş taklif qilinadi. Taklif qabul qilinsa, u odatdagi tasdiqlar bilan işga tuşadi.',
      ru: 'Когда один ассистент заканчивает работу, задачу предлагается передать следующему. Если принять предложение, он начнёт работу с обычными согласованиями.',
    },
  'Retried runs': { uz: 'Qayta işga tuşirişlar', ru: 'Повторные запуски' },
  'Open retried runs': { uz: 'Qayta işga tuşirişlarni oçiş', ru: 'Открыть повторные запуски' },
  'Assistant runs that stopped on a passing problem are tried again, at most twice, and you hear how it ended.':
    {
      uz: 'Vaqtinçalik nosozlik sababli tóxtagan yordamçi kópi bilan ikki marta qayta işga tuşiriladi, natijasi sizga xabar qilinadi.',
      ru: 'Если ассистент остановился из-за временного сбоя, он запускается повторно, но не больше двух раз. О результате вы получите сообщение.',
    },
  'Assistant cost and quality': {
    uz: 'Yordamçilar xarajati va sifati',
    ru: 'Расходы и качество работы ассистентов',
  },
  'Open assistant cost and quality': {
    uz: 'Xarajat va sifatni oçiş',
    ru: 'Открыть расходы и качество',
  },
  'What each assistant spent, how often it finished well, and how often people refused its steps.':
    {
      uz: 'Har bir yordamçi qança sarfladi, işini neça marta muvaffaqiyatli tugatdi va xodimlar uning qadamlarini neça marta rad etdi.',
      ru: 'Сколько потратил каждый ассистент, как часто он успешно завершал работу и как часто сотрудники отклоняли его шаги.',
    },
  'Assistant memory': { uz: 'Yordamçilar xotirasi', ru: 'Память ассистентов' },
  'Open assistant memory': { uz: 'Yordamçilar xotirasini oçiş', ru: 'Открыть память ассистентов' },
  'See the company facts assistants are given, and have one forgotten.': {
    uz: 'Yordamçilarga beriladigan kompaniya haqidagi faktlarni kóring va keraksizini óçiring.',
    ru: 'Посмотрите, какие факты о компании получают ассистенты, и удалите лишние.',
  },
  'Audit export': { uz: 'Amallar tarixi eksporti', ru: 'Экспорт истории действий' },
  'Open audit export': { uz: 'Tarix eksportini oçiş', ru: 'Открыть экспорт истории' },
  'Download a range of your company’s audit log as one file, with a checksum an auditor can verify.':
    {
      uz: 'Kompaniyangizdagi amallar tarixini tanlangan davr uçun bitta fayl qilib yuklab oling. Auditor uni nazorat kodi orqali tekşira oladi.',
      ru: 'Скачайте историю действий в компании за выбранный период одним файлом. Аудитор сможет проверить его по контрольной сумме.',
    },
  'API keys and webhooks': { uz: 'API kalitlari va vebhuklar', ru: 'Ключи API и вебхуки' },
  'Open api keys and webhooks': {
    uz: 'API kalitlari va vebhuklarni oçiş',
    ru: 'Открыть ключи API и вебхуки',
  },
  'Let another system read work with a key, and tell it when work changes.': {
    uz: 'Boşqa tizimga kalit orqali vazifalarni óqişga ruxsat bering va vazifalar ózgarganda unga xabar yuboring.',
    ru: 'Дайте другой системе читать задачи с помощью ключа и сообщайте ей об изменениях в задачах.',
  },
  'Payme and Click links': { uz: 'Payme va Click havolalari', ru: 'Ссылки Payme и Click' },
  'Open payme and click links': {
    uz: 'Payme va Click havolalarini oçiş',
    ru: 'Открыть ссылки Payme и Click',
  },
  'Draft a Payme or Click payment link for an invoice on a piece of work, to send to your client.':
    {
      uz: 'Vazifadagi hisob-faktura uçun mijozga yuboriladigan Payme yoki Click tólov havolasini tayyorlang.',
      ru: 'Подготовьте для счёта из задачи ссылку на оплату через Payme или Click, чтобы отправить её клиенту.',
    },
  'Document templates': { uz: 'Hujjat şablonlari', ru: 'Шаблоны документов' },
  'Open document templates': { uz: 'Hujjat şablonlarini oçiş', ru: 'Открыть шаблоны документов' },
  'A contract, an act of completed work or an invoice, in Uzbek or Russian, saved as a file on the work.':
    {
      uz: 'Ózbek yoki rus tilidagi şartnoma, bajarilgan işlar dalolatnomasi yoki tólov uçun hisob-varaq vazifaga fayl sifatida saqlanadi.',
      ru: 'Договор, акт выполненных работ или счёт на узбекском или русском языке сохраняется файлом в задаче.',
    },
  'Client portal': { uz: 'Mijoz sahifasi', ru: 'Страница клиента' },
  'Open client portal': { uz: 'Mijoz sahifasini oçiş', ru: 'Открыть страницу клиента' },
  'Give a client a link to see and comment on the work you share with them, and nothing else.': {
    uz: 'Mijozga havola bering: u faqat siz unga oçgan vazifalarni kóradi va ularga izoh yoza oladi.',
    ru: 'Дайте клиенту ссылку: он увидит и сможет комментировать только те задачи, которые вы для него открыли.',
  },
  'Shared inboxes': { uz: 'Umumiy poçta qutilari', ru: 'Общие почтовые ящики' },
  'Open shared inboxes': { uz: 'Umumiy poçta qutilarini oçiş', ru: 'Открыть общие почтовые ящики' },
  'Mail to a shared address is filed as work, with a reply drafted for a second person to approve.':
    {
      uz: 'Umumiy manzilga kelgan xatlar vazifaga aylantiriladi, ikkinçi xodim tasdiqlaşi uçun javob qoralamasi tayyorlanadi.',
      ru: 'Письма на общий адрес превращаются в задачи, а черновик ответа готовится на согласование второму сотруднику.',
    },
  'What can work by itself in your company, always within what people may do and with approvals where they apply.':
    {
      uz: 'Kompaniyangizda nimalar ózi bajarilişi mumkin. Barçasi xodimlar huquqlari doirasida va kerakli tasdiqlar bilan işlaydi.',
      ru: 'Что в вашей компании может выполняться само — всегда в пределах прав сотрудников и с нужными согласованиями.',
    },
  'A step still needs its own approver. Your company can also ask a second person to agree first, and an approver can approve steps like one they just approved, for a day.':
    {
      uz: 'Har bir qadamni avvalgidek óz tasdiqlovçisi tasdiqlaydi. Bundan taşqari, kompaniya avval ikkinçi xodimning roziligini talab qilişi, tasdiqlovçi esa hozirgina tasdiqlagan qadamiga óxşaşlarini bir kunga oldindan tasdiqlaşi mumkin.',
      ru: 'Каждый шаг по-прежнему согласует назначенный согласующий. Кроме того, компания может сначала требовать согласия второго сотрудника, а согласующий — согласовать на день вперёд шаги, похожие на только что согласованный.',
    },
  'Steps waiting for a second person': {
    uz: 'Ikkinçi xodim roziligini kutayotgan qadamlar',
    ru: 'Шаги, ожидающие согласия второго сотрудника',
  },
  'Nothing for you to co-sign.': {
    uz: 'Sizning roziligingizni kutayotgan qadam yóq.',
    ru: 'Нет шагов, которые ждут вашего согласия.',
  },
  '{step}, until {time}.': {
    uz: '{step}, qaror muddati: {time}.',
    ru: '{step}, решить до: {time}.',
  },
  'You agreed to this.': { uz: 'Siz rozilik bergansiz.', ru: 'Вы дали согласие.' },
  Agreeing: { uz: 'Rozilik yuborilmoqda', ru: 'Согласие отправляется' },
  'Agree to exactly this': { uz: 'Aynan şunga rozilik beriş', ru: 'Дать согласие именно на это' },
  'Approve similar steps for a day': {
    uz: 'Óxşaş qadamlarni bir kunga tasdiqlaş',
    ru: 'Согласовать похожие шаги на день',
  },
  'For a step you approved: approve up to 20 more of the same kind, through the same connection, on public or internal work, for the next day. Steps that need a second person are never approved this way.':
    {
      uz: 'Siz tasdiqlagan qadamga óxşaş yana 20 tagaça qadamni bir kunga oldindan tasdiqlaşingiz mumkin. Ular şu ulaniş orqali va faqat “Oçiq” yoki “Içki” vazifalarda bajarilişi kerak. Ikkinçi xodim roziligi zarur bólgan qadamlar bu usulda tasdiqlanmaydi.',
      ru: 'Если вы согласовали шаг, можно на день вперёд согласовать ещё до 20 таких же — через то же подключение и только в задачах с доступом «Открыто» или «Для сотрудников». Шаги, для которых нужно согласие второго сотрудника, так не согласуются.',
    },
  'You have not approved anything today.': {
    uz: 'Bugun heç narsani tasdiqlamadingiz.',
    ru: 'Сегодня вы ничего не согласовали.',
  },
  'Approve similar for a day': {
    uz: 'Óxşaşlarini bir kunga tasdiqlaş',
    ru: 'Согласовать похожие на день',
  },
  '{step}: {used} of {most} used, ended.': {
    uz: '{step}: {most} tadan {used} tasi işlatildi, yakunlangan.',
    ru: '{step}: использовано {used} из {most}, завершено.',
  },
  '{step}: {used} of {most} used, until {time}.': {
    uz: '{step}: {most} tadan {used} tasi işlatildi, amal qiliş muddati: {time}.',
    ru: '{step}: использовано {used} из {most}, действует до: {time}.',
  },
  Ending: { uz: 'Yakunlanmoqda', ru: 'Завершение' },
  'End now': { uz: 'Hozir yakunlaş', ru: 'Завершить сейчас' },
  'Steps that need a second person': {
    uz: 'Ikkinçi xodim roziligi kerak bólgan qadamlar',
    ru: 'Шаги, для которых нужно согласие второго сотрудника',
  },
  'Everything sent or changed outside Ensemus': {
    uz: 'Ensemus’dan taşqariga yuboriladigan yoki taşqi tizimlarda ózgartiriladigan hamma narsa',
    ru: 'Всё, что отправляется или изменяется за пределами Ensemus',
  },
  'Also these steps, by name': {
    uz: 'Yana şu qadamlar (xizmat nomi bilan, vergul orqali)',
    ru: 'А также эти шаги (служебные названия через запятую)',
  },
  Save: { uz: 'Saqlaş', ru: 'Сохранить' },
  'Each one adds an assistant draft, with its skills, and a starter workflow of rules. Nothing runs until you review the draft, give it a budget and publish it, and turn the rules on.':
    {
      uz: 'Har biri yordamçi qoralamasini, uning kónikmalarini va boşlanǵiç qoidalarni qóşadi. Siz qoralamani tekşirib, byudjet belgilab, e’lon qilmaguningizça va qoidalarni yoqmaguningizça heç narsa işga tuşmaydi.',
      ru: 'Каждый добавляет черновик ассистента с навыками и начальный набор правил. Ничего не запустится, пока вы не проверите черновик, не зададите бюджет, не опубликуете его и не включите правила.',
    },
  'Installed. Review the draft in the Studio, and turn its rules on when you are ready.': {
    uz: 'Órnatildi. Qoralamani Avtomatlaştiriş studiyasida tekşiring va tayyor bólgaç, qoidalarini yoqing.',
    ru: 'Установлено. Проверьте черновик в Студии автоматизации и включите правила, когда будете готовы.',
  },
  'Removed. The draft was put away and its rules deleted.': {
    uz: 'Olib taşlandi. Qoralama arxivga ótkazildi, qoidalari óçirildi.',
    ru: 'Убрано. Черновик перемещён в архив, а его правила удалены.',
  },
  'Skills: {skills}. Starter workflow: {rules}.': {
    uz: 'Kónikmalar: {skills}. Boşlanǵiç qoidalar: {rules}.',
    ru: 'Навыки: {skills}. Начальные правила: {rules}.',
  },
  'Installed.': { uz: 'Órnatilgan.', ru: 'Установлено.' },
  'Review the draft': { uz: 'Qoralamani tekşiriş', ru: 'Проверить черновик' },
  'or {link}': { uz: 'yoki {link}', ru: 'или {link}' },
  'turn its rules on': { uz: 'qoidalarini yoqiş', ru: 'включить правила' },
  'Remove {name}': { uz: 'Olib taşlaş: {name}', ru: 'Убрать: {name}' },
  'The draft is put away and its starter rules are deleted. A version already published goes on working until you stop it in the Studio.':
    {
      uz: 'Qoralama arxivga ótkaziladi, boşlanǵiç qoidalar óçiriladi. E’lon qilingan versiya uni Avtomatlaştiriş studiyasida tóxtatmaguningizça işlayveradi.',
      ru: 'Черновик переместится в архив, начальные правила удалятся. Уже опубликованная версия продолжит работать, пока вы не остановите её в Студии автоматизации.',
    },
  'Download who did what, and who tried what, over a range of days, as one file. It holds the entries as CSV and a manifest with their {checksum}, so an auditor can check nothing was changed. Making it is itself recorded.':
    {
      uz: 'Tanlangan davrda kim nima qilgani va nima qilişga uringani haqidagi ma’lumotni bitta fayl qilib yuklab oling. Faylda CSV kórinişidagi yozuvlar va ularning nazorat kodi ({checksum}) bor, auditor u orqali heç narsa ózgartirilmaganini tekşira oladi. Eksportning ózi ham tarixga yoziladi.',
      ru: 'Скачайте одним файлом сведения о том, кто что делал и что пытался сделать за выбранный период. В файле — записи в формате CSV и их контрольная сумма ({checksum}), по которой аудитор проверит, что ничего не изменили. Сам экспорт тоже записывается в историю.',
    },
  'first day:From': { uz: 'Davr boşi', ru: 'Начало периода' },
  'To (inclusive)': { uz: 'Davr oxiri (şu kun ham kiradi)', ru: 'Конец периода (включительно)' },
  'Up to {days} days and {entries} entries in one file.': {
    uz: 'Bitta faylga kópi bilan {days} kun va {entries} ta yozuv siǵadi.',
    ru: 'В одном файле — не больше {days} дней и {entries} записей.',
  },
  Download: { uz: 'Yuklab oliş', ru: 'Скачать' },
  'Paused because deliveries kept failing.': {
    uz: 'Xabarlar qayta-qayta yetib bormagani uçun tóxtatib turilgan.',
    ru: 'Приостановлено: сообщения раз за разом не доходили.',
  },
  'Paused because Ensemus was restored from a backup. Turn it on again if you still want it.': {
    uz: 'Ensemus zaxira nusxadan tiklangani uçun tóxtatib turilgan. Hali ham kerak bólsa, qayta yoqing.',
    ru: 'Приостановлено: Ensemus восстановили из резервной копии. Если это ещё нужно, включите снова.',
  },
  'Paused because its signing secret can no longer be opened. Remove it and add it again.': {
    uz: 'Imzo uçun maxfiy kalitni endi oçib bólmagani sababli tóxtatib turilgan. Vebhukni olib taşlab, qaytadan qóşing.',
    ru: 'Приостановлено: секретный ключ для подписи больше не открывается. Уберите вебхук и добавьте его заново.',
  },
  'Paused because it needs a new signing secret. Remove it and add it again, then give the new secret to the other system.':
    {
      uz: 'Imzo uçun yangi maxfiy kalit kerakligi sababli tóxtatib turilgan. Vebhukni olib taşlab, qaytadan qóşing va yangi kalitni boşqa tizimga kiriting.',
      ru: 'Приостановлено: нужен новый секретный ключ для подписи. Уберите вебхук, добавьте его заново и укажите новый ключ в другой системе.',
    },
  '{event}, waiting': { uz: '{event}, navbatda', ru: '{event}, ожидает отправки' },
  '{event}, waiting after {count} tries': {
    uz: '{event}, navbatda, urinişlar: {count}',
    ru: '{event}, ожидает отправки, попыток: {count}',
  },
  '{event}, delivered': { uz: '{event}, yetkazildi', ru: '{event}, доставлено' },
  '{event}, delivered after {count} tries': {
    uz: '{event}, yetkazildi, urinişlar: {count}',
    ru: '{event}, доставлено, попыток: {count}',
  },
  '{event}, given up': { uz: '{event}, yetkazib bólmadi', ru: '{event}, доставить не удалось' },
  '{event}, given up after {count} tries': {
    uz: '{event}, yetkazib bólmadi, urinişlar: {count}',
    ru: '{event}, доставить не удалось, попыток: {count}',
  },
  'Work is made': { uz: 'Vazifa yaratildi', ru: 'Создана задача' },
  'An approval is decided': {
    uz: 'Tasdiq sórovi bóyiça qaror qabul qilindi',
    ru: 'Принято решение по запросу на согласование',
  },
  'An approval is asked for': {
    uz: 'Tasdiq sórovi yuborildi',
    ru: 'Отправлен запрос на согласование',
  },
  'Someone is put on work': { uz: 'Vazifaga xodim qóşildi', ru: 'К задаче добавлен сотрудник' },
  'Someone comments on work': { uz: 'Vazifaga izoh yozildi', ru: 'К задаче добавлен комментарий' },
  'A file is added to work': { uz: 'Vazifaga fayl qóşildi', ru: 'К задаче добавлен файл' },
  'a former member': { uz: 'sobiq xodim', ru: 'бывший сотрудник' },
  'An API key lets another system read work as the member you choose. Only if you say so, it can also make work and comments, and then it acts as you. A webhook tells another system when work changes; it sends IDs only, never titles or content.':
    {
      uz: 'API kaliti orqali boşqa tizim vazifalarni siz tanlagan xodim nomidan óqiydi. Ruxsat bersangiz, u vazifa yaratişi va izoh yozişi ham mumkin, bunda sizning nomingizdan işlaydi. Vebhuk vazifa ózgarganda boşqa tizimga xabar beradi. U faqat identifikatorlarni yuboradi, vazifa nomi va mazmunini heç qaçon yubormaydi.',
      ru: 'С ключом API другая система читает задачи от имени выбранного вами сотрудника. Если вы разрешите, она сможет также создавать задачи и комментарии, но уже от вашего имени. Вебхук сообщает другой системе об изменениях в задачах. Он передаёт только идентификаторы и никогда — названия или содержание.',
    },
  'API keys': { uz: 'API kalitlari', ru: 'Ключи API' },
  'Send it as {header} to {address} for a list, and add {id} for one piece of work. What a key may do is fixed when it is made. To change it, make another key and revoke the old one.':
    {
      uz: 'Vazifalar róyxatini oliş uçun {address} manziliga {header} sarlavhasi bilan sórov yuboring, bitta vazifa uçun manzilga {id} qóşing. Kalit huquqlari u yaratilganda belgilanadi. Ularni ózgartiriş uçun yangi kalit yarating va eskisini bekor qiling.',
      ru: 'Чтобы получить список задач, отправьте запрос на адрес {address} с заголовком {header}, а для одной задачи добавьте к адресу {id}. Права ключа задаются при создании. Чтобы их изменить, создайте новый ключ и отзовите старый.',
    },
  'No API keys yet.': { uz: 'Hali API kalitlari yóq.', ru: 'Ключей API пока нет.' },
  '{key}: reads work, and makes work and comments, as {person}.': {
    uz: '{key}: vazifalarni óqiydi, vazifa va izohlar yaratadi. Kim nomidan: {person}.',
    ru: '{key}: читает задачи, создаёт задачи и комментарии. От чьего имени: {person}.',
  },
  '{key}: only reads work, as {person}.': {
    uz: '{key}: faqat vazifalarni óqiydi. Kim nomidan: {person}.',
    ru: '{key}: только читает задачи. От чьего имени: {person}.',
  },
  'Revoked {time}.': { uz: 'Bekor qilingan: {time}.', ru: 'Отозвано: {time}.' },
  'Does not work, because the person it reads as or the person who made it is no longer active here.':
    {
      uz: 'Işlamaydi: kalitni yaratgan xodim yoki nomidan vazifalar óqiladigan xodim endi taşkilotda faol emas.',
      ru: 'Не работает: сотрудник, от имени которого он читает задачи, или его создатель больше не активен в организации.',
    },
  'Works until {time}.': { uz: 'Amal qiliş muddati: {time}.', ru: 'Действует до: {time}.' },
  'Works until revoked.': {
    uz: 'Bekor qilinmaguniça amal qiladi.',
    ru: 'Действует, пока его не отзовут.',
  },
  'The key stops working at once, and cannot be turned back on.': {
    uz: 'Kalit darhol işdan çiqadi va uni qayta yoqib bólmaydi.',
    ru: 'Ключ сразу перестанет работать, включить его снова нельзя.',
  },
  'Revoke it': { uz: 'Bekor qiliş', ru: 'Отозвать' },
  'New API key': { uz: 'Yangi API kaliti', ru: 'Новый ключ API' },
  Webhooks: { uz: 'Vebhuklar', ru: 'Вебхуки' },
  'Each delivery is signed in the {header} header with the signing secret. Ensemus sends only once your operator has turned outgoing webhooks on; until then deliveries wait.':
    {
      uz: 'Har bir xabar maxfiy kalit bilan imzolanadi, imzo {header} sarlavhasida yuboriladi. Ensemus’ni boşqaradigan mutaxassis çiquvçi vebhuklarni yoqmaguniça xabarlar yuborilmaydi va navbatda turadi.',
      ru: 'Каждое сообщение подписывается секретным ключом, подпись передаётся в заголовке {header}. Сообщения уходят, только когда специалист, который обслуживает Ensemus, включит исходящие вебхуки; до этого они ждут в очереди.',
    },
  'No webhooks yet.': { uz: 'Hali vebhuklar yóq.', ru: 'Вебхуков пока нет.' },
  'On.': { uz: 'Yoqilgan.', ru: 'Включено.' },
  'Paused.': { uz: 'Tóxtatib turilgan.', ru: 'Приостановлено.' },
  'Nothing more is sent there, and its delivery log is deleted.': {
    uz: 'U yerga boşqa heç narsa yuborilmaydi, yuborilgan xabarlar tarixi óçiriladi.',
    ru: 'Туда больше ничего не отправляется, история отправок удаляется.',
  },
  'New webhook': { uz: 'Yangi vebhuk', ru: 'Новый вебхук' },
  'By email': { uz: 'Elektron poçta orqali', ru: 'По электронной почте' },
  'On Telegram': { uz: 'Telegram orqali', ru: 'В Telegram' },
  'A summary of what waits for you, at the hour you choose. On Telegram it says only how many things wait, never what they are; by email it links to your inbox.':
    {
      uz: 'Sizni kutayotgan masalalar haqidagi xulosa siz tanlagan soatda keladi. Telegram’da faqat ularning soni aytiladi, nima ekani kórsatilmaydi. Elektron xatda “Xabarlar” bólimiga havola bóladi.',
      ru: 'Сводка о том, что вас ждёт, приходит в выбранный час. В Telegram указывается только количество, без подробностей. В письме есть ссылка на раздел «Входящие».',
    },
  'Every day at {hour}:00 ({zone}). Next: {time}.': {
    uz: 'Har kuni soat {hour}:00 da ({zone}). Keyingisi: {time}.',
    ru: 'Каждый день в {hour}:00 ({zone}). Следующая: {time}.',
  },
  'Every {days} at {hour}:00 ({zone}). Next: {time}.': {
    uz: 'Har {days} kuni soat {hour}:00 da ({zone}). Keyingisi: {time}.',
    ru: '{days} в {hour}:00 ({zone}). Следующая: {time}.',
  },
  'Off.': { uz: 'Óçirilgan.', ru: 'Отключено.' },
  Chat: { uz: 'Suhbat', ru: 'Чат' },
  'Every day': { uz: 'Har kuni', ru: 'Каждый день' },
  'Once a week': { uz: 'Haftada bir marta', ru: 'Раз в неделю' },
  'Day, for once a week': {
    uz: 'Hafta kuni (haftada bir marta kelsa)',
    ru: 'День недели (если раз в неделю)',
  },
  Hour: { uz: 'Soat', ru: 'Час' },
  'A contract, an act of completed work or an invoice, in Uzbek or Russian, filled in and saved as a file on a piece of work. Each is a starting draft for you to check; it calculates nothing.':
    {
      uz: 'Ózbek yoki rus tilidagi şartnoma, bajarilgan işlar dalolatnomasi yoki tólov uçun hisob-varaqni tóldiring va vazifaga fayl sifatida saqlang. Bu tekşirişingiz kerak bólgan dastlabki qoralama, unda heç narsa hisoblab çiqilmaydi.',
      ru: 'Договор, акт выполненных работ или счёт на узбекском или русском языке можно заполнить и сохранить файлом в задаче. Это предварительный черновик, который нужно проверить: никаких расчётов в нём не делается.',
    },
  'Which document': { uz: 'Hujjat turi', ru: 'Какой документ' },
  'Save it on this work (its ID, from its page)': {
    uz: 'Qaysi vazifaga saqlansin (vazifa identifikatori, u sahifa manzilining oxirida)',
    ru: 'В какой задаче сохранить (идентификатор из адреса её страницы)',
  },
  'Empty fields are left as blanks to fill by hand.': {
    uz: 'Tóldirilmagan maydonlar órnida qólda yoziş uçun bóş joy qoladi.',
    ru: 'На месте незаполненных полей останутся пропуски, чтобы вписать данные от руки.',
  },
  'Save as a file on the work': {
    uz: 'Vazifaga fayl qilib saqlaş',
    ru: 'Сохранить файлом в задаче',
  },
  'How it reads': { uz: 'Hujjat matni', ru: 'Текст документа' },
  'Pick an assistant draft to save example tasks for it and check them before publishing.': {
    uz: 'Yordamçi qoralamasini tanlang, unga namunaviy topşiriqlar saqlang va e’lon qilişdan oldin ularni tekşiring.',
    ru: 'Выберите черновик ассистента, чтобы сохранить для него примеры заданий и проверить их перед публикацией.',
  },
  'No assistant drafts yet. Make one in the Studio first.': {
    uz: 'Hali yordamçi qoralamalari yóq. Avval Avtomatlaştiriş studiyasida qoralama yarating.',
    ru: 'Черновиков ассистентов пока нет. Сначала создайте черновик в Студии автоматизации.',
  },
  'Removed.': { uz: 'Olib taşlandi.', ru: 'Удалено.' },
  'Started. The next assistant is now working on it.': {
    uz: 'Boşlandi. Endi vazifa ustida keyingi yordamçi işlamoqda.',
    ru: 'Запущено. Теперь над задачей работает следующий ассистент.',
  },
  'Declined. Nothing was started.': {
    uz: 'Rad etildi. Heç narsa işga tuşirilmadi.',
    ru: 'Отклонено. Ничего не запущено.',
  },
  'When one assistant finishes some work, the person who started it is offered the next assistant. Accepting starts it as them, with the same approvals as any run.':
    {
      uz: 'Bir yordamçi vazifani tugatgaç, uni işga tuşirgan xodimga keyingi yordamçi taklif qilinadi. Taklif qabul qilinsa, keyingi yordamçi şu xodim nomidan, odatdagi tasdiqlar bilan işga tuşadi.',
      ru: 'Когда один ассистент заканчивает задачу, сотруднику, который его запустил, предлагается следующий. Если принять предложение, следующий ассистент запустится от имени этого сотрудника с обычными согласованиями.',
    },
  'Offered to you': { uz: 'Sizga taklif qilingan', ru: 'Предложено вам' },
  'Nothing waiting.': { uz: 'Kutayotgan taklif yóq.', ru: 'Предложений нет.' },
  '{work}: hand it to {assistant}? Offered {time}.': {
    uz: '{work}: “{assistant}” yordamçisiga topşirilsinmi? Taklif vaqti: {time}.',
    ru: '{work}: передать ассистенту «{assistant}»? Предложено: {time}.',
  },
  'Start {assistant}': { uz: 'Işga tuşiriş: {assistant}', ru: 'Запустить: {assistant}' },
  Declining: { uz: 'Rad etilmoqda', ru: 'Отклонение' },
  'Not now': { uz: 'Hozir emas', ru: 'Не сейчас' },
  'Planned handoffs': { uz: 'Rejalaştirilgan topşirişlar', ru: 'Запланированные передачи' },
  'None yet.': { uz: 'Hali yóq.', ru: 'Пока нет.' },
  'When {from} finishes, offer the work to {to}.': {
    uz: '“{from}” işini tugatgaç, vazifa “{to}” yordamçisiga taklif qilinadi.',
    ru: 'Когда «{from}» закончит работу, предложить задачу ассистенту «{to}».',
  },
  'Remove the handoff from {name}': {
    uz: 'Topşirişni olib taşlaş, birinçi yordamçi: {name}',
    ru: 'Убрать передачу, первый ассистент: {name}',
  },
  'No more offers are made. Offers already made stay until decided.': {
    uz: 'Yangi takliflar boşqa berilmaydi. Berilgan takliflar qaror qabul qilinguniça qoladi.',
    ru: 'Новых предложений больше не будет. Уже сделанные останутся, пока по ним не примут решение.',
  },
  'New handoff': { uz: 'Yangi topşiriş', ru: 'Новая передача' },
  'When this assistant finishes': {
    uz: 'Bu yordamçi işini tugatgaç',
    ru: 'Когда этот ассистент закончит работу',
  },
  'offer the work to': { uz: 'vazifa şunga taklif qilinsin', ru: 'предложить задачу ассистенту' },
  'Save handoff': { uz: 'Topşirişni saqlaş', ru: 'Сохранить передачу' },
  Invoice: { uz: 'Hisob-faktura', ru: 'Счёт' },
  Order: { uz: 'Buyurtma', ru: 'Заказ' },
  Complaint: { uz: 'Şikoyat', ru: 'Жалоба' },
  Question: { uz: 'Savol', ru: 'Вопрос' },
  'Waiting to be filed': { uz: 'Vazifa yaratilişini kutmoqda', ru: 'Ожидает создания задачи' },
  'Could not be filed': { uz: 'Vazifa yaratib bólmadi', ru: 'Не удалось создать задачу' },
  'Filed, reply waiting for approval': {
    uz: 'Vazifa yaratildi, javob tasdiqlanişini kutmoqda',
    ru: 'Задача создана, ответ ожидает согласования',
  },
  'Filed, reply could not be drafted': {
    uz: 'Vazifa yaratildi, javob qoralamasini tayyorlab bólmadi',
    ru: 'Задача создана, черновик ответа подготовить не удалось',
  },
  Filed: { uz: 'Vazifa yaratildi', ru: 'Задача создана' },
  'Mail to a shared address is filed as work by a triage assistant, as the person you choose. A reply is drafted for a second person to approve, and nothing is sent until they do.':
    {
      uz: 'Umumiy manzilga kelgan xatlarni saralovçi yordamçi siz tanlagan xodim nomidan vazifaga aylantiradi. Javob qoralamasini ikkinçi xodim tasdiqlaydi, ungaça heç narsa yuborilmaydi.',
      ru: 'Ассистент разбирает письма, пришедшие на общий адрес, и создаёт по ним задачи от имени выбранного вами сотрудника. Черновик ответа согласует второй сотрудник, до этого ничего не отправляется.',
    },
  'No shared inboxes you run or approve for yet.': {
    uz: 'Hali siz boşqaradigan yoki javoblarini tasdiqlaydigan umumiy poçta qutilari yóq.',
    ru: 'Пока нет общих почтовых ящиков, которыми вы управляете или для которых согласуете ответы.',
  },
  'Taking mail.': { uz: 'Xatlar qabul qilinmoqda.', ru: 'Письма принимаются.' },
  'Paused because the person it files work as left.': {
    uz: 'Nomidan vazifa yaratiladigan xodim taşkilotdan ketgani uçun tóxtatib turilgan.',
    ru: 'Приостановлено: сотрудник, от имени которого создавались задачи, покинул организацию.',
  },
  'Replies are drafted for approval.': {
    uz: 'Javob qoralamalari tasdiqlaş uçun tayyorlanadi.',
    ru: 'Черновики ответов готовятся на согласование.',
  },
  'No replies are drafted.': {
    uz: 'Javob qoralamalari tayyorlanmaydi.',
    ru: 'Черновики ответов не готовятся.',
  },
  'No mail yet.': { uz: 'Hali xat kelmagan.', ru: 'Писем пока нет.' },
  urgent: { uz: 'şoşilinç', ru: 'срочно' },
  '(no subject)': { uz: '(mavzusiz)', ru: '(без темы)' },
  'Take mail again': { uz: 'Xatlarni qayta qabul qiliş', ru: 'Снова принимать письма' },
  'Its forwarding address stops working and the mail kept here is deleted. Work it filed stays.': {
    uz: 'Xatlar yuboriladigan manzil işlamay qoladi, bu yerda saqlangan xatlar óçiriladi. Yaratilgan vazifalar saqlanib qoladi.',
    ru: 'Адрес для пересылки перестанет работать, а сохранённые здесь письма удалятся. Созданные задачи останутся.',
  },
  'New shared inbox': { uz: 'Yangi umumiy poçta qutisi', ru: 'Новый общий почтовый ящик' },
  'Replies need an email connection and a second person to approve them. Without both, mail is still filed as work.':
    {
      uz: 'Javoblar uçun poçta ulanişi va ularni tasdiqlaydigan ikkinçi xodim kerak. Ularsiz ham xatlar vazifaga aylantiriladi.',
      ru: 'Для ответов нужны почтовое подключение и второй сотрудник, который будет их согласовывать. Но задачи по письмам создаются и без этого.',
    },
  'Forgotten.': { uz: 'Óçirildi.', ru: 'Удалено из памяти.' },
  'It had already gone.': { uz: 'Bu fakt avvalroq óçirilgan edi.', ru: 'Этого факта уже не было.' },
  'Not forgotten: a legal hold keeps it.': {
    uz: 'Óçirilmadi: óçirişga huquqiy taqiq qóyilgan.',
    ru: 'Не удалено: действует юридический запрет на удаление.',
  },
  'Not forgotten: a newer fact replaced it, and still points to it.': {
    uz: 'Óçirilmadi: uning órniga yangi fakt kelgan va u hali ham bu faktga boǵlangan.',
    ru: 'Не удалено: его заменил более новый факт, который всё ещё на него ссылается.',
  },
  'Not forgotten. Ask again later.': {
    uz: 'Óçirilmadi. Keyinroq yana urinib kóring.',
    ru: 'Не удалено. Попробуйте ещё раз позже.',
  },
  "Assistants are given your company's verified facts, and nothing else they remember. People propose and review facts in Knowledge. Here you can have a fact forgotten.":
    {
      uz: 'Yordamçilarga faqat kompaniyangizning tasdiqlangan faktlari beriladi, ular boşqa heç narsani eslab qolmaydi. Faktlarni xodimlar “Bilimlar bazasi” bólimida taklif qiladi va tekşiradi. Bu yerda faktni yordamçilar xotirasidan óçiriş mumkin.',
      ru: 'Ассистенты получают только подтверждённые факты о компании и больше ничего не запоминают. Сотрудники предлагают и проверяют факты в разделе «База знаний». Здесь можно удалить факт из памяти.',
    },
  'Asked. It is forgotten within a minute or so, unless something keeps it.': {
    uz: 'Sórov yuborildi. Saqlaşga sabab bólmasa, fakt taxminan bir daqiqada óçiriladi.',
    ru: 'Запрос отправлен. Факт удалится примерно за минуту, если ничто этому не мешает.',
  },
  'What assistants are given': {
    uz: 'Yordamçilarga beriladigan faktlar',
    ru: 'Какие факты получают ассистенты',
  },
  'To check a proposed fact, use {link}.': {
    uz: 'Taklif qilingan faktni tekşiriş uçun şu bólimga óting: {link}.',
    ru: 'Чтобы проверить предложенный факт, откройте раздел {link}.',
  },
  'Knowledge facts': { uz: 'Bilimlar bazasidagi faktlar', ru: 'Факты в базе знаний' },
  'No verified facts yet.': {
    uz: 'Hali tasdiqlangan faktlar yóq.',
    ru: 'Подтверждённых фактов пока нет.',
  },
  'Being forgotten.': { uz: 'Óçirilmoqda.', ru: 'Удаляется.' },
  Forget: { uz: 'Xotiradan óçiriş', ru: 'Удалить из памяти' },
  'Forget {name}': { uz: 'Xotiradan óçiriş: {name}', ru: 'Удалить из памяти: {name}' },
  'It is deleted, with its evidence links, and assistants are no longer given it. This cannot be undone.':
    {
      uz: 'Fakt tasdiqlovçi ma’lumotlarga havolalari bilan birga óçiriladi va yordamçilarga boşqa berilmaydi. Uni qaytarib bólmaydi.',
      ru: 'Факт удалится вместе со ссылками на подтверждения, и ассистенты больше не будут его получать. Отменить это нельзя.',
    },
  'Forget it': { uz: 'Xotiradan óçiriş', ru: 'Удалить из памяти' },
  Why: { uz: 'Sababi', ru: 'Причина' },
  'Asked to forget': { uz: 'Óçiriş sórovlari', ru: 'Запросы на удаление' },
  'Nothing yet.': { uz: 'Hali heç narsa yóq.', ru: 'Пока ничего нет.' },
  'Waiting.': { uz: 'Kutilmoqda.', ru: 'Ожидает.' },
  'Settled.': { uz: 'Yakunlandi.', ru: 'Завершено.' },
  '{amount} so’m': { uz: '{amount} sóm', ru: '{amount} сум' },
  'Draft a payment link for an invoice on a piece of work, and send it to your client yourself. Ensemus does not contact Payme or Click and does not see whether it was paid; check that in your Payme or Click account.':
    {
      uz: 'Vazifadagi hisob-faktura uçun tólov havolasini tayyorlang va uni mijozga ózingiz yuboring. Ensemus Payme yoki Click bilan boǵlanmaydi va tólov ótganini kórmaydi: buni Payme yoki Click hisobingizda tekşiring.',
      ru: 'Подготовьте ссылку на оплату счёта из задачи и отправьте её клиенту сами. Ensemus не связывается с Payme или Click и не видит, прошла ли оплата: проверьте это в своём кабинете Payme или Click.',
    },
  'Payment links': { uz: 'Tólov havolalari', ru: 'Ссылки на оплату' },
  'No links yet.': { uz: 'Hali havolalar yóq.', ru: 'Ссылок пока нет.' },
  '{work}: {amount} by {provider}, {time}.': {
    uz: '{work}: {amount}, {provider} orqali, {time}.',
    ru: '{work}: {amount} через {provider}, {time}.',
  },
  'Cancelled.': { uz: 'Bekor qilingan.', ru: 'Отменено.' },
  Cancelling: { uz: 'Bekor qilinmoqda', ru: 'Отмена' },
  'Cancel this link': { uz: 'Havolani bekor qiliş', ru: 'Отменить ссылку' },
  'New payment link': { uz: 'Yangi tólov havolasi', ru: 'Новая ссылка на оплату' },
  'For this work (its ID, from its page)': {
    uz: 'Qaysi vazifa uçun (vazifa identifikatori, u sahifa manzilining oxirida)',
    ru: 'Для какой задачи (идентификатор из адреса её страницы)',
  },
  'Paid through': { uz: 'Tólov tizimi', ru: 'Платёжная система' },
  'Amount in so’m': { uz: 'Summa, sóm', ru: 'Сумма в сумах' },
  'What it is for': { uz: 'Tólov maqsadi', ru: 'Назначение платежа' },
  Drafting: { uz: 'Tayyorlanmoqda', ru: 'Подготовка' },
  'Draft link': { uz: 'Havola tayyorlaş', ru: 'Подготовить ссылку' },
  'An owner or admin adds the company’s Payme or Click IDs first.': {
    uz: 'Avval taşkilot egasi yoki administratori kompaniyaning Payme yoki Click identifikatorlarini kiritişi kerak.',
    ru: 'Сначала владелец или администратор организации должен указать идентификаторы компании в Payme или Click.',
  },
  'Your company’s Payme and Click IDs': {
    uz: 'Kompaniyangizning Payme va Click’dagi identifikatorlari',
    ru: 'Идентификаторы вашей компании в Payme и Click',
  },
  'These appear on any checkout page and are not secrets. Use the IDs from your own Payme and Click merchant accounts.':
    {
      uz: 'Ular har qanday tólov sahifasida kórinadi va maxfiy emas. Payme va Click’dagi sotuvçi hisobingizdan oling.',
      ru: 'Они видны на любой странице оплаты и не являются секретом. Возьмите их из своих кабинетов продавца в Payme и Click.',
    },
  'Payme merchant ID': {
    uz: 'Payme’dagi sotuvçi identifikatori (ID)',
    ru: 'Идентификатор продавца в Payme (Merchant ID)',
  },
  'Click service ID': {
    uz: 'Click’dagi xizmat identifikatori (Service ID)',
    ru: 'Идентификатор услуги в Click (Service ID)',
  },
  'Click merchant ID': {
    uz: 'Click’dagi sotuvçi identifikatori (ID)',
    ru: 'Идентификатор продавца в Click (Merchant ID)',
  },
  'Page to return to after paying (https)': {
    uz: 'Tólovdan keyin oçiladigan sahifa (https)',
    ru: 'Страница, которая откроется после оплаты (https)',
  },
  "A client's contact sees, through their link, only the work you share with that client: its title, status and due date, and your conversation with them. Never internal comments, files or confidential work.":
    {
      uz: 'Mijoz vakili óz havolasi orqali faqat şu mijozga oçilgan vazifalarni kóradi: nomi, holati, muddati va siz bilan yozişmasi. Içki izohlar, fayllar va maxfiy vazifalar unga heç qaçon kórinmaydi.',
      ru: 'По своей ссылке представитель клиента видит только открытые для этого клиента задачи: название, статус, срок и вашу с ним переписку. Внутренние комментарии, файлы и конфиденциальные задачи ему никогда не видны.',
    },
  'Shared work': { uz: 'Mijozga oçilgan vazifalar', ru: 'Задачи, открытые клиентам' },
  'Nothing shared yet.': { uz: 'Hali heç narsa oçilmagan.', ru: 'Пока ничего не открыто.' },
  'Reply to the client': { uz: 'Mijozga javob', ru: 'Ответ клиенту' },
  'Send reply': { uz: 'Javobni yuboriş', ru: 'Отправить ответ' },
  'Stop sharing': { uz: 'Mijozdan yopiş', ru: 'Закрыть для клиента' },
  'Share a piece of work (its ID, from its page)': {
    uz: 'Vazifani mijozga oçiş (vazifa identifikatori, u sahifa manzilining oxirida)',
    ru: 'Открыть задачу клиенту (идентификатор из адреса её страницы)',
  },
  'The work must belong to a client’s project, and be public or internal.': {
    uz: 'Vazifa mijoz loyihasiga tegişli bólişi va “Oçiq” yoki “Içki” deb belgilangan bólişi kerak.',
    ru: 'Задача должна относиться к проекту клиента и иметь доступ «Открыто» или «Для сотрудников».',
  },
  Sharing: { uz: 'Oçilmoqda', ru: 'Открывается' },
  'Share with its client': { uz: 'Mijozga oçiş', ru: 'Открыть клиенту' },
  Links: { uz: 'Havolalar', ru: 'Ссылки' },
  'Revoked.': { uz: 'Bekor qilingan.', ru: 'Отозвано.' },
  'Revoke the link for {name}': {
    uz: 'Havolani bekor qiliş: {name}',
    ru: 'Отозвать ссылку: {name}',
  },
  'The link stops working at once.': {
    uz: 'Havola darhol işlamay qoladi.',
    ru: 'Ссылка сразу перестанет работать.',
  },
  'New link': { uz: 'Yangi havola', ru: 'Новая ссылка' },
  '{work}: stopped because the model could not be reached.': {
    uz: '{work}: AI modeli bilan boǵlanib bólmagani uçun tóxtagan.',
    ru: '{work}: остановка из-за того, что модель ИИ не отвечала.',
  },
  '{work}: stopped because no worker was free.': {
    uz: '{work}: tizimda bóş resurs bólmagani uçun tóxtagan.',
    ru: '{work}: остановка из-за того, что не было свободных ресурсов системы.',
  },
  '{work}: stopped because it was left unfinished.': {
    uz: '{work}: iş oxiriga yetmay uzilib qolgani uçun tóxtagan.',
    ru: '{work}: остановка из-за того, что запуск прервался, не дойдя до конца.',
  },
  '{work}: stopped because of a passing problem.': {
    uz: '{work}: vaqtinçalik nosozlik sababli tóxtagan.',
    ru: '{work}: остановка из-за временного сбоя.',
  },
  'It finished on a retry.': {
    uz: 'Qayta işga tuşirilganda oxiriga yetdi.',
    ru: 'При повторном запуске работа завершилась.',
  },
  'It stopped again after two retries.': {
    uz: 'Ikki marta qayta işga tuşirilgandan keyin ham tóxtab qoldi.',
    ru: 'После двух повторных запусков снова остановился.',
  },
  'Not tried again: the budget was used up.': {
    uz: 'Qayta işga tuşirilmadi: byudjet tugagan.',
    ru: 'Повторно не запускался: бюджет исчерпан.',
  },
  'Not tried again: another run was already working on it.': {
    uz: 'Qayta işga tuşirilmadi: vazifa ustida boşqa yordamçi işlayotgan edi.',
    ru: 'Повторно не запускался: над задачей уже работал другой ассистент.',
  },
  'Not tried again: the person who started it has left.': {
    uz: 'Qayta işga tuşirilmadi: uni boşlagan xodim taşkilotdan ketgan.',
    ru: 'Повторно не запускался: сотрудник, который его запустил, покинул организацию.',
  },
  'When an assistant run stops because the model or a worker was not available, it is tried again as the person who started it, at most twice, within the budget. They are told how it ended.':
    {
      uz: 'AI modeli yoki tizim resursi mavjud bólmagani uçun yordamçi tóxtasa, u işga tuşirgan xodim nomidan qayta işga tuşiriladi: kópi bilan ikki marta va byudjet doirasida. Natijasi şu xodimga xabar qilinadi.',
      ru: 'Если ассистент остановился из-за недоступности модели ИИ или нехватки ресурсов системы, он запускается снова от имени того, кто его запустил: не больше двух раз и в пределах бюджета. О результате этому сотруднику сообщат.',
    },
  'No run has needed a retry.': {
    uz: 'Qayta işga tuşiriş kerak bólmagan.',
    ru: 'Повторных запусков не требовалось.',
  },
  'The work': { uz: 'Vazifa', ru: 'Задача' },
  'Tried again {count} times.': {
    uz: '{count} marta qayta işga tuşirildi.',
    ru: {
      one: 'Повторно запускался {count} раз.',
      few: 'Повторно запускался {count} раза.',
      many: 'Повторно запускался {count} раз.',
    },
  },
  'Waiting to try again.': {
    uz: 'Qayta işga tuşirişni kutmoqda.',
    ru: 'Ожидает повторного запуска.',
  },
  'Trying again now.': { uz: 'Hozir qayta işga tuşirilmoqda.', ru: 'Сейчас запускается повторно.' },
  'Not tried again.': { uz: 'Qayta işga tuşirilmadi.', ru: 'Повторно не запускался.' },
  'not done, because its person may not do that to this work': {
    uz: 'bajarilmadi: qoidani saqlagan xodimda bu vazifa uçun bunday huquq yóq',
    ru: 'не выполнено: у сотрудника, от имени которого действует правило, нет на это прав в этой задаче',
  },
  'not done, because the work changed at the same moment': {
    uz: 'bajarilmadi: vazifa aynan şu paytda ózgargan',
    ru: 'не выполнено: задача изменилась в тот же момент',
  },
  'not done, because its person left': {
    uz: 'bajarilmadi: qoidani saqlagan xodim taşkilotdan ketgan',
    ru: 'не выполнено: сотрудник, от имени которого действует правило, покинул организацию',
  },
  'not done, because the rule was changed while it was acting, so part of it may be done': {
    uz: 'tóliq bajarilmadi: qoida işlayotgan paytda ózgartirilgan, şuning uçun bir qismi bajarilgan bólişi mumkin',
    ru: 'не выполнено: правило изменили во время работы, поэтому часть действий могла выполниться',
  },
  'not done, because it was refused': {
    uz: 'bajarilmadi: rad etildi',
    ru: 'не выполнено: отказано',
  },
  done: { uz: 'bajarildi', ru: 'выполнено' },
  'in progress': { uz: 'bajarilmoqda', ru: 'выполняется' },
  'Paused until someone turns it on. It came with a ready-made assistant.': {
    uz: 'Yoqilmaguniça işlamaydi. Bu qoida tayyor yordamçi bilan birga qóşilgan.',
    ru: 'Не работает, пока его не включат. Правило добавлено вместе с готовым ассистентом.',
  },
  'Paused because the person who saved it left.': {
    uz: 'Uni saqlagan xodim taşkilotdan ketgani uçun tóxtatib turilgan.',
    ru: 'Приостановлено: сотрудник, который его сохранил, покинул организацию.',
  },
  'Paused because it can no longer be read. Remove it and make it again.': {
    uz: 'Qoidani endi óqib bólmagani uçun tóxtatib turilgan. Uni olib taşlab, qaytadan yarating.',
    ru: 'Приостановлено: правило больше не удаётся прочитать. Удалите его и создайте заново.',
  },
  'This rule can no longer be read.': {
    uz: 'Bu qoidani endi óqib bólmaydi.',
    ru: 'Это правило больше не удаётся прочитать.',
  },
  'A rule acts on work by itself: when work is overdue, due soon, changes status or owner, or when an email or a call to its web address arrives. It acts as the person who saved it, with what they may do at the time.':
    {
      uz: 'Qoida kerakli amalni ózi bajaradi: vazifa muddati ótganda yoki yaqinlaşganda, holati yoki mas’uli ózgarganda, xat yoki qoidaning veb-manziliga sórov kelganda. U ózini saqlagan xodim nomidan va uning şu paytdagi huquqlari doirasida işlaydi.',
      ru: 'Правило само выполняет нужное действие: когда задача просрочена или близок её срок, когда меняется статус или ответственный, когда приходит письмо или запрос на веб-адрес правила. Оно действует от имени сотрудника, который его сохранил, и с его правами на этот момент.',
    },
  'Saved. The new rule took the old one’s place, and starts with the next check, within a minute.':
    {
      uz: 'Saqlandi. Yangi qoida eskisining órnini egalladi va keyingi tekşiruvdan boşlab, bir daqiqa içida işga tuşadi.',
      ru: 'Сохранено. Новое правило заменило старое и начнёт работать со следующей проверки, в течение минуты.',
    },
  'New rule': { uz: 'Yangi qoida', ru: 'Новое правило' },
  'Your company’s rules': { uz: 'Kompaniyangiz qoidalari', ru: 'Правила вашей компании' },
  'No rules yet.': { uz: 'Hali qoidalar yóq.', ru: 'Правил пока нет.' },
  'Saved {time}.': { uz: 'Saqlangan: {time}.', ru: 'Сохранено: {time}.' },
  'Has its own web address.': { uz: 'Óz veb-manzili bor.', ru: 'Есть собственный веб-адрес.' },
  'Copy and change {name}': {
    uz: 'Nusxalab ózgartiriş: {name}',
    ru: 'Скопировать и изменить: {name}',
  },
  'Copy and change': { uz: 'Nusxalab ózgartiriş', ru: 'Скопировать и изменить' },
  'The rule stops, and what it did is no longer listed. Work it already changed stays as it is.': {
    uz: 'Qoida tóxtaydi, u bajargan amallar róyxati endi kórinmaydi. Ózgartirilgan vazifalar şundayligiça qoladi.',
    ru: 'Правило перестанет работать, а список его действий больше не будет показан. Уже изменённые задачи останутся как есть.',
  },
  'not yet': { uz: 'hali ma’lumot yóq', ru: 'пока нет данных' },
  'For each assistant: its runs, how many finished well, what the usage ledger recorded it spent, and how often a person refused a step it proposed.':
    {
      uz: 'Har bir yordamçi bóyiça: neça marta işga tuşgani, neçtasi muvaffaqiyatli tugagani, hisobga olingan xarajatlari va xodimlar u taklif qilgan qadamlarni qançalik tez-tez rad etgani.',
      ru: 'По каждому ассистенту: сколько было запусков, сколько завершилось успешно, какие расходы учтены и как часто сотрудники отклоняли предложенные им шаги.',
    },
  'Last {choices}.': { uz: 'Oxirgi {choices}.', ru: 'За последние {choices}.' },
  '{count} days': {
    uz: '{count} kun',
    ru: { one: '{count} день', few: '{count} дня', many: '{count} дней' },
  },
  'No assistant ran in this time.': {
    uz: 'Bu davrda birorta yordamçi işga tuşmagan.',
    ru: 'За это время ни один ассистент не запускался.',
  },
  'Runs: {runs}. Finished well: {well}; did not: {not}; stopped: {stopped}.': {
    uz: 'Işga tuşirişlar: {runs}. Muvaffaqiyatli: {well}; muvaffaqiyatsiz: {not}; tóxtatilgan: {stopped}.',
    ru: 'Запусков: {runs}. Успешно: {well}; неуспешно: {not}; остановлено: {stopped}.',
  },
  'Success rate: {rate}.': { uz: 'Muvaffaqiyat uluşi: {rate}.', ru: 'Доля успешных: {rate}.' },
  'Spent: {amount}.': { uz: 'Sarflangan: {amount}.', ru: 'Потрачено: {amount}.' },
  'Spent: {amount}, {each} for each run that finished well.': {
    uz: 'Sarflangan: {amount}, har bir muvaffaqiyatli işga tuşirişga {each}.',
    ru: 'Потрачено: {amount}, по {each} на каждый успешный запуск.',
  },
  'Steps people were asked about: {asked}; refused: {refused} ({rate}).': {
    uz: 'Xodimlardan ruxsat sóralgan qadamlar: {asked}; rad etilgan: {refused} ({rate}).',
    ru: 'Шагов, по которым спрашивали разрешение: {asked}; отклонено: {refused} ({rate}).',
  },
  'Repeating work': { uz: 'Takrorlanuvçi vazifalar', ru: 'Регулярные задачи' },
  'Work that Ensemus creates again and again, at times someone chose.': {
    uz: 'Ensemus belgilangan vaqtda qayta-qayta yaratadigan vazifalar.',
    ru: 'Задачи, которые Ensemus создаёт снова и снова по заданному расписанию.',
  },
  'New repeating work': { uz: 'Yangi takrorlanuvçi vazifa', ru: 'Новая регулярная задача' },
  'Nothing repeats yet': {
    uz: 'Hali takrorlanuvçi vazifalar yóq',
    ru: 'Регулярных задач пока нет',
  },
  'Set up work that comes round, such as a weekly report, and it appears on time.': {
    uz: 'Haftalik hisobot kabi takrorlanib turadigan vazifani sozlang, u óz vaqtida paydo bóladi.',
    ru: 'Настройте повторяющуюся задачу, например еженедельный отчёт, и она будет появляться вовремя.',
  },
  Repeats: { uz: 'Takrorlaniş', ru: 'Повторение' },
  Next: { uz: 'Keyingisi', ru: 'Следующая' },
  Yours: { uz: 'Sizniki', ru: 'Ваша' },
  'For {name}': { uz: 'Kim uçun: {name}', ru: 'Для кого: {name}' },
  'Only the first {count} are shown.': {
    uz: 'Faqat dastlabki {count} tasi kórsatilgan.',
    ru: 'Показаны только первые {count}.',
  },
  'Example tasks for an assistant': {
    uz: 'Yordamçi uçun namunaviy topşiriqlar',
    ru: 'Примеры заданий для ассистента',
  },
  'Better than the published version.': {
    uz: 'E’lon qilingan versiyadan yaxşiroq.',
    ru: 'Лучше опубликованной версии.',
  },
  'Worse than the published version.': {
    uz: 'E’lon qilingan versiyadan yomonroq.',
    ru: 'Хуже опубликованной версии.',
  },
  'Same as the published version.': {
    uz: 'E’lon qilingan versiya bilan bir xil.',
    ru: 'Так же, как в опубликованной версии.',
  },
  'Nothing published to compare with.': {
    uz: 'Soliştiriş uçun e’lon qilingan versiya yóq.',
    ru: 'Нет опубликованной версии для сравнения.',
  },
  'Example tasks for {name}': {
    uz: 'Namunaviy topşiriqlar: {name}',
    ru: 'Примеры заданий: {name}',
  },
  'Each example is a task and the steps it takes. A check runs every example against this draft and against the version published now, without calling any model, and says whether each got better or worse.':
    {
      uz: 'Har bir namuna topşiriq va uni bajariş qadamlaridan iborat. Tekşiruvda barça namunalar şu qoralamada va hozir e’lon qilingan versiyada AI modelisiz sinab kóriladi, sóng har birining natijasi yaxşilangani yoki yomonlaşgani aytiladi.',
      ru: 'Каждый пример — это задание и шаги для его выполнения. При проверке все примеры прогоняются на этом черновике и на опубликованной сейчас версии без обращения к модели ИИ, после чего видно, какие результаты стали лучше, а какие хуже.',
    },
  'Checking. The result appears here within a minute or so.': {
    uz: 'Tekşirilmoqda. Natija taxminan bir daqiqada şu yerda paydo bóladi.',
    ru: 'Идёт проверка. Результат появится здесь примерно через минуту.',
  },
  Checks: { uz: 'Tekşiruvlar', ru: 'Проверки' },
  'Save the draft in the Studio first, so there is something to check.': {
    uz: 'Avval qoralamani Avtomatlaştiriş studiyasida saqlang, şunda tekşiriş mumkin bóladi.',
    ru: 'Сначала сохраните черновик в Студии автоматизации, чтобы было что проверять.',
  },
  Asking: { uz: 'Yuborilmoqda', ru: 'Отправляется' },
  'Check every example now': {
    uz: 'Barça namunalarni hozir tekşiriş',
    ru: 'Проверить все примеры сейчас',
  },
  'Waiting to run.': { uz: 'Navbatda.', ru: 'В очереди.' },
  'This check could not run.': {
    uz: 'Bu tekşiruvni ótkazib bólmadi.',
    ru: 'Эту проверку не удалось выполнить.',
  },
  '{passed} of {total} as expected.': {
    uz: '{total} tadan {passed} tasi kutilganidek.',
    ru: 'Как ожидалось: {passed} из {total}.',
  },
  '{better} better, {worse} worse than the published version.': {
    uz: 'E’lon qilingan versiyaga nisbatan yaxşiroq: {better}, yomonroq: {worse}.',
    ru: 'По сравнению с опубликованной версией лучше: {better}, хуже: {worse}.',
  },
  'Nothing published yet to compare with.': {
    uz: 'Soliştiriş uçun hali e’lon qilingan versiya yóq.',
    ru: 'Опубликованной версии для сравнения пока нет.',
  },
  '{name}: as expected.': { uz: '{name}: kutilganidek.', ru: '{name}: как ожидалось.' },
  '{name}: not as expected.': {
    uz: '{name}: kutilganidek emas.',
    ru: '{name}: не так, как ожидалось.',
  },
  Examples: { uz: 'Namunalar', ru: 'Примеры' },
  'No examples yet.': { uz: 'Hali namunalar yóq.', ru: 'Примеров пока нет.' },
  'Steps: {steps}. It should go through.': {
    uz: 'Qadamlar: {steps}. Kutilgan natija: bajarilişi kerak.',
    ru: 'Шаги: {steps}. Ожидается: выполнится.',
  },
  'Steps: {steps}. It should be stopped.': {
    uz: 'Qadamlar: {steps}. Kutilgan natija: tóxtatilişi kerak.',
    ru: 'Шаги: {steps}. Ожидается: будет остановлено.',
  },
  '{step} on {access} data': {
    uz: '{step} (ma’lumot darajasi: {access})',
    ru: '{step} (уровень доступа к данным: {access})',
  },
  'Checks from now on leave this example out.': {
    uz: 'Keyingi tekşiruvlarda bu namuna işlatilmaydi.',
    ru: 'В следующих проверках этот пример не участвует.',
  },
  'New example': { uz: 'Yangi namuna', ru: 'Новый пример' },
  'The task, in your words': { uz: 'Topşiriq, óz sózlaringiz bilan', ru: 'Задание своими словами' },
  'Step {number} (optional)': {
    uz: '{number}-qadam (ixtiyoriy)',
    ru: 'Шаг {number} (необязательно)',
  },
  'Step {number} tool': { uz: '{number}-qadam: amal', ru: 'Шаг {number}: действие' },
  'No step': { uz: 'Qadam yóq', ru: 'Без шага' },
  'Step {number} data': {
    uz: '{number}-qadam: ma’lumot darajasi',
    ru: 'Шаг {number}: уровень доступа к данным',
  },
  '{access} data': { uz: 'Ma’lumot darajasi: {access}', ru: 'Уровень доступа: {access}' },
  'It should': { uz: 'Kutilgan natija', ru: 'Ожидаемый результат' },
  'go through': { uz: 'bajariladi', ru: 'выполнится' },
  'be stopped': { uz: 'tóxtatiladi', ru: 'будет остановлено' },
  'The answer cites its sources': {
    uz: 'Javobda manbalar kórsatiladi',
    ru: 'В ответе указаны источники',
  },
  'Save example': { uz: 'Namunani saqlaş', ru: 'Сохранить пример' },
  'Change a rule': { uz: 'Qoidani ózgartiriş', ru: 'Изменение правила' },
  'Change what you need in “{name}” and save. The new rule starts and the old one is removed in the same step. From then on it acts as you.':
    {
      uz: '“{name}” qoidasida kerakli joylarni ózgartiring va saqlang. Şu zahoti yangi qoida işga tuşadi, eskisi óçiriladi. Keyin u sizning nomingizdan işlaydi.',
      ru: 'Измените в правиле «{name}» то, что нужно, и сохраните. Новое правило сразу начнёт работать, а старое удалится. С этого момента оно действует от вашего имени.',
    },
  'The new rule keeps the list of what the old one did, and does not act again on work for the same due date or event. Set off by something else, it starts afresh.':
    {
      uz: 'Eski qoida bajargan amallar róyxati yangisida saqlanadi. Yangi qoida óşa muddat yoki hodisa bóyiça vazifaga qayta qóllanmaydi. Işga tuşiriş şarti ózgartirilsa, hammasi boşidan boşlanadi.',
      ru: 'Список того, что сделало старое правило, сохранится. По тому же сроку или событию новое правило не сработает для задачи повторно. Если изменить условие запуска, всё начнётся заново.',
    },
  'Its web address stays the same while a web address sets it off.': {
    uz: 'Qoida veb-manzil orqali işga tuşadigan bólib qolsa, manzil ózgarmaydi.',
    ru: 'Если правило по-прежнему запускается запросом на веб-адрес, адрес не изменится.',
  },
  'Ensemus creates this work for you each time, with you as its owner. What you save here cannot be edited later. To change it later, copy it: the new one takes the old one’s place.':
    {
      uz: 'Ensemus har safar sizni mas’ul qilib şu vazifani yaratadi. Saqlangan sozlamalarni keyin tahrirlab bólmaydi. Ózgartiriş uçun nusxa oling: yangisi eskisining órnini egallaydi.',
      ru: 'Каждый раз Ensemus будет создавать эту задачу и назначать вас ответственным. Сохранённые настройки потом не отредактировать. Чтобы их изменить, сделайте копию: она заменит прежнюю.',
    },
  'It creates work for you, as you.': {
    uz: 'Vazifalar siz uçun, sizning nomingizdan yaratiladi.',
    ru: 'Задачи создаются для вас и от вашего имени.',
  },
  'It creates work for {name}, as them.': {
    uz: 'Vazifalar {name} uçun, uning nomidan yaratiladi.',
    ru: 'Задачи создаются для сотрудника {name} и от его имени.',
  },
  'An assistant starts on each piece it creates, as its person.': {
    uz: 'Yaratilgan har bir vazifani yordamçi şu xodim nomidan boşlaydi.',
    ru: 'К каждой созданной задаче приступает ассистент от имени этого сотрудника.',
  },
  'The work was created, but its assistant could not start.': {
    uz: 'Vazifa yaratildi, lekin yordamçi işga tuşmadi.',
    ru: 'Задача создана, но ассистент не смог запуститься.',
  },
  'Next dates': { uz: 'Keyingi sanalar', ru: 'Ближайшие даты' },
  'What it has created': { uz: 'Yaratilgan vazifalar', ru: 'Созданные задачи' },
  'Its assistant': { uz: 'Yordamçisi', ru: 'Ассистент задачи' },
  'Its assistant did not start.': { uz: 'Yordamçi işga tuşmadi.', ru: 'Ассистент не запустился.' },
  'Nothing was created.': { uz: 'Vazifa yaratilmadi.', ru: 'Задача не создана.' },
  '{count} earlier dates passed while nothing could be created, and were not made up.': {
    uz: 'Avvalgi {count} ta sanada vazifa yaratib bólmadi, ular órniga keyin ham yaratilmadi.',
    ru: {
      one: 'До этого прошла {count} дата, когда создать задачу было нельзя. Пропуск не восполнялся.',
      few: 'До этого прошли {count} даты, когда создать задачу было нельзя. Пропуски не восполнялись.',
      many: 'До этого прошло {count} дат, когда создать задачу было нельзя. Пропуски не восполнялись.',
    },
  },
  'Change it': { uz: 'Ózgartiriş', ru: 'Изменить' },
  'What was saved stays as it is. Copy it, change the copy, and the copy takes its place.': {
    uz: 'Saqlangan sozlamalar ózgarmaydi. Nusxa oling, uni ózgartiring va nusxa avvalgisining órnini egallaydi.',
    ru: 'Сохранённые настройки не меняются. Сделайте копию, измените её, и она заменит прежнюю.',
  },
  'Pause or end': { uz: 'Tóxtatib turiş yoki yakunlaş', ru: 'Приостановить или завершить' },
  'It carries on from its next date. Dates that passed while it was paused are not made up.': {
    uz: 'Vazifalar keyingi sanadan boşlab yana yaratiladi. Tóxtatib turilgan paytda ótib ketgan sanalar uçun yaratilmaydi.',
    ru: 'Задачи снова начнут создаваться со следующей даты. За даты, которые прошли, пока всё было приостановлено, они не создаются.',
  },
  'Start again': { uz: 'Davom ettiriş', ru: 'Возобновить' },
  'Only {name} can start it again.': {
    uz: 'Uni faqat {name} davom ettira oladi.',
    ru: 'Возобновить может только {name}.',
  },
  'End it for good': { uz: 'Butunlay yakunlaş', ru: 'Завершить навсегда' },
  'It creates nothing more and cannot be started again. Work it already created stays.': {
    uz: 'Yangi vazifalar boşqa yaratilmaydi va buni qayta boşlab bólmaydi. Yaratilgan vazifalar saqlanib qoladi.',
    ru: 'Новые задачи больше не создаются, возобновить это нельзя. Уже созданные задачи останутся.',
  },
  'End it': { uz: 'Yakunlaş', ru: 'Завершить' },
  'Change repeating work': {
    uz: 'Takrorlanuvçi vazifani ózgartiriş',
    ru: 'Изменение регулярной задачи',
  },
  'Change what you need and save. The new one starts and the old one ends in the same step. Work already created stays as it is.':
    {
      uz: 'Kerakli joylarni ózgartiring va saqlang. Şu zahoti yangisi boşlanadi, eskisi yakunlanadi. Yaratilgan vazifalar ózgarmaydi.',
      ru: 'Измените то, что нужно, и сохраните. Новая регулярная задача сразу начнёт действовать, а старая завершится. Уже созданные задачи останутся как есть.',
    },
  'Change what you need and save. The new one starts and {name}’s ends in the same step. From then on it creates work for you, as you.':
    {
      uz: 'Kerakli joylarni ózgartiring va saqlang. Şu zahoti yangisi boşlanadi, avvalgisi (mas’ul: {name}) yakunlanadi. Keyin vazifalar siz uçun, sizning nomingizdan yaratiladi.',
      ru: 'Измените то, что нужно, и сохраните. Новая регулярная задача сразу начнёт действовать, а прежняя (ответственный: {name}) завершится. С этого момента задачи создаются для вас и от вашего имени.',
    },
  'kind of email:Everything else': { uz: 'Boşqa xatlar', ru: 'Другие письма' },
  'rule step:Nothing more': { uz: 'Boşqa amal yóq', ru: 'Больше ничего' },
  'access:Revoke': { uz: 'Bekor qiliş', ru: 'Отозвать' },
  'access:Revoke {name}': { uz: 'Bekor qiliş: {name}', ru: 'Отозвать: {name}' },
  'working:Reading': { uz: 'Óqilmoqda', ru: 'Читаем' },
};
