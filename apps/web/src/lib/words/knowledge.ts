// Company knowledge: its first page, searching and asking.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const KNOWLEDGE: Phrases = {
  '(optional)': { uz: '(ixtiyoriy)', ru: '(необязательно)' },
  'Source passages': { uz: 'Manbalardan parçalar', ru: 'Фрагменты из источников' },
  '{count} passages found in documents you can read': {
    uz: 'Sizga oçiq hujjatlardan {count} ta parça topildi',
    ru: {
      one: 'В доступных вам документах найден {count} фрагмент',
      few: 'В доступных вам документах найдено {count} фрагмента',
      many: 'В доступных вам документах найдено {count} фрагментов',
    },
  },
  'No matching passages': { uz: 'Mos parça topilmadi', ru: 'Подходящих фрагментов нет' },
  'Nothing in the documents you can read uses those words. Try fewer or different words.': {
    uz: 'Sizga oçiq hujjatlarda bu sózlar uçramadi. Sózlarni kamaytirib yoki boşqaça yozib kóring.',
    ru: 'В доступных вам документах таких слов нет. Сократите запрос или попробуйте другие слова.',
  },
  'From {link}': { uz: 'Manba: {link}', ru: 'Источник: {link}' },
  'Propose a fact from this passage': {
    uz: 'Şu parça asosida fakt taklif qiliş',
    ru: 'Предложить факт по этому фрагменту',
  },
  'Nothing private in the question.': {
    uz: 'Savolda maxfiy ma’lumot yóq.',
    ru: 'В вопросе нет ничего конфиденциального.',
  },
  'Everyday company matters.': {
    uz: 'Kompaniyaning odatdagi iş masalalari.',
    ru: 'Обычные рабочие вопросы компании.',
  },
  'Business-sensitive details, such as prices, plans or contracts.': {
    uz: 'Biznes uçun muhim ma’lumotlar, masalan, narxlar, rejalar yoki şartnomalar.',
    ru: 'Важные для бизнеса сведения, например цены, планы или договоры.',
  },
  'The most private details, such as personal information about someone.': {
    uz: 'Eng maxfiy ma’lumotlar, masalan, kimningdir şaxsiy ma’lumotlari.',
    ru: 'Самые закрытые сведения, например чьи-то персональные данные.',
  },
  ' or ': { uz: ' yoki ', ru: ' или ' },
  'For questions up to {level}.': {
    uz: 'Eng kópi bilan “{level}” darajasidagi savollar uçun.',
    ru: 'Для вопросов с уровнем не выше «{level}».',
  },
  'Open original source': { uz: 'Asl manbani oçiş', ru: 'Открыть первоисточник' },
  'From an earlier version of this document': {
    uz: 'Hujjatning oldingi versiyasidan olingan',
    ru: 'Из предыдущей версии документа',
  },
  'From the current version': {
    uz: 'Hujjatning joriy versiyasidan olingan',
    ru: 'Из текущей версии документа',
  },
  '(version {version})': { uz: '({version}-versiya)', ru: '(версия {version})' },
  '· last changed {when}': {
    uz: '· oxirgi ózgariş: {when}',
    ru: '· последнее изменение: {when}',
  },
  'A newer version of this document has arrived since. Check this passage before you rely on it.': {
    uz: 'Keyinroq hujjatning yangi versiyasi qóşilgan. Bu parçadan foydalanişdan oldin uni tekşiring.',
    ru: 'С тех пор появилась новая версия документа. Проверьте этот фрагмент, прежде чем на него опираться.',
  },
  'This model isn’t available on your plan yet. Add your own model to use it.': {
    uz: 'Tarifingizda hali bu model yóq. Undan foydalaniş uçun óz modelingizni qóşing.',
    ru: 'На вашем тарифе эта модель пока недоступна. Чтобы ею пользоваться, добавьте свою модель.',
  },
  'No approved AI model could take this question with the passages it needs, so no answer was written. Ask an owner or admin to check the approval for answers in the AI model settings, then ask again.':
    {
      uz: 'Tasdiqlangan AI modellarining heç biri bu savolni kerakli parçalar bilan qabul qila olmadi, şuning uçun javob yozilmadi. Taşkilot egasi yoki administratordan AI modellari sozlamalarida javoblar uçun berilgan tasdiqni tekşirişni sórang, keyin savolni qayta bering.',
      ru: 'Ни одна одобренная модель ИИ не смогла принять вопрос вместе с нужными фрагментами, поэтому ответа нет. Попросите владельца организации или администратора проверить в настройках моделей ИИ, какие модели одобрены для ответов, и задайте вопрос снова.',
    },
  '{amount} estimated': { uz: 'taxminan {amount}', ru: 'примерно {amount}' },
  'Company knowledge': { uz: 'Kompaniya bilimlar bazasi', ru: 'База знаний компании' },
  'The documents your team relies on. Find a passage in them, or ask a question and see exactly where the answer came from.':
    {
      uz: 'Jamoangiz foydalanadigan hujjatlar. Kerakli parçani toping yoki savol bering: javob qayerdan olingani aniq kórinadi.',
      ru: 'Документы, с которыми работает ваша команда. Найдите в них нужный фрагмент или задайте вопрос: в ответе будет указано, откуда он взят.',
    },
  'Add a source': { uz: 'Manba qóşiş', ru: 'Добавить источник' },
  'Your company library is empty': {
    uz: 'Bilimlar bazasi hozirça bóş',
    ru: 'В базе знаний пока пусто',
  },
  'Add documents your team relies on, and you can search them and ask questions about them here.': {
    uz: 'Jamoangizga kerak bóladigan hujjatlarni qóşing. Şundan keyin ular içida qidirib, savol berişingiz mumkin.',
    ru: 'Добавьте документы, с которыми работает ваша команда. После этого по ним можно будет искать и задавать вопросы.',
  },
  'When someone shares documents with you, you can search them and ask questions about them here.':
    {
      uz: 'Kimdir sizga hujjat oçsa, şu yerda uning içida qidirib, savol berişingiz mumkin.',
      ru: 'Когда вам откроют доступ к документам, здесь можно будет искать по ним и задавать вопросы.',
    },
  'Knowledge sources': { uz: 'Bilimlar bazasi manbalari', ru: 'Источники базы знаний' },
  'Source with limited access': {
    uz: 'Hammaga oçiq bólmagan manba',
    ru: 'Источник с ограниченным доступом',
  },
  'Connected source': { uz: 'Ulangan tizimdan', ru: 'Из подключённой системы' },
  'Uploaded file': { uz: 'Yuklangan fayl', ru: 'Загруженный файл' },
  '· searchable since {when}': {
    uz: '· qidiruvga qóşilgan: {when}',
    ru: '· добавлено в поиск: {when}',
  },
  '· Its contents are not shared with you.': {
    uz: '· Mazmuni sizga oçilmagan.',
    ru: '· Содержимое вам не открыто.',
  },
  'More sources': { uz: 'Yana manbalar', ru: 'Ещё источники' },
  'My knowledge answers': {
    uz: 'Bilimlar bazasidan olgan javoblarim',
    ru: 'Мои ответы из базы знаний',
  },
  'My answers': { uz: 'Javoblarim', ru: 'Мои ответы' },
  'The questions you have asked and their answers. Only you can see them.': {
    uz: 'Siz bergan savollar va ularga javoblar. Ularni faqat siz kóra olasiz.',
    ru: 'Ваши вопросы и ответы на них. Их видите только вы.',
  },
  'Ask a question': { uz: 'Savol beriş', ru: 'Задать вопрос' },
  'No questions yet': { uz: 'Hali savollar yóq', ru: 'Вопросов пока нет' },
  'Ask about your company’s documents, and each answer is kept here with the passages it came from.':
    {
      uz: 'Kompaniya hujjatlari bóyiça savol bering. Har bir javob qaysi parçalardan olingani bilan birga şu yerda saqlanadi.',
      ru: 'Задайте вопрос по документам компании. Каждый ответ сохранится здесь вместе с фрагментами, на которых он основан.',
    },
  'Your questions': { uz: 'Savollaringiz', ru: 'Ваши вопросы' },
  'Asked {when}': { uz: 'Savol berilgan: {when}', ru: 'Вопрос задан: {when}' },
  'More answers': { uz: 'Yana javoblar', ru: 'Ещё ответы' },
  'Ask company knowledge': { uz: 'Bilimlar bazasiga savol beriş', ru: 'Вопрос к базе знаний' },
  'Ask in your own words. The answer is written from the documents you can read, and shows you the passages it used.':
    {
      uz: 'Savolni óz sózlaringiz bilan yozing. Javob siz óqiy oladigan hujjatlar asosida yoziladi va qaysi parçalardan olingani kórsatiladi.',
      ru: 'Спросите своими словами. Ответ составляется по доступным вам документам, и к нему приложены использованные фрагменты.',
    },
  'No AI model is approved to answer questions right now, so a question asked here cannot be answered.':
    {
      uz: 'Hozir savollarga javob beriş uçun AI modeli tasdiqlanmagan, şuning uçun bu yerda berilgan savolga javob kelmaydi.',
      ru: 'Сейчас для ответов на вопросы не одобрена ни одна модель ИИ, поэтому ответить здесь на вопрос не получится.',
    },
  '{link} first.': { uz: 'Avval {link}.', ru: 'Сначала {link}.' },
  'Approve a model for answers': {
    uz: 'javob beradigan modelni tasdiqlang',
    ru: 'одобрите модель для ответов',
  },
  'Ask an owner or admin to approve one for answers.': {
    uz: 'Taşkilot egasi yoki administratordan javob beradigan modelni tasdiqlaşni sórang.',
    ru: 'Попросите владельца организации или администратора одобрить модель для ответов.',
  },
  'Until then, you can {link} by its words.': {
    uz: 'Hozirça hujjatlardan sózlar bóyiça {link} mumkin.',
    ru: 'А пока можно {link} по словам.',
  },
  'find a passage': { uz: 'parça topiş', ru: 'найти фрагмент' },
  'Your question stays private to you, and it only goes to an AI model your company has approved for its level of privacy.':
    {
      uz: 'Savolingizni faqat ózingiz kórasiz. U faqat kompaniyangiz şu maxfiylik darajasi uçun tasdiqlagan AI modeliga yuboriladi.',
      ru: 'Ваш вопрос видите только вы. Он отправляется только в ту модель ИИ, которую компания одобрила для этого уровня конфиденциальности.',
    },
  'Your question': { uz: 'Savolingiz', ru: 'Ваш вопрос' },
  'For example: What is our notice period for ending a supplier contract?': {
    uz: 'Masalan: yetkazib beruvçi bilan şartnomani bekor qilişdan neça kun oldin xabar berişimiz kerak?',
    ru: 'Например: за сколько дней мы должны предупредить поставщика о расторжении договора?',
  },
  'How private is your question?': {
    uz: 'Savolingiz qançalik maxfiy?',
    ru: 'Насколько конфиденциален ваш вопрос?',
  },
  'Pick the level of the most private detail you mention. If no AI model is approved for that level, your question is not sent anywhere.':
    {
      uz: 'Savoldagi eng maxfiy ma’lumotga mos darajani tanlang. Agar bu daraja uçun AI modeli tasdiqlanmagan bólsa, savol heç qayerga yuborilmaydi.',
      ru: 'Выберите уровень по самым закрытым сведениям в вопросе. Если для этого уровня не одобрена ни одна модель ИИ, вопрос никуда не отправится.',
    },
  'The most private level with an approved model is {highest}.': {
    uz: 'Tasdiqlangan modeli bor eng maxfiy daraja: “{highest}”.',
    ru: 'Самый высокий уровень, для которого есть одобренная модель: «{highest}».',
  },
  'Which AI model should answer?': {
    uz: 'Qaysi AI modeli javob bersin?',
    ru: 'Какая модель ИИ должна ответить?',
  },
  'Find a passage': { uz: 'Hujjatlardan parça topiş', ru: 'Найти фрагмент' },
  'Find a source passage': { uz: 'Manbalardan parça topiş', ru: 'Поиск фрагмента в источниках' },
  'Look up words in the documents you can read and see the exact passages that use them. Nothing you type here is sent to an AI model.':
    {
      uz: 'Sizga oçiq hujjatlardan sózlarni qidiring va ular uçragan parçalarni kóring. Bu yerda yozganlaringiz AI modeliga yuborilmaydi.',
      ru: 'Ищите слова в доступных вам документах и смотрите фрагменты, где они встречаются. То, что вы здесь вводите, не отправляется в модель ИИ.',
    },
  'Words to look for': { uz: 'Qidiriladigan sózlar', ru: 'Что искать' },
  'For example: notice period': {
    uz: 'Masalan: xabardor qiliş muddati',
    ru: 'Например: срок уведомления',
  },
  'Knowledge answer': { uz: 'Bilimlar bazasi javobi', ru: 'Ответ из базы знаний' },
  'Back to my answers': { uz: 'Javoblarimga qaytiş', ru: 'Назад к моим ответам' },
  'Your question is waiting its turn. The answer appears here when it is ready.': {
    uz: 'Savolingiz navbatda. Javob tayyor bólgaç, şu yerda kórinadi.',
    ru: 'Ваш вопрос в очереди. Ответ появится здесь, когда будет готов.',
  },
  'Your answer is being written from your documents now.': {
    uz: 'Hujjatlaringiz asosida javob tayyorlanmoqda.',
    ru: 'Ответ готовится по вашим документам.',
  },
  'Check for an update': { uz: 'Javob tayyorligini tekşiriş', ru: 'Проверить, готов ли ответ' },
  Answer: { uz: 'Javob', ru: 'Ответ' },
  'Sources for this answer': { uz: 'Javob manbalari', ru: 'Источники ответа' },
  'Where this answer comes from': { uz: 'Javob qayerdan olingan', ru: 'Откуда взят ответ' },
  'Each passage is quoted from a document you can read. Open a document to see the passage in its place.':
    {
      uz: 'Har bir parça sizga oçiq hujjatdan olingan. Parçani hujjat içida kóriş uçun hujjatni oçing.',
      ru: 'Каждый фрагмент взят из доступного вам документа. Откройте документ, чтобы увидеть фрагмент в тексте.',
    },
  'No passage in your documents answers this. Try asking more specifically, or add a document that covers it.':
    {
      uz: 'Hujjatlaringizda bu savolga javob beradigan parça topilmadi. Savolni aniqroq bering yoki şu mavzudagi hujjatni qóşing.',
      ru: 'В ваших документах нет фрагмента с ответом на этот вопрос. Спросите точнее или добавьте документ на эту тему.',
    },
  'This question could not be answered with your current access and the AI models your company allows at its level of privacy.':
    {
      uz: 'Hozirgi ruxsatlaringiz va kompaniyangiz şu maxfiylik darajasi uçun ruxsat bergan AI modellari bilan bu savolga javob topilmadi.',
      ru: 'С вашим текущим доступом и моделями ИИ, которые компания разрешает для этого уровня конфиденциальности, ответить на вопрос не удалось.',
    },
  'The answer could not be finished. Check that the documents are still available, then ask again.':
    {
      uz: 'Javob oxiriga yetmadi. Hujjatlar hali oçiqligini tekşirib, savolni qayta bering.',
      ru: 'Не удалось подготовить ответ. Проверьте, доступны ли ещё документы, и задайте вопрос снова.',
    },
  'How private': { uz: 'Maxfiylik darajasi', ru: 'Уровень конфиденциальности' },
  Asked: { uz: 'Savol berilgan vaqt', ru: 'Вопрос задан' },
  'AI model cost': { uz: 'AI modeli xarajati', ru: 'Расходы на модель ИИ' },
  'Ask another question': { uz: 'Yana savol beriş', ru: 'Задать ещё один вопрос' },
  'Ask question': { uz: 'Savol beriş', ru: 'Задать вопрос' },
  'Find passages': { uz: 'Parçalarni topiş', ru: 'Найти фрагменты' },
  'Ask a colleague': { uz: 'Hamkasbdan sóraş', ru: 'Спросить коллегу' },
  'They get it as a task and can answer in its comments. You are told when they do.': {
    uz: 'Savol hamkasbingizga vazifa bólib boradi, u izohlarda javob yozadi. Javob kelganda sizga xabar beramiz.',
    ru: 'Коллега получит вопрос как задачу и сможет ответить в комментариях. Мы сообщим вам об ответе.',
  },
  'Who may know': { uz: 'Kim bilişi mumkin', ru: 'Кто может знать' },
  'Send the question': { uz: 'Savolni yuboriş', ru: 'Отправить вопрос' },
  'When you have the answer, add it to Knowledge as a document, so nobody has to ask again.': {
    uz: 'Javobni olgaç, uni bilimlar bazasiga hujjat qilib qóşing. Şunda boşqalar qayta sóramaydi.',
    ru: 'Получив ответ, добавьте его в базу знаний как документ, чтобы никому не пришлось спрашивать снова.',
  },
};
