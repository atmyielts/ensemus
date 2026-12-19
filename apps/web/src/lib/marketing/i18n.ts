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
  Legal: { uz: 'Huquqiy', ru: 'Правовая информация' },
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
      uz: 'Odamlaringiz bilan yonma-yon işlaydigan, nazorat ostidagi AI yordamçilar. Har bir vazifaning egasi bor, muhim amallar esa inson qaroriga qadar kutadi.',
      ru: 'Управляемые ИИ-ассистенты, которые работают рядом с вашими людьми. У каждой задачи есть владелец, а важные действия ждут решения человека.',
    },
  'AI assistants that work beside your people': {
    uz: 'Odamlaringiz bilan yonma-yon işlaydigan AI yordamçilar',
    ru: 'ИИ-ассистенты, которые работают рядом с вашими людьми',
  },
  'AI assistants that work beside your people.': {
    uz: 'Odamlaringiz bilan yonma-yon işlaydigan AI yordamçilar.',
    ru: 'ИИ-ассистенты, которые работают рядом с вашими людьми.',
  },
  'Every task has an owner, consequential actions wait for a person’s approval, and your organization’s data stays its own.':
    {
      uz: 'Har bir vazifaning mas’uli bor, muhim amallar inson tasdiǵini kutadi, taşkilotingiz ma’lumotlari esa faqat óziniki bólib qoladi.',
      ru: 'У каждой задачи есть ответственный, важные действия ждут согласования, а данные вашей организации остаются только вашими.',
    },

  // The landing page.
  'Run governed AI assistants beside your people. Every task has an owner, consequential actions wait for a person, and your data stays yours.':
    {
      uz: 'Nazorat ostidagi AI yordamçilarni odamlaringiz bilan yonma-yon işlating. Har bir vazifaning egasi bor, muhim amallar insonni kutadi, ma’lumotlaringiz esa sizniki bólib qoladi.',
      ru: 'Запускайте управляемых ИИ-ассистентов рядом с вашими людьми. У каждой задачи есть владелец, важные действия ждут человека, а данные остаются вашими.',
    },
  Owner: { uz: 'Egasi', ru: 'Владелец' },
  Approver: { uz: 'Tasdiqlovçi', ru: 'Утверждающий' },
  'Early access': { uz: 'Erta kiriş', ru: 'Ранний доступ' },
  '— Governed AI assistants': {
    uz: '— Nazorat ostidagi AI yordamçilar',
    ru: '— Управляемые ИИ-ассистенты',
  },
  'AI assistants that work': { uz: 'AI yordamçilar —', ru: 'ИИ-ассистенты, которые работают' },
  'beside your people': { uz: 'odamlaringiz bilan yonma-yon', ru: 'рядом с вашими людьми' },
  'Ensemus is where your company runs AI assistants next to the people it already trusts. Every task has an owner, consequential actions wait for a person’s approval, and your organization’s data stays its own.':
    {
      uz: 'Ensemus — kompaniyangiz AI yordamçilarni ózi işonadigan odamlar bilan birga işlatadigan joy. Har bir vazifaning egasi bor, muhim amallar inson tasdiǵini kutadi, taşkilotingiz ma’lumotlari esa faqat óziniki bólib qoladi.',
      ru: 'Ensemus — место, где ваша компания запускает ИИ-ассистентов рядом с людьми, которым уже доверяет. У каждой задачи есть владелец, важные действия ждут одобрения человека, а данные вашей организации остаются только вашими.',
    },
  'See how it works': { uz: 'Qanday işlaşini kóring', ru: 'Посмотреть, как это работает' },
  'What Ensemus does': { uz: 'Ensemus nima qiladi', ru: 'Что делает Ensemus' },
  'Every task has an owner': {
    uz: 'Har bir vazifaning egasi bor',
    ru: 'У каждой задачи есть владелец',
  },
  'Work belongs to a named person. An assistant works on it with that person’s access, and no more.':
    {
      uz: 'Iş aniq bir insonga tegişli. Yordamçi u ustida óşa insonning ruxsatlari bilan işlaydi, ortiq emas.',
      ru: 'Работа принадлежит конкретному человеку. Ассистент работает над ней с правами этого человека — и не более.',
    },
  'People approve what matters': {
    uz: 'Muhim qarorlarni odamlar tasdiqlaydi',
    ru: 'Важное утверждают люди',
  },
  'Consequential actions wait for a person’s approval. An approval is one named person’s decision on exactly what they were shown.':
    {
      uz: 'Muhim amallar inson tasdiǵini kutadi. Tasdiq — aniq bir insonning aynan óziga kórsatilgan narsa haqidagi qarori.',
      ru: 'Важные действия ждут одобрения человека. Одобрение — это решение конкретного человека именно о том, что ему показали.',
    },
  'Your data stays yours': {
    uz: 'Ma’lumotlaringiz ózingizniki',
    ru: 'Ваши данные остаются вашими',
  },
  'Each organization’s data is kept apart from every other’s, and your policy decides what any model may receive.':
    {
      uz: 'Har bir taşkilotning ma’lumotlari boşqalarnikidan alohida saqlanadi, qaysi model nimani olişi mumkinligini esa sizning qoidalaringiz belgilaydi.',
      ru: 'Данные каждой организации хранятся отдельно от других, а ваши правила решают, что может получить любая модель.',
    },
  'Why Ensemus': { uz: 'Nega Ensemus', ru: 'Почему Ensemus' },
  'Assistants you can hand real work to': {
    uz: 'Haqiqiy işni işonib topşirsa bóladigan yordamçilar',
    ru: 'Ассистенты, которым можно доверить настоящую работу',
  },
  'The work is still yours. Ensemus makes sure every assistant answers to a person, and that you can see what it did.':
    {
      uz: 'Iş baribir sizniki. Ensemus har bir yordamçi insonga hisob berişini va u nima qilganini kóra olişingizni ta’minlaydi.',
      ru: 'Работа по-прежнему ваша. Ensemus следит, чтобы каждый ассистент отвечал перед человеком и чтобы вы видели, что он сделал.',
    },
  'How it works': { uz: 'Qanday işlaydi', ru: 'Как это работает' },
  'From a request to a recorded result': {
    uz: 'Sórovdan qayd etilgan natijagaça',
    ru: 'От запроса до зафиксированного результата',
  },
  'The same steps every time, whoever or whatever does the work.': {
    uz: 'Işni kim yoki nima bajarişidan qat’i nazar, har safar bir xil qadamlar.',
    ru: 'Каждый раз одни и те же шаги — кто бы или что бы ни выполняло работу.',
  },
  'Someone owns the work': { uz: 'Işning egasi bor', ru: 'У работы есть владелец' },
  'A piece of work has an owner, a status, people who can see it, and its files.': {
    uz: 'Har bir işning egasi, holati, uni kóra oladigan odamlar va fayllari bor.',
    ru: 'У каждой работы есть владелец, статус, люди, которые её видят, и её файлы.',
  },
  'An assistant takes it on': { uz: 'Yordamçi işga kirişadi', ru: 'Ассистент берётся за дело' },
  'Start a published assistant, or tell one what you need in your own words. It runs with your access and within its limits and budget.':
    {
      uz: 'E’lon qilingan yordamçini işga tuşiring yoki unga nima kerakligini óz sózlaringiz bilan ayting. U sizning ruxsatlaringiz bilan, óz çeklovlari va byudjeti doirasida işlaydi.',
      ru: 'Запустите опубликованного ассистента или скажите своими словами, что нужно. Он работает с вашими правами, в пределах своих ограничений и бюджета.',
    },
  'A person approves': { uz: 'Inson tasdiqlaydi', ru: 'Человек утверждает' },
  'Anything consequential pauses until the person it is waiting on approves or turns it down.': {
    uz: 'Har qanday muhim amal u kutayotgan inson tasdiqlamagunça yoki rad etmagunça tóxtab turadi.',
    ru: 'Всё важное ждёт, пока нужный человек не одобрит или не отклонит это.',
  },
  'Everything is on record': { uz: 'Hammasi qayd etiladi', ru: 'Всё фиксируется' },
  'Each run shows its steps and what it cost, and each assistant earns a track record you can read.':
    {
      uz: 'Har bir işga tuşiriş óz qadamlari va narxini kórsatadi, har bir yordamçi esa siz óqiy oladigan iş tarixiga ega bóladi.',
      ru: 'Каждый запуск показывает свои шаги и стоимость, а у каждого ассистента складывается послужной список, который можно прочитать.',
    },
  'Run it your way': { uz: 'Ózingizga qulay tarzda', ru: 'Как удобно вам' },
  'Three ways to run Ensemus': {
    uz: 'Ensemus bilan işlaşning uç usuli',
    ru: 'Три способа запустить Ensemus',
  },
  'Start on our cloud, bring your own models, or run the whole thing on infrastructure you control.':
    {
      uz: 'Bizning bulutimizda boşlang, óz modellaringizni ulang yoki hammasini ózingiz boşqaradigan infratuzilmada işga tuşiring.',
      ru: 'Начните в нашем облаке, подключите свои модели или разверните всё на инфраструктуре, которой управляете вы.',
    },
  'Put an assistant to work, with a person in charge': {
    uz: 'Yordamçini işga soling — boşqaruv esa inson qólida',
    ru: 'Поручите работу ассистенту, а решения оставьте человеку',
  },
  'Create your account, set up your organization and invite your colleagues. You can add an example company to try things first.':
    {
      uz: 'Hisob yarating, taşkilotingizni sozlang va hamkasblaringizni taklif qiling. Avval sinab kóriş uçun namunaviy kompaniya qóşişingiz mumkin.',
      ru: 'Создайте аккаунт, настройте организацию и пригласите коллег. Чтобы сначала всё попробовать, можно добавить демонстрационную компанию.',
    },

  // The three ways to run Ensemus.
  'Ensemus Cloud': { uz: 'Ensemus Cloud', ru: 'Ensemus Cloud' },
  'Your own models': { uz: 'Óz modellaringiz', ru: 'Свои модели' },
  'Ensemus Sovereign': { uz: 'Ensemus Sovereign', ru: 'Ensemus Sovereign' },
  'We run Ensemus for you, AI models included.': {
    uz: 'Ensemus’ni siz uçun biz yuritamiz, AI modellar bilan birga.',
    ru: 'Мы запускаем Ensemus для вас, ИИ-модели включены.',
  },
  'Nothing to install or look after.': {
    uz: 'Heç narsa órnatiş yoki kuzatib turiş şart emas.',
    ru: 'Ничего не нужно устанавливать и обслуживать.',
  },
  'AI models included, used under your organization’s rules.': {
    uz: 'AI modellar kiritilgan va taşkilotingiz qoidalari asosida işlatiladi.',
    ru: 'ИИ-модели включены и используются по правилам вашей организации.',
  },
  'Your data stays yours.': {
    uz: 'Ma’lumotlaringiz ózingizniki bólib qoladi.',
    ru: 'Ваши данные остаются вашими.',
  },
  'We run Ensemus. You bring the AI providers you already use.': {
    uz: 'Ensemus’ni biz yuritamiz. Siz allaqaçon foydalanayotgan AI provayderlaringizni ulaysiz.',
    ru: 'Ensemus запускаем мы. Вы подключаете ИИ-провайдеров, которыми уже пользуетесь.',
  },
  'Connect your own AI providers with your own keys.': {
    uz: 'Óz AI provayderlaringizni óz kalitlaringiz bilan ulang.',
    ru: 'Подключайте своих ИИ-провайдеров со своими ключами.',
  },
  'Pay your providers directly.': {
    uz: 'Provayderlaringizga tóǵridan-tóǵri tólang.',
    ru: 'Платите провайдерам напрямую.',
  },
  'Your rules decide what each model may see.': {
    uz: 'Har bir model nimani kórişi mumkinligini qoidalaringiz belgilaydi.',
    ru: 'Ваши правила решают, что может видеть каждая модель.',
  },
  'All of Ensemus, on infrastructure you control.': {
    uz: 'Butun Ensemus — ózingiz boşqaradigan infratuzilmada.',
    ru: 'Весь Ensemus — на инфраструктуре, которой управляете вы.',
  },
  'Your servers, your storage, your models.': {
    uz: 'Óz serverlaringiz, óz xotirangiz, óz modellaringiz.',
    ru: 'Ваши серверы, ваше хранилище, ваши модели.',
  },
  'Runs independently of Ensemus-hosted services.': {
    uz: 'Ensemus xizmatlariga boǵliq bólmagan holda işlaydi.',
    ru: 'Работает независимо от сервисов Ensemus.',
  },
  'Nothing leaves unless you choose to send it.': {
    uz: 'Siz yubormaguningizça heç narsa taşqariga çiqmaydi.',
    ru: 'Ничего не уходит наружу, пока вы сами этого не решите.',
  },

  // The landing's cards and their scenes.
  Ask: { uz: 'Sórov', ru: 'Запрос' },
  Own: { uz: 'Egalik', ru: 'Владение' },
  Approve: { uz: 'Tasdiq', ru: 'Одобрение' },
  Record: { uz: 'Qayd', ru: 'Учёт' },
  Meet: { uz: 'Uçraşuv', ru: 'Встречи' },
  'Tell an assistant what you need, in your own words': {
    uz: 'Yordamçiga nima kerakligini óz sózlaringiz bilan ayting',
    ru: 'Скажите ассистенту своими словами, что вам нужно',
  },
  'Every piece of work has a named owner': {
    uz: 'Har bir işning aniq egasi bor',
    ru: 'У каждой работы есть конкретный владелец',
  },
  'Consequential actions wait for a person': {
    uz: 'Muhim amallar insonni kutadi',
    ru: 'Важные действия ждут человека',
  },
  'Every run shows its steps and what it cost': {
    uz: 'Har bir işga tuşiriş qadamlari va narxini kórsatadi',
    ru: 'Каждый запуск показывает шаги и стоимость',
  },
  'Meeting notes become suggested work': {
    uz: 'Uçraşuv qaydlari taklif etilgan işlarga aylanadi',
    ru: 'Заметки со встреч превращаются в предложенную работу',
  },
  'Draft a brief for the spring campaign': {
    uz: 'Bahorgi kampaniya uçun brif tayyorla',
    ru: 'Подготовь бриф для весенней кампании',
  },
  'Campaign brief': { uz: 'Kampaniya brifi', ru: 'Бриф кампании' },
  'Saved to the work’s files': { uz: 'Iş fayllariga saqlandi', ru: 'Сохранено в файлах работы' },
  'Tell an assistant what you need': {
    uz: 'Yordamçiga nima kerakligini ayting',
    ru: 'Скажите ассистенту, что нужно',
  },
  'Supplier review': { uz: 'Ta’minotçi tahlili', ru: 'Проверка поставщика' },
  'Not started': { uz: 'Boşlanmagan', ru: 'Не начато' },
  'In progress': { uz: 'Jarayonda', ru: 'В работе' },
  Done: { uz: 'Bajarildi', ru: 'Готово' },
  '3 people can see this': { uz: '3 kişi kóra oladi', ru: 'Видят 3 человека' },
  'Waiting for your approval': { uz: 'Tasdiǵingizni kutmoqda', ru: 'Ждёт вашего согласования' },
  'Send the spring campaign email': {
    uz: 'Bahorgi kampaniya xatini yuboriş',
    ru: 'Отправить письмо весенней кампании',
  },
  'Asked by the Planner assistant': {
    uz: 'Rejalaştiruvçi yordamçi sóradi',
    ru: 'Запрос от ассистента «Планировщик»',
  },
  'Turn down': { uz: 'Rad etiş', ru: 'Отклонить' },
  'button:Approve': { uz: 'Tasdiqlaş', ru: 'Согласовать' },
  'Approved by you': { uz: 'Siz tasdiqladingiz', ru: 'Согласовано вами' },
  'Read the work': { uz: 'Işni óqidi', ru: 'Изучил работу' },
  'Drafted the brief': { uz: 'Brifni tayyorladi', ru: 'Подготовил бриф' },
  'Waited for approval': { uz: 'Tasdiqni kutdi', ru: 'Дождался согласования' },
  'Saved to files': { uz: 'Fayllarga saqladi', ru: 'Сохранил в файлы' },
  'Assistant run': { uz: 'Yordamçi işi', ru: 'Запуск ассистента' },
  Finished: { uz: 'Yakunlandi', ru: 'Завершено' },
  'Cost recorded': { uz: 'Narxi qayd etildi', ru: 'Стоимость учтена' },
  'Meeting notes': { uz: 'Uçraşuv qaydlari', ru: 'Заметки со встречи' },
  'Suggested work': { uz: 'Taklif etilgan iş', ru: 'Предложенная работа' },
  'Update the price list': { uz: 'Narxlar róyxatini yangilaş', ru: 'Обновить прайс-лист' },
  'Create work': { uz: 'Iş yaratiş', ru: 'Создать работу' },

  // Product.
  'Work with owners, assistants that answer to people, approvals before anything consequential, and a record of every run.':
    {
      uz: 'Egasi bor işlar, odamlarga hisob beradigan yordamçilar, muhim amallardan oldin tasdiq va har bir işga tuşirişning qaydi.',
      ru: 'Работа с владельцами, ассистенты, подотчётные людям, одобрение перед важными действиями и запись каждого запуска.',
    },
  'One place for work, people and the assistants that help them': {
    uz: 'Işlar, odamlar va ularga yordam beradigan yordamçilar uçun yagona joy',
    ru: 'Одно место для работы, людей и ассистентов, которые им помогают',
  },
  'Ensemus keeps your organization’s work, people and approvals together, and lets AI assistants take part without ever acting on their own authority.':
    {
      uz: 'Ensemus taşkilotingizning işlari, odamlari va tasdiqlarini bir joyda saqlaydi hamda AI yordamçilarga heç qaçon óz vakolati bilan harakat qilmasdan iştirok etiş imkonini beradi.',
      ru: 'Ensemus объединяет работу, людей и одобрения вашей организации и позволяет ИИ-ассистентам участвовать, никогда не действуя по собственным полномочиям.',
    },
  Assistants: { uz: 'Yordamçilar', ru: 'Ассистенты' },
  Work: { uz: 'Işlar', ru: 'Работа' },
  Approvals: { uz: 'Tasdiqlar', ru: 'Одобрения' },
  Evidence: { uz: 'Dalillar', ru: 'Доказательства' },
  Meetings: { uz: 'Uçraşuvlar', ru: 'Встречи' },
  'Ask for what you need, in your own words': {
    uz: 'Kerakli narsani óz sózlaringiz bilan sórang',
    ru: 'Просите о нужном своими словами',
  },
  'Open a piece of work and tell an assistant what you need. It works with your access, within your budget, and asks before anything consequential.':
    {
      uz: 'Işni oçing va yordamçiga nima kerakligini ayting. U sizning ruxsatlaringiz bilan, byudjetingiz doirasida işlaydi va har qanday muhim amaldan oldin sóraydi.',
      ru: 'Откройте работу и скажите ассистенту, что нужно. Он работает с вашими правами, в пределах вашего бюджета и спрашивает перед любым важным действием.',
    },
  'An assistant works with your access, and no more.': {
    uz: 'Yordamçi sizning ruxsatlaringiz bilan işlaydi, ortiq emas.',
    ru: 'Ассистент работает с вашими правами — и не более.',
  },
  'Its answer is saved to the work’s files, where everyone who can see the work finds it.': {
    uz: 'Uning javobi iş fayllariga saqlanadi — işni kóra oladigan har kim uni óşa yerda topadi.',
    ru: 'Его ответ сохраняется в файлах работы, где его найдёт каждый, кто видит эту работу.',
  },
  'Only you see your messages. Other people’s comments are never given to an assistant.': {
    uz: 'Xabarlaringizni faqat siz kórasiz. Boşqalarning izohlari heç qaçon yordamçiga berilmaydi.',
    ru: 'Ваши сообщения видите только вы. Комментарии других людей никогда не передаются ассистенту.',
  },
  'Every piece of work has an owner': {
    uz: 'Har bir işning egasi bor',
    ru: 'У каждой работы есть владелец',
  },
  'Work has an owner, a status, people who can see it, comments and files. See it as a list, a board or a calendar, filter and sort it, and change several pieces at once.':
    {
      uz: 'Işning egasi, holati, uni kóra oladigan odamlar, izohlar va fayllar bor. Uni róyxat, doska yoki taqvim kórinişida kóring, saralang va filtrlang, bir neçta işni birdaniga ózgartiring.',
      ru: 'У работы есть владелец, статус, люди, которые её видят, комментарии и файлы. Смотрите её списком, доской или календарём, фильтруйте и сортируйте, меняйте несколько работ сразу.',
    },
  'Clients, projects, people and teams each have a page of their own.': {
    uz: 'Mijozlar, loyihalar, odamlar va jamoalarning har biri alohida sahifaga ega.',
    ru: 'У клиентов, проектов, людей и команд есть собственные страницы.',
  },
  'Repeating work is saved once and created on its dates.': {
    uz: 'Takrorlanuvçi iş bir marta saqlanadi va óz sanalarida yaratiladi.',
    ru: 'Повторяющаяся работа сохраняется один раз и создаётся в свои даты.',
  },
  'Home says what needs you, and what is new since you were last there.': {
    uz: 'Boş sahifa sizdan nima kutilayotganini va oxirgi taşrifingizdan beri nima yangilik borligini kórsatadi.',
    ru: 'Главная показывает, что ждёт вас и что нового с вашего прошлого визита.',
  },
  'Nothing consequential happens without a person': {
    uz: 'Heç bir muhim amal insonsiz bajarilmaydi',
    ru: 'Ничего важного не происходит без человека',
  },
  'An approval is one named person’s decision on exactly what they were shown. If the work changes, it needs a new approval.':
    {
      uz: 'Tasdiq — aniq bir insonning aynan óziga kórsatilgan narsa haqidagi qarori. Iş ózgarsa, yangi tasdiq kerak bóladi.',
      ru: 'Одобрение — это решение конкретного человека именно о том, что ему показали. Если работа меняется, нужно новое одобрение.',
    },
  'One inbox for every decision waiting on a person.': {
    uz: 'Inson qarorini kutayotgan har bir masala uçun yagona kiriş qutisi.',
    ru: 'Один входящий ящик для всех решений, которые ждут человека.',
  },
  'Work in progress pauses while it waits, and stops for good if it is turned down.': {
    uz: 'Jarayondagi iş kutiş paytida tóxtab turadi, rad etilsa butunlay tóxtaydi.',
    ru: 'Работа в процессе ставится на паузу, пока ждёт, и останавливается насовсем, если её отклонили.',
  },
  'A plan names its own reviewer, and nobody can swap that person afterwards.': {
    uz: 'Reja óz tekşiruvçisini belgilaydi va keyin heç kim bu insonni almaştira olmaydi.',
    ru: 'План сам называет проверяющего, и никто не может потом его заменить.',
  },
  'Every run is on record': {
    uz: 'Har bir işga tuşiriş qayd etiladi',
    ru: 'Каждый запуск зафиксирован',
  },
  'See every step an assistant took, what it cost, and why it stopped. Pause, resume or stop a run when you need to.':
    {
      uz: 'Yordamçi qóygan har bir qadamni, uning narxini va nega tóxtaganini kóring. Kerak bólsa, işni pauza qiling, davom ettiring yoki tóxtating.',
      ru: 'Смотрите каждый шаг ассистента, его стоимость и причину остановки. Ставьте запуск на паузу, возобновляйте или останавливайте, когда нужно.',
    },
  'Every assistant has a track record: what it did, what people turned down, and what it cost.': {
    uz: 'Har bir yordamçining iş tarixi bor: nima qilgani, odamlar nimani rad etgani va qança turgani.',
    ru: 'У каждого ассистента есть послужной список: что он сделал, что люди отклонили и сколько это стоило.',
  },
  'A monthly report says what assistants did.': {
    uz: 'Oylik hisobot yordamçilar nima qilganini kórsatadi.',
    ru: 'Ежемесячный отчёт показывает, что сделали ассистенты.',
  },
  'Assistants are tested before they are published, and a published assistant does not change underneath you.':
    {
      uz: 'Yordamçilar e’lon qilinişidan oldin sinovdan ótadi, e’lon qilingan yordamçi esa sizdan bexabar ózgarmaydi.',
      ru: 'Ассистентов проверяют перед публикацией, и опубликованный ассистент не меняется у вас за спиной.',
    },
  'Once everyone in the meeting has agreed, an approved AI model summarizes the notes and suggests work and decisions. A person reviews each one before it becomes work.':
    {
      uz: 'Uçraşuvdagi hamma rozilik bergaç, tasdiqlangan AI model qaydlarni qisqaça bayon qiladi va işlar hamda qarorlarni taklif etadi. Har biri işga aylanişidan oldin inson tomonidan kórib çiqiladi.',
      ru: 'Когда все участники встречи дали согласие, одобренная ИИ-модель кратко излагает заметки и предлагает работу и решения. Человек проверяет каждое предложение, прежде чем оно станет работой.',
    },
  'Only the organizer and the people listed can read the notes.': {
    uz: 'Qaydlarni faqat taşkilotçi va róyxatdagi odamlar óqiy oladi.',
    ru: 'Заметки могут читать только организатор и указанные участники.',
  },
  'If someone withdraws consent, the notes, their summary and the suggestions are removed. Work already created stays.':
    {
      uz: 'Kimdir roziligini qaytarib olsa, qaydlar, ularning xulosasi va takliflar óçiriladi. Yaratib bólingan işlar qoladi.',
      ru: 'Если кто-то отзывает согласие, заметки, их краткое изложение и предложения удаляются. Уже созданная работа остаётся.',
    },
  'Notes marked restricted never go to an AI model.': {
    uz: 'Çeklangan deb belgilangan qaydlar heç qaçon AI modelga yuborilmaydi.',
    ru: 'Заметки с пометкой «ограничено» никогда не передаются ИИ-модели.',
  },
  'Automation studio': { uz: 'Avtomatlaştiriş studiyasi', ru: 'Студия автоматизации' },
  'Build assistants and workflows, or describe one in plain words, and publish it once its checks pass.':
    {
      uz: 'Yordamçilar va iş jarayonlarini yarating yoki ularni oddiy sózlar bilan tasvirlab bering, tekşiruvlardan ótgaç esa e’lon qiling.',
      ru: 'Создавайте ассистентов и процессы или опишите их простыми словами и публикуйте, когда проверки пройдены.',
    },
  Skills: { uz: 'Kónikmalar', ru: 'Навыки' },
  'Teach assistants your team’s way of doing things, with skills your team reviews first.': {
    uz: 'Yordamçilarga jamoangizning iş uslubini órgating — jamoangiz avval kórib çiqqan kónikmalar bilan.',
    ru: 'Учите ассистентов работать так, как принято в вашей команде, — с навыками, которые команда сначала проверяет.',
  },
  'Department packs': { uz: 'Bólim tóplamlari', ru: 'Пакеты для отделов' },
  'Ready-made setups for marketing and HR teams, added after a review and removed without losing anything.':
    {
      uz: 'Marketing va HR jamoalari uçun tayyor sozlamalar: kórib çiqilgaç qóşiladi va heç narsa yóqotmasdan olib taşlanadi.',
      ru: 'Готовые настройки для маркетинга и HR: добавляются после проверки и удаляются без потерь.',
    },
  Connections: { uz: 'Ulanişlar', ru: 'Подключения' },
  'Google Workspace, Microsoft 365, webhooks and an API to connect your own systems.': {
    uz: 'Google Workspace, Microsoft 365, webhooklar va óz tizimlaringizni ulaş uçun API.',
    ru: 'Google Workspace, Microsoft 365, вебхуки и API для подключения ваших систем.',
  },
  Search: { uz: 'Qidiruv', ru: 'Поиск' },
  'Search your whole company, and only ever find what you are allowed to open.': {
    uz: 'Butun kompaniyangiz bóylab qidiring — faqat oçişga ruxsatingiz bor narsalarni topasiz.',
    ru: 'Ищите по всей компании и находите только то, что вам разрешено открывать.',
  },
  Alerts: { uz: 'Bildirişnomalar', ru: 'Оповещения' },
  'Notifications in your inbox and by email, and alerts through Telegram and on your phone.': {
    uz: 'Kiriş qutingizda va elektron poçta orqali bildirişnomalar, şuningdek Telegram va telefoningizga ogohlantirişlar.',
    ru: 'Уведомления во входящих и по почте, а также оповещения в Telegram и на телефон.',
  },
  'Always up to date': { uz: 'Doimo dolzarb', ru: 'Всегда актуально' },
  'Home, approvals, your inbox and runs update as things happen, without reloading.': {
    uz: 'Boş sahifa, tasdiqlar, kiriş qutingiz va işga tuşirişlar sahifani yangilamasdan, voqealar sodir bólişi bilan yangilanadi.',
    ru: 'Главная, одобрения, входящие и запуски обновляются по мере событий, без перезагрузки.',
  },
  'Example companies': { uz: 'Namunaviy kompaniyalar', ru: 'Демонстрационные компании' },
  'Try Ensemus on an example company before you add your own.': {
    uz: 'Óz kompaniyangizni qóşişdan oldin Ensemus’ni namunaviy kompaniyada sinab kóring.',
    ru: 'Попробуйте Ensemus на демонстрационной компании, прежде чем добавлять свою.',
  },
  'Your language': { uz: 'Sizning tilingiz', ru: 'Ваш язык' },
  'Menus in English, Uzbek and Russian.': {
    uz: 'Ingliz, ózbek va rus tillaridagi menyular.',
    ru: 'Меню на английском, узбекском и русском.',
  },
  'And more': { uz: 'Va yana', ru: 'И ещё' },
  'Everything around the work': { uz: 'Iş atrofidagi hamma narsa', ru: 'Всё вокруг работы' },
  'See it with your own work': {
    uz: 'Óz işingizda sinab kóring',
    ru: 'Посмотрите на своей работе',
  },
  'Create your account and set up your organization in a few minutes.': {
    uz: 'Bir neça daqiqada hisob yarating va taşkilotingizni sozlang.',
    ru: 'Создайте аккаунт и настройте организацию за несколько минут.',
  },

  // Pricing.
  'Three ways to run Ensemus: on our cloud, with your own AI providers, or on your own infrastructure.':
    {
      uz: 'Ensemus bilan işlaşning uç usuli: bizning bulutimizda, óz AI provayderlaringiz bilan yoki óz infratuzilmangizda.',
      ru: 'Три способа запустить Ensemus: в нашем облаке, со своими ИИ-провайдерами или на своей инфраструктуре.',
    },
  'Choose how you run Ensemus': {
    uz: 'Ensemus bilan qanday işlaşni tanlang',
    ru: 'Выберите, как запускать Ensemus',
  },
  'On our cloud, with your own AI providers, or entirely on your own infrastructure.': {
    uz: 'Bizning bulutimizda, óz AI provayderlaringiz bilan yoki tóliq óz infratuzilmangizda.',
    ru: 'В нашем облаке, со своими ИИ-провайдерами или полностью на своей инфраструктуре.',
  },
  'Quickest to start': { uz: 'Eng tez boşlaş', ru: 'Быстрее всего начать' },
  'Price to be announced': { uz: 'Narxi keyinroq e’lon qilinadi', ru: 'Цена будет объявлена' },
  'Talk to us': { uz: 'Biz bilan boǵlaning', ru: 'Свяжитесь с нами' },
  'Every plan': { uz: 'Har bir tarif', ru: 'Каждый тариф' },
  'Included whichever way you run it': {
    uz: 'Qaysi usulni tanlamang, bular kiradi',
    ru: 'Входит в любой вариант запуска',
  },
  'A named owner for every piece of work': {
    uz: 'Har bir iş uçun aniq ega',
    ru: 'Конкретный владелец у каждой работы',
  },
  'Approvals before anything consequential': {
    uz: 'Har qanday muhim amaldan oldin tasdiq',
    ru: 'Одобрение перед любым важным действием',
  },
  'A track record for every assistant': {
    uz: 'Har bir yordamçining iş tarixi',
    ru: 'Послужной список каждого ассистента',
  },
  'Your organization’s data kept apart from every other': {
    uz: 'Taşkilotingiz ma’lumotlari boşqalardan alohida',
    ru: 'Данные вашей организации отделены от всех остальных',
  },
  'Rules for what each AI model may see': {
    uz: 'Har bir AI model nimani kórişi mumkinligi bóyiça qoidalar',
    ru: 'Правила о том, что может видеть каждая ИИ-модель',
  },
  'Meetings that turn into suggested work': {
    uz: 'Taklif etilgan işlarga aylanadigan uçraşuvlar',
    ru: 'Встречи, которые превращаются в предложенную работу',
  },
  'Repeating work and alerts': {
    uz: 'Takrorlanuvçi işlar va bildirişnomalar',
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
    uz: 'Ózbekistonda mahalliy tólov, boşqa joylardan esa kartalar.',
    ru: 'Местная оплата в Узбекистане и карты из любой другой страны.',
  },
  Uzbekistan: { uz: 'Ózbekiston', ru: 'Узбекистан' },
  'International cards': { uz: 'Xalqaro kartalar', ru: 'Международные карты' },

  // Security and trust.
  'How Ensemus keeps each organization’s data its own, and keeps people in charge of assistants.': {
    uz: 'Ensemus har bir taşkilot ma’lumotlarini qanday alohida saqlaydi va yordamçilar ustidan boşqaruvni odamlarda qanday qoldiradi.',
    ru: 'Как Ensemus сохраняет данные каждой организации отдельными и оставляет людей главными над ассистентами.',
  },
  'Built so that people stay in charge': {
    uz: 'Boşqaruv odamlarda qolişi uçun yaratilgan',
    ru: 'Создан, чтобы главными оставались люди',
  },
  'The rules that keep your data and your decisions yours are part of how Ensemus is built, not settings you have to find.':
    {
      uz: 'Ma’lumotlaringiz va qarorlaringizni ózingizniki qilib saqlovçi qoidalar Ensemus tuzilişining bir qismi — ularni sozlamalardan izlaşingiz şart emas.',
      ru: 'Правила, которые сохраняют ваши данные и решения вашими, заложены в саму основу Ensemus, а не спрятаны в настройках.',
    },
  'Each organization’s data stays its own': {
    uz: 'Har bir taşkilotning ma’lumotlari óziniki bólib qoladi',
    ru: 'Данные каждой организации остаются её собственными',
  },
  'Every organization is kept apart in the database itself, so one organization’s work does not appear in another’s, whatever screen or assistant asks.':
    {
      uz: 'Har bir taşkilot ma’lumotlar bazasining ózida alohida saqlanadi, şuning uçun qaysi ekran yoki yordamçi sóramasin, bir taşkilotning işi boşqasida kórinmaydi.',
      ru: 'Каждая организация отделена прямо в базе данных, поэтому работа одной организации не появляется у другой, какой бы экран или ассистент ни запрашивал.',
    },
  'Assistants work with a person’s access': {
    uz: 'Yordamçilar insonning ruxsatlari bilan işlaydi',
    ru: 'Ассистенты работают с правами человека',
  },
  'An assistant can only reach what the person who started it can reach, and nothing more.': {
    uz: 'Yordamçi faqat uni işga tuşirgan inson kira oladigan narsalarga kira oladi, ortiq emas.',
    ru: 'Ассистенту доступно только то, что доступно запустившему его человеку, — и ничего больше.',
  },
  'Consequential actions wait for a named person, and every decision is kept on record.': {
    uz: 'Muhim amallar aniq bir insonni kutadi va har bir qaror qayd etib boriladi.',
    ru: 'Важные действия ждут конкретного человека, и каждое решение фиксируется.',
  },
  'Your rules decide what reaches a model': {
    uz: 'Modelga nima yetib borişini qoidalaringiz belgilaydi',
    ru: 'Ваши правила решают, что попадёт в модель',
  },
  'Mark how sensitive each source is. Ensemus applies your rules before anything is sent, and holds back secrets.':
    {
      uz: 'Har bir manba qançalik maxfiy ekanini belgilang. Ensemus biror narsa yuborilişidan oldin qoidalaringizni qóllaydi va maxfiy ma’lumotlarni uşlab qoladi.',
      ru: 'Отметьте, насколько чувствителен каждый источник. Ensemus применяет ваши правила до отправки и не пропускает секреты.',
    },
  'Your content stays private': {
    uz: 'Kontentingiz maxfiy qoladi',
    ru: 'Ваш контент остаётся закрытым',
  },
  'Ensemus support has no role or tool that can open your organization’s work, files or connections.':
    {
      uz: 'Ensemus’dagi heç bir qóllab-quvvatlaş roli yoki vositasi taşkilotingizning işlari, fayllari yoki ulanişlarini oça olmaydi.',
      ru: 'Ни одна роль или инструмент поддержки Ensemus не может открыть работу, файлы или подключения вашей организации.',
    },
  'Run it yourself': { uz: 'Ózingiz işga tuşiring', ru: 'Запускайте сами' },
  'Ensemus Sovereign runs on infrastructure you control, independently of Ensemus.': {
    uz: 'Ensemus Sovereign ózingiz boşqaradigan infratuzilmada, Ensemus’dan mustaqil ravişda işlaydi.',
    ru: 'Ensemus Sovereign работает на инфраструктуре, которой управляете вы, независимо от Ensemus.',
  },
  'Found something we should know about?': {
    uz: 'Biz bilişimiz kerak bólgan narsani topdingizmi?',
    ru: 'Нашли то, о чём нам стоит знать?',
  },
  'Tell us, and we will look into it.': {
    uz: 'Bizga xabar bering, biz uni órganib çiqamiz.',
    ru: 'Расскажите нам, и мы разберёмся.',
  },

  // About.
  'Why we are building Ensemus, and who we are.': {
    uz: 'Nega Ensemus’ni yaratayotganimiz va biz kimmiz.',
    ru: 'Почему мы создаём Ensemus и кто мы.',
  },
  'We build AI that answers to people': {
    uz: 'Biz odamlarga hisob beradigan AI yaratamiz',
    ru: 'Мы создаём ИИ, подотчётный людям',
  },
  'Companies want the speed of AI assistants without handing them the keys.': {
    uz: 'Kompaniyalar AI yordamçilarning tezligini xohlaydi, lekin ularga kalitlarni topşirişni istamaydi.',
    ru: 'Компании хотят скорости ИИ-ассистентов, не отдавая им ключи.',
  },
  'We are building Ensemus so they never have to choose.': {
    uz: 'Biz Ensemus’ni ular heç qaçon tanlaşga majbur bólmasligi uçun yaratyapmiz.',
    ru: 'Мы создаём Ensemus, чтобы им не приходилось выбирать.',
  },
  'What we believe': { uz: 'Biz nimaga işonamiz', ru: 'Во что мы верим' },
  'Four ideas behind everything we build': {
    uz: 'Biz yaratayotgan hamma narsa ortidagi tórtta ǵoya',
    ru: 'Четыре идеи, на которых строится всё, что мы делаем',
  },
  'Someone is always answerable': {
    uz: 'Har doim javobgar inson bor',
    ru: 'Всегда есть ответственный',
  },
  'Every task has an owner. An assistant works with a person’s access, never its own.': {
    uz: 'Har bir vazifaning egasi bor. Yordamçi heç qaçon óz ruxsatlari bilan emas, balki insonning ruxsatlari bilan işlaydi.',
    ru: 'У каждой задачи есть владелец. Ассистент работает с правами человека, а не со своими.',
  },
  'People decide what matters': {
    uz: 'Muhim narsalarni odamlar hal qiladi',
    ru: 'Важное решают люди',
  },
  'Anything consequential waits for a person, who sees exactly what they are approving.': {
    uz: 'Har qanday muhim amal insonni kutadi va u aynan nimani tasdiqlayotganini kóradi.',
    ru: 'Всё важное ждёт человека, который видит, что именно он одобряет.',
  },
  'Your data is yours': { uz: 'Ma’lumotlaringiz sizniki', ru: 'Ваши данные принадлежат вам' },
  'Each organization is kept apart, its rules decide what a model may see, and it can run Ensemus itself.':
    {
      uz: 'Har bir taşkilot alohida saqlanadi, model nimani kórişi mumkinligini uning qoidalari belgilaydi va u Ensemus’ni ózi işga tuşira oladi.',
      ru: 'Каждая организация отделена, её правила решают, что может видеть модель, и она может запускать Ensemus сама.',
    },
  'The team': { uz: 'Jamoa', ru: 'Команда' },
  'Founded by': { uz: 'Asosçilar', ru: 'Основатели' },
  'Co-founder': { uz: 'Hammuassis', ru: 'Сооснователь' },
  'Ensemus is where a company gives work to AI assistants and always knows which person is responsible for it.':
    {
      uz: 'Ensemus’da kompaniya AI yordamçilarga iş topşiradi va har bir iş uçun qaysi inson javobgar ekanini doim biladi.',
      ru: 'В Ensemus компания поручает работу ИИ-ассистентам и всегда знает, кто из людей за неё отвечает.',
    },
  'AI can already draft the proposal, read the contract and prepare the report. The difficulty starts when it does so inside a company. Who asked for this? What was it allowed to read? Who agreed to send it?':
    {
      uz: 'AI allaqaçon taklif loyihasini yoza oladi, şartnomani óqiy oladi va hisobot tayyorlay oladi. Qiyinçilik u buni kompaniya içida bajarganda boşlanadi. Buni kim sóragan? Unga nimani óqişga ruxsat berilgan edi? Yuborişga kim rozi bólgan?',
      ru: 'ИИ уже умеет набросать предложение, прочитать договор и подготовить отчёт. Трудности начинаются, когда он делает это внутри компании. Кто об этом попросил? Что ему разрешили читать? Кто согласился это отправить?',
    },
  'Good companies settled those questions for people long ago. Work has an owner, access follows the job, and someone signs before anything important goes out.':
    {
      uz: 'Yaxşi kompaniyalar bu savollarga odamlar misolida allaqaçon javob topgan. Işning egasi bor, ruxsat vazifaga qarab beriladi, muhim narsa esa kimdir imzolagandan keyingina taşqariga çiqadi.',
      ru: 'Хорошие компании давно решили эти вопросы для людей. У работы есть владелец, доступ зависит от обязанностей, а всё важное уходит только после чьей-то подписи.',
    },
  'We built Ensemus so that assistants work by the same rules.': {
    uz: 'Biz Ensemus’ni yordamçilar ham şu qoidalar bóyiça işlaşi uçun yaratdik.',
    ru: 'Мы создали Ensemus, чтобы ассистенты работали по тем же правилам.',
  },
  'An example': { uz: 'Misol', ru: 'Пример' },
  'One piece of work, from start to finish': {
    uz: 'Bitta iş, boşidan oxirigaça',
    ru: 'Одна работа от начала до конца',
  },
  'Aziza owns the work': { uz: 'Işning egasi — Aziza', ru: 'Владелец работы — Азиза' },
  'It carries her name, and she adds the people she needs.': {
    uz: 'Iş uning nomida turadi va kerakli odamlarni unga Aziza qóşadi.',
    ru: 'Работа записана на её имя, и она добавляет нужных людей.',
  },
  'She asks an assistant for a draft': {
    uz: 'U yordamçidan qoralama sóraydi',
    ru: 'Она просит ассистента сделать черновик',
  },
  'It can open what Aziza can open. Everything else in the company stays closed to it.': {
    uz: 'Yordamçi Aziza oça oladigan narsalarnigina oça oladi. Kompaniyadagi qolgan hamma narsa u uçun yopiq.',
    ru: 'Ассистент может открыть то же, что и Азиза. Всё остальное в компании для него закрыто.',
  },
  'A colleague approves the email': {
    uz: 'Hamkasbi xatni tasdiqlaydi',
    ru: 'Коллега одобряет письмо',
  },
  'They read the exact words and the exact addresses. Nothing is sent until they agree.': {
    uz: 'U xatning aniq matnini va aniq manzillarini óqiydi. U rozi bólmaguniça heç narsa yuborilmaydi.',
    ru: 'Коллега видит точный текст и точные адреса. Пока согласия нет, ничего не отправляется.',
  },
  'The record stays with the work': {
    uz: 'Qaydlar iş bilan birga qoladi',
    ru: 'Записи остаются вместе с работой',
  },
  'Anyone who can see the work can look back and find out what was done and who approved it.': {
    uz: 'Işni kóra oladigan har kim keyin ham nima qilinganini va uni kim tasdiqlaganini bilib oladi.',
    ru: 'Любой, кто видит эту работу, может вернуться к ней и узнать, что было сделано и кто это одобрил.',
  },
  'How assistants work': { uz: 'Yordamçilar qanday işlaydi', ru: 'Как работают ассистенты' },
  'How approvals work': { uz: 'Tasdiqlar qanday işlaydi', ru: 'Как работают одобрения' },
  'What a model may see': { uz: 'Model nimani kórişi mumkin', ru: 'Что может видеть модель' },
  'Leaving should be easy': { uz: 'Ketiş oson bólişi kerak', ru: 'Уйти должно быть просто' },
  'An owner can ask for an encrypted copy of the organization’s work, files and decisions. Only a key you hold can open it.':
    {
      uz: 'Ega taşkilotning işlari, fayllari va qarorlarining şifrlangan nusxasini sóraşi mumkin. Uni faqat sizdagi kalit oça oladi.',
      ru: 'Владелец может запросить зашифрованную копию работы, файлов и решений организации. Открыть её можно только ключом, который есть у вас.',
    },
  'How an export works': { uz: 'Eksport qanday işlaydi', ru: 'Как работает выгрузка' },
  'Where we draw the line': { uz: 'Bizning çegaramiz', ru: 'Где мы проводим черту' },
  'What Ensemus will not do': { uz: 'Ensemus nima qilmaydi', ru: 'Чего Ensemus не будет делать' },
  'Score your people': { uz: 'Odamlaringizga baho qóyiş', ru: 'Оценивать ваших людей' },
  'Company Pulse points out work that is late or stuck. It does not rate or compare the people doing it.':
    {
      uz: '“Kompaniya holati” keçikkan yoki tóxtab qolgan işlarni kórsatadi. U bu işlarni bajarayotgan odamlarni baholamaydi va bir-biri bilan soliştirmaydi.',
      ru: '«Пульс компании» показывает работу, которая опаздывает или застряла. Людей, которые её делают, он не оценивает и не сравнивает.',
    },
  'Hand an assistant the whole company': {
    uz: 'Yordamçiga butun kompaniyani oçib beriş',
    ru: 'Открывать ассистенту всю компанию',
  },
  'An assistant is limited to what the person it works for can open, and it never reads the comments colleagues leave each other.':
    {
      uz: 'Yordamçi faqat u kim uçun işlayotgan bólsa, óşa inson oça oladigan narsalar bilan çeklanadi va hamkasblar bir-biriga qoldirgan izohlarni heç qaçon óqimaydi.',
      ru: 'Ассистент ограничен тем, что может открыть человек, для которого он работает, и никогда не читает комментарии, которые коллеги оставляют друг другу.',
    },
  'Send your work to a model you have not allowed': {
    uz: 'Işingizni siz ruxsat bermagan modelga yuboriş',
    ru: 'Отправлять вашу работу модели, которую вы не разрешили',
  },
  'Your rules are checked before anything leaves. If they do not allow it, it stays where it is.': {
    uz: 'Biror narsa taşqariga çiqişidan oldin qoidalaringiz tekşiriladi. Ular ruxsat bermasa, ma’lumot joyida qoladi.',
    ru: 'Ваши правила проверяются до того, как что-либо уйдёт наружу. Если они этого не разрешают, данные остаются на месте.',
  },
  'Written for everyone in the company': {
    uz: 'Kompaniyadagi hamma uçun yozilgan',
    ru: 'Написано для всех в компании',
  },
  'A person can only approve what they understand. So our menus and guides are in plain English, Uzbek and Russian.':
    {
      uz: 'Inson faqat tuşungan narsasini tasdiqlay oladi. Şuning uçun menyu va qóllanmalarimiz sodda ingliz, ózbek va rus tillarida yozilgan.',
      ru: 'Одобрить можно только то, что понимаешь. Поэтому наши меню и руководства написаны простым языком: на английском, узбекском и русском.',
    },
  'We build Ensemus, and we answer for it.': {
    uz: 'Ensemus’ni biz yaratamiz va u uçun biz javob beramiz.',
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
    uz: 'Kerakli inson bilan eng tez boǵlaniş yóli Ensemus bilan qay bosqiçda ekaningizga boǵliq.',
    ru: 'Самый быстрый способ связаться с нужным человеком зависит от того, на каком вы этапе с Ensemus.',
  },
  'Write to us': { uz: 'Bizga yozing', ru: 'Напишите нам' },
  'Ask about running Ensemus yourself, prices, or anything these pages do not answer.': {
    uz: 'Ensemus’ni óz serveringizda işga tuşiriş, narxlar yoki bu sahifalarda javobi yóq savollar bóyiça yozing.',
    ru: 'Спросите о запуске Ensemus у себя, о ценах или о том, на что здесь нет ответа.',
  },
  'Your organization uses Ensemus': {
    uz: 'Taşkilotingiz Ensemus’dan foydalanadi',
    ru: 'Ваша организация пользуется Ensemus',
  },
  'For access, roles and invitations, ask an owner or admin of your organization. For anything else, open a ticket under Account and support in Ensemus, or write to the contact named in your agreement.':
    {
      uz: 'Kiriş, rollar va takliflar bóyiça taşkilotingiz egasi yoki administratoriga murojaat qiling. Boşqa masalalar bóyiça Ensemus’dagi hisob va yordam bólimida murojaat oçing yoki şartnomangizda kórsatilgan aloqa şaxsiga yozing.',
      ru: 'По вопросам доступа, ролей и приглашений обращайтесь к владельцу или администратору вашей организации. По остальным вопросам создайте обращение в Ensemus, в разделе аккаунта и поддержки, или напишите контакту, указанному в вашем договоре.',
    },
  'You want to try it': { uz: 'Sinab kórmoqçisiz', ru: 'Хотите попробовать' },
  'Explore Ensemus on an example company before you add your own.': {
    uz: 'Óz kompaniyangizni qóşişdan oldin Ensemus’ni namunaviy kompaniyada órganib çiqing.',
    ru: 'Изучите Ensemus на демонстрационной компании, прежде чем добавлять свою.',
  },
  'Create an account': { uz: 'Hisob yaratiş', ru: 'Создать аккаунт' },
  'A security concern': { uz: 'Xavfsizlik bilan boǵliq muammo', ru: 'Вопрос безопасности' },
  'Tell us safely, and find out what happens after you do.': {
    uz: 'Bizga xavfsiz tarzda xabar bering va keyin nima bólişini bilib oling.',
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
    uz: 'Biz boşqa muhandislar uçun emas, balki yaratganlarimizdan foydalanadigan odamlar uçun yozamiz.',
    ru: 'Мы пишем для людей, которые пользуются тем, что мы делаем, а не для других инженеров.',
  },
  'Careful with data': { uz: 'Ma’lumotlarga ehtiyotkorlik', ru: 'Бережно к данным' },
  'Other people’s data is a responsibility, and we treat it as one.': {
    uz: 'Boşqalarning ma’lumotlari — mas’uliyat, biz unga şunday munosabatda bólamiz.',
    ru: 'Чужие данные — это ответственность, и мы так к ним и относимся.',
  },
  'Honest software': { uz: 'Halol dasturiy ta’minot', ru: 'Честный софт' },
  'What we build does what it says, and says what it does.': {
    uz: 'Biz yaratgan narsa aytganini qiladi va qilganini aytadi.',
    ru: 'То, что мы делаем, делает то, что обещает, и говорит о том, что делает.',
  },

  // What's new.
  'What we have shipped, newest first.': {
    uz: 'Biz çiqargan yangiliklar, eng yangilari birinçi.',
    ru: 'Что мы выпустили, сначала новое.',
  },
  'What we have shipped': { uz: 'Biz nimalarni çiqardik', ru: 'Что мы выпустили' },
  'New in Ensemus, newest first.': {
    uz: 'Ensemus’dagi yangiliklar, eng yangilari birinçi.',
    ru: 'Новое в Ensemus, сначала самое свежее.',
  },
  'Talk to your assistants': {
    uz: 'Yordamçilaringiz bilan suhbatlaşing',
    ru: 'Говорите со своими ассистентами',
  },
  'Ask an assistant for what you need on any piece of work, in your own words, and keep the conversation going.':
    {
      uz: 'Istalgan iş bóyiça yordamçidan kerakli narsani óz sózlaringiz bilan sórang va suhbatni davom ettiring.',
      ru: 'Просите ассистента о нужном по любой работе своими словами и продолжайте разговор.',
    },
  'See each assistant’s track record: what it did, what people turned down, and what it cost.': {
    uz: 'Har bir yordamçining iş tarixini kóring: nima qilgani, odamlar nimani rad etgani va qança turgani.',
    ru: 'Смотрите послужной список каждого ассистента: что он сделал, что люди отклонили и сколько это стоило.',
  },
  'A monthly report of what your assistants did.': {
    uz: 'Yordamçilaringiz nima qilgani haqida oylik hisobot.',
    ru: 'Ежемесячный отчёт о том, что сделали ваши ассистенты.',
  },
  'Repeating work that creates itself on its dates, and can hand each one to an assistant.': {
    uz: 'Óz sanalarida ózi yaratiladigan va har birini yordamçiga topşira oladigan takrorlanuvçi işlar.',
    ru: 'Повторяющаяся работа, которая создаётся сама в свои даты и может передаваться ассистенту.',
  },
  'Describe a workflow in plain words to start building it.': {
    uz: 'Iş jarayonini yaratişni boşlaş uçun uni oddiy sózlar bilan tasvirlab bering.',
    ru: 'Опишите процесс простыми словами, чтобы начать его создавать.',
  },
  'Save your filters, and change many pieces of work at once.': {
    uz: 'Filtrlaringizni saqlang va kóplab işlarni birdaniga ózgartiring.',
    ru: 'Сохраняйте фильтры и меняйте много работ сразу.',
  },
  'Alerts through Telegram and on your phone.': {
    uz: 'Telegram va telefoningizga ogohlantirişlar.',
    ru: 'Оповещения в Telegram и на телефон.',
  },
  'Menus in Uzbek and Russian.': {
    uz: 'Ózbek va rus tillaridagi menyular.',
    ru: 'Меню на узбекском и русском.',
  },
  'One inbox for every decision': {
    uz: 'Barça qarorlar uçun yagona kiriş qutisi',
    ru: 'Один входящий ящик для всех решений',
  },
  'One inbox for every decision waiting on you.': {
    uz: 'Sizni kutayotgan barça qarorlar uçun yagona kiriş qutisi.',
    ru: 'Один входящий ящик для всех решений, которые ждут вас.',
  },
  'Everything updates as it happens, without reloading.': {
    uz: 'Hammasi sahifani yangilamasdan, sodir bólişi bilan yangilanadi.',
    ru: 'Всё обновляется по мере событий, без перезагрузки.',
  },
  'See work as a list, a board or a calendar, and filter, sort and search it.': {
    uz: 'Işlarni róyxat, doska yoki taqvim kórinişida kóring, filtrlang, saralang va qidiring.',
    ru: 'Смотрите работу списком, доской или календарём, фильтруйте, сортируйте и ищите.',
  },
  'Comment on work with the people who can see it.': {
    uz: 'Işni uni kóra oladigan odamlar bilan birga izohlang.',
    ru: 'Комментируйте работу вместе с теми, кто её видит.',
  },
  'A page of its own for every client, project, person and team.': {
    uz: 'Har bir mijoz, loyiha, inson va jamoa uçun alohida sahifa.',
    ru: 'Отдельная страница для каждого клиента, проекта, человека и команды.',
  },
  'Home shows what is new since your last visit.': {
    uz: 'Boş sahifa oxirgi taşrifingizdan beri nima yangilik borligini kórsatadi.',
    ru: 'Главная показывает, что нового с вашего прошлого визита.',
  },
  'An API to connect your clients, projects, people and teams to your own systems.': {
    uz: 'Mijozlar, loyihalar, odamlar va jamoalarni óz tizimlaringizga ulaş uçun API.',
    ru: 'API для подключения клиентов, проектов, людей и команд к вашим системам.',
  },
  'Meetings and shared work': { uz: 'Uçraşuvlar va umumiy işlar', ru: 'Встречи и общая работа' },
  'Meeting notes become summaries and suggested work, with everyone’s consent.': {
    uz: 'Hammaning roziligi bilan uçraşuv qaydlari qisqaça bayon va taklif etilgan işlarga aylanadi.',
    ru: 'С согласия всех участников заметки со встреч превращаются в краткие итоги и предложенную работу.',
  },
  'Teach assistants your team’s way of working with skills you review first.': {
    uz: 'Avval ózingiz kórib çiqqan kónikmalar bilan yordamçilarga jamoangizning iş uslubini órgating.',
    ru: 'Учите ассистентов работать по-вашему с помощью навыков, которые вы сначала проверяете.',
  },
  'Share chosen work between workspaces.': {
    uz: 'Tanlangan işlarni iş maydonlari órtasida ulaşing.',
    ru: 'Делитесь выбранной работой между рабочими пространствами.',
  },
  'Choose where your workspace’s data is kept, where there is more than one region.': {
    uz: 'Bir neça mintaqa bólsa, iş maydoningiz ma’lumotlari qayerda saqlanişini tanlang.',
    ru: 'Выбирайте, где хранятся данные рабочего пространства, если доступно несколько регионов.',
  },
  'Easier to get around on a phone.': {
    uz: 'Telefonda foydalaniş qulayroq.',
    ru: 'Удобнее пользоваться с телефона.',
  },
  'Invitations and connections': { uz: 'Takliflar va ulanişlar', ru: 'Приглашения и подключения' },
  'Invite coworkers with a private link.': {
    uz: 'Hamkasblaringizni şaxsiy havola orqali taklif qiling.',
    ru: 'Приглашайте коллег по личной ссылке.',
  },
  'Connect the business tools you already use.': {
    uz: 'Allaqaçon foydalanayotgan biznes vositalaringizni ulang.',
    ru: 'Подключайте рабочие инструменты, которыми уже пользуетесь.',
  },
  'A fresh, compact design.': { uz: 'Yangi, ixçam dizayn.', ru: 'Свежий компактный дизайн.' },
  'Marketing: plan campaigns and check every claim before anything goes out.': {
    uz: 'Marketing: kampaniyalarni rejalaştiring va biror narsa çiqişidan oldin har bir da’voni tekşiring.',
    ru: 'Маркетинг: планируйте кампании и проверяйте каждое утверждение до публикации.',
  },
  'HR: keep HR records private, and welcome new people with an onboarding checklist.': {
    uz: 'HR: kadrlar hujjatlarini maxfiy saqlang va yangi xodimlarni moslaşuv róyxati bilan kutib oling.',
    ru: 'HR: храните кадровые записи в тайне и встречайте новичков чек-листом адаптации.',
  },
  'Add a pack after a review, and remove it without losing anything.': {
    uz: 'Tóplamni kórib çiqqandan keyin qóşing va heç narsa yóqotmasdan olib taşlang.',
    ru: 'Добавляйте пакет после проверки и удаляйте без потерь.',
  },
  'More models, and documents': {
    uz: 'Kóproq modellar va hujjatlar',
    ru: 'Больше моделей и документы',
  },
  'More AI providers to choose from, including Gemini, Azure OpenAI and Amazon Bedrock.': {
    uz: 'Tanlaş uçun kóproq AI provayderlar, jumladan Gemini, Azure OpenAI va Amazon Bedrock.',
    ru: 'Больше ИИ-провайдеров на выбор, включая Gemini, Azure OpenAI и Amazon Bedrock.',
  },
  'Assistants can read PDF and Office documents. Files can be checked for malware first.': {
    uz: 'Yordamçilar PDF va Office hujjatlarini óqiy oladi. Fayllarni avval zararli dasturlarga tekşiriş mumkin.',
    ru: 'Ассистенты читают PDF и документы Office. Файлы можно сначала проверять на вредоносное ПО.',
  },
  'Every assistant is tested before it is published.': {
    uz: 'Har bir yordamçi e’lon qilinişidan oldin sinovdan ótkaziladi.',
    ru: 'Каждый ассистент проходит проверку перед публикацией.',
  },
  'Backups can run on a schedule.': {
    uz: 'Zaxira nusxalarni jadval bóyiça oliş mumkin.',
    ru: 'Резервное копирование можно запускать по расписанию.',
  },

  // Privacy and terms.
  'On this page': { uz: 'Uşbu sahifada', ru: 'На этой странице' },
  'If a translation differs from the English text, the English text applies.': {
    uz: 'Agar tarjima inglizça matndan farq qilsa, inglizça matn amal qiladi.',
    ru: 'Если перевод расходится с английским текстом, действует английский текст.',
  },
  'How Ensemus handles personal data, in plain words.': {
    uz: 'Ensemus şaxsiy ma’lumotlar bilan qanday işlaşi — oddiy sózlar bilan.',
    ru: 'Как Ensemus обращается с персональными данными — простыми словами.',
  },
  'Privacy, in plain words': {
    uz: 'Maxfiylik — oddiy sózlar bilan',
    ru: 'Конфиденциальность простыми словами',
  },
  'What we collect, why, and what stays yours.': {
    uz: 'Biz nimani yiǵamiz, nega va nima sizniki bólib qoladi.',
    ru: 'Что мы собираем, зачем и что остаётся вашим.',
  },
  'This website': { uz: 'Uşbu sayt', ru: 'Этот сайт' },
  'This website loads nothing from other companies: no analytics, no advertising and no fonts from elsewhere. It remembers your light or dark choice and your language in your own browser.':
    {
      uz: 'Bu sayt boşqa kompaniyalardan heç narsa yuklamaydi: na analitika, na reklama, na taşqi şriftlar. U yoruǵ yoki qoronǵi rejim tanlovingizni va tilingizni óz brauzeringizda eslab qoladi.',
      ru: 'Этот сайт ничего не загружает от других компаний: никакой аналитики, рекламы и сторонних шрифтов. Он запоминает выбор светлой или тёмной темы и язык в вашем браузере.',
    },
  'Your account': { uz: 'Hisobingiz', ru: 'Ваш аккаунт' },
  'To create an account we need your name, your email address and a password. Signing in sets a cookie that keeps you signed in. We never store your password itself, only a form of it that cannot be turned back.':
    {
      uz: 'Hisob yaratiş uçun ismingiz, elektron poçta manzilingiz va parol kerak. Tizimga kirganingizda sizni tizimda saqlab turadigan cookie órnatiladi. Biz parolingizning ózini heç qaçon saqlamaymiz — faqat uni qayta tiklab bólmaydigan şaklini saqlaymiz.',
      ru: 'Чтобы создать аккаунт, нам нужны ваше имя, адрес электронной почты и пароль. При входе устанавливается cookie, который сохраняет вход. Мы никогда не храним сам пароль — только его форму, которую нельзя обратить.',
    },
  'Your organization’s data': { uz: 'Taşkilotingiz ma’lumotlari', ru: 'Данные вашей организации' },
  'What your organization puts into Ensemus stays its own. Each organization is kept apart from every other, and only the people your organization allows can see its work.':
    {
      uz: 'Taşkilotingiz Ensemus’ga kiritgan narsalar óziniki bólib qoladi. Har bir taşkilot boşqalardan alohida saqlanadi va uning işlarini faqat taşkilotingiz ruxsat bergan odamlar kóra oladi.',
      ru: 'То, что ваша организация вносит в Ensemus, остаётся её собственностью. Каждая организация отделена от других, и её работу видят только люди, которым она это разрешила.',
    },
  'On Ensemus Cloud, we run the service and store your organization’s data.': {
    uz: 'Ensemus Cloud’da xizmatni biz yuritamiz va taşkilotingiz ma’lumotlarini saqlaymiz.',
    ru: 'В Ensemus Cloud мы обеспечиваем работу сервиса и храним данные вашей организации.',
  },
  'With your own models, we run the service and you choose the AI providers.': {
    uz: 'Óz modellaringiz bilan xizmatni biz yuritamiz, AI provayderlarni esa siz tanlaysiz.',
    ru: 'Со своими моделями сервис обеспечиваем мы, а ИИ-провайдеров выбираете вы.',
  },
  'With Ensemus Sovereign, your organization runs everything itself.': {
    uz: 'Ensemus Sovereign bilan taşkilotingiz hammasini ózi yuritadi.',
    ru: 'С Ensemus Sovereign ваша организация управляет всем сама.',
  },
  'AI models': { uz: 'AI modellar', ru: 'ИИ-модели' },
  'AI features use models approved for your organization. Your organization’s rules decide what those models may receive.':
    {
      uz: 'AI imkoniyatlari taşkilotingiz uçun tasdiqlangan modellardan foydalanadi. Bu modellar nimani olişi mumkinligini taşkilotingiz qoidalari belgilaydi.',
      ru: 'Функции ИИ используют модели, одобренные для вашей организации. Правила вашей организации решают, что эти модели могут получать.',
    },
  Questions: { uz: 'Savollar', ru: 'Вопросы' },
  'How to reach us': { uz: 'Biz bilan qanday boǵlaniş mumkin', ru: 'Как с нами связаться' },
  'The terms for using Ensemus, in plain words.': {
    uz: 'Ensemus’dan foydalaniş şartlari — oddiy sózlar bilan.',
    ru: 'Условия использования Ensemus — простыми словами.',
  },
  'Terms, in plain words': { uz: 'Şartlar — oddiy sózlar bilan', ru: 'Условия простыми словами' },
  'What you can expect from us, and what we ask of you.': {
    uz: 'Bizdan nimani kutişingiz mumkin va sizdan nimani sóraymiz.',
    ru: 'Чего ждать от нас и о чём мы просим вас.',
  },
  'The service': { uz: 'Xizmat', ru: 'Сервис' },
  'Ensemus is in early access and keeps improving, so features may change as we build.': {
    uz: 'Ensemus erta kiriş bosqiçida va doimiy takomillaşmoqda, şuning uçun imkoniyatlar rivojlaniş davomida ózgarişi mumkin.',
    ru: 'Ensemus находится в раннем доступе и постоянно улучшается, поэтому возможности могут меняться.',
  },
  'The docs describe how each part works.': {
    uz: 'Har bir qism qanday işlaşi qóllanmalarda tasvirlangan.',
    ru: 'Как работает каждая часть, описано в документации.',
  },
  'Your data': { uz: 'Ma’lumotlaringiz', ru: 'Ваши данные' },
  'Your organization’s data stays yours. We use it to run the service for you, and for nothing else.':
    {
      uz: 'Taşkilotingiz ma’lumotlari sizniki bólib qoladi. Biz ulardan faqat siz uçun xizmatni yuritişda foydalanamiz, boşqa heç narsa uçun emas.',
      ru: 'Данные вашей организации остаются вашими. Мы используем их только для работы сервиса для вас и ни для чего другого.',
    },
  'Using assistants': { uz: 'Yordamçilardan foydalaniş', ru: 'Работа с ассистентами' },
  'Assistants can be wrong. Review what they produce before you rely on it. Consequential actions wait for a person’s approval, so a person stays responsible for them.':
    {
      uz: 'Yordamçilar xato qilişi mumkin. Ular yaratgan narsaga tayanişdan oldin uni tekşirib çiqing. Muhim amallar inson tasdiǵini kutadi, şuning uçun ular uçun inson javobgar bólib qoladi.',
      ru: 'Ассистенты могут ошибаться. Проверяйте результат, прежде чем на него полагаться. Важные действия ждут одобрения человека, поэтому ответственность за них остаётся за человеком.',
    },
  'Fair use': { uz: 'Halol foydalaniş', ru: 'Добросовестное использование' },
  'Do not use Ensemus to break the law, to harm others, or to get around its security.': {
    uz: 'Ensemus’dan qonunni buziş, boşqalarga zarar yetkaziş yoki uning xavfsizligini çetlab ótiş uçun foydalanmang.',
    ru: 'Не используйте Ensemus, чтобы нарушать закон, вредить другим или обходить его защиту.',
  },

  // Docs.
  'Guides to every part of Ensemus, from your first sign-in to your first approved run.': {
    uz: 'Ensemus’ning har bir qismi bóyiça qóllanmalar — birinçi kirişdan birinçi tasdiqlangan işga tuşirişgaça.',
    ru: 'Руководства по каждой части Ensemus — от первого входа до первого одобренного запуска.',
  },
  'Learn Ensemus': { uz: 'Ensemus’ni órganing', ru: 'Изучите Ensemus' },
  Sections: { uz: 'Bólimlar', ru: 'Разделы' },
  'Start here': { uz: 'Şu yerdan boşlang', ru: 'Начните здесь' },
  'Browse by topic': { uz: 'Mavzular bóyiça', ru: 'По темам' },
  'Your organization': { uz: 'Taşkilotingiz', ru: 'Ваша организация' },
  'Set up your organization, invite people and find your way around.': {
    uz: 'Taşkilotingizni sozlang, odamlarni taklif qiling va tizimni ózlaştiring.',
    ru: 'Настройте организацию, пригласите людей и освойтесь.',
  },
  'Plan work, give it owners, and decide what goes ahead.': {
    uz: 'Işlarni rejalaştiring, ularga ega tayinlang va nima davom etişini hal qiling.',
    ru: 'Планируйте работу, назначайте владельцев и решайте, что идёт дальше.',
  },
  'Bring in the tools your company already uses.': {
    uz: 'Kompaniyangiz allaqaçon foydalanayotgan vositalarni ulang.',
    ru: 'Подключите инструменты, которыми уже пользуется ваша компания.',
  },
  'Find anything you are allowed to see.': {
    uz: 'Kórişga ruxsatingiz bor har qanday narsani toping.',
    ru: 'Находите всё, что вам разрешено видеть.',
  },
  'Build, run and review the assistants that help your team.': {
    uz: 'Jamoangizga yordam beradigan yordamçilarni yarating, işga tuşiring va tekşiring.',
    ru: 'Создавайте, запускайте и проверяйте ассистентов, которые помогают вашей команде.',
  },
  'Sign-in, language, support and accessibility.': {
    uz: 'Kiriş, til, yordam va qulaylik.',
    ru: 'Вход, язык, поддержка и доступность.',
  },
  'Create your organization and take your first steps.': {
    uz: 'Taşkilotingizni yarating va ilk qadamlaringizni qóying.',
    ru: 'Создайте организацию и сделайте первые шаги.',
  },
  'Tell an assistant what you need, in your own words.': {
    uz: 'Yordamçiga nima kerakligini óz sózlaringiz bilan ayting.',
    ru: 'Скажите ассистенту своими словами, что вам нужно.',
  },
  'Decide what goes ahead, with everything in front of you.': {
    uz: 'Hamma narsani kóz oldingizda tutib, nima davom etişini hal qiling.',
    ru: 'Решайте, что идёт дальше, видя всё перед собой.',
  },
  Breadcrumb: { uz: 'Navigatsiya zanjiri', ru: 'Навигационная цепочка' },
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
      uz: 'Agar havolani kimdir yuborgan bólsa, u tóliq ekanini tekşiring yoki qayta yuborişni sórang.',
      ru: 'Если ссылку вам прислали, проверьте, что она скопирована целиком, или попросите прислать её ещё раз.',
    },
  'Go to your home page': { uz: 'Boş sahifaga ótiş', ru: 'Перейти на главную' },
  'Something interrupted this page': {
    uz: 'Sahifa oçilmay qoldi',
    ru: 'Страница не открылась',
  },
  'Something went wrong': { uz: 'Xatolik yuz berdi', ru: 'Что-то пошло не так' },
  'This page could not be shown. Nothing you saved has been lost.': {
    uz: 'Sahifani kórsatib bólmadi. Saqlangan ma’lumotlaringiz joyida.',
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
    uz: 'Sababini topişi uçun administratoringizga şu murojaat kodini bering:',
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
