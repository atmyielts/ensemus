// The public website in English, Uzbek and Russian. It follows the same choice as the product (ADR-050): one
// preference cookie, English as the source, and anything without a translation shown in English, never guessed.
// Every phrase is keyed by its English, so the pages still read as English in the code. Translations are a first
// pass and need a native speaker's review. Relative imports, so the error page (a client component) and unit
// tests can load it.
import { LANGUAGES, LANGUAGE_NAMES, parseLanguage, type Language } from '../i18n';

export { LANGUAGES, LANGUAGE_NAMES, parseLanguage, type Language };

/** Each language named in itself, written with marks every font draws. */
export const SITE_LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  ...LANGUAGE_NAMES,
  uz: 'Ózbekça',
};

/** Translates one English phrase. A context tells apart the same English used in two places. */
export type SiteText = (english: string, context?: string) => string;

type Phrase = { uz: string; ru: string };

/** Each English phrase on the website, with its Uzbek and Russian. Context-specific ones are keyed "context:English". */
export const SITE_PHRASES: Readonly<Record<string, Phrase>> = {
  // The frame: header, menus and footer.
  'Skip to content': { uz: 'Asosiy qismga ótiş', ru: 'Перейти к содержимому' },
  'Sign in': { uz: 'Kiriş', ru: 'Войти' },
  'Get started': { uz: 'Boşlaş', ru: 'Начать' },
  Menu: { uz: 'Menyu', ru: 'Меню' },
  Main: { uz: 'Asosiy', ru: 'Основное' },
  Home: { uz: 'Boş sahifa', ru: 'Главная' },
  Language: { uz: 'Til', ru: 'Язык' },
  Product: { uz: 'Mahsulot', ru: 'Продукт' },
  Pricing: { uz: 'Narxlar', ru: 'Цены' },
  Trust: { uz: 'Işonç', ru: 'Доверие' },
  Docs: { uz: 'Qóllanmalar', ru: 'Документация' },
  About: { uz: 'Biz haqimizda', ru: 'О нас' },
  Company: { uz: 'Kompaniya', ru: 'Компания' },
  Legal: { uz: 'Huquqiy ma’lumotlar', ru: 'Правовая информация' },
  Features: { uz: 'Imkoniyatlar', ru: 'Возможности' },
  'What’s new': { uz: 'Yangiliklar', ru: 'Что нового' },
  Careers: { uz: 'Vakansiyalar', ru: 'Карьера' },
  Contact: { uz: 'Aloqa', ru: 'Контакты' },
  'Security and trust': { uz: 'Xavfsizlik va işonç', ru: 'Безопасность и доверие' },
  'Report a concern': { uz: 'Muammo haqida xabar beriş', ru: 'Сообщить о проблеме' },
  'Service status': { uz: 'Xizmat holati', ru: 'Статус сервиса' },
  Privacy: { uz: 'Maxfiylik', ru: 'Конфиденциальность' },
  Terms: { uz: 'Şartlar', ru: 'Условия' },
  'About Ensemus': { uz: 'Ensemus haqida', ru: 'Об Ensemus' },
  'Governed AI assistants that work beside your people. Every task has an owner, and consequential actions wait for a person.':
    {
      uz: 'Xodimlaringiz bilan yonma-yon işlaydigan, nazorat ostidagi AI yordamçilar. Har bir vazifaning mas’uli bor, muhim amallar esa inson qarorisiz bajarilmaydi.',
      ru: 'Управляемые ИИ-ассистенты, которые работают рядом с вашими людьми. У каждой задачи есть владелец, а важные действия ждут решения человека.',
    },
  'AI assistants that work beside your people': {
    uz: 'Xodimlaringiz bilan yonma-yon işlaydigan AI yordamçilar',
    ru: 'ИИ-ассистенты, которые работают рядом с вашими людьми',
  },
  'AI assistants that work beside your people.': {
    uz: 'Xodimlaringiz bilan yonma-yon işlaydigan AI yordamçilar.',
    ru: 'ИИ-ассистенты, которые работают рядом с вашими людьми.',
  },
  'Every task has an owner, consequential actions wait for a person’s approval, and your organization’s data stays its own.':
    {
      uz: 'Har bir vazifaning mas’uli bor, muhim amallar inson tasdiǵisiz bajarilmaydi, taşkilotingiz ma’lumotlari esa ózingizda qoladi.',
      ru: 'У каждой задачи есть ответственный, важные действия ждут согласования, а данные вашей организации остаются только вашими.',
    },

  // The landing page.
  'Run governed AI assistants beside your people. Every task has an owner, consequential actions wait for a person, and your data stays yours.':
    {
      uz: 'AI yordamçilar xodimlaringiz bilan yonma-yon va nazorat ostida işlasin. Har bir vazifaning mas’uli bor, muhim amallar inson qarorisiz bajarilmaydi, ma’lumotlaringiz esa ózingizniki bólib qoladi.',
      ru: 'Запускайте управляемых ИИ-ассистентов рядом с вашими людьми. У каждой задачи есть владелец, важные действия ждут человека, а данные остаются вашими.',
    },
  Owner: { uz: 'Mas’ul', ru: 'Владелец' },
  Approver: { uz: 'Tasdiqlovçi', ru: 'Утверждающий' },
  'Early access': { uz: 'Dastlabki bosqiç', ru: 'Ранний доступ' },
  '— Governed AI assistants': {
    uz: '— Nazorat ostidagi AI yordamçilar',
    ru: '— Управляемые ИИ-ассистенты',
  },
  'AI assistants that work': {
    uz: 'Xodimlaringiz bilan yonma-yon',
    ru: 'ИИ-ассистенты, которые работают',
  },
  'beside your people': { uz: 'işlaydigan AI yordamçilar', ru: 'рядом с вашими людьми' },
  'Ensemus is where your company runs AI assistants next to the people it already trusts. Every task has an owner, consequential actions wait for a person’s approval, and your organization’s data stays its own.':
    {
      uz: 'Ensemus’da AI yordamçilar siz işonadigan xodimlar bilan birga işlaydi. Har bir vazifaning mas’uli bor, muhim amallar inson tasdiǵisiz bajarilmaydi, taşkilotingiz ma’lumotlari esa óziniki bólib qoladi.',
      ru: 'Ensemus — место, где ваша компания запускает ИИ-ассистентов рядом с людьми, которым уже доверяет. У каждой задачи есть владелец, важные действия ждут одобрения человека, а данные вашей организации остаются только вашими.',
    },
  'See how it works': { uz: 'Qanday işlaşini kóring', ru: 'Посмотреть, как это работает' },
  'What Ensemus does': { uz: 'Ensemus nima qiladi', ru: 'Что делает Ensemus' },
  'Every task has an owner': {
    uz: 'Har bir vazifaning mas’uli bor',
    ru: 'У каждой задачи есть владелец',
  },
  'Work belongs to a named person. An assistant works on it with that person’s access, and no more.':
    {
      uz: 'Har bir vazifaga aniq bir xodim javob beradi. Yordamçi faqat şu xodimga ruxsat berilgan narsalar bilan işlaydi.',
      ru: 'Работа принадлежит конкретному человеку. Ассистент работает над ней с правами этого человека — и не более.',
    },
  'People approve what matters': {
    uz: 'Muhim qarorni odamlar qabul qiladi',
    ru: 'Важное утверждают люди',
  },
  'Consequential actions wait for a person’s approval. An approval is one named person’s decision on exactly what they were shown.':
    {
      uz: 'Muhim amallar inson tasdiǵisiz bajarilmaydi. Tasdiqlovçi aynan nimani tasdiqlayotganini kóradi va qarorni óz nomidan qabul qiladi.',
      ru: 'Важные действия ждут одобрения человека. Одобрение — это решение конкретного человека именно о том, что ему показали.',
    },
  'Your data stays yours': {
    uz: 'Ma’lumotlaringiz ózingizniki',
    ru: 'Ваши данные остаются вашими',
  },
  'Each organization’s data is kept apart from every other’s, and your policy decides what any model may receive.':
    {
      uz: 'Har bir taşkilotning ma’lumotlari boşqalarnikidan alohida saqlanadi. AI modeliga nimani beriş mumkinligini ózingiz belgilaysiz.',
      ru: 'Данные каждой организации хранятся отдельно от других, а ваши правила решают, что может получить любая модель.',
    },
  'Why Ensemus': { uz: 'Nega aynan Ensemus', ru: 'Почему Ensemus' },
  'Assistants you can hand real work to': {
    uz: 'Jiddiy işni işonib topşirsa bóladigan yordamçilar',
    ru: 'Ассистенты, которым можно доверить настоящую работу',
  },
  'The work is still yours. Ensemus makes sure every assistant answers to a person, and that you can see what it did.':
    {
      uz: 'Iş óz qólingizda qoladi. Har bir yordamçi uçun javobgar odam bor va yordamçi nima qilganini kórib turasiz.',
      ru: 'Работа по-прежнему ваша. Ensemus следит, чтобы каждый ассистент отвечал перед человеком и чтобы вы видели, что он сделал.',
    },
  'How it works': { uz: 'Qanday işlaydi', ru: 'Как это работает' },
  'From a request to a recorded result': {
    uz: 'Topşiriqdan tayyor natijagaça',
    ru: 'От запроса до зафиксированного результата',
  },
  'The same steps every time, whoever or whatever does the work.': {
    uz: 'Işni xodim bajaradimi yoki yordamçi, tartib doim bir xil.',
    ru: 'Каждый раз одни и те же шаги — кто бы или что бы ни выполняло работу.',
  },
  'Someone owns the work': { uz: 'Vazifaga mas’ul tayinlanadi', ru: 'У работы есть владелец' },
  'A piece of work has an owner, a status, people who can see it, and its files.': {
    uz: 'Har bir vazifaning mas’uli, holati va fayllari bor. Uni kimlar kórişi ham belgilanadi.',
    ru: 'У каждой работы есть владелец, статус, люди, которые её видят, и её файлы.',
  },
  'An assistant takes it on': { uz: 'Yordamçi işga kirişadi', ru: 'Ассистент берётся за дело' },
  'Start a published assistant, or tell one what you need in your own words. It runs with your access and within its limits and budget.':
    {
      uz: 'Tayyor yordamçini işga tuşiring yoki nima kerakligini óz sózlaringiz bilan yozing. U faqat sizga oçiq ma’lumotlar bilan, belgilangan çeklov va byudjet doirasida işlaydi.',
      ru: 'Запустите опубликованного ассистента или скажите своими словами, что нужно. Он работает с вашими правами, в пределах своих ограничений и бюджета.',
    },
  'A person approves': { uz: 'Inson tasdiqlaydi', ru: 'Человек утверждает' },
  'Anything consequential pauses until the person it is waiting on approves or turns it down.': {
    uz: 'Har qanday muhim amal tóxtab turadi: tasdiqlovçi uni tasdiqlaydi yoki rad etadi.',
    ru: 'Всё важное ждёт, пока нужный человек не одобрит или не отклонит это.',
  },
  'Everything is on record': { uz: 'Hammasi yozib boriladi', ru: 'Всё фиксируется' },
  'Each run shows its steps and what it cost, and each assistant earns a track record you can read.':
    {
      uz: 'Yordamçi har safar qanday qadamlar qóygani va bu qança turgani kórinadi. Har birining iş tarixini istalgan payt óqişingiz mumkin.',
      ru: 'Каждый запуск показывает свои шаги и стоимость, а у каждого ассистента складывается послужной список, который можно прочитать.',
    },
  'Run it your way': { uz: 'Ózingizga qulay tarzda', ru: 'Как удобно вам' },
  'Three ways to run Ensemus': {
    uz: 'Ensemus’dan foydalanişning uç yóli',
    ru: 'Три способа запустить Ensemus',
  },
  'Start on our cloud, bring your own models, or run the whole thing on infrastructure you control.':
    {
      uz: 'Bizning bulutli xizmatimizda boşlang, óz AI modellaringizni ulang yoki hammasini ózingiz boşqaradigan serverlarda işga tuşiring.',
      ru: 'Начните в нашем облаке, подключите свои модели или разверните всё на инфраструктуре, которой управляете вы.',
    },
  'Put an assistant to work, with a person in charge': {
    uz: 'Işni yordamçiga topşiring, nazorat insonda qoladi',
    ru: 'Поручите работу ассистенту, а решения оставьте человеку',
  },
  'Create your account, set up your organization and invite your colleagues. You can add an example company to try things first.':
    {
      uz: 'Hisob yarating, taşkilotingizni sozlang va hamkasblaringizni taklif qiling. Avval namunaviy kompaniyada sinab kórişingiz ham mumkin.',
      ru: 'Создайте аккаунт, настройте организацию и пригласите коллег. Чтобы сначала всё попробовать, можно добавить демонстрационную компанию.',
    },

  // The three ways to run Ensemus.
  'Ensemus Cloud': { uz: 'Ensemus Cloud', ru: 'Ensemus Cloud' },
  'Your own models': { uz: 'Óz AI modellaringiz', ru: 'Свои модели' },
  'Ensemus Sovereign': { uz: 'Ensemus Sovereign', ru: 'Ensemus Sovereign' },
  'We run Ensemus for you, AI models included.': {
    uz: 'Ensemus’ni biz yuritamiz, AI modellari ham içida.',
    ru: 'Мы запускаем Ensemus для вас, ИИ-модели включены.',
  },
  'Nothing to install or look after.': {
    uz: 'Heç narsa órnatmaysiz va texnik işlar bilan şuǵullanmaysiz.',
    ru: 'Ничего не нужно устанавливать и обслуживать.',
  },
  'AI models included, used under your organization’s rules.': {
    uz: 'AI modellari tarifga kiradi va taşkilotingiz qoidalari asosida işlaydi.',
    ru: 'ИИ-модели включены и используются по правилам вашей организации.',
  },
  'Your data stays yours.': {
    uz: 'Ma’lumotlaringiz ózingizniki bólib qoladi.',
    ru: 'Ваши данные остаются вашими.',
  },
  'We run Ensemus. You bring the AI providers you already use.': {
    uz: 'Ensemus’ni biz yuritamiz. Siz ózingiz foydalanayotgan AI provayderlarini ulaysiz.',
    ru: 'Ensemus запускаем мы. Вы подключаете ИИ-провайдеров, которыми уже пользуетесь.',
  },
  'Connect your own AI providers with your own keys.': {
    uz: 'AI provayderlaringizni óz kalitlaringiz bilan ulaysiz.',
    ru: 'Подключайте своих ИИ-провайдеров со своими ключами.',
  },
  'Pay your providers directly.': {
    uz: 'Tólovni provayderlarga bevosita ózingiz qilasiz.',
    ru: 'Платите провайдерам напрямую.',
  },
  'Your rules decide what each model may see.': {
    uz: 'Har bir model nimani kórişini qoidalaringiz belgilaydi.',
    ru: 'Ваши правила решают, что может видеть каждая модель.',
  },
  'All of Ensemus, on infrastructure you control.': {
    uz: 'Tóliq Ensemus, ózingiz boşqaradigan serverlarda.',
    ru: 'Весь Ensemus — на инфраструктуре, которой управляете вы.',
  },
  'Your servers, your storage, your models.': {
    uz: 'Serverlar, ma’lumotlar ombori va AI modellari ózingizniki.',
    ru: 'Ваши серверы, ваше хранилище, ваши модели.',
  },
  'Runs independently of Ensemus-hosted services.': {
    uz: 'Ensemus yuritadigan xizmatlarga boǵliq bólmay işlaydi.',
    ru: 'Работает независимо от сервисов Ensemus.',
  },
  'Nothing leaves unless you choose to send it.': {
    uz: 'Ózingiz yubormasangiz, heç narsa taşqariga çiqmaydi.',
    ru: 'Ничего не уходит наружу, пока вы сами этого не решите.',
  },

  // The landing's cards and their scenes.
  Ask: { uz: 'Sóraş', ru: 'Запрос' },
  Own: { uz: 'Mas’ul', ru: 'Владение' },
  Approve: { uz: 'Tasdiqlaş', ru: 'Одобрение' },
  Record: { uz: 'Qayd etiş', ru: 'Учёт' },
  Meet: { uz: 'Uçraşuv', ru: 'Встречи' },
  'Tell an assistant what you need, in your own words': {
    uz: 'Yordamçiga nima kerakligini óz sózlaringiz bilan yozing',
    ru: 'Скажите ассистенту своими словами, что вам нужно',
  },
  'Every piece of work has a named owner': {
    uz: 'Har bir vazifaga aniq bir xodim mas’ul',
    ru: 'У каждой работы есть конкретный владелец',
  },
  'Consequential actions wait for a person': {
    uz: 'Muhim amallar inson qarorisiz bajarilmaydi',
    ru: 'Важные действия ждут человека',
  },
  'Every run shows its steps and what it cost': {
    uz: 'Har bir işning qadamlari va xarajati kórinib turadi',
    ru: 'Каждый запуск показывает шаги и стоимость',
  },
  'Meeting notes become suggested work': {
    uz: 'Uçraşuv qaydlaridan tayyor vazifa takliflari çiqadi',
    ru: 'Заметки со встреч превращаются в предложенную работу',
  },
  'Draft a brief for the spring campaign': {
    uz: 'Bahorgi reklama kampaniyasi uçun brif tayyorlab ber',
    ru: 'Подготовь бриф для весенней кампании',
  },
  'Campaign brief': { uz: 'Kampaniya brifi', ru: 'Бриф кампании' },
  'Saved to the work’s files': {
    uz: 'Vazifa fayllariga saqlandi',
    ru: 'Сохранено в файлах работы',
  },
  'Tell an assistant what you need': {
    uz: 'Yordamçiga nima kerakligini yozing',
    ru: 'Скажите ассистенту, что нужно',
  },
  'Supplier review': { uz: 'Yetkazib beruvçini tekşiriş', ru: 'Проверка поставщика' },
  'Not started': { uz: 'Boşlanmagan', ru: 'Не начато' },
  'In progress': { uz: 'Bajarilmoqda', ru: 'В работе' },
  Done: { uz: 'Bajarildi', ru: 'Готово' },
  '3 people can see this': { uz: '3 kişi kóra oladi', ru: 'Видят 3 человека' },
  'Waiting for your approval': { uz: 'Tasdiǵingizni kutmoqda', ru: 'Ждёт вашего согласования' },
  'Send the spring campaign email': {
    uz: 'Bahorgi kampaniya xatini yuboriş',
    ru: 'Отправить письмо весенней кампании',
  },
  'Asked by the Planner assistant': {
    uz: 'Sórov “Rejalaştiruvçi” yordamçisidan',
    ru: 'Запрос от ассистента «Планировщик»',
  },
  'Turn down': { uz: 'Rad etiş', ru: 'Отклонить' },
  'button:Approve': { uz: 'Tasdiqlaş', ru: 'Согласовать' },
  'Approved by you': { uz: 'Siz tasdiqladingiz', ru: 'Согласовано вами' },
  'Read the work': { uz: 'Vazifani óqib çiqdi', ru: 'Изучил работу' },
  'Drafted the brief': { uz: 'Brifni tayyorladi', ru: 'Подготовил бриф' },
  'Waited for approval': { uz: 'Tasdiqni kutdi', ru: 'Дождался согласования' },
  'Saved to files': { uz: 'Fayllarga saqladi', ru: 'Сохранил в файлы' },
  'Assistant run': { uz: 'Yordamçi bajargan iş', ru: 'Запуск ассистента' },
  Finished: { uz: 'Yakunlandi', ru: 'Завершено' },
  'Cost recorded': { uz: 'Xarajat qayd etildi', ru: 'Стоимость учтена' },
  'Meeting notes': { uz: 'Uçraşuv qaydlari', ru: 'Заметки со встречи' },
  'Suggested work': { uz: 'Taklif qilingan vazifa', ru: 'Предложенная работа' },
  'Update the price list': { uz: 'Narxlar róyxatini yangilaş', ru: 'Обновить прайс-лист' },
  'Create work': { uz: 'Vazifa yaratiş', ru: 'Создать работу' },

  // Product.
  'Work with owners, assistants that answer to people, approvals before anything consequential, and a record of every run.':
    {
      uz: 'Mas’uli aniq vazifalar, odamlar nazoratidagi yordamçilar, muhim amaldan oldin tasdiqlaş va bajarilgan har bir işning tarixi.',
      ru: 'Работа с владельцами, ассистенты, подотчётные людям, одобрение перед важными действиями и запись каждого запуска.',
    },
  'One place for work, people and the assistants that help them': {
    uz: 'Vazifalar, xodimlar va ularga yordam beradigan AI bir joyda',
    ru: 'Одно место для работы, людей и ассистентов, которые им помогают',
  },
  'Ensemus keeps your organization’s work, people and approvals together, and lets AI assistants take part without ever acting on their own authority.':
    {
      uz: 'Ensemus taşkilotingizning vazifalari, xodimlari va tasdiq sórovlarini bir joyga jamlaydi. AI yordamçilar ham işda qatnaşadi, lekin heç qaçon ózboşimçalik bilan iş qilmaydi.',
      ru: 'Ensemus объединяет работу, людей и одобрения вашей организации и позволяет ИИ-ассистентам участвовать, никогда не действуя по собственным полномочиям.',
    },
  Assistants: { uz: 'Yordamçilar', ru: 'Ассистенты' },
  Work: { uz: 'Vazifalar', ru: 'Работа' },
  Approvals: { uz: 'Tasdiqlaş', ru: 'Одобрения' },
  Evidence: { uz: 'Tasdiqlovçi ma’lumotlar', ru: 'Доказательства' },
  Meetings: { uz: 'Uçraşuvlar', ru: 'Встречи' },
  'Ask for what you need, in your own words': {
    uz: 'Nima kerak bólsa, óz sózlaringiz bilan sórang',
    ru: 'Просите о нужном своими словами',
  },
  'Open a piece of work and tell an assistant what you need. It works with your access, within your budget, and asks before anything consequential.':
    {
      uz: 'Vazifani oçing va yordamçiga nima kerakligini yozing. U faqat sizga oçiq ma’lumotlar bilan, byudjetingiz doirasida işlaydi va muhim amaldan oldin ruxsat sóraydi.',
      ru: 'Откройте работу и скажите ассистенту, что нужно. Он работает с вашими правами, в пределах вашего бюджета и спрашивает перед любым важным действием.',
    },
  'An assistant works with your access, and no more.': {
    uz: 'Yordamçi faqat sizga ruxsat berilgan narsalar bilan işlaydi.',
    ru: 'Ассистент работает с вашими правами — и не более.',
  },
  'Its answer is saved to the work’s files, where everyone who can see the work finds it.': {
    uz: 'Javobi vazifa fayllariga saqlanadi. Vazifani kóra oladigan har bir xodim uni şu yerdan topadi.',
    ru: 'Его ответ сохраняется в файлах работы, где его найдёт каждый, кто видит эту работу.',
  },
  'Only you see your messages. Other people’s comments are never given to an assistant.': {
    uz: 'Yordamçiga yozganlaringizni faqat siz kórasiz. Boşqalarning izohlari yordamçiga heç qaçon berilmaydi.',
    ru: 'Ваши сообщения видите только вы. Комментарии других людей никогда не передаются ассистенту.',
  },
  'Every piece of work has an owner': {
    uz: 'Har bir vazifaning mas’uli bor',
    ru: 'У каждой работы есть владелец',
  },
  'Work has an owner, a status, people who can see it, comments and files. See it as a list, a board or a calendar, filter and sort it, and change several pieces at once.':
    {
      uz: 'Vazifaning mas’uli, holati, izohlari va fayllari bor, uni kimlar kórişi ham belgilanadi. Vazifalarni róyxat, doska yoki taqvim kórinişida oçing, filtrlang, saralang va bir neçtasini birdan ózgartiring.',
      ru: 'У работы есть владелец, статус, люди, которые её видят, комментарии и файлы. Смотрите её списком, доской или календарём, фильтруйте и сортируйте, меняйте несколько работ сразу.',
    },
  'Clients, projects, people and teams each have a page of their own.': {
    uz: 'Har bir mijoz, loyiha, xodim va jamoaning óz sahifasi bor.',
    ru: 'У клиентов, проектов, людей и команд есть собственные страницы.',
  },
  'Repeating work is saved once and created on its dates.': {
    uz: 'Takrorlanuvçi vazifani bir marta saqlaysiz, keyin u belgilangan kunlarda ózi yaratiladi.',
    ru: 'Повторяющаяся работа сохраняется один раз и создаётся в свои даты.',
  },
  'Home says what needs you, and what is new since you were last there.': {
    uz: 'Boş sahifada sizdan nima kutilayotgani va oxirgi kirganingizdan beri nima yangilik bólgani kórinadi.',
    ru: 'Главная показывает, что ждёт вас и что нового с вашего прошлого визита.',
  },
  'Nothing consequential happens without a person': {
    uz: 'Muhim amallar insonsiz bajarilmaydi',
    ru: 'Ничего важного не происходит без человека',
  },
  'An approval is one named person’s decision on exactly what they were shown. If the work changes, it needs a new approval.':
    {
      uz: 'Tasdiqlovçi aynan nimani tasdiqlayotganini kóradi va qarorni óz nomidan qabul qiladi. Vazifa ózgarsa, uni qaytadan tasdiqlaş kerak.',
      ru: 'Одобрение — это решение конкретного человека именно о том, что ему показали. Если работа меняется, нужно новое одобрение.',
    },
  'One inbox for every decision waiting on a person.': {
    uz: 'Qaror kutayotgan hamma narsa bitta róyxatda.',
    ru: 'Один входящий ящик для всех решений, которые ждут человека.',
  },
  'Work in progress pauses while it waits, and stops for good if it is turned down.': {
    uz: 'Tasdiq kutilayotganda iş tóxtab turadi, rad etilsa, butunlay tóxtaydi.',
    ru: 'Работа в процессе ставится на паузу, пока ждёт, и останавливается насовсем, если её отклонили.',
  },
  'A plan names its own reviewer, and nobody can swap that person afterwards.': {
    uz: 'Rejada kim tekşirişi yoziladi va keyin uni heç kim almaştira olmaydi.',
    ru: 'План сам называет проверяющего, и никто не может потом его заменить.',
  },
  'Every run is on record': {
    uz: 'Har bir iş qayd etiladi',
    ru: 'Каждый запуск зафиксирован',
  },
  'See every step an assistant took, what it cost, and why it stopped. Pause, resume or stop a run when you need to.':
    {
      uz: 'Yordamçi qanday qadamlar qóygani, bu qança turgani va nega tóxtagani kórinib turadi. Kerak bólsa, uni tóxtatib turing, davom ettiring yoki butunlay tóxtating.',
      ru: 'Смотрите каждый шаг ассистента, его стоимость и причину остановки. Ставьте запуск на паузу, возобновляйте или останавливайте, когда нужно.',
    },
  'Every assistant has a track record: what it did, what people turned down, and what it cost.': {
    uz: 'Har bir yordamçining iş tarixi bor: nima qilgan, odamlar nimani rad etgan va qança xarajat ketgan.',
    ru: 'У каждого ассистента есть послужной список: что он сделал, что люди отклонили и сколько это стоило.',
  },
  'A monthly report says what assistants did.': {
    uz: 'Yordamçilar nima qilgani oylik hisobotda kórinadi.',
    ru: 'Ежемесячный отчёт показывает, что сделали ассистенты.',
  },
  'Assistants are tested before they are published, and a published assistant does not change underneath you.':
    {
      uz: 'Yordamçi avval sinovdan ótadi, keyin e’lon qilinadi. E’lon qilingan yordamçi óz-ózidan ózgarib qolmaydi.',
      ru: 'Ассистентов проверяют перед публикацией, и опубликованный ассистент не меняется у вас за спиной.',
    },
  'Once everyone in the meeting has agreed, an approved AI model summarizes the notes and suggests work and decisions. A person reviews each one before it becomes work.':
    {
      uz: 'Uçraşuv qatnaşçilarining hammasi rozi bólgaç, ruxsat etilgan AI modeli qaydlardan xulosa tuzadi, vazifa va qarorlarni taklif qiladi. Har bir taklifni avval inson kórib çiqadi, keyin u vazifaga aylanadi.',
      ru: 'Когда все участники встречи дали согласие, одобренная ИИ-модель кратко излагает заметки и предлагает работу и решения. Человек проверяет каждое предложение, прежде чем оно станет работой.',
    },
  'Only the organizer and the people listed can read the notes.': {
    uz: 'Qaydlarni faqat taşkilotçi va róyxatdagi iştirokçilar óqiy oladi.',
    ru: 'Заметки могут читать только организатор и указанные участники.',
  },
  'If someone withdraws consent, the notes, their summary and the suggestions are removed. Work already created stays.':
    {
      uz: 'Kimdir roziligini qaytarib olsa, qaydlar, ularning xulosasi va takliflar óçiriladi. Yaratib bólingan vazifalar qoladi.',
      ru: 'Если кто-то отзывает согласие, заметки, их краткое изложение и предложения удаляются. Уже созданная работа остаётся.',
    },
  'Notes marked restricted never go to an AI model.': {
    uz: '“Qat’iy maxfiy” deb belgilangan qaydlar AI modeliga heç qaçon yuborilmaydi.',
    ru: 'Заметки с пометкой «ограничено» никогда не передаются ИИ-модели.',
  },
  'Automation studio': { uz: 'Avtomatlaştiriş studiyasi', ru: 'Студия автоматизации' },
  'Build assistants and workflows, or describe one in plain words, and publish it once its checks pass.':
    {
      uz: 'Yordamçi va jarayonlarni ózingiz yarating yoki nima kerakligini oddiy sózlar bilan yozing. Tekşiruvdan ótgaç, e’lon qilasiz.',
      ru: 'Создавайте ассистентов и процессы или опишите их простыми словами и публикуйте, когда проверки пройдены.',
    },
  Skills: { uz: 'Kónikmalar', ru: 'Навыки' },
  'Teach assistants your team’s way of doing things, with skills your team reviews first.': {
    uz: 'Yordamçilarga jamoangiz qanday işlaşini órgating. Har bir kónikmani avval jamoangiz tekşiradi.',
    ru: 'Учите ассистентов работать так, как принято в вашей команде, — с навыками, которые команда сначала проверяет.',
  },
  'Department packs': { uz: 'Bólimlar uçun tayyor yeçimlar', ru: 'Пакеты для отделов' },
  'Ready-made setups for marketing and HR teams, added after a review and removed without losing anything.':
    {
      uz: 'Marketing va HR jamoalari uçun tayyor sozlamalar. Kórib çiqilgaç qóşiladi, olib taşlansa, heç narsa yóqolmaydi.',
      ru: 'Готовые настройки для маркетинга и HR: добавляются после проверки и удаляются без потерь.',
    },
  Connections: { uz: 'Ulanişlar', ru: 'Подключения' },
  'Google Workspace, Microsoft 365, webhooks and an API to connect your own systems.': {
    uz: 'Google Workspace, Microsoft 365, şuningdek óz tizimlaringizni ulaş uçun webhook va API.',
    ru: 'Google Workspace, Microsoft 365, вебхуки и API для подключения ваших систем.',
  },
  Search: { uz: 'Qidiruv', ru: 'Поиск' },
  'Search your whole company, and only ever find what you are allowed to open.': {
    uz: 'Butun kompaniya bóylab qidiring. Natijada faqat sizga oçiq narsalar çiqadi.',
    ru: 'Ищите по всей компании и находите только то, что вам разрешено открывать.',
  },
  Alerts: { uz: 'Bildirişnomalar', ru: 'Оповещения' },
  'Notifications in your inbox and by email, and alerts through Telegram and on your phone.': {
    uz: 'Bildirişnomalar “Xabarlar” bólimiga, elektron poçtaga, Telegram’ga va telefoningizga keladi.',
    ru: 'Уведомления во входящих и по почте, а также оповещения в Telegram и на телефон.',
  },
  'Always up to date': { uz: 'Hammasi darhol yangilanadi', ru: 'Всегда актуально' },
  'Home, approvals, your inbox and runs update as things happen, without reloading.': {
    uz: 'Boş sahifa, tasdiq sórovlari, xabarlar va yordamçilarning işi ózi yangilanib turadi. Sahifani qayta yuklaş şart emas.',
    ru: 'Главная, одобрения, входящие и запуски обновляются по мере событий, без перезагрузки.',
  },
  'Example companies': { uz: 'Namunaviy kompaniyalar', ru: 'Демонстрационные компании' },
  'Try Ensemus on an example company before you add your own.': {
    uz: 'Óz kompaniyangizni qóşişdan oldin Ensemus’ni namunaviy kompaniyada sinab kóring.',
    ru: 'Попробуйте Ensemus на демонстрационной компании, прежде чем добавлять свою.',
  },
  'Your language': { uz: 'Óz tilingizda', ru: 'Ваш язык' },
  'Menus in English, Uzbek and Russian.': {
    uz: 'Menyular ingliz, ózbek va rus tillarida.',
    ru: 'Меню на английском, узбекском и русском.',
  },
  'And more': { uz: 'Yana nimalar bor', ru: 'И ещё' },
  'Everything around the work': {
    uz: 'Iş uçun kerakli boşqa imkoniyatlar',
    ru: 'Всё вокруг работы',
  },
  'See it with your own work': {
    uz: 'Óz işingizda sinab kóring',
    ru: 'Посмотрите на своей работе',
  },
  'Create your account and set up your organization in a few minutes.': {
    uz: 'Hisob yaratiş va taşkilotni sozlaş bir neça daqiqa oladi.',
    ru: 'Создайте аккаунт и настройте организацию за несколько минут.',
  },

  // Pricing.
  'Three ways to run Ensemus: on our cloud, with your own AI providers, or on your own infrastructure.':
    {
      uz: 'Ensemus’dan foydalanişning uç yóli: bizning bulutli xizmatimizda, óz AI provayderlaringiz bilan yoki óz serverlaringizda.',
      ru: 'Три способа запустить Ensemus: в нашем облаке, со своими ИИ-провайдерами или на своей инфраструктуре.',
    },
  'Choose how you run Ensemus': {
    uz: 'Ensemus’dan qanday foydalanişni tanlang',
    ru: 'Выберите, как запускать Ensemus',
  },
  'On our cloud, with your own AI providers, or entirely on your own infrastructure.': {
    uz: 'Bizning bulutli xizmatimizda, óz AI provayderlaringiz bilan yoki tóliq óz serverlaringizda.',
    ru: 'В нашем облаке, со своими ИИ-провайдерами или полностью на своей инфраструктуре.',
  },
  'Quickest to start': { uz: 'Eng tez boşlanadi', ru: 'Быстрее всего начать' },
  'Price to be announced': { uz: 'Narxi keyinroq e’lon qilinadi', ru: 'Цена будет объявлена' },
  'Talk to us': { uz: 'Biz bilan boǵlaniş', ru: 'Свяжитесь с нами' },
  'Every plan': { uz: 'Har bir tarif', ru: 'Каждый тариф' },
  'Included whichever way you run it': {
    uz: 'Qaysi yólni tanlasangiz ham, bular bor',
    ru: 'Входит в любой вариант запуска',
  },
  'A named owner for every piece of work': {
    uz: 'Har bir vazifada aniq mas’ul',
    ru: 'Конкретный владелец у каждой работы',
  },
  'Approvals before anything consequential': {
    uz: 'Muhim amaldan oldin tasdiqlaş',
    ru: 'Одобрение перед любым важным действием',
  },
  'A track record for every assistant': {
    uz: 'Har bir yordamçining iş tarixi',
    ru: 'Послужной список каждого ассистента',
  },
  'Your organization’s data kept apart from every other': {
    uz: 'Taşkilotingiz ma’lumotlari boşqalarnikidan alohida',
    ru: 'Данные вашей организации отделены от всех остальных',
  },
  'Rules for what each AI model may see': {
    uz: 'Har bir AI modeli nimani kórişini belgilaydigan qoidalar',
    ru: 'Правила о том, что может видеть каждая ИИ-модель',
  },
  'Meetings that turn into suggested work': {
    uz: 'Uçraşuv qaydlari asosida taklif qilinadigan vazifalar',
    ru: 'Встречи, которые превращаются в предложенную работу',
  },
  'Repeating work and alerts': {
    uz: 'Takrorlanuvçi vazifalar va bildirişnomalar',
    ru: 'Повторяющаяся работа и оповещения',
  },
  'English, Uzbek and Russian': {
    uz: 'Ingliz, ózbek va rus tillari',
    ru: 'Английский, узбекский и русский',
  },
  Payments: { uz: 'Tólovlar', ru: 'Оплата' },
  'Pay the way that suits you': {
    uz: 'Ózingizga qulay usulda tólang',
    ru: 'Платите так, как удобно вам',
  },
  'Local payment in Uzbekistan, and cards from anywhere else.': {
    uz: 'Ózbekistonda mahalliy tólov tizimlari, boşqa davlatlardan bank kartasi orqali.',
    ru: 'Местная оплата в Узбекистане и карты из любой другой страны.',
  },
  Uzbekistan: { uz: 'Ózbekiston', ru: 'Узбекистан' },
  'International cards': { uz: 'Xalqaro kartalar', ru: 'Международные карты' },

  // Security and trust.
  'How Ensemus keeps each organization’s data its own, and keeps people in charge of assistants.': {
    uz: 'Ensemus har bir taşkilotning ma’lumotlarini qanday alohida saqlaydi va yordamçilar nazoratini qanday qilib odamlarda qoldiradi.',
    ru: 'Как Ensemus сохраняет данные каждой организации отдельными и оставляет людей главными над ассистентами.',
  },
  'Built so that people stay in charge': {
    uz: 'Nazorat doim odamlarda qoladi',
    ru: 'Создан, чтобы главными оставались люди',
  },
  'The rules that keep your data and your decisions yours are part of how Ensemus is built, not settings you have to find.':
    {
      uz: 'Ma’lumotlaringiz va qarorlaringizni himoya qiladigan qoidalar Ensemus’ning óziga qurilgan. Ularni sozlamalardan qidirib yurmaysiz.',
      ru: 'Правила, которые сохраняют ваши данные и решения вашими, заложены в саму основу Ensemus, а не спрятаны в настройках.',
    },
  'Each organization’s data stays its own': {
    uz: 'Har bir taşkilotning ma’lumotlari óziniki bólib qoladi',
    ru: 'Данные каждой организации остаются её собственными',
  },
  'Every organization is kept apart in the database itself, so one organization’s work does not appear in another’s, whatever screen or assistant asks.':
    {
      uz: 'Taşkilotlar ma’lumotlar bazasining ózida bir-biridan ajratilgan. Şuning uçun qaysi sahifa yoki yordamçi sóramasin, bir taşkilotning vazifalari boşqasida kórinmaydi.',
      ru: 'Каждая организация отделена прямо в базе данных, поэтому работа одной организации не появляется у другой, какой бы экран или ассистент ни запрашивал.',
    },
  'Assistants work with a person’s access': {
    uz: 'Yordamçi faqat insonga berilgan ruxsat doirasida işlaydi',
    ru: 'Ассистенты работают с правами человека',
  },
  'An assistant can only reach what the person who started it can reach, and nothing more.': {
    uz: 'Yordamçini kim işga tuşirgan bólsa, u faqat şu odamga oçiq narsalarni kóra oladi, undan ortiǵini emas.',
    ru: 'Ассистенту доступно только то, что доступно запустившему его человеку, — и ничего больше.',
  },
  'Consequential actions wait for a named person, and every decision is kept on record.': {
    uz: 'Muhim amalni tasdiqlaydigan odam aniq va har bir qaror tarixda saqlanadi.',
    ru: 'Важные действия ждут конкретного человека, и каждое решение фиксируется.',
  },
  'Your rules decide what reaches a model': {
    uz: 'AI modeliga nima berilişini ózingiz belgilaysiz',
    ru: 'Ваши правила решают, что попадёт в модель',
  },
  'Mark how sensitive each source is. Ensemus applies your rules before anything is sent, and holds back secrets.':
    {
      uz: 'Har bir manbaning maxfiylik darajasini belgilang. Ensemus biror narsa yuborişdan oldin qoidalaringizni tekşiradi, parol va kalit kabi maxfiy ma’lumotlarni esa yubormaydi.',
      ru: 'Отметьте, насколько чувствителен каждый источник. Ensemus применяет ваши правила до отправки и не пропускает секреты.',
    },
  'Your content stays private': {
    uz: 'Ma’lumotlaringiz begonaga kórinmaydi',
    ru: 'Ваш контент остаётся закрытым',
  },
  'Ensemus support has no role or tool that can open your organization’s work, files or connections.':
    {
      uz: 'Ensemus yordam xizmatida taşkilotingizning vazifalari, fayllari yoki ulanişlarini oça oladigan rol ham, vosita ham yóq.',
      ru: 'Ни одна роль или инструмент поддержки Ensemus не может открыть работу, файлы или подключения вашей организации.',
    },
  'Run it yourself': { uz: 'Óz serverlaringizda', ru: 'Запускайте сами' },
  'Ensemus Sovereign runs on infrastructure you control, independently of Ensemus.': {
    uz: 'Ensemus Sovereign ózingiz boşqaradigan serverlarda, Ensemus’ga boǵliq bólmay işlaydi.',
    ru: 'Ensemus Sovereign работает на инфраструктуре, которой управляете вы, независимо от Ensemus.',
  },
  'Found something we should know about?': {
    uz: 'Xavfsizlikka oid muammo topdingizmi?',
    ru: 'Нашли то, о чём нам стоит знать?',
  },
  'Tell us, and we will look into it.': {
    uz: 'Bizga yozing, biz órganib çiqamiz.',
    ru: 'Расскажите нам, и мы разберёмся.',
  },

  // About.
  'Why we are building Ensemus, and who we are.': {
    uz: 'Nega Ensemus’ni yaratyapmiz va biz kimmiz.',
    ru: 'Почему мы создаём Ensemus и кто мы.',
  },
  'We build AI that answers to people': {
    uz: 'Biz odamlar nazoratida işlaydigan AI yaratamiz',
    ru: 'Мы создаём ИИ, подотчётный людям',
  },
  'Companies want the speed of AI assistants without handing them the keys.': {
    uz: 'Kompaniyalarga AI yordamçilarning tezligi kerak, lekin heç kim butun boşqaruvni ularga topşirib qóyişni istamaydi.',
    ru: 'Компании хотят скорости ИИ-ассистентов, не отдавая им ключи.',
  },
  'We are building Ensemus so they never have to choose.': {
    uz: 'Ensemus’ni şu ikkisidan birini tanlaşga tóǵri kelmasin deb yaratyapmiz.',
    ru: 'Мы создаём Ensemus, чтобы им не приходилось выбирать.',
  },
  'What we believe': { uz: 'Biz nimaga işonamiz', ru: 'Во что мы верим' },
  'Four ideas behind everything we build': {
    uz: 'Işimizning asosidagi tórt ǵoya',
    ru: 'Четыре идеи, на которых строится всё, что мы делаем',
  },
  'Someone is always answerable': {
    uz: 'Har doim javobgar odam bor',
    ru: 'Всегда есть ответственный',
  },
  'Every task has an owner. An assistant works with a person’s access, never its own.': {
    uz: 'Har bir vazifaning mas’uli bor. Yordamçining óz ruxsati bólmaydi, u faqat insonga berilgan ruxsat bilan işlaydi.',
    ru: 'У каждой задачи есть владелец. Ассистент работает с правами человека, а не со своими.',
  },
  'People decide what matters': {
    uz: 'Muhim masalani odamlar hal qiladi',
    ru: 'Важное решают люди',
  },
  'Anything consequential waits for a person, who sees exactly what they are approving.': {
    uz: 'Har qanday muhim amal insonning qarorini kutadi. U aynan nimani tasdiqlayotganini kóradi.',
    ru: 'Всё важное ждёт человека, который видит, что именно он одобряет.',
  },
  'Your data is yours': { uz: 'Ma’lumotlaringiz ózingizniki', ru: 'Ваши данные принадлежат вам' },
  'Each organization is kept apart, its rules decide what a model may see, and it can run Ensemus itself.':
    {
      uz: 'Har bir taşkilot alohida saqlanadi va AI modeli nimani kórişini ózi belgilaydi. Xohlasa, Ensemus’ni óz serverlarida yuritadi.',
      ru: 'Каждая организация отделена, её правила решают, что может видеть модель, и она может запускать Ensemus сама.',
    },
  'The team': { uz: 'Jamoamiz', ru: 'Команда' },
  'Founded by': { uz: 'Asosçilar', ru: 'Основатели' },
  'Co-founder': { uz: 'Hammuassis', ru: 'Сооснователь' },
  'Ensemus is where a company gives work to AI assistants and always knows which person is responsible for it.':
    {
      uz: 'Ensemus’da kompaniya işni AI yordamçilarga topşiradi va har bir işga kim javobgar ekanini doim biladi.',
      ru: 'В Ensemus компания поручает работу ИИ-ассистентам и всегда знает, кто из людей за неё отвечает.',
    },
  'AI can already draft the proposal, read the contract and prepare the report. The difficulty starts when it does so inside a company. Who asked for this? What was it allowed to read? Who agreed to send it?':
    {
      uz: 'AI bugun tijorat taklifini yoza oladi, şartnomani óqiydi, hisobot tayyorlaydi. Qiyinçilik bu iş kompaniya içida qilinganda boşlanadi. Buni kim sóradi? AI nimani óqişi mumkin edi? Yuborişga kim rozi bóldi?',
      ru: 'ИИ уже умеет набросать предложение, прочитать договор и подготовить отчёт. Трудности начинаются, когда он делает это внутри компании. Кто об этом попросил? Что ему разрешили читать? Кто согласился это отправить?',
    },
  'Good companies settled those questions for people long ago. Work has an owner, access follows the job, and someone signs before anything important goes out.':
    {
      uz: 'Yaxşi kompaniyalar xodimlar bóyiça bu savollarni allaqaçon hal qilgan. Har bir işning mas’uli bor, ruxsat lavozimga qarab beriladi, muhim hujjat esa imzosiz taşqariga çiqmaydi.',
      ru: 'Хорошие компании давно решили эти вопросы для людей. У работы есть владелец, доступ зависит от обязанностей, а всё важное уходит только после чьей-то подписи.',
    },
  'We built Ensemus so that assistants work by the same rules.': {
    uz: 'Biz Ensemus’ni yordamçilar ham şu tartibda işlaşi uçun yaratdik.',
    ru: 'Мы создали Ensemus, чтобы ассистенты работали по тем же правилам.',
  },
  'An example': { uz: 'Misol', ru: 'Пример' },
  'One piece of work, from start to finish': {
    uz: 'Bitta vazifa: boşidan oxirigaça',
    ru: 'Одна работа от начала до конца',
  },
  'Aziza owns the work': { uz: 'Vazifaga Aziza mas’ul', ru: 'Владелец работы — Азиза' },
  'It carries her name, and she adds the people she needs.': {
    uz: 'Vazifa uning nomida turadi, kerakli odamlarni ózi qóşadi.',
    ru: 'Работа записана на её имя, и она добавляет нужных людей.',
  },
  'She asks an assistant for a draft': {
    uz: 'U yordamçidan qoralama sóraydi',
    ru: 'Она просит ассистента сделать черновик',
  },
  'It can open what Aziza can open. Everything else in the company stays closed to it.': {
    uz: 'Yordamçi Azizaga oçiq narsalarnigina oça oladi. Kompaniyadagi boşqa hamma narsa unga yopiq.',
    ru: 'Ассистент может открыть то же, что и Азиза. Всё остальное в компании для него закрыто.',
  },
  'A colleague approves the email': {
    uz: 'Hamkasbi xatni tasdiqlaydi',
    ru: 'Коллега одобряет письмо',
  },
  'They read the exact words and the exact addresses. Nothing is sent until they agree.': {
    uz: 'U xatning tóliq matni va kimlarga ketişini kóradi. Rozi bólmagunça heç narsa yuborilmaydi.',
    ru: 'Коллега видит точный текст и точные адреса. Пока согласия нет, ничего не отправляется.',
  },
  'The record stays with the work': {
    uz: 'Tarix vazifaning ózida qoladi',
    ru: 'Записи остаются вместе с работой',
  },
  'Anyone who can see the work can look back and find out what was done and who approved it.': {
    uz: 'Vazifani kóra oladigan har bir odam nima qilingani va kim tasdiqlaganini keyin ham bilib oladi.',
    ru: 'Любой, кто видит эту работу, может вернуться к ней и узнать, что было сделано и кто это одобрил.',
  },
  'How assistants work': { uz: 'Yordamçilar qanday işlaydi', ru: 'Как работают ассистенты' },
  'How approvals work': { uz: 'Tasdiqlaş qanday işlaydi', ru: 'Как работают одобрения' },
  'What a model may see': { uz: 'AI modeli nimani kórişi mumkin', ru: 'Что может видеть модель' },
  'Leaving should be easy': { uz: 'Ketiş ham oson bólişi kerak', ru: 'Уйти должно быть просто' },
  'An owner can ask for an encrypted copy of the organization’s work, files and decisions. Only a key you hold can open it.':
    {
      uz: 'Taşkilot egasi vazifalar, fayllar va qarorlarning şifrlangan nusxasini sóraşi mumkin. Uni faqat ózingizdagi kalit oça oladi.',
      ru: 'Владелец может запросить зашифрованную копию работы, файлов и решений организации. Открыть её можно только ключом, который есть у вас.',
    },
  'How an export works': { uz: 'Eksport qanday işlaydi', ru: 'Как работает выгрузка' },
  'Where we draw the line': { uz: 'Biz ótmaydigan çegara', ru: 'Где мы проводим черту' },
  'What Ensemus will not do': {
    uz: 'Ensemus nimalarni qilmaydi',
    ru: 'Чего Ensemus не будет делать',
  },
  'Score your people': { uz: 'Xodimlaringizga baho qóymaydi', ru: 'Оценивать ваших людей' },
  'Company Pulse points out work that is late or stuck. It does not rate or compare the people doing it.':
    {
      uz: '“Kompaniya holati” keçikkan yoki tóxtab qolgan vazifalarni kórsatadi. Uni bajarayotgan odamlarni baholamaydi va bir-biriga soliştirmaydi.',
      ru: '«Пульс компании» показывает работу, которая опаздывает или застряла. Людей, которые её делают, он не оценивает и не сравнивает.',
    },
  'Hand an assistant the whole company': {
    uz: 'Yordamçiga butun kompaniyani oçib bermaydi',
    ru: 'Открывать ассистенту всю компанию',
  },
  'An assistant is limited to what the person it works for can open, and it never reads the comments colleagues leave each other.':
    {
      uz: 'Yordamçi kim uçun işlasa, faqat şu odamga oçiq narsalarni kóradi. Hamkasblarning bir-biriga yozgan izohlarini heç qaçon óqimaydi.',
      ru: 'Ассистент ограничен тем, что может открыть человек, для которого он работает, и никогда не читает комментарии, которые коллеги оставляют друг другу.',
    },
  'Send your work to a model you have not allowed': {
    uz: 'Siz ruxsat bermagan AI modeliga heç narsa yubormaydi',
    ru: 'Отправлять вашу работу модели, которую вы не разрешили',
  },
  'Your rules are checked before anything leaves. If they do not allow it, it stays where it is.': {
    uz: 'Biror narsa taşqariga çiqişidan oldin qoidalaringiz tekşiriladi. Qoida ruxsat bermasa, ma’lumot joyida qoladi.',
    ru: 'Ваши правила проверяются до того, как что-либо уйдёт наружу. Если они этого не разрешают, данные остаются на месте.',
  },
  'Written for everyone in the company': {
    uz: 'Hammaga tuşunarli tilda',
    ru: 'Написано для всех в компании',
  },
  'A person can only approve what they understand. So our menus and guides are in plain English, Uzbek and Russian.':
    {
      uz: 'Odam tuşunmagan narsasini tasdiqlay olmaydi. Şuning uçun menyu va qóllanmalarimiz sodda ingliz, ózbek va rus tillarida.',
      ru: 'Одобрить можно только то, что понимаешь. Поэтому наши меню и руководства написаны простым языком: на английском, узбекском и русском.',
    },
  'We build Ensemus, and we answer for it.': {
    uz: 'Ensemus’ni biz yaratamiz va unga ózimiz javob beramiz.',
    ru: 'Мы создаём Ensemus и отвечаем за него.',
  },
  'See what we are building': {
    uz: 'Nima yaratayotganimizni kóring',
    ru: 'Посмотрите, что мы создаём',
  },
  'Explore the product': { uz: 'Mahsulot bilan tanişing', ru: 'Познакомьтесь с продуктом' },

  // Contact.
  'How to reach the Ensemus team.': {
    uz: 'Ensemus jamoasi bilan qanday boǵlaniş mumkin.',
    ru: 'Как связаться с командой Ensemus.',
  },
  'The quickest way to reach the right person depends on where you are with Ensemus.': {
    uz: 'Kimga murojaat qiliş Ensemus’dan hozir qanday foydalanayotganingizga boǵliq.',
    ru: 'Самый быстрый способ связаться с нужным человеком зависит от того, на каком вы этапе с Ensemus.',
  },
  'Write to us': { uz: 'Bizga yozing', ru: 'Напишите нам' },
  'Ask about running Ensemus yourself, prices, or anything these pages do not answer.': {
    uz: 'Ensemus’ni óz serverlaringizda yuritiş, narxlar yoki bu sahifalarda javobi yóq boşqa savollar bóyiça yozing.',
    ru: 'Спросите о запуске Ensemus у себя, о ценах или о том, на что здесь нет ответа.',
  },
  'Your organization uses Ensemus': {
    uz: 'Taşkilotingiz Ensemus’dan foydalanadi',
    ru: 'Ваша организация пользуется Ensemus',
  },
  'For access, roles and invitations, ask an owner or admin of your organization. For anything else, open a ticket under Account and support in Ensemus, or write to the contact named in your agreement.':
    {
      uz: 'Kiriş, rollar va takliflar bóyiça taşkilotingiz egasi yoki administratoriga murojaat qiling. Boşqa masalalarda Ensemus’ning “Hisob va yordam” bólimida murojaat yarating yoki şartnomangizda kórsatilgan mas’ul şaxsga yozing.',
      ru: 'По вопросам доступа, ролей и приглашений обращайтесь к владельцу или администратору вашей организации. По остальным вопросам создайте обращение в Ensemus, в разделе аккаунта и поддержки, или напишите контакту, указанному в вашем договоре.',
    },
  'You want to try it': { uz: 'Ensemus’ni sinab kóriş', ru: 'Хотите попробовать' },
  'Explore Ensemus on an example company before you add your own.': {
    uz: 'Óz kompaniyangizni qóşişdan oldin Ensemus’ni namunaviy kompaniyada kórib çiqing.',
    ru: 'Изучите Ensemus на демонстрационной компании, прежде чем добавлять свою.',
  },
  'Create an account': { uz: 'Hisob yaratiş', ru: 'Создать аккаунт' },
  'A security concern': { uz: 'Xavfsizlikka oid muammo', ru: 'Вопрос безопасности' },
  'Tell us safely, and find out what happens after you do.': {
    uz: 'Muammo haqida xavfsiz yól bilan xabar bering va keyin nima bólişini bilib oling.',
    ru: 'Сообщите нам безопасно и узнайте, что будет дальше.',
  },

  // Careers.
  'Working at Ensemus.': { uz: 'Ensemus’da işlaş.', ru: 'Работа в Ensemus.' },
  'No open roles right now': {
    uz: 'Hozirça oçiq vakansiyalar yóq',
    ru: 'Сейчас открытых вакансий нет',
  },
  'We are a small team. When we hire, the roles will be listed here.': {
    uz: 'Biz kiçik jamoamiz. Xodim qidirganimizda vakansiyalar şu yerda e’lon qilinadi.',
    ru: 'Мы небольшая команда. Когда будем нанимать, вакансии появятся здесь.',
  },
  'How we work': { uz: 'Qanday işlaymiz', ru: 'Как мы работаем' },
  'What matters to us': { uz: 'Biz uçun nima muhim', ru: 'Что для нас важно' },
  'Plain words': { uz: 'Oddiy sózlar', ru: 'Простые слова' },
  'We write for the people who use what we build, not for other engineers.': {
    uz: 'Biz boşqa dasturçilar uçun emas, mahsulotimizdan foydalanadigan odamlar uçun yozamiz.',
    ru: 'Мы пишем для людей, которые пользуются тем, что мы делаем, а не для других инженеров.',
  },
  'Careful with data': { uz: 'Ma’lumotlarga ehtiyot bólamiz', ru: 'Бережно к данным' },
  'Other people’s data is a responsibility, and we treat it as one.': {
    uz: 'Birovning ma’lumoti katta mas’uliyat. Biz unga şunday qaraymiz.',
    ru: 'Чужие данные — это ответственность, и мы так к ним и относимся.',
  },
  'Honest software': { uz: 'Halol dastur', ru: 'Честный софт' },
  'What we build does what it says, and says what it does.': {
    uz: 'Dasturimiz nima desa, şuni qiladi va nima qilganini oçiq aytadi.',
    ru: 'То, что мы делаем, делает то, что обещает, и говорит о том, что делает.',
  },

  // What's new.
  'What we have shipped, newest first.': {
    uz: 'Nimalar qóşdik, eng yangilari yuqorida.',
    ru: 'Что мы выпустили, сначала новое.',
  },
  'What we have shipped': { uz: 'Ensemus’ga nimalar qóşdik', ru: 'Что мы выпустили' },
  'New in Ensemus, newest first.': {
    uz: 'Ensemus’dagi yangiliklar, eng yangilari yuqorida.',
    ru: 'Новое в Ensemus, сначала самое свежее.',
  },
  'Talk to your assistants': {
    uz: 'Yordamçilaringiz bilan suhbatlaşing',
    ru: 'Говорите со своими ассистентами',
  },
  'Ask an assistant for what you need on any piece of work, in your own words, and keep the conversation going.':
    {
      uz: 'Istalgan vazifada yordamçidan kerakli narsani óz sózlaringiz bilan sórang va suhbatni davom ettiring.',
      ru: 'Просите ассистента о нужном по любой работе своими словами и продолжайте разговор.',
    },
  'See each assistant’s track record: what it did, what people turned down, and what it cost.': {
    uz: 'Har bir yordamçining iş tarixini kóring: nima qilgan, odamlar nimani rad etgan va qança xarajat ketgan.',
    ru: 'Смотрите послужной список каждого ассистента: что он сделал, что люди отклонили и сколько это стоило.',
  },
  'A monthly report of what your assistants did.': {
    uz: 'Yordamçilaringiz nima qilgani haqida oylik hisobot.',
    ru: 'Ежемесячный отчёт о том, что сделали ваши ассистенты.',
  },
  'Repeating work that creates itself on its dates, and can hand each one to an assistant.': {
    uz: 'Takrorlanuvçi vazifalar belgilangan kunlarda ózi yaratiladi. Har birini yordamçiga topşiriş mumkin.',
    ru: 'Повторяющаяся работа, которая создаётся сама в свои даты и может передаваться ассистенту.',
  },
  'Describe a workflow in plain words to start building it.': {
    uz: 'Jarayon yaratiş uçun nima kerakligini oddiy sózlar bilan yozing.',
    ru: 'Опишите процесс простыми словами, чтобы начать его создавать.',
  },
  'Save your filters, and change many pieces of work at once.': {
    uz: 'Filtrlarni saqlang va kóp vazifani birdan ózgartiring.',
    ru: 'Сохраняйте фильтры и меняйте много работ сразу.',
  },
  'Alerts through Telegram and on your phone.': {
    uz: 'Telegram’ga va telefoningizga bildirişnomalar.',
    ru: 'Оповещения в Telegram и на телефон.',
  },
  'Menus in Uzbek and Russian.': {
    uz: 'Ózbek va rus tillaridagi menyu.',
    ru: 'Меню на узбекском и русском.',
  },
  'One inbox for every decision': {
    uz: 'Barça qarorlar bitta róyxatda',
    ru: 'Один входящий ящик для всех решений',
  },
  'One inbox for every decision waiting on you.': {
    uz: 'Sizdan qaror kutayotgan hamma narsa bitta róyxatda.',
    ru: 'Один входящий ящик для всех решений, которые ждут вас.',
  },
  'Everything updates as it happens, without reloading.': {
    uz: 'Hammasi darhol yangilanadi, sahifani qayta yuklaş şart emas.',
    ru: 'Всё обновляется по мере событий, без перезагрузки.',
  },
  'See work as a list, a board or a calendar, and filter, sort and search it.': {
    uz: 'Vazifalarni róyxat, doska yoki taqvim kórinişida oçing, filtrlang, saralang va qidiring.',
    ru: 'Смотрите работу списком, доской или календарём, фильтруйте, сортируйте и ищите.',
  },
  'Comment on work with the people who can see it.': {
    uz: 'Vazifani kóra oladigan hamkasblar bilan izohlarda yozişing.',
    ru: 'Комментируйте работу вместе с теми, кто её видит.',
  },
  'A page of its own for every client, project, person and team.': {
    uz: 'Har bir mijoz, loyiha, xodim va jamoaga alohida sahifa.',
    ru: 'Отдельная страница для каждого клиента, проекта, человека и команды.',
  },
  'Home shows what is new since your last visit.': {
    uz: 'Oxirgi kirganingizdan beri nima yangilik bólgani boş sahifada kórinadi.',
    ru: 'Главная показывает, что нового с вашего прошлого визита.',
  },
  'An API to connect your clients, projects, people and teams to your own systems.': {
    uz: 'Mijozlar, loyihalar, xodimlar va jamoalarni óz tizimlaringizga ulaş uçun API.',
    ru: 'API для подключения клиентов, проектов, людей и команд к вашим системам.',
  },
  'Meetings and shared work': {
    uz: 'Uçraşuvlar va birgalikdagi iş',
    ru: 'Встречи и общая работа',
  },
  'Meeting notes become summaries and suggested work, with everyone’s consent.': {
    uz: 'Hamma rozi bólsa, uçraşuv qaydlaridan xulosa tuziladi va vazifalar taklif qilinadi.',
    ru: 'С согласия всех участников заметки со встреч превращаются в краткие итоги и предложенную работу.',
  },
  'Teach assistants your team’s way of working with skills you review first.': {
    uz: 'Yordamçilarga jamoangiz qanday işlaşini órgating. Har bir kónikmani avval ózingiz tekşirasiz.',
    ru: 'Учите ассистентов работать по-вашему с помощью навыков, которые вы сначала проверяете.',
  },
  'Share chosen work between workspaces.': {
    uz: 'Tanlangan vazifalarni boşqa taşkilotlar bilan ulaşing.',
    ru: 'Делитесь выбранной работой между рабочими пространствами.',
  },
  'Choose where your workspace’s data is kept, where there is more than one region.': {
    uz: 'Bir neçta mintaqa bólsa, taşkilotingiz ma’lumotlari qayerda saqlanişini tanlang.',
    ru: 'Выбирайте, где хранятся данные рабочего пространства, если доступно несколько регионов.',
  },
  'Easier to get around on a phone.': {
    uz: 'Telefonda foydalaniş osonlaşdi.',
    ru: 'Удобнее пользоваться с телефона.',
  },
  'Invitations and connections': { uz: 'Takliflar va ulanişlar', ru: 'Приглашения и подключения' },
  'Invite coworkers with a private link.': {
    uz: 'Hamkasblaringizni şaxsiy havola bilan taklif qiling.',
    ru: 'Приглашайте коллег по личной ссылке.',
  },
  'Connect the business tools you already use.': {
    uz: 'Kompaniyangiz foydalanayotgan dasturlarni ulang.',
    ru: 'Подключайте рабочие инструменты, которыми уже пользуетесь.',
  },
  'A fresh, compact design.': { uz: 'Yangi, ixçam kóriniş.', ru: 'Свежий компактный дизайн.' },
  'Marketing: plan campaigns and check every claim before anything goes out.': {
    uz: 'Marketing: kampaniyalarni rejalaştiring va har bir da’voni taşqariga çiqişidan oldin tekşiring.',
    ru: 'Маркетинг: планируйте кампании и проверяйте каждое утверждение до публикации.',
  },
  'HR: keep HR records private, and welcome new people with an onboarding checklist.': {
    uz: 'HR: kadrlar hujjatlarini maxfiy saqlang, yangi xodimlarni esa tayyor vazifalar róyxati bilan kutib oling.',
    ru: 'HR: храните кадровые записи в тайне и встречайте новичков чек-листом адаптации.',
  },
  'Add a pack after a review, and remove it without losing anything.': {
    uz: 'Tayyor yeçimni kórib çiqib qóşing. Olib taşlasangiz, heç narsa yóqolmaydi.',
    ru: 'Добавляйте пакет после проверки и удаляйте без потерь.',
  },
  'More models, and documents': {
    uz: 'Yangi modellar va hujjatlar',
    ru: 'Больше моделей и документы',
  },
  'More AI providers to choose from, including Gemini, Azure OpenAI and Amazon Bedrock.': {
    uz: 'AI provayderlari tanlovi kengaydi: Gemini, Azure OpenAI, Amazon Bedrock va boşqalar.',
    ru: 'Больше ИИ-провайдеров на выбор, включая Gemini, Azure OpenAI и Amazon Bedrock.',
  },
  'Assistants can read PDF and Office documents. Files can be checked for malware first.': {
    uz: 'Yordamçilar PDF va Office hujjatlarini óqiy oladi. Fayllarni avval virusga tekşiriş mumkin.',
    ru: 'Ассистенты читают PDF и документы Office. Файлы можно сначала проверять на вредоносное ПО.',
  },
  'Every assistant is tested before it is published.': {
    uz: 'Har bir yordamçi e’lon qilişdan oldin sinovdan ótadi.',
    ru: 'Каждый ассистент проходит проверку перед публикацией.',
  },
  'Backups can run on a schedule.': {
    uz: 'Zaxira nusxalar jadval bóyiça olinişi mumkin.',
    ru: 'Резервное копирование можно запускать по расписанию.',
  },

  // Privacy and terms.
  'On this page': { uz: 'Şu sahifada', ru: 'На этой странице' },
  'If a translation differs from the English text, the English text applies.': {
    uz: 'Tarjima inglizça matndan farq qilsa, inglizça matn amal qiladi.',
    ru: 'Если перевод расходится с английским текстом, действует английский текст.',
  },
  'How Ensemus handles personal data, in plain words.': {
    uz: 'Ensemus şaxsiy ma’lumotlar bilan qanday işlaydi: oddiy sózlar bilan.',
    ru: 'Как Ensemus обращается с персональными данными — простыми словами.',
  },
  'Privacy, in plain words': {
    uz: 'Maxfiylik haqida oddiy sózlar bilan',
    ru: 'Конфиденциальность простыми словами',
  },
  'What we collect, why, and what stays yours.': {
    uz: 'Nimani yiǵamiz, nega kerak va nima ózingizniki bólib qoladi.',
    ru: 'Что мы собираем, зачем и что остаётся вашим.',
  },
  'This website': { uz: 'Bu sayt', ru: 'Этот сайт' },
  'This website loads nothing from other companies: no analytics, no advertising and no fonts from elsewhere. It remembers your light or dark choice and your language in your own browser.':
    {
      uz: 'Bu sayt boşqa kompaniyalardan heç narsa yuklamaydi: analitika ham, reklama ham, taşqi şriftlar ham yóq. Tanlagan tilingiz va yoruǵ yoki qoronǵi rejim óz brauzeringizda saqlanadi.',
      ru: 'Этот сайт ничего не загружает от других компаний: никакой аналитики, рекламы и сторонних шрифтов. Он запоминает выбор светлой или тёмной темы и язык в вашем браузере.',
    },
  'Your account': { uz: 'Hisobingiz', ru: 'Ваш аккаунт' },
  'To create an account we need your name, your email address and a password. Signing in sets a cookie that keeps you signed in. We never store your password itself, only a form of it that cannot be turned back.':
    {
      uz: 'Hisob yaratiş uçun ismingiz, elektron poçta manzilingiz va parol kerak. Kirganingizda cookie órnatiladi, şunda har safar qayta kirmaysiz. Parolingizning ózini heç qaçon saqlamaymiz, faqat uning qayta tiklab bólmaydigan şaklini saqlaymiz.',
      ru: 'Чтобы создать аккаунт, нам нужны ваше имя, адрес электронной почты и пароль. При входе устанавливается cookie, который сохраняет вход. Мы никогда не храним сам пароль — только его форму, которую нельзя обратить.',
    },
  'Your organization’s data': { uz: 'Taşkilotingiz ma’lumotlari', ru: 'Данные вашей организации' },
  'What your organization puts into Ensemus stays its own. Each organization is kept apart from every other, and only the people your organization allows can see its work.':
    {
      uz: 'Taşkilotingiz Ensemus’ga kiritgan ma’lumotlar óziniki bólib qoladi. Har bir taşkilot boşqalardan alohida saqlanadi, vazifalarini faqat taşkilotingiz ruxsat bergan odamlar kóradi.',
      ru: 'То, что ваша организация вносит в Ensemus, остаётся её собственностью. Каждая организация отделена от других, и её работу видят только люди, которым она это разрешила.',
    },
  'On Ensemus Cloud, we run the service and store your organization’s data.': {
    uz: 'Ensemus Cloud: xizmatni biz yuritamiz va taşkilotingiz ma’lumotlarini biz saqlaymiz.',
    ru: 'В Ensemus Cloud мы обеспечиваем работу сервиса и храним данные вашей организации.',
  },
  'With your own models, we run the service and you choose the AI providers.': {
    uz: 'Óz AI modellaringiz: xizmatni biz yuritamiz, AI provayderlarini siz tanlaysiz.',
    ru: 'Со своими моделями сервис обеспечиваем мы, а ИИ-провайдеров выбираете вы.',
  },
  'With Ensemus Sovereign, your organization runs everything itself.': {
    uz: 'Ensemus Sovereign: hammasini taşkilotingizning ózi yuritadi.',
    ru: 'С Ensemus Sovereign ваша организация управляет всем сама.',
  },
  'AI models': { uz: 'AI modellari', ru: 'ИИ-модели' },
  'AI features use models approved for your organization. Your organization’s rules decide what those models may receive.':
    {
      uz: 'AI imkoniyatlari taşkilotingiz uçun ruxsat etilgan modellar bilan işlaydi. Ularga nimani beriş mumkinligini taşkilotingiz qoidalari belgilaydi.',
      ru: 'Функции ИИ используют модели, одобренные для вашей организации. Правила вашей организации решают, что эти модели могут получать.',
    },
  Questions: { uz: 'Savollar', ru: 'Вопросы' },
  'How to reach us': { uz: 'Biz bilan boǵlaniş', ru: 'Как с нами связаться' },
  'The terms for using Ensemus, in plain words.': {
    uz: 'Ensemus’dan foydalaniş şartlari: oddiy sózlar bilan.',
    ru: 'Условия использования Ensemus — простыми словами.',
  },
  'Terms, in plain words': { uz: 'Şartlar oddiy sózlar bilan', ru: 'Условия простыми словами' },
  'What you can expect from us, and what we ask of you.': {
    uz: 'Bizdan nima kutişingiz mumkin va biz sizdan nimani sóraymiz.',
    ru: 'Чего ждать от нас и о чём мы просим вас.',
  },
  'The service': { uz: 'Xizmat', ru: 'Сервис' },
  'Ensemus is in early access and keeps improving, so features may change as we build.': {
    uz: 'Ensemus hozir dastlabki bosqiçda va doim yaxşilanib boradi, şuning uçun imkoniyatlari ózgarişi mumkin.',
    ru: 'Ensemus находится в раннем доступе и постоянно улучшается, поэтому возможности могут меняться.',
  },
  'The docs describe how each part works.': {
    uz: 'Har bir qism qanday işlaşi qóllanmalarda yozilgan.',
    ru: 'Как работает каждая часть, описано в документации.',
  },
  'Your data': { uz: 'Ma’lumotlaringiz', ru: 'Ваши данные' },
  'Your organization’s data stays yours. We use it to run the service for you, and for nothing else.':
    {
      uz: 'Taşkilotingiz ma’lumotlari ózingizniki bólib qoladi. Biz ulardan faqat sizga xizmat kórsatiş uçun foydalanamiz, boşqa heç narsa uçun emas.',
      ru: 'Данные вашей организации остаются вашими. Мы используем их только для работы сервиса для вас и ни для чего другого.',
    },
  'Using assistants': { uz: 'Yordamçilardan foydalaniş', ru: 'Работа с ассистентами' },
  'Assistants can be wrong. Review what they produce before you rely on it. Consequential actions wait for a person’s approval, so a person stays responsible for them.':
    {
      uz: 'Yordamçilar xato qilişi mumkin. Ular tayyorlagan narsaga tayanişdan oldin uni tekşiring. Muhim amallar inson tasdiǵisiz bajarilmaydi, şuning uçun ularga inson javobgar bólib qoladi.',
      ru: 'Ассистенты могут ошибаться. Проверяйте результат, прежде чем на него полагаться. Важные действия ждут одобрения человека, поэтому ответственность за них остаётся за человеком.',
    },
  'Fair use': { uz: 'Halol foydalaniş', ru: 'Добросовестное использование' },
  'Do not use Ensemus to break the law, to harm others, or to get around its security.': {
    uz: 'Ensemus’dan qonunni buziş, boşqalarga zarar yetkaziş yoki uning himoyasini çetlab ótiş uçun foydalanmang.',
    ru: 'Не используйте Ensemus, чтобы нарушать закон, вредить другим или обходить его защиту.',
  },

  // Docs.
  'Guides to every part of Ensemus, from your first sign-in to your first approved run.': {
    uz: 'Ensemus’ning har bir qismi bóyiça qóllanmalar: birinçi marta kirişdan yordamçining tasdiqlangan birinçi işigaça.',
    ru: 'Руководства по каждой части Ensemus — от первого входа до первого одобренного запуска.',
  },
  'Learn Ensemus': { uz: 'Ensemus bilan tanişing', ru: 'Изучите Ensemus' },
  Sections: { uz: 'Bólimlar', ru: 'Разделы' },
  'Start here': { uz: 'Şundan boşlang', ru: 'Начните здесь' },
  'Browse by topic': { uz: 'Mavzular bóyiça', ru: 'По темам' },
  'Your organization': { uz: 'Taşkilotingiz', ru: 'Ваша организация' },
  'Set up your organization, invite people and find your way around.': {
    uz: 'Taşkilotingizni sozlang, xodimlarni taklif qiling va tizim bilan tanişing.',
    ru: 'Настройте организацию, пригласите людей и освойтесь.',
  },
  'Plan work, give it owners, and decide what goes ahead.': {
    uz: 'Vazifalarni rejalaştiring, mas’ul tayinlang va nima davom etişini hal qiling.',
    ru: 'Планируйте работу, назначайте владельцев и решайте, что идёт дальше.',
  },
  'Bring in the tools your company already uses.': {
    uz: 'Kompaniyangiz foydalanayotgan dasturlarni ulang.',
    ru: 'Подключите инструменты, которыми уже пользуется ваша компания.',
  },
  'Find anything you are allowed to see.': {
    uz: 'Sizga oçiq bólgan hamma narsani toping.',
    ru: 'Находите всё, что вам разрешено видеть.',
  },
  'Build, run and review the assistants that help your team.': {
    uz: 'Jamoangizga yordam beradigan yordamçilarni yarating, işga tuşiring va işini tekşiring.',
    ru: 'Создавайте, запускайте и проверяйте ассистентов, которые помогают вашей команде.',
  },
  'Sign-in, language, support and accessibility.': {
    uz: 'Kiriş, til, yordam va imkoniyati çeklanganlar uçun qulaylik.',
    ru: 'Вход, язык, поддержка и доступность.',
  },
  'Create your organization and take your first steps.': {
    uz: 'Taşkilotingizni yarating va ilk qadamlarni qóying.',
    ru: 'Создайте организацию и сделайте первые шаги.',
  },
  'Tell an assistant what you need, in your own words.': {
    uz: 'Yordamçiga nima kerakligini óz sózlaringiz bilan yozing.',
    ru: 'Скажите ассистенту своими словами, что вам нужно.',
  },
  'Decide what goes ahead, with everything in front of you.': {
    uz: 'Barça ma’lumotni kórib turib, nima davom etişini hal qiling.',
    ru: 'Решайте, что идёт дальше, видя всё перед собой.',
  },
  Breadcrumb: { uz: 'Sahifa yóli', ru: 'Навигационная цепочка' },
  'All guides': { uz: 'Barça qóllanmalar', ru: 'Все руководства' },
  'More guides': { uz: 'Boşqa qóllanmalar', ru: 'Другие руководства' },
  Previous: { uz: 'Oldingi', ru: 'Назад' },
  Next: { uz: 'Keyingi', ru: 'Далее' },
  'Not found': { uz: 'Topilmadi', ru: 'Не найдено' },

  // Not found, and the error page.
  'Page not found': { uz: 'Sahifa topilmadi', ru: 'Страница не найдена' },
  'This page does not exist, or you do not have access to it.': {
    uz: 'Bunday sahifa yóq yoki uni kórişga ruxsatingiz yóq.',
    ru: 'Такой страницы нет, или у вас нет к ней доступа.',
  },
  'If someone sent you this link, check that it is complete, or ask them to share it with you again.':
    {
      uz: 'Havolani kimdir yuborgan bólsa, tóliq kóçirilganini tekşiring yoki qayta yuborişini sórang.',
      ru: 'Если ссылку вам прислали, проверьте, что она скопирована целиком, или попросите прислать её ещё раз.',
    },
  'Go to your home page': { uz: 'Boş sahifaga ótiş', ru: 'Перейти на главную' },
  'Something interrupted this page': {
    uz: 'Sahifa oçilmay qoldi',
    ru: 'Страница не открылась',
  },
  'Something went wrong': { uz: 'Xatolik yuz berdi', ru: 'Что-то пошло не так' },
  'This page could not be shown. Nothing you saved has been lost.': {
    uz: 'Sahifani kórsatib bólmadi. Saqlagan ma’lumotlaringiz joyida.',
    ru: 'Не удалось показать страницу. Всё, что вы сохранили, на месте.',
  },
  'Try again in a moment, or start again from your home page.': {
    uz: 'Birozdan keyin qayta urinib kóring yoki boş sahifaga óting.',
    ru: 'Попробуйте ещё раз чуть позже или перейдите на главную.',
  },
  'Try again': { uz: 'Qayta uriniş', ru: 'Повторить' },
  'Switch to light theme': { uz: 'Yoruǵ rejimga ótiş', ru: 'Включить светлую тему' },
  'Switch to dark theme': { uz: 'Qoronǵi rejimga ótiş', ru: 'Включить тёмную тему' },
  'If this keeps happening': { uz: 'Xatolik takrorlansa', ru: 'Если ошибка повторяется' },
  'Give your administrator this reference, so they can find what went wrong:': {
    uz: 'Administratoringizga şu murojaat kodini bering, u sababini topa oladi:',
    ru: 'Сообщите администратору этот код обращения, чтобы он нашёл причину:',
  },
};

