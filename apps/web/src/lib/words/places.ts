// "What you can do" and the one line each place is described by (ADR-081).
import type { Phrases } from '../text';

export const PLACES = {
  'Start here': { uz: 'Şu yerdan boşlang', ru: 'Начните отсюда' },
  'Give someone a task': { uz: 'Kimgadir vazifa beriş', ru: 'Поручить задачу' },
  'Ask about your company': { uz: 'Kompaniya haqida savol beriş', ru: 'Спросить о компании' },
  'Add a document': { uz: 'Hujjat qóşiş', ru: 'Добавить документ' },
  'Add a client': { uz: 'Mijoz qóşiş', ru: 'Добавить клиента' },
  'Invite a colleague': { uz: 'Hamkasbni taklif qiliş', ru: 'Пригласить коллегу' },
  'Make a task repeat': {
    uz: 'Vazifani takrorlanadigan qiliş',
    ru: 'Сделать задачу повторяющейся',
  },
  'Connect your email': { uz: 'Poçtangizni ulaş', ru: 'Подключить свою почту' },
  'Give everyone an assistant': { uz: 'Hammaga yordamçi beriş', ru: 'Дать каждому ассистента' },
  'Client links, contracts and shared inboxes are under {clients}. Ready-made assistants are under {assistants}.':
    {
      uz: 'Mijozlar uçun havolalar, şartnomalar va umumiy poçta qutilari {clients} bólimida. Tayyor yordamçilar {assistants} bólimida.',
      ru: 'Ссылки для клиентов, договоры и общие почтовые ящики находятся в разделе «{clients}». Готовые ассистенты находятся в разделе «{assistants}».',
    },
  'What needs you today. You choose what is on it.': {
    uz: 'Bugun sizni kutayotgan işlar. Bu yerda nima turişini ózingiz tanlaysiz.',
    ru: 'Что ждёт вас сегодня. Что здесь показывать, выбираете вы.',
  },
  'What is late, stuck or needs somebody across the company.': {
    uz: 'Kompaniyada nima keçikyapti, nima tóxtab qoldi va nimaga e’tibor kerak.',
    ru: 'Что в компании опаздывает, застряло или требует внимания.',
  },
  'Assistants and their skills': {
    uz: 'Yordamçilar va ularning kónikmalari',
    ru: 'Ассистенты и их навыки',
  },
  'Look for the exact words in your documents.': {
    uz: 'Hujjatlardan kerakli sózlarni topasiz.',
    ru: 'Найдите нужные слова в документах.',
  },
  'How your clients, work, people and documents are connected.': {
    uz: 'Mijozlar, vazifalar, xodimlar va hujjatlar ózaro qanday boǵlangani.',
    ru: 'Как связаны между собой клиенты, задачи, сотрудники и документы.',
  },
  'Everything Ensemus does, on one page.': {
    uz: 'Ensemusning barça imkoniyatlari bitta sahifada.',
    ru: 'Все возможности Ensemus на одной странице.',
  },
  'Ask for an answer, a draft or a reply. You check it before anything is sent.': {
    uz: 'Savol bering, matn yoki javob yozdiring. Yuborilişidan oldin ózingiz tekşirasiz.',
    ru: 'Попросите ответить, набросать текст или письмо. Перед отправкой вы всё проверите.',
  },
  'Everything that needs doing, who does it and when it is due.': {
    uz: 'Qilinişi kerak bólgan hamma iş: kim bajaradi va qaçongaça.',
    ru: 'Всё, что нужно сделать: кто делает и к какому сроку.',
  },
  'Tasks that make themselves every day, week or month.': {
    uz: 'Har kuni, har hafta yoki har oy ózi yaratiladigan vazifalar.',
    ru: 'Задачи, которые сами создаются каждый день, неделю или месяц.',
  },
  'Describe what you need in your own words, and it becomes tasks.': {
    uz: 'Nima kerakligini óz sózlaringiz bilan yozing, u vazifalarga aylanadi.',
    ru: 'Опишите своими словами, что нужно, и из этого получатся задачи.',
  },
  'Processes under way, step by step.': {
    uz: 'Hozir ketayotgan jarayonlar, qadamma-qadam.',
    ru: 'Процессы, которые идут сейчас, шаг за шагом.',
  },
  'What waits for your yes or no before it goes out.': {
    uz: 'Yuborilişidan oldin sizning rozi yoki rad javobingizni kutayotgan narsalar.',
    ru: 'Что ждёт вашего «да» или «нет» перед отправкой.',
  },
  'What was sent or changed in other tools, with proof.': {
    uz: 'Boşqa dasturlarda nima yuborildi yoki ózgardi, tasdiqi bilan.',
    ru: 'Что отправлено или изменено в других программах, с подтверждением.',
  },
  'News about your work: mentions, comments and changes.': {
    uz: 'Işingizga oid yangiliklar: sizni tilga olişlar, izohlar va ózgarişlar.',
    ru: 'Новости о вашей работе: упоминания, комментарии и изменения.',
  },
  'Choose which news also comes by email.': {
    uz: 'Qaysi yangiliklar poçtaga ham kelişini tanlang.',
    ru: 'Выберите, какие новости присылать ещё и на почту.',
  },
  'Hear about urgent things on Telegram or by phone.': {
    uz: 'Şoşilinç işlar haqida Telegram yoki telefon orqali xabar oling.',
    ru: 'Узнавайте о срочном в Telegram или по телефону.',
  },
  'Notes and recordings, and the tasks that came out of them.': {
    uz: 'Uçraşuv qaydlari va yozuvlari hamda ulardan çiqqan vazifalar.',
    ru: 'Заметки и записи встреч и задачи, которые из них появились.',
  },
  'Who you work for, and everything you do for them.': {
    uz: 'Mijozlaringiz va ular uçun qilinayotgan hamma iş.',
    ru: 'Ваши клиенты и всё, что вы для них делаете.',
  },
  'Start a new client with the usual tasks ready made.': {
    uz: 'Yangi mijoz bilan işni tayyor vazifalar róyxati bilan boşlang.',
    ru: 'Начните работу с новым клиентом с готового набора задач.',
  },
  'Who works here, in which team, and what they may do.': {
    uz: 'Kim işlaydi, qaysi jamoada va nimalarga ruxsati bor.',
    ru: 'Кто здесь работает, в какой команде и что ему разрешено.',
  },
  'Your company’s documents and facts, kept where everyone can find them.': {
    uz: 'Kompaniya hujjatlari va ma’lumotlari hamma topa oladigan bitta joyda.',
    ru: 'Документы и факты о компании в одном месте, где их легко найти.',
  },
  'Ask a question and get an answer from your documents, with its source.': {
    uz: 'Savol bering, javob hujjatlaringizdan manbasi bilan olinadi.',
    ru: 'Задайте вопрос и получите ответ из ваших документов с указанием источника.',
  },
  'Your own pages of notes, lists and shortcuts. Share the ones you want to.': {
    uz: 'Qaydlar, róyxatlar va havolalardan iborat óz sahifalaringiz. Istaganingizni hamkasblarga oçing.',
    ru: 'Ваши страницы с заметками, списками и ссылками. Делитесь теми, какими хотите.',
  },
  'Your own lists: equipment, contracts, vehicles, anything you keep track of.': {
    uz: 'Óz róyxatlaringiz: uskunalar, şartnomalar, maşinalar va hisobi yuritiladigan boşqa narsalar.',
    ru: 'Ваши списки: оборудование, договоры, машины и всё, что вы учитываете.',
  },
  'Contacts, deals and other data brought in from your other tools.': {
    uz: 'Boşqa dasturlaringizdan olingan kontaktlar, bitimlar va boşqa ma’lumotlar.',
    ru: 'Контакты, сделки и другие данные из ваших остальных программ.',
  },
  'What assistants are doing now and what they finished. Stop one here.': {
    uz: 'Yordamçilar hozir nima qilyapti va nimani tugatdi. Kerak bólsa, şu yerda tóxtatasiz.',
    ru: 'Что ассистенты делают сейчас и что закончили. Здесь их можно остановить.',
  },
  'Your company’s assistants: what they do, how to make one and what they cost.': {
    uz: 'Kompaniya yordamçilari: nima qilişadi, qanday yaratiladi va qançaga tuşadi.',
    ru: 'Ассистенты компании: что они делают, как создать своего и сколько это стоит.',
  },
  'Make your own assistant: say what it helps with and its limits.': {
    uz: 'Óz yordamçingizni yarating: nimada yordam berişini va çeklovlarini yozing.',
    ru: 'Создайте своего ассистента: в чём он помогает и где его границы.',
  },
  'The published assistants, and going back to an earlier version.': {
    uz: 'E’lon qilingan yordamçilar va ularning oldingi versiyasiga qaytiş.',
    ru: 'Опубликованные ассистенты и возврат к прежней версии.',
  },
  'Abilities you can add to an assistant.': {
    uz: 'Yordamçiga qóşiş mumkin bólgan kónikmalar.',
    ru: 'Навыки, которые можно добавить ассистенту.',
  },
  'What works by itself, always within what people may do.': {
    uz: 'Xodimlarga berilgan ruxsat doirasida ózi bajariladigan işlar.',
    ru: 'Что работает само, всегда в пределах прав сотрудников.',
  },
  'Where assistants and processes are built, tried and published.': {
    uz: 'Yordamçilar va jarayonlar şu yerda yaratiladi, sinaladi va e’lon qilinadi.',
    ru: 'Здесь создают, проверяют и публикуют ассистентов и процессы.',
  },
  'Lay out a process once, and run it the same way every time.': {
    uz: 'Jarayonni bir marta tuzing, keyin har safar bir xil bajariladi.',
    ru: 'Опишите процесс один раз, и он каждый раз пройдёт одинаково.',
  },
  'Check what a colleague built before people use it.': {
    uz: 'Hamkasbingiz yaratgan narsani foydalanişga çiqarişdan oldin tekşiring.',
    ru: 'Проверьте то, что создал коллега, прежде чем этим начнут пользоваться.',
  },
  'Ready sets of processes for sales, marketing and HR.': {
    uz: 'Sotuv, marketing va kadrlar bólimi uçun tayyor jarayonlar tóplami.',
    ru: 'Готовые наборы процессов для продаж, маркетинга и кадров.',
  },
  'Sign-in, connected tools, AI and data for the whole company.': {
    uz: 'Butun kompaniya uçun: tizimga kiriş, ulangan dasturlar, AI va ma’lumotlar.',
    ru: 'Вход, подключённые программы, ИИ и данные всей компании.',
  },
  'Connect your own email and calendar.': {
    uz: 'Óz poçtangiz va taqvimingizni ulang.',
    ru: 'Подключите свою почту и календарь.',
  },
  'Your plan, help from support, and your company’s data.': {
    uz: 'Tarifingiz, qóllab-quvvatlaş xizmati va kompaniya ma’lumotlari.',
    ru: 'Ваш тариф, помощь поддержки и данные компании.',
  },
  'How to do each thing, step by step.': {
    uz: 'Har bir işni qanday qiliş kerakligi, qadamma-qadam.',
    ru: 'Как сделать каждую вещь, шаг за шагом.',
  },
  'What was found in your documents, checked by a person.': {
    uz: 'Hujjatlaringizdan topilgan va xodim tekşirgan faktlar.',
    ru: 'Факты из ваших документов, проверенные человеком.',
  },
  'The questions you asked, and the answers you got.': {
    uz: 'Siz bergan savollar va olgan javoblaringiz.',
    ru: 'Вопросы, которые вы задали, и полученные ответы.',
  },
  'What people ask their assistants, and what comes of it.': {
    uz: 'Xodimlar yordamçilaridan nima sóraydi va natijasi qanday.',
    ru: 'О чём сотрудники просят ассистентов и что из этого выходит.',
  },
} satisfies Phrases;
