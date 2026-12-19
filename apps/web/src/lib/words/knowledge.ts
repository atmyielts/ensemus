// Company knowledge: its first page, searching and asking.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const KNOWLEDGE: Phrases = {
  '(optional)': { uz: '(ixtiyoriy)', ru: '(необязательно)' },
  'Source passages': { uz: 'Manbadan parçalar', ru: 'Отрывки из источников' },
  '{count} passages found in documents you can read': {
    uz: 'Siz óqiy oladigan hujjatlarda {count} ta parça topildi',
    ru: {
      one: 'Найден {count} отрывок в документах, которые вы можете читать',
      few: 'Найдено {count} отрывка в документах, которые вы можете читать',
      many: 'Найдено {count} отрывков в документах, которые вы можете читать',
    },
  },
  'No matching passages': { uz: 'Mos parça topilmadi', ru: 'Подходящих отрывков нет' },
  'Nothing in the documents you can read uses those words. Try fewer or different words.': {
    uz: 'Siz óqiy oladigan hujjatlarda bunday sózlar yóq. Kamroq yoki boşqa sózlarni sinab kóring.',
    ru: 'В документах, которые вы можете читать, этих слов нет. Попробуйте меньше слов или другие.',
  },
  'From {link}': { uz: 'Manba: {link}', ru: 'Из: {link}' },
  'Propose a fact from this passage': {
    uz: 'Bu parçadan fakt taklif qiliş',
    ru: 'Предложить факт из этого отрывка',
  },
  'Nothing private in the question.': {
    uz: 'Savolda maxfiy narsa yóq.',
    ru: 'В вопросе нет ничего личного.',
  },
  'Everyday company matters.': {
    uz: 'Kompaniyaning kundalik işlari.',
    ru: 'Повседневные дела компании.',
  },
  'Business-sensitive details, such as prices, plans or contracts.': {
    uz: 'Biznes uçun nozik tafsilotlar: narxlar, rejalar yoki şartnomalar.',
    ru: 'Важные для бизнеса подробности: цены, планы или договоры.',
  },
  'The most private details, such as personal information about someone.': {
    uz: 'Eng maxfiy tafsilotlar, masalan, birovning şaxsiy ma’lumotlari.',
    ru: 'Самое личное, например персональные данные о ком-то.',
  },
  ' or ': { uz: ' yoki ', ru: ' или ' },
  'For questions up to {level}.': {
    uz: 'Savollar uçun eng yuqori daraja: {level}.',
    ru: 'Для вопросов до уровня «{level}».',
  },
  'Open original source': { uz: 'Asl manbani oçiş', ru: 'Открыть исходный документ' },
  'From an earlier version of this document': {
    uz: 'Bu hujjatning oldingi versiyasidan',
    ru: 'Из прежней версии этого документа',
  },
  'From the current version': { uz: 'Joriy versiyadan', ru: 'Из текущей версии' },
  '(version {version})': { uz: '({version}-versiya)', ru: '(версия {version})' },
  '· last changed {when}': { uz: '· oxirgi ózgariş: {when}', ru: '· последнее изменение: {when}' },
  'A newer version of this document has arrived since. Check this passage before you rely on it.': {
    uz: 'Keyin bu hujjatning yangiroq versiyasi kelgan. Bu parçaga tayanişdan oldin uni tekşiring.',
    ru: 'С тех пор появилась более новая версия документа. Проверьте этот отрывок, прежде чем на него полагаться.',
  },
  'This model isn’t available on your plan yet. Add your own model to use it.': {
    uz: 'Bu model tarifingizda hali mavjud emas. Undan foydalaniş uçun óz modelingizni qóşing.',
    ru: 'Эта модель пока недоступна на вашем тарифе. Чтобы пользоваться ею, добавьте свою модель.',
  },
  'No approved AI model could take this question with the passages it needs, so no answer was written. Ask an owner or admin to check the approval for answers in the AI model settings, then ask again.':
    {
      uz: 'Bu savolni unga kerakli parçalar bilan heç qaysi tasdiqlangan AI model ola olmadi, şuning uçun javob yozilmadi. Ega yoki administratordan AI model sozlamalarida javoblar uçun tasdiqni tekşirişini sórang, keyin savolni qayta bering.',
      ru: 'Ни одна одобренная модель ИИ не смогла принять этот вопрос вместе с нужными отрывками, поэтому ответ не написан. Попросите владельца или администратора проверить одобрение для ответов в настройках моделей ИИ и спросите снова.',
    },
  '{amount} estimated': { uz: '{amount} (taxminan)', ru: '{amount} (оценка)' },
  'Company knowledge': { uz: 'Kompaniya bilimlari', ru: 'Знания компании' },
  'The documents your team relies on. Find a passage in them, or ask a question and see exactly where the answer came from.':
    {
      uz: 'Jamoangiz tayanadigan hujjatlar. Ulardan parça toping yoki savol bering va javob aynan qayerdan olinganini kóring.',
      ru: 'Документы, на которые опирается ваша команда. Найдите в них отрывок или задайте вопрос и увидите, откуда взят ответ.',
    },
  'Add a source': { uz: 'Manba qóşiş', ru: 'Добавить источник' },
  'Your company library is empty': {
    uz: 'Kompaniyangiz kutubxonasi bóş',
    ru: 'Библиотека компании пуста',
  },
  'Add documents your team relies on, and you can search them and ask questions about them here.': {
    uz: 'Jamoangiz tayanadigan hujjatlarni qóşing, şunda ularni şu yerda qidirib, ular haqida savol bera olasiz.',
    ru: 'Добавьте документы, на которые опирается ваша команда, и здесь можно будет искать по ним и задавать вопросы.',
  },
  'When someone shares documents with you, you can search them and ask questions about them here.':
    {
      uz: 'Kimdir siz bilan hujjat ulaşganda, ularni şu yerda qidirib, ular haqida savol bera olasiz.',
      ru: 'Когда кто-то поделится с вами документами, здесь можно будет искать по ним и задавать вопросы.',
    },
  'Knowledge sources': { uz: 'Bilim manbalari', ru: 'Источники знаний' },
  'Source with limited access': {
    uz: 'Kirişi çeklangan manba',
    ru: 'Источник с ограниченным доступом',
  },
  'Connected source': { uz: 'Ulangan manba', ru: 'Подключённый источник' },
  'Uploaded file': { uz: 'Yuklangan fayl', ru: 'Загруженный файл' },
  '· searchable since {when}': {
    uz: '· qidiruvda: {when} dan beri',
    ru: '· доступен для поиска с {when}',
  },
  '· Its contents are not shared with you.': {
    uz: '· Mazmuni sizga oçilmagan.',
    ru: '· Его содержимое вам не открыто.',
  },
  'More sources': { uz: 'Yana manbalar', ru: 'Ещё источники' },
  'My knowledge answers': { uz: 'Bilimlar bóyiça javoblarim', ru: 'Мои ответы по знаниям' },
  'My answers': { uz: 'Javoblarim', ru: 'Мои ответы' },
  'The questions you have asked and their answers. Only you can see them.': {
    uz: 'Siz bergan savollar va ularning javoblari. Ularni faqat siz kóra olasiz.',
    ru: 'Ваши вопросы и ответы на них. Их видите только вы.',
  },
  'Ask a question': { uz: 'Savol beriş', ru: 'Задать вопрос' },
  'No questions yet': { uz: 'Hali savol yóq', ru: 'Вопросов пока нет' },
  'Ask about your company’s documents, and each answer is kept here with the passages it came from.':
    {
      uz: 'Kompaniyangiz hujjatlari haqida sórang, har bir javob olingan parçalari bilan şu yerda saqlanadi.',
      ru: 'Спросите о документах компании, и каждый ответ сохранится здесь вместе с отрывками, из которых он взят.',
    },
  'Your questions': { uz: 'Savollaringiz', ru: 'Ваши вопросы' },
  'Asked {when}': { uz: 'Sóralgan: {when}', ru: 'Задан {when}' },
  'More answers': { uz: 'Yana javoblar', ru: 'Ещё ответы' },
  'Ask company knowledge': { uz: 'Kompaniya bilimlaridan sóraş', ru: 'Спросить знания компании' },
  'Ask in your own words. The answer is written from the documents you can read, and shows you the passages it used.':
    {
      uz: 'Óz sózlaringiz bilan sórang. Javob siz óqiy oladigan hujjatlardan yoziladi va foydalanilgan parçalarni kórsatadi.',
      ru: 'Спросите своими словами. Ответ составляется по документам, которые вы можете читать, и показывает использованные отрывки.',
    },
  'No AI model is approved to answer questions right now, so a question asked here cannot be answered.':
    {
      uz: 'Hozir savollarga javob beriş uçun heç qaysi AI model tasdiqlanmagan, şuning uçun bu yerda berilgan savolga javob bólmaydi.',
      ru: 'Сейчас ни одна модель ИИ не одобрена для ответов, поэтому на заданный здесь вопрос ответа не будет.',
    },
  '{link} first.': { uz: 'Avval {link}.', ru: 'Сначала {link}.' },
  'Approve a model for answers': {
    uz: 'javoblar uçun model tasdiqlang',
    ru: 'одобрите модель для ответов',
  },
  'Ask an owner or admin to approve one for answers.': {
    uz: 'Ega yoki administratordan javoblar uçun model tasdiqlaşni sórang.',
    ru: 'Попросите владельца или администратора одобрить модель для ответов.',
  },
  'Until then, you can {link} by its words.': {
    uz: 'Ungaça sózlari bóyiça {link} mumkin.',
    ru: 'А пока можно {link} по словам.',
  },
  'find a passage': { uz: 'parça topiş', ru: 'найти отрывок' },
  'Your question stays private to you, and it only goes to an AI model your company has approved for its level of privacy.':
    {
      uz: 'Savolingiz faqat ózingizga kórinadi va faqat kompaniyangiz óşa maxfiylik darajasi uçun tasdiqlagan AI modelga yuboriladi.',
      ru: 'Ваш вопрос виден только вам и уходит только в модель ИИ, которую компания одобрила для этого уровня конфиденциальности.',
    },
  'Your question': { uz: 'Savolingiz', ru: 'Ваш вопрос' },
  'For example: What is our notice period for ending a supplier contract?': {
    uz: 'Masalan: yetkazib beruvçi bilan şartnomani tugatiş uçun neça kun oldin xabar beramiz?',
    ru: 'Например: за сколько мы предупреждаем о расторжении договора с поставщиком?',
  },
  'How private is your question?': {
    uz: 'Savolingiz qançalik maxfiy?',
    ru: 'Насколько конфиденциален ваш вопрос?',
  },
  'Pick the level of the most private detail you mention. If no AI model is approved for that level, your question is not sent anywhere.':
    {
      uz: 'Siz eslatgan eng maxfiy tafsilotning darajasini tanlang. Bu daraja uçun AI model tasdiqlanmagan bólsa, savolingiz heç qayerga yuborilmaydi.',
      ru: 'Выберите уровень самой личной подробности, которую упоминаете. Если для него не одобрена модель ИИ, вопрос никуда не уйдёт.',
    },
  'The most private level with an approved model is {highest}.': {
    uz: 'Tasdiqlangan model bor eng maxfiy daraja: {highest}.',
    ru: 'Самый высокий уровень с одобренной моделью: {highest}.',
  },
  'Which AI model should answer?': {
    uz: 'Qaysi AI model javob bersin?',
    ru: 'Какая модель ИИ должна ответить?',
  },
  'Find a passage': { uz: 'Parça topiş', ru: 'Найти отрывок' },
  'Find a source passage': { uz: 'Manbadan parça topiş', ru: 'Найти отрывок в источнике' },
  'Look up words in the documents you can read and see the exact passages that use them. Nothing you type here is sent to an AI model.':
    {
      uz: 'Siz óqiy oladigan hujjatlardan sózlarni qidiring va ular işlatilgan aniq parçalarni kóring. Bu yerda yozganingiz AI modelga yuborilmaydi.',
      ru: 'Найдите слова в документах, которые вы можете читать, и увидите точные отрывки с ними. То, что вы здесь вводите, не отправляется модели ИИ.',
    },
  'Words to look for': { uz: 'Qidiriladigan sózlar', ru: 'Какие слова искать' },
  'For example: notice period': {
    uz: 'Masalan: ogohlantiriş muddati',
    ru: 'Например: срок уведомления',
  },
  'Knowledge answer': { uz: 'Bilimlar bóyiça javob', ru: 'Ответ по знаниям' },
  'Back to my answers': { uz: 'Javoblarimga qaytiş', ru: 'Назад к моим ответам' },
  'Your question is waiting its turn. The answer appears here when it is ready.': {
    uz: 'Savolingiz navbatda turibdi. Javob tayyor bólganda şu yerda kórinadi.',
    ru: 'Ваш вопрос ждёт очереди. Ответ появится здесь, когда будет готов.',
  },
  'Your answer is being written from your documents now.': {
    uz: 'Hozir hujjatlaringiz asosida javob yozilmoqda.',
    ru: 'Ответ сейчас составляется по вашим документам.',
  },
  'Check for an update': { uz: 'Yangilanganini tekşiriş', ru: 'Проверить обновления' },
  Answer: { uz: 'Javob', ru: 'Ответ' },
  'Sources for this answer': { uz: 'Bu javob manbalari', ru: 'Источники этого ответа' },
  'Where this answer comes from': { uz: 'Bu javob qayerdan olingan', ru: 'Откуда этот ответ' },
  'Each passage is quoted from a document you can read. Open a document to see the passage in its place.':
    {
      uz: 'Har bir parça siz óqiy oladigan hujjatdan keltirilgan. Parçani óz órnida kóriş uçun hujjatni oçing.',
      ru: 'Каждый отрывок взят из документа, который вы можете читать. Откройте документ, чтобы увидеть отрывок на его месте.',
    },
  'No passage in your documents answers this. Try asking more specifically, or add a document that covers it.':
    {
      uz: 'Hujjatlaringizdagi heç qaysi parça bunga javob bermaydi. Aniqroq sórang yoki bu mavzudagi hujjatni qóşing.',
      ru: 'Ни один отрывок в ваших документах не отвечает на это. Спросите точнее или добавьте документ на эту тему.',
    },
  'This question could not be answered with your current access and the AI models your company allows at its level of privacy.':
    {
      uz: 'Bu savolga hozirgi kiriş huquqingiz va kompaniyangiz óşa maxfiylik darajasida ruxsat bergan AI modellar bilan javob berib bólmadi.',
      ru: 'На этот вопрос нельзя ответить с вашим текущим доступом и моделями ИИ, которые компания разрешает для его уровня конфиденциальности.',
    },
  'The answer could not be finished. Check that the documents are still available, then ask again.':
    {
      uz: 'Javobni tugatib bólmadi. Hujjatlar hali mavjudligini tekşiring, keyin qayta sórang.',
      ru: 'Ответ не удалось завершить. Проверьте, что документы ещё доступны, и спросите снова.',
    },
  'How private': { uz: 'Maxfiylik darajasi', ru: 'Уровень конфиденциальности' },
  Asked: { uz: 'Sóralgan vaqti', ru: 'Задан' },
  'AI model cost': { uz: 'AI model xarajati', ru: 'Стоимость модели ИИ' },
  'Ask another question': { uz: 'Yana savol beriş', ru: 'Задать ещё вопрос' },
  'Ask question': { uz: 'Savol beriş', ru: 'Задать вопрос' },
  'Find passages': { uz: 'Parçalarni topiş', ru: 'Найти отрывки' },
};