/** The translator for a language. English, and any phrase without a translation, comes back as written. */
export function siteTranslator(language: Language): SiteText {
  return (english, context) => {
    if (language === 'en') return english;
    const phrase = SITE_PHRASES[context ? `${context}:${english}` : english];
    return phrase ? phrase[language] : english;
  };
}

const MONTHS: Record<Language, readonly string[]> = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  uz: [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ],
  // Russian dates take the month in the genitive: “18 декабря 2026”.
  ru: [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ],
};

/** A date like 2026-12-18, written the way each language writes it. */
export function siteDate(iso: string, language: Language) {
  const [year, month, day] = iso.split('-').map(Number);
  const name = month ? MONTHS[language][month - 1] : undefined;
  if (!year || !day || !name) return iso;
  if (language === 'uz') return `${year}-yil ${day}-${name}`;
  return `${day} ${name} ${year}`;
}

/** "4 guides", counted the way each language counts. */
export function siteGuideCount(count: number, language: Language) {
  if (language === 'uz') return `${count} ta qóllanma`;
  if (language === 'ru') {
    const tens = count % 100;
    const ones = count % 10;
    const word =
      tens >= 11 && tens <= 14
        ? 'руководств'
        : ones === 1
          ? 'руководство'
          : ones >= 2 && ones <= 4
            ? 'руководства'
            : 'руководств';
    return `${count} ${word}`;
  }
  return count === 1 ? '1 guide' : `${count} guides`;
}

const plainPath = (value: string) =>
  value.length <= 600 &&
  /^\/(?![/\\])[A-Za-z0-9._~/-]*$/.test(value) &&
  !value.split('/').some((part) => /^\.+$/.test(part));

/**
 * Where to go back to after choosing a language: a path on this site, or home. Never another site. The one
 * thing kept from the address is `next`, where signing in leads, and only when it is on this site too.
 */
export function languageReturnPath(value: unknown): string {
  if (typeof value !== 'string') return '/';
  const at = value.indexOf('?');
  const path = at < 0 ? value : value.slice(0, at);
  if (!plainPath(path)) return '/';
  if (at < 0) return path;
  const asked = [...new URLSearchParams(value.slice(at + 1))];
  const [only] = asked;
  if (asked.length !== 1 || only?.[0] !== 'next') return '/';
  const [going = '', ...rest] = only[1].split('?');
  const safe = plainPath(going) && rest.every((part) => /^[\w.~=&%:/-]{0,600}$/.test(part));
  return safe ? `${path}?next=${encodeURIComponent(only[1])}` : path;
}

/** The short code shown on the language button. */
export function languageCode(language: Language) {
  return language.toUpperCase();
}
