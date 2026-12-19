// One piece of work: its actions, comments, files, people, history and assistant chat.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const WORK_ITEM: Phrases = {
  'Write something first.': { uz: 'Avval nimadir yozing.', ru: 'Сначала напишите что-нибудь.' },
  'Keep it to {limit} characters, or attach a file instead.': {
    uz: '{limit} belgidan oşirmang yoki órniga fayl biriktiring.',
    ru: 'Не больше {limit} символов, или приложите вместо этого файл.',
  },
  'Change your comment': { uz: 'Izohingizni ózgartiring', ru: 'Измените свой комментарий' },
  'Write a comment': { uz: 'Izoh yozing', ru: 'Напишите комментарий' },
  'Mention someone': { uz: 'Kimnidir eslab ótiş', ru: 'Упомянуть человека' },
  'Who should hear about this?': {
    uz: 'Bundan kim xabar topişi kerak?',
    ru: 'Кому об этом сообщить?',
  },
  'They get a notice in their inbox, and an email if they have asked for one. You can also write @ and their full name in the comment.':
    {
      uz: 'Ular xabarlariga bildirişnoma oladi, sóragan bólsa, elektron poçtaga ham. Izohda @ va tóliq ismini yozsangiz ham bóladi.',
      ru: 'Они получат уведомление во входящие и письмо, если просили об этом. Можно также написать в комментарии @ и полное имя.',
    },
  'Saving your comment': { uz: 'Izohingiz saqlanmoqda', ru: 'Комментарий сохраняется' },
  'Save comment': { uz: 'Izohni saqlaş', ru: 'Сохранить комментарий' },
  'Add comment': { uz: 'Izoh qóşiş', ru: 'Добавить комментарий' },
  'Your comment was added.': { uz: 'Izohingiz qóşildi.', ru: 'Комментарий добавлен.' },
  'This changed while you were editing. Your text is still below. Saving replaces what is there now:':
    {
      uz: 'Siz tahrirlayotganingizda bu ózgardi. Matningiz hali ham quyida turibdi. Saqlasangiz, hozir u yerda turgan matn órniga yoziladi:',
      ru: 'Пока вы редактировали, данные изменились. Ваш текст по-прежнему ниже. При сохранении он заменит то, что там сейчас:',
    },
  Title: { uz: 'Nomi', ru: 'Название' },
  Details: { uz: 'Tafsilotlar', ru: 'Подробности' },
  None: { uz: 'Yóq', ru: 'Нет' },
  'Keep my text': { uz: 'Matnimni qoldiriş', ru: 'Оставить мой текст' },
  'Write what should be true when this is done.': {
    uz: 'Bu iş bajarilganda nima amalga oşgan bólişi kerakligini yozing.',
    ru: 'Напишите, что должно быть верно, когда это будет готово.',
  },
  'Optional.': { uz: 'Ixtiyoriy.', ru: 'Необязательно.' },
  'That is not a date.': { uz: 'Bu sana emas.', ru: 'Это не дата.' },
  'Save changes': { uz: 'Ózgarişlarni saqlaş', ru: 'Сохранить изменения' },
  'Choose which mail server this goes through.': {
    uz: 'Xat qaysi poçta serveri orqali ketişini tanlang.',
    ru: 'Выберите почтовый сервер для отправки.',
  },
  'Choose who approves this.': {
    uz: 'Buni kim tasdiqlaşini tanlang.',
    ru: 'Выберите, кто это согласует.',
  },
  'Check these addresses. Each one needs to be a whole email address.': {
    uz: 'Bu manzillarni tekşiring. Har biri tóliq elektron poçta manzili bólişi kerak.',
    ru: 'Проверьте эти адреса. Каждый должен быть полным адресом почты.',
  },
  'That is not a whole email address.': {
    uz: 'Bu tóliq elektron poçta manzili emas.',
    ru: 'Это не полный адрес почты.',
  },
  'Write a subject of up to 200 characters, on one line.': {
    uz: '200 belgigaça, bir qatorli mavzu yozing.',
    ru: 'Напишите тему до 200 символов, в одну строку.',
  },
  'Write the message.': { uz: 'Xabarni yozing.', ru: 'Напишите сообщение.' },
  'Send through': { uz: 'Qaysi ulaniş orqali', ru: 'Отправить через' },
  'Choose a connection': { uz: 'Ulanişni tanlang', ru: 'Выберите подключение' },
  To: { uz: 'Kimga', ru: 'Кому' },
  'One or more addresses, separated by commas.': {
    uz: 'Bitta yoki bir neça manzil, vergul bilan ajratilgan.',
    ru: 'Один или несколько адресов через запятую.',
  },
  'Copy to': { uz: 'Nusxa', ru: 'Копия' },
  'Blind copy to': { uz: 'Yaşirin nusxa', ru: 'Скрытая копия' },
  'Optional. The other recipients do not see these, and your approver does.': {
    uz: 'Ixtiyoriy. Boşqa oluvçilar bularni kórmaydi, tasdiqlovçi esa kóradi.',
    ru: 'Необязательно. Другие получатели их не увидят, а тот, кто согласует, увидит.',
  },
  'Replies go to': { uz: 'Javoblar manzili', ru: 'Ответы направлять на' },
  Subject: { uz: 'Mavzu', ru: 'Тема' },
  Message: { uz: 'Xabar', ru: 'Сообщение' },
  'Plain text. It is sent exactly as written.': {
    uz: 'Oddiy matn. Aynan yozilganiday yuboriladi.',
    ru: 'Простой текст. Отправится ровно как написано.',
  },
  'Who approves it?': { uz: 'Kim tasdiqlaydi?', ru: 'Кто согласует?' },
  'Someone other than you, who can see this work. They see exactly this.': {
    uz: 'Sizdan boşqa, bu işni kóra oladigan odam. U aynan şuni kóradi.',
    ru: 'Кто-то, кроме вас, кому видна эта работа. Он увидит ровно это.',
  },
  'Choose a person': { uz: 'Odamni tanlang', ru: 'Выберите человека' },
  'Nothing is sent until they approve. Once it goes it cannot be taken back.': {
    uz: 'U tasdiqlamaguniça heç narsa yuborilmaydi. Ketgandan keyin qaytarib olib bólmaydi.',
    ru: 'Ничего не отправится, пока он не согласует. Отправленное вернуть нельзя.',
  },
  'This closes the current version and its approval, even if it was already approved, and asks for a new one.':
    {
      uz: 'Bu joriy versiyani va uning tasdiǵini, hatto allaqaçon tasdiqlangan bólsa ham, yopadi va yangisini sóraydi.',
      ru: 'Это закроет текущую версию и её согласование, даже уже полученное, и запросит новое.',
    },
  'Ask for approval': { uz: 'Tasdiq sóraş', ru: 'Запросить согласование' },
  'Replace it and ask again': { uz: 'Almaştiriş va qayta sóraş', ru: 'Заменить и запросить снова' },
  Public: { uz: 'Ommaviy', ru: 'Общедоступный' },
  'Everyone in your organization. Nothing in it is secret.': {
    uz: 'Taşkilotingizdagi hamma. Unda sir tutiladigan narsa yóq.',
    ru: 'Все в вашей организации. Ничего секретного здесь нет.',
  },
  Internal: { uz: 'Içki', ru: 'Внутренний' },
  'Everyone in your organization.': {
    uz: 'Taşkilotingizdagi hamma.',
    ru: 'Все в вашей организации.',
  },
  Confidential: { uz: 'Maxfiy', ru: 'Конфиденциальный' },
  'Only the people on this work, plus your organization’s owners and admins.': {
    uz: 'Faqat şu işdagi odamlar hamda taşkilotingiz egalari va administratorlari.',
    ru: 'Только участники этой работы, а также владельцы и администраторы организации.',
  },
  Restricted: { uz: 'Çeklangan', ru: 'Ограниченный' },
  'Only the people on this work. Owners and admins cannot see it unless they are on it.': {
    uz: 'Faqat şu işdagi odamlar. Egalar va administratorlar ham unda qatnaşmasa, kóra olmaydi.',
    ru: 'Только участники этой работы. Владельцы и администраторы не видят её, если сами в ней не участвуют.',
  },
  'What should be true when this is done?': {
    uz: 'Bu iş bajarilganda nima amalga oşgan bólişi kerak?',
    ru: 'Что должно быть верно, когда это будет готово?',
  },
  'A short title, such as “The spring brochure is printed”.': {
    uz: 'Qisqa nom, masalan “Bahorgi buklet bosib çiqarildi”.',
    ru: 'Короткое название, например «Весенняя брошюра напечатана».',
  },
  'Write what should be true when this is done. It cannot be only spaces.': {
    uz: 'Bu iş bajarilganda nima amalga oşgan bólişi kerakligini yozing. Faqat bóş joylardan iborat bólmasin.',
    ru: 'Напишите, что должно быть верно, когда это будет готово. Одних пробелов недостаточно.',
  },
  'Optional. Anything someone needs to know to do this well.': {
    uz: 'Ixtiyoriy. Buni yaxşi bajariş uçun biliş kerak bólgan hamma narsa.',
    ru: 'Необязательно. Всё, что нужно знать, чтобы сделать это хорошо.',
  },
  Project: { uz: 'Loyiha', ru: 'Проект' },
  'No project': { uz: 'Loyihasiz', ru: 'Без проекта' },
  'Who can see this': { uz: 'Buni kim kóra oladi', ru: 'Кому это видно' },
  'This covers the work and its files, and it cannot be changed afterwards.': {
    uz: 'Bu işga va uning fayllariga tegişli, keyin uni ózgartirib bólmaydi.',
    ru: 'Это относится к работе и её файлам, и потом изменить это нельзя.',
  },
  'Done when': { uz: 'Qaçon bajarilgan hisoblanadi', ru: 'Готово, когда' },
  'It cannot be marked done until what you tick is true. Tick nothing, and its owner confirms it themselves.':
    {
      uz: 'Siz belgilagan narsa amalga oşmaguniça uni bajarilgan deb belgilab bólmaydi. Heç narsani belgilamasangiz, buni egasi ózi tasdiqlaydi.',
      ru: 'Работу нельзя отметить выполненной, пока отмеченное не станет верным. Если ничего не отметить, выполнение подтвердит владелец.',
    },
  'Someone attaches a file': { uz: 'Kimdir fayl biriktiradi', ru: 'Кто-то прикладывает файл' },
  'A reviewer approves': { uz: 'Kórib çiquvçi tasdiqlaydi', ru: 'Проверяющий одобряет' },
  'The outside system confirms it happened': {
    uz: 'Taşqi tizim bu bólganini tasdiqlaydi',
    ru: 'Внешняя система подтверждает, что это произошло',
  },
  'How it gets done': { uz: 'Qanday bajariladi', ru: 'Как это делается' },
  'Ensemus runs the checklist plan': {
    uz: 'Ensemus tekşiruv róyxati rejasini bajaradi',
    ru: 'Ensemus выполняет план с контрольным списком',
  },
  'Leave this off and people do the work and update it. Turn it on and, once someone presses Run the plan, Ensemus adds a checklist, asks for any review and sends the work for checking. A person still marks it done.':
    {
      uz: 'Óçiq qoldirsangiz, işni odamlar bajaradi va yangilab boradi. Yoqsangiz va kimdir “Rejani bajariş” tugmasini bossa, Ensemus tekşiruv róyxatini qóşadi, kerak bólsa kórib çiqişni sóraydi va işni tekşiruvga yuboradi. Bajarilgan deb bari bir odam belgilaydi.',
      ru: 'Если оставить выключенным, работу делают и обновляют люди. Если включить, то после нажатия «Запустить план» Ensemus добавит контрольный список, запросит проверку, если она нужна, и отправит работу на проверку. Выполненной её всё равно отмечает человек.',
    },
  'Create work': { uz: 'Iş yaratiş', ru: 'Создать работу' },
  Cancel: { uz: 'Bekor qiliş', ru: 'Отмена' },
  Comments: { uz: 'Izohlar', ru: 'Комментарии' },
  'Everyone who can see this work can read these. Assistants are never shown them.': {
    uz: 'Bu işni kóra oladigan hamma bularni óqiy oladi. Ular yordamçilarga heç qaçon kórsatilmaydi.',
    ru: 'Их может прочитать каждый, кому видна эта работа. Ассистентам их никогда не показывают.',
  },
  'Show earlier comments': {
    uz: 'Oldingi izohlarni kórsatiş',
    ru: 'Показать более ранние комментарии',
  },
  'No comments yet. Ask a question or say what changed, and it stays with the work.': {
    uz: 'Hali izoh yóq. Savol bering yoki nima ózgarganini yozing, u iş bilan birga saqlanadi.',
    ru: 'Комментариев пока нет. Задайте вопрос или напишите, что изменилось, и это останется с работой.',
  },
  'Comments, oldest first': { uz: 'Izohlar, avval eskilari', ru: 'Комментарии, сначала старые' },
  'edited {when}': { uz: '{when} tahrirlangan', ru: 'изменён {when}' },
  'Mentioned: {names}': { uz: 'Eslab ótilganlar: {names}', ru: 'Упомянуты: {names}' },
  Edit: { uz: 'Tahrirlaş', ru: 'Изменить' },
  Delete: { uz: 'Óçiriş', ru: 'Удалить' },
  'Delete your comment': { uz: 'Izohingizni óçiriş', ru: 'Удалить свой комментарий' },
  'Delete this comment for good. It cannot be recovered.': {
    uz: 'Bu izohni butunlay óçiriş. Uni qayta tiklab bólmaydi.',
    ru: 'Удалить этот комментарий насовсем. Восстановить его нельзя.',
  },
  'Delete comment': { uz: 'Izohni óçiriş', ru: 'Удалить комментарий' },
  'Back to the newest comments': {
    uz: 'Eng yangi izohlarga qaytiş',
    ru: 'Вернуться к новым комментариям',
  },
  'Comments on finished or paused work are part of its record, so they cannot be changed now. You can still add one.':
    {
      uz: 'Tugagan yoki tóxtatib turilgan işdagi izohlar uning qaydiga kiradi, şuning uçun ularni hozir ózgartirib bólmaydi. Yangisini qóşişingiz mumkin.',
      ru: 'Комментарии к завершённой или приостановленной работе — часть записи о ней, поэтому сейчас их нельзя изменить. Добавить новый можно.',
    },
  'Describe the outcome you want. Saving it starts nothing: it records the work, with you as its owner, and you can hand it to someone else later.':
    {
      uz: 'Istagan natijangizni tasvirlang. Saqlaş heç narsani boşlamaydi: iş yozib qóyiladi, egasi siz bólasiz, keyinroq uni boşqa odamga topşirişingiz mumkin.',
      ru: 'Опишите нужный результат. Сохранение ничего не запускает: работа просто записывается, вы становитесь её владельцем и можете позже передать её другому.',
    },
  'Does this come round again? {link}': {
    uz: 'Bu takrorlanib turadimi? {link}',
    ru: 'Это повторяется? {link}',
  },
  'Set up repeating work': {
    uz: 'Takrorlanuvçi işni sozlaş',
    ru: 'Настроить повторяющуюся работу',
  },
  'This has not started, and nothing runs until someone starts it.': {
    uz: 'Bu hali boşlanmagan, kimdir boşlamaguniça heç narsa işlamaydi.',
    ru: 'Это ещё не началось, и ничего не запустится, пока кто-то не начнёт.',
  },
  'This is ready, and nothing runs until someone starts it.': {
    uz: 'Bu tayyor, kimdir boşlamaguniça heç narsa işlamaydi.',
    ru: 'Это готово к началу, и ничего не запустится, пока кто-то не начнёт.',
  },
  'This is in progress.': { uz: 'Bu bajarilmoqda.', ru: 'Это в работе.' },
  'This is blocked until someone clears the way and marks it ready.': {
    uz: 'Bu tósilgan: kimdir yólni oçib, tayyor deb belgilaguniça şunday turadi.',
    ru: 'Это заблокировано, пока кто-то не устранит помеху и не отметит работу как готовую к началу.',
  },
  'This is paused while someone reviews it.': {
    uz: 'Kimdir kórib çiqayotgani uçun bu pauzada.',
    ru: 'Это на паузе, пока идёт проверка.',
  },
  'This is being checked.': { uz: 'Bu tekşirilmoqda.', ru: 'Это проверяется.' },
  'This is done.': { uz: 'Bu bajarildi.', ru: 'Это готово.' },
  'This did not finish. It can be tried again.': {
    uz: 'Bu oxiriga yetmadi. Yana urinib kóriş mumkin.',
    ru: 'Это не удалось завершить. Можно попробовать снова.',
  },
  'This was stopped and cannot be restarted.': {
    uz: 'Bu tóxtatilgan va uni qayta boşlab bólmaydi.',
    ru: 'Это остановлено, и запустить снова нельзя.',
  },
  'A reviewer approves this version': {
    uz: 'Kórib çiquvçi şu versiyani tasdiqlaydi',
    ru: 'Проверяющий одобряет эту версию',
  },
  Contributor: { uz: 'Iştirokçi', ru: 'Участник' },
  Reviewer: { uz: 'Kórib çiquvçi', ru: 'Проверяющий' },
  'Everyone in this organization. Nothing in it is secret.': {
    uz: 'Şu taşkilotdagi hamma. Unda sir tutiladigan narsa yóq.',
    ru: 'Все в этой организации. Ничего секретного здесь нет.',
  },
  'Everyone in this organization.': { uz: 'Şu taşkilotdagi hamma.', ru: 'Все в этой организации.' },
  'Only the people on this work, plus organization owners and admins.': {
    uz: 'Faqat şu işdagi odamlar hamda taşkilot egalari va administratorlari.',
    ru: 'Только участники этой работы, а также владельцы и администраторы организации.',
  },
  'Only the people on this work. Owners and admins cannot see it.': {
    uz: 'Faqat şu işdagi odamlar. Egalar va administratorlar uni kóra olmaydi.',
    ru: 'Только участники этой работы. Владельцы и администраторы её не видят.',
  },
  'Start by hand': { uz: 'Qólda boşlaş', ru: 'Начать вручную' },
  'Why does this need reopening?': {
    uz: 'Nega buni qayta oçiş kerak?',
    ru: 'Почему это нужно открыть заново?',
  },
  'Why is it worth trying again?': {
    uz: 'Nega yana urinib kórişga arziydi?',
    ru: 'Почему стоит попробовать снова?',
  },
  'This is kept in its history. Any earlier review stops counting, so it will need a new one.': {
    uz: 'Bu uning tarixida saqlanadi. Oldingi kórib çiqişlar hisobga olinmay qoladi, şuning uçun yangisi kerak bóladi.',
    ru: 'Это сохранится в истории. Прежние проверки перестанут учитываться, поэтому понадобится новая.',
  },
  Reopen: { uz: 'Qayta oçiş', ru: 'Открыть заново' },
  Summary: { uz: 'Xulosa', ru: 'Краткое содержание' },
  'None yet. Add one': { uz: 'Hali yóq. Qóşiş', ru: 'Пока нет. Добавить' },
  '{count} comments': {
    uz: '{count} ta izoh',
    ru: { one: '{count} комментарий', few: '{count} комментария', many: '{count} комментариев' },
  },
  'Newest {when}': { uz: 'Eng yangisi: {when}', ru: 'Последний: {when}' },
  'You are asked to review this. You have until {when}.': {
    uz: 'Sizdan buni kórib çiqiş sóralgan. Muddat: {when}.',
    ru: 'Вас просят это проверить. Срок — до {when}.',
  },
  'Review and decide': { uz: 'Kórib çiqiş va qaror qiliş', ru: 'Проверить и решить' },
  'Next step': { uz: 'Keyingi qadam', ru: 'Следующий шаг' },
  'This cannot be marked ready until what it depends on is done.': {
    uz: 'U boǵliq bólgan işlar bajarilmaguniça, buni tayyor deb belgilab bólmaydi.',
    ru: 'Работу нельзя отметить как готовую к началу, пока не завершено то, от чего она зависит.',
  },
  'This cannot be marked done until everything under Checks and reviews is in place.': {
    uz: 'Tekşiruvlar va kórib çiqişlar bólimidagi hamma narsa joyida bólmaguniça, buni bajarilgan deb belgilab bólmaydi.',
    ru: 'Это нельзя отметить выполненным, пока не собрано всё в разделе «Подтверждения и проверки».',
  },
  'Your word as owner is the only check on this work, and its history will say so.': {
    uz: 'Bu iş uçun yagona tekşiruv ega sifatida aytgan sózingizdir va iş tarixida şunday deb yoziladi.',
    ru: 'Ваше слово как владельца — единственная проверка этой работы, и в её истории это будет указано.',
  },
  'Only {ownerName}, as owner, can confirm this is done.': {
    uz: 'Bajarilganini faqat egasi tasdiqlay oladi: {ownerName}.',
    ru: 'Подтвердить выполнение может только владелец: {ownerName}.',
  },
  'its owner': { uz: 'işning egasi', ru: 'владелец работы' },
  'Running the plan adds a checklist file, asks the person you choose for a review, and sends the work for checking. It does not do the work, and it does not mark it done.':
    {
      uz: 'Rejani bajariş tekşiruv róyxati faylini qóşadi, siz tanlagan odamdan kórib çiqişni sóraydi va işni tekşiruvga yuboradi. U işni ózi bajarmaydi va bajarilgan deb belgilamaydi.',
      ru: 'Запуск плана добавит файл с контрольным списком, попросит выбранного вами человека о проверке и отправит работу на проверку. Саму работу он не делает и выполненной её не отмечает.',
    },
  'Running the plan adds a checklist file and sends the work for checking. It does not do the work, and it does not mark it done.':
    {
      uz: 'Rejani bajariş tekşiruv róyxati faylini qóşadi va işni tekşiruvga yuboradi. U işni ózi bajarmaydi va bajarilgan deb belgilamaydi.',
      ru: 'Запуск плана добавит файл с контрольным списком и отправит работу на проверку. Саму работу он не делает и выполненной её не отмечает.',
    },
  'Who should review it?': { uz: 'Buni kim kórib çiqişi kerak?', ru: 'Кто должен это проверить?' },
  'Someone other than you. They have 3 days to decide.': {
    uz: 'Sizdan boşqa odam. Qaror qilişga uning 3 kuni bor.',
    ru: 'Кто-то, кроме вас. На решение у него 3 дня.',
  },
  'This plan needs a review, and nobody else who can see this work can give one.': {
    uz: 'Bu reja kórib çiqişni talab qiladi, lekin işni kóra oladigan boşqa heç kim buni qila olmaydi.',
    ru: 'Этому плану нужна проверка, но никто другой из тех, кому видна работа, не может её провести.',
  },
  'Add someone to this work first.': {
    uz: 'Avval bu işga kimnidir qóşing.',
    ru: 'Сначала добавьте кого-нибудь в эту работу.',
  },
  'Ask {ownerName} to add someone first.': {
    uz: '{ownerName} avval kimnidir qóşsin, undan sórang.',
    ru: 'Попросите владельца ({ownerName}) сначала кого-нибудь добавить.',
  },
  'Ask its owner to add someone first.': {
    uz: 'Işning egasidan avval kimnidir qóşişni sórang.',
    ru: 'Попросите владельца сначала кого-нибудь добавить.',
  },
  'Run the plan': { uz: 'Rejani bajariş', ru: 'Запустить план' },
  'Reopen this work': { uz: 'Bu işni qayta oçiş', ru: 'Открыть эту работу заново' },
  'Stopped work cannot be edited or restarted. Its files can still be deleted, people can still be taken off it, and it can be handed to a new owner.':
    {
      uz: 'Tóxtatilgan işni tahrirlab yoki qayta boşlab bólmaydi. Fayllarini óçiriş, undan odamlarni çiqariş va uni yangi egaga topşiriş mumkin.',
      ru: 'Остановленную работу нельзя изменить или запустить снова. Можно удалить её файлы, убрать из неё людей и передать новому владельцу.',
    },
  'Your decision lets this carry on, or stops it for good.': {
    uz: 'Qaroringiz bu işni davom ettiradi yoki butunlay tóxtatadi.',
    ru: 'Ваше решение либо продолжит эту работу, либо остановит насовсем.',
  },
  'Only the reviewer’s decision lets this carry on.': {
    uz: 'Bu iş faqat kórib çiquvçining qarori bilan davom etadi.',
    ru: 'Продолжить это может только решение проверяющего.',
  },
  'Stop this work': { uz: 'Bu işni tóxtatiş', ru: 'Остановить эту работу' },
  'Why is this being stopped?': {
    uz: 'Bu nima uçun tóxtatilmoqda?',
    ru: 'Почему это останавливают?',
  },
  'Stop this work for good. It cannot be restarted, and any running plan and open review end too.':
    {
      uz: 'Bu işni butunlay tóxtatiş. Uni qayta boşlab bólmaydi, bajarilayotgan reja va oçiq kórib çiqiş ham tugaydi.',
      ru: 'Остановить эту работу насовсем. Запустить её снова нельзя, а идущий план и открытая проверка тоже закончатся.',
    },
  Purpose: { uz: 'Maqsad', ru: 'Цель' },
  'No details were written.': { uz: 'Tafsilotlar yozilmagan.', ru: 'Подробности не указаны.' },
  'Edit the details': { uz: 'Tafsilotlarni tahrirlaş', ru: 'Изменить сведения' },
  'The details cannot change while this is paused, because they are what is being reviewed.': {
    uz: 'Iş pauzada turganda tafsilotlarini ózgartirib bólmaydi, çunki aynan ular kórib çiqilmoqda.',
    ru: 'Пока работа на паузе, сведения изменить нельзя: именно их и проверяют.',
  },
  Progress: { uz: 'Borişi', ru: 'Ход работы' },
  'Assistant activity': { uz: 'Yordamçi faoliyati', ru: 'Действия ассистента' },
  'The reviewer': { uz: 'Kórib çiquvçi', ru: 'Проверяющий' },
  'has until {when} to decide. Approving lets it carry on. If they deny it, or nobody decides in time, it stops for good.':
    {
      uz: '— qaror muddati {when}. Tasdiqlasa, iş davom etadi. Rad etsa yoki vaqtida heç kim qaror qilmasa, iş butunlay tóxtaydi.',
      ru: '— срок решения до {when}. Согласование продолжит работу. При отказе или если никто не решит вовремя, она остановится насовсем.',
    },
  'The time for its review has run out, so it stops at the next periodic check, usually within 15 minutes.':
    {
      uz: 'Uni kórib çiqiş vaqti tugadi, şuning uçun iş keyingi davriy tekşiruvda, odatda 15 daqiqa içida tóxtaydi.',
      ru: 'Время на проверку вышло, поэтому работа остановится при следующей плановой проверке, обычно в течение 15 минут.',
    },
  'The person asked to review it can no longer decide. It stays paused until someone decides.': {
    uz: 'Kórib çiqişi sóralgan odam endi qaror qila olmaydi. Kimdir qaror qilmaguniça u pauzada qoladi.',
    ru: 'Тот, кого просили проверить, больше не может решать. Работа останется на паузе, пока кто-то не решит.',
  },
  'To keep it going, ask someone else under Checks and reviews before then.': {
    uz: 'Davom ettiriş uçun ungaça Tekşiruvlar va kórib çiqişlar bólimida boşqa odamdan sórang.',
    ru: 'Чтобы она продолжилась, до этого попросите другого человека в разделе «Подтверждения и проверки».',
  },
  'Ask someone else under Checks and reviews.': {
    uz: 'Tekşiruvlar va kórib çiqişlar bólimida boşqa odamdan sórang.',
    ru: 'Попросите другого человека в разделе «Подтверждения и проверки».',
  },
  'Nothing beyond the owner’s word was asked for, so {ownerName} confirms when it is done.': {
    uz: 'Egasining sózidan boşqa heç narsa sóralmagan, şuning uçun bajarilganini {ownerName} tasdiqlaydi.',
    ru: 'Кроме слова владельца, ничего не требуется, поэтому выполнение подтверждает {ownerName}.',
  },
  'Everything it needs is in place, so it can now be marked done.': {
    uz: 'Kerakli hamma narsa joyida, endi uni bajarilgan deb belgilaş mumkin.',
    ru: 'Всё необходимое есть, теперь это можно отметить выполненным.',
  },
  'It can be marked done once everything under Checks and reviews is in place.': {
    uz: 'Tekşiruvlar va kórib çiqişlar bólimidagi hamma narsa joyida bólgaç, uni bajarilgan deb belgilaş mumkin.',
    ru: 'Это можно отметить выполненным, когда собрано всё в разделе «Подтверждения и проверки».',
  },
  'Someone asked the plan to run. The status changes here when it actually starts. If nothing has picked it up after a few minutes, Ensemus asks again at its periodic check, about every 15 minutes. Starting by hand instead cancels that request.':
    {
      uz: 'Kimdir rejani bajarişni sóradi. U haqiqatan boşlanganda bu yerdagi holat ózgaradi. Bir neça daqiqadan keyin ham boşlanmasa, Ensemus davriy tekşiruvda, taxminan har 15 daqiqada qayta sóraydi. Qólda boşlaş bu sórovni bekor qiladi.',
      ru: 'Кто-то попросил запустить план. Статус здесь изменится, когда он действительно начнётся. Если за несколько минут ничего не произошло, Ensemus запросит снова при плановой проверке, примерно раз в 15 минут. Если начать вручную, запрос отменится.',
    },
  'Checks and reviews': { uz: 'Tekşiruvlar va kórib çiqişlar', ru: 'Подтверждения и проверки' },
  'This is done. Its results are under Files.': {
    uz: 'Bu bajarildi. Natijalari Fayllar bólimida.',
    ru: 'Это готово. Результаты — в разделе «Файлы».',
  },
  'Owner confirms: no file or review was asked for, so its owner says when it is done.': {
    uz: 'Ega tasdiqlaydi: fayl yoki kórib çiqiş sóralmagan, şuning uçun bajarilganini egasi aytadi.',
    ru: 'Подтверждает владелец: ни файл, ни проверка не требовались, поэтому о готовности говорит владелец.',
  },
  'Still needed': { uz: 'Hali kerak', ru: 'Ещё нужно' },
  'The checklist the plan added does not count: someone has to attach the result.': {
    uz: 'Reja qóşgan tekşiruv róyxati hisobga olinmaydi: natijani kimdir biriktirişi kerak.',
    ru: 'Контрольный список, добавленный планом, не считается: кто-то должен приложить результат.',
  },
  'This asks for a receipt from an outside system, and this organization has no active connection that can give one. It stays unmet until an organization owner or admin connects one again.':
    {
      uz: 'Bu taşqi tizimdan tasdiqnoma sóraydi, taşkilotda esa uni bera oladigan faol ulaniş yóq. Taşkilot egasi yoki administratori ulanişni qayta yoqmaguniça bu bajarilmay qoladi.',
      ru: 'Здесь нужно подтверждение от внешней системы, а у организации нет активного подключения, которое может его дать. Условие не выполнится, пока владелец или администратор снова не подключит такую систему.',
    },
  'This counts an email below once your mail server has accepted it, or once someone who answers for this work has looked and said it went. That second case rests on their word, and the email shows it.':
    {
      uz: 'Quyidagi xat poçta serveringiz uni qabul qilganda yoki bu iş uçun mas’ul odam tekşirib, ketgan deb aytganda hisobga olinadi. Ikkinçi holat uning sóziga tayanadi va xatda bu kórsatiladi.',
      ru: 'Письмо ниже засчитывается, когда его принял ваш почтовый сервер или когда отвечающий за работу человек проверил и сказал, что оно ушло. Второй случай держится на его слове, и в письме это указано.',
    },
  'Nobody was asked to review this.': {
    uz: 'Buni kórib çiqiş heç kimdan sóralmagan.',
    ru: 'Никого не просили это проверить.',
  },
  'Nobody has been asked to review this yet.': {
    uz: 'Buni kórib çiqiş hali heç kimdan sóralmagan.',
    ru: 'Пока никого не просили это проверить.',
  },
  'Review by {name}': { uz: 'Kórib çiquvçi: {name}', ru: 'Проверяет: {name}' },
  'Until {when}': { uz: 'Muddat: {when}', ru: 'До {when}' },
  'An approval covers exactly what it was asked about. This work has changed since, or the approval has run out, so it needs a new review.':
    {
      uz: 'Tasdiq aynan sóralgan narsani qamrab oladi. Şundan keyin iş ózgargan yoki tasdiq muddati tugagan, şuning uçun yangi kórib çiqiş kerak.',
      ru: 'Согласование относится ровно к тому, о чём спрашивали. С тех пор работа изменилась или срок согласования вышел, поэтому нужна новая проверка.',
    },
  'One review at a time. A new one can be asked for once this one is decided.': {
    uz: 'Bir vaqtda bitta kórib çiqiş. Bunisi hal bólgaç, yangisini sóraş mumkin.',
    ru: 'Одна проверка за раз. Новую можно запросить, когда решат по этой.',
  },
  'Nobody else who can see this work is able to review it.': {
    uz: 'Bu işni kóra oladigan boşqa heç kim uni kórib çiqa olmaydi.',
    ru: 'Никто другой из тех, кому видна эта работа, не может её проверить.',
  },
  'Ask for a review from': { uz: 'Kimdan kórib çiqişni sóraş', ru: 'Кого попросить о проверке' },
  'Request review': { uz: 'Kórib çiqişni sóraş', ru: 'Запросить проверку' },
  'They have 3 days to decide. The review covers this work as it stands now, so changing it afterwards needs a new one.':
    {
      uz: 'Qaror qilişga ularning 3 kuni bor. Kórib çiqiş işning hozirgi holiga tegişli, şuning uçun keyin ózgartirilsa, yangisi kerak bóladi.',
      ru: 'На решение есть 3 дня. Проверка относится к работе в её нынешнем виде, поэтому после изменений понадобится новая.',
    },
  'This work stays paused until they do. If they deny it or the time runs out, it stops for good.':
    {
      uz: 'Ular qaror qilmaguniça iş pauzada qoladi. Rad etilsa yoki vaqt tugasa, u butunlay tóxtaydi.',
      ru: 'До решения работа остаётся на паузе. При отказе или по истечении срока она остановится насовсем.',
    },
  Files: { uz: 'Fayllar', ru: 'Файлы' },
  'No files yet. Attach briefs, source material or the finished result below.': {
    uz: 'Hali fayl yóq. Quyida topşiriq, manba materiallari yoki tayyor natijani biriktiring.',
    ru: 'Файлов пока нет. Приложите ниже задание, исходные материалы или готовый результат.',
  },
  'No files yet.': { uz: 'Hali fayl yóq.', ru: 'Файлов пока нет.' },
  '{size}, added {date}': { uz: '{size}, qóşilgan: {date}', ru: '{size}, добавлен {date}' },
  'Delete {name}': { uz: '{name} faylini óçiriş', ru: 'Удалить {name}' },
  'Delete {name} for good. It cannot be recovered.': {
    uz: '{name} faylini butunlay óçiriş. Uni qayta tiklab bólmaydi.',
    ru: 'Удалить {name} насовсем. Восстановить его нельзя.',
  },
  'Delete permanently': { uz: 'Butunlay óçiriş', ru: 'Удалить навсегда' },
  'Files on finished work are its record. Reopen it to change them.': {
    uz: 'Tugagan işdagi fayllar uning qaydidir. Ularni ózgartiriş uçun işni qayta oçing.',
    ru: 'Файлы завершённой работы — это запись о ней. Чтобы изменить их, откройте работу заново.',
  },
  'Attach a file': { uz: 'Fayl biriktiriş', ru: 'Приложить файл' },
  'Up to 25 MB. Anyone who can see this work can see it. Deleting a file later is permanent.': {
    uz: '25 MB gaça. Bu işni kóra oladigan har kim uni kóradi. Faylni keyin óçiriş qaytarib bólmaydigan amal.',
    ru: 'До 25 МБ. Его увидит каждый, кому видна эта работа. Удаление файла необратимо.',
  },
  Uploading: { uz: 'Yuklanmoqda', ru: 'Загрузка' },
  Upload: { uz: 'Yuklaş', ru: 'Загрузить' },
  'Changes outside Ensemus': {
    uz: 'Ensemus’dan taşqaridagi ózgarişlar',
    ru: 'Изменения за пределами Ensemus',
  },
  'Nothing has been proposed from this work. An external change goes out only after someone else approves it.':
    {
      uz: 'Bu işdan hali heç narsa taklif qilinmagan. Taşqi ózgariş faqat boşqa odam tasdiqlagandan keyin çiqadi.',
      ru: 'Из этой работы пока ничего не предложено. Внешнее изменение уходит только после согласования другим человеком.',
    },
  'An action outside Ensemus': {
    uz: 'Ensemus’dan taşqaridagi amal',
    ru: 'Действие за пределами Ensemus',
  },
  'Showing only the 50 most recent.': {
    uz: 'Faqat eng songgi 50 tasi kórsatilmoqda.',
    ru: 'Показаны только 50 последних.',
  },
  'Sending email is not turned on here.': {
    uz: 'Bu yerda xat yuboriş yoqilmagan.',
    ru: 'Отправка писем здесь не включена.',
  },
  'Restricted work cannot be emailed outside Ensemus.': {
    uz: 'Çeklangan işni Ensemus’dan taşqariga xat orqali yuborib bólmaydi.',
    ru: 'Ограниченную работу нельзя отправлять по почте за пределы Ensemus.',
  },
  'This organization has no connection that can send email.': {
    uz: 'Bu taşkilotda xat yubora oladigan ulaniş yóq.',
    ru: 'У этой организации нет подключения, которое может отправлять письма.',
  },
  'Add one under Connections.': {
    uz: 'Uni Ulanişlar bólimida qóşing.',
    ru: 'Добавьте его в разделе подключений.',
  },
  'An organization owner or admin can add one.': {
    uz: 'Uni taşkilot egasi yoki administratori qóşa oladi.',
    ru: 'Добавить его может владелец или администратор организации.',
  },
  'An email needs someone else to approve it, and nobody else who can see this work is able to.': {
    uz: 'Xatni boşqa odam tasdiqlaşi kerak, lekin bu işni kóra oladigan boşqa heç kim buni qila olmaydi.',
    ru: 'Письмо должен согласовать другой человек, но никто другой из тех, кому видна работа, этого не может.',
  },
  'Propose an email': { uz: 'Xat taklif qiliş', ru: 'Предложить письмо' },
  '{displayName} (sends as {fromAddress})': {
    uz: '{displayName} ({fromAddress} nomidan yuboradi)',
    ru: '{displayName} (отправляет как {fromAddress})',
  },
  People: { uz: 'Odamlar', ru: 'Люди' },
  'Accountable owner': { uz: 'Mas’ul ega', ru: 'Ответственный владелец' },
  'Hand over to someone else': { uz: 'Boşqa odamga topşiriş', ru: 'Передать другому человеку' },
  'Hand over to': { uz: 'Kimga topşiriş', ru: 'Передать' },
  'They become its owner and answer for it from then on.': {
    uz: 'U işning egasi bóladi va şundan boşlab unga javob beradi.',
    ru: 'Этот человек станет владельцем и будет отвечать за работу с этого момента.',
  },
  'Change owner': { uz: 'Egani ózgartiriş', ru: 'Сменить владельца' },
  'Also on this work': { uz: 'Bu işda yana kimlar bor', ru: 'Также участвуют' },
  'Nobody else yet.': { uz: 'Hali boşqa heç kim yóq.', ru: 'Пока больше никого.' },
  'Take yourself off this work': {
    uz: 'Ózingizni bu işdan çiqariş',
    ru: 'Убрать себя из этой работы',
  },
  'Take yourself off': { uz: 'Ózimni çiqariş', ru: 'Убрать себя' },
  'Remove {name} from this work': {
    uz: '{name} — bu işdan çiqariş',
    ru: 'Убрать из этой работы: {name}',
  },
  'You are on this work, so you can work on it and move it along. Changing the owner, adding or removing other people and stopping it are for {ownerName} or an organization admin.':
    {
      uz: 'Siz bu işdasiz, şuning uçun uni bajarişingiz va oldinga surişingiz mumkin. Egani almaştiriş, boşqalarni qóşiş yoki çiqariş va işni tóxtatiş {ownerName} yoki taşkilot administratori işi.',
      ru: 'Вы участвуете в этой работе, поэтому можете выполнять и продвигать её. Сменить владельца, добавить или убрать других и остановить её может {ownerName} или администратор организации.',
    },
  'Add someone': { uz: 'Odam qóşiş', ru: 'Добавить человека' },
  Add: { uz: 'Qóşiş', ru: 'Добавить' },
  'Waits for': { uz: 'Nimani kutmoqda', ru: 'Ждёт' },
  'Nothing you can see.': {
    uz: 'Siz kóra oladigan heç narsa yóq.',
    ru: 'Ничего из того, что вам видно.',
  },
  'Nothing.': { uz: 'Heç narsani.', ru: 'Ничего.' },
  'Stop waiting on {title}': {
    uz: '{title} işini kutişni tóxtatiş',
    ru: 'Перестать ждать: {title}',
  },
  'Stop waiting': { uz: 'Kutişni tóxtatiş', ru: 'Прекратить ожидание' },
  'This is also waiting on {count} pieces of work you do not have access to.': {
    uz: 'Bu yana siz kóra olmaydigan {count} ta işni kutmoqda.',
    ru: {
      one: 'Эта работа ждёт ещё {count} работу, к которой у вас нет доступа.',
      few: 'Эта работа ждёт ещё {count} работы, к которым у вас нет доступа.',
      many: 'Эта работа ждёт ещё {count} работ, к которым у вас нет доступа.',
    },
  },
  'Someone who can see it can tell you more.': {
    uz: 'Uni kóra oladigan odam sizga kóproq aytib bera oladi.',
    ru: 'Тот, кому она видна, может рассказать больше.',
  },
  '{count} of these were stopped, so they can never finish.': {
    uz: 'Ulardan {count} tasi tóxtatilgan, şuning uçun ular heç qaçon tugamaydi.',
    ru: {
      one: '{count} из них остановлена и никогда не завершится.',
      few: '{count} из них остановлены и никогда не завершатся.',
      many: '{count} из них остановлены и никогда не завершатся.',
    },
  },
  'You can stop waiting on what was stopped. This does not show you what it was, or change it.': {
    uz: 'Tóxtatilgan işni kutişni bas qilişingiz mumkin. Bu sizga uning nima ekanini kórsatmaydi va uni ózgartirmaydi.',
    ru: 'Можно перестать ждать остановленное. При этом вы не узнаете, что это было, и ничего в нём не измените.',
  },
  'Stop waiting on stopped work': {
    uz: 'Tóxtatilgan işni kutişni bas qiliş',
    ru: 'Не ждать остановленную работу',
  },
  'Add work it waits for': {
    uz: 'Bu iş kutadigan işni qóşiş',
    ru: 'Добавить работу, которую она ждёт',
  },
  'Choose work': { uz: 'Işni tanlang', ru: 'Выберите работу' },
  'Add dependency': { uz: 'Boǵliqlik qóşiş', ru: 'Добавить зависимость' },
  'Showing only your 50 most recent items.': {
    uz: 'Faqat eng oxirgi 50 ta işingiz kórsatilmoqda.',
    ru: 'Показаны только 50 самых недавних элементов.',
  },
  'What it waits for can only change before it is ready, or while it is blocked.': {
    uz: 'Iş nimani kutişini faqat u tayyor bólişidan oldin yoki tósilgan paytda ózgartiriş mumkin.',
    ru: 'То, чего ждёт работа, можно менять, только пока она не готова к началу или пока она заблокирована.',
  },
  'Waiting on this': { uz: 'Şuni kutmoqda', ru: 'Ждут эту работу' },
  History: { uz: 'Tarix', ru: 'История' },
  'The status has not changed since this was created.': {
    uz: 'Yaratilganidan beri holat ózgarmagan.',
    ru: 'С момента создания статус не менялся.',
  },
  to: { uz: '→', ru: '→' },
  'changed to': { uz: 'keyingi holat:', ru: 'затем:' },
  'Confirmed by {actorName} as owner. No file or review was asked for.': {
    uz: '{actorName} ega sifatida tasdiqlagan. Fayl yoki kórib çiqiş sóralmagan.',
    ru: 'Владелец подтвердил: {actorName}. Ни файл, ни проверка не требовались.',
  },
  'Last changed {when}.': { uz: 'Oxirgi ózgariş: {when}.', ru: 'Последнее изменение: {when}.' },
  'Back to work': { uz: 'Işga qaytiş', ru: 'Назад к работе' },
  'Ask an assistant': { uz: 'Yordamçidan sóraş', ru: 'Спросить ассистента' },
  'Back to assistant activity': {
    uz: 'Yordamçi faoliyatiga qaytiş',
    ru: 'Назад к действиям ассистента',
  },
  'Say what you need on “{title}”. Each message starts a run, and the assistant reads your earlier messages here.':
    {
      uz: '“{title}” bóyiça nima kerakligini yozing. Har bir xabar bitta işga tuşişni boşlaydi, yordamçi bu yerdagi oldingi xabarlaringizni óqiydi.',
      ru: 'Напишите, что вам нужно по работе «{title}». Каждое сообщение начинает запуск, и ассистент читает ваши прежние сообщения здесь.',
    },
  'Sent. The assistant is working on it.': {
    uz: 'Yuborildi. Yordamçi bu ustida işlamoqda.',
    ru: 'Отправлено. Ассистент работает над этим.',
  },
  'Your messages': { uz: 'Xabarlaringiz', ru: 'Ваши сообщения' },
  'Only you see these. An assistant reads them only on runs you start on this work. Its answer is what it saves to the work’s files; what the model wrote along the way is deleted when the run ends.':
    {
      uz: 'Bularni faqat siz kórasiz. Yordamçi ularni faqat siz bu işda boşlagan işga tuşişlarda óqiydi. Uning javobi işning fayllariga saqlagan narsasidir, yól-yólakay model yozganlari esa işga tuşiş tugaganda óçiriladi.',
      ru: 'Их видите только вы. Ассистент читает их только в запусках, которые вы начали в этой работе. Его ответ — то, что он сохраняет в файлы работы, а написанное моделью по ходу удаляется, когда запуск заканчивается.',
    },
  'You have not said anything to an assistant on this work yet.': {
    uz: 'Siz bu işda yordamçiga hali heç narsa yozmagansiz.',
    ru: 'Вы ещё ничего не писали ассистенту в этой работе.',
  },
  'You, {when}': { uz: 'Siz, {when}', ru: 'Вы, {when}' },
  'to {assistantName}': { uz: 'kimga: {assistantName}', ru: 'кому: {assistantName}' },
  'What it did': { uz: 'U nima qildi', ru: 'Что он сделал' },
  'It saved no file for this message.': {
    uz: 'Bu xabar bóyiça u fayl saqlamagan.',
    ru: 'По этому сообщению он не сохранил файл.',
  },
  'Say something': { uz: 'Nimadir yozing', ru: 'Напишите что-нибудь' },
  'You can read your messages here, but you cannot start assistants on this work.': {
    uz: 'Bu yerda xabarlaringizni óqiy olasiz, lekin bu işda yordamçilarni boşlay olmaysiz.',
    ru: 'Вы можете читать здесь свои сообщения, но не можете запускать ассистентов в этой работе.',
  },
  'An assistant is still working on this work. You can send the next message once it has finished. {link}':
    {
      uz: 'Yordamçi hali bu iş ustida işlamoqda. U tugatgaç, keyingi xabarni yubora olasiz. {link}',
      ru: 'Ассистент ещё работает над этим. Следующее сообщение можно отправить, когда он закончит. {link}',
    },
  'See what it is doing': { uz: 'Nima qilayotganini kóriş', ru: 'Посмотреть, что он делает' },
  'The work has to be in progress before an assistant can take another message.': {
    uz: 'Yordamçi keyingi xabarni qabul qilişi uçun iş bajarilayotgan bólişi kerak.',
    ru: 'Чтобы ассистент принял следующее сообщение, работа должна быть в процессе.',
  },
  'No assistant has been published yet. Someone who manages assistants has to publish one first.': {
    uz: 'Hali heç qaysi yordamçi naşr qilinmagan. Avval yordamçilarni boşqaradigan odam birini naşr qilişi kerak.',
    ru: 'Ни один ассистент ещё не опубликован. Сначала это должен сделать тот, кто управляет ассистентами.',
  },
  '{name} (version {versionNumber})': {
    uz: '{name} ({versionNumber}-versiya)',
    ru: '{name} (версия {versionNumber})',
  },
  'It works with your access and no more, within the limits set when it was published. Anything it wants to send outside Ensemus needs someone’s approval first.':
    {
      uz: 'U faqat sizning kiriş huquqingiz bilan, naşr qilinganda belgilangan çegaralar içida işlaydi. Ensemus’dan taşqariga yubormoqçi bólgan hamma narsasi uçun avval kimningdir tasdiǵi kerak.',
      ru: 'Он работает с вашим доступом и не больше, в пределах, заданных при публикации. Всё, что он хочет отправить за пределы Ensemus, сначала должен кто-то согласовать.',
    },
  Send: { uz: 'Yuboriş', ru: 'Отправить' },
  'Getting ready': { uz: 'Tayyorlanmoqda', ru: 'Готовится' },
  Running: { uz: 'Işlamoqda', ru: 'Выполняется' },
  'Waiting for another agent': { uz: 'Boşqa agentni kutmoqda', ru: 'Ждёт другого агента' },
  'Checking the result': { uz: 'Natija tekşirilmoqda', ru: 'Проверяется результат' },
  'Budget used up': { uz: 'Byudjet tugadi', ru: 'Бюджет исчерпан' },
  'Stopped by policy': { uz: 'Siyosat tóxtatdi', ru: 'Остановлено политикой' },
  'Outcome unknown': { uz: 'Natija noma’lum', ru: 'Исход неизвестен' },
  'It reached the most steps this agent is allowed.': {
    uz: 'U bu agentga ruxsat etilgan eng kóp qadamga yetdi.',
    ru: 'Он сделал максимум шагов, разрешённых этому агенту.',
  },
  'It reached the most tool uses this agent is allowed.': {
    uz: 'U bu agentga ruxsat etilgan eng kóp vositadan foydalaniş soniga yetdi.',
    ru: 'Он использовал инструменты максимальное число раз, разрешённое этому агенту.',
  },
  'It reached the most text this agent is allowed to process.': {
    uz: 'U bu agentga qayta işlaşga ruxsat etilgan eng kóp matnga yetdi.',
    ru: 'Он обработал максимум текста, разрешённый этому агенту.',
  },
  'The information needed for the next step did not fit the approved model.': {
    uz: 'Keyingi qadam uçun kerakli ma’lumot tasdiqlangan modelga siǵmadi.',
    ru: 'Сведения для следующего шага не поместились в одобренную модель.',
  },
  'It reached the most this agent is allowed to spend on one run.': {
    uz: 'U bitta işga tuşişda bu agentga ruxsat etilgan eng kóp xarajatga yetdi.',
    ru: 'Он потратил максимум, разрешённый этому агенту на один запуск.',
  },
  'It reached this agent’s time limit.': {
    uz: 'U bu agentning vaqt çegarasiga yetdi.',
    ru: 'Вышло время, отведённое этому агенту.',
  },
  'The budget for this has been used up.': {
    uz: 'Buning uçun ajratilgan byudjet tugadi.',
    ru: 'Бюджет на это израсходован.',
  },
  'No budget is set, so no model could be used.': {
    uz: 'Byudjet belgilanmagan, şuning uçun modeldan foydalanib bólmadi.',
    ru: 'Бюджет не задан, поэтому модель использовать нельзя.',
  },
  'The model has no rate card, so its cost could not be measured.': {
    uz: 'Modelning narx jadvali yóq, şuning uçun uning xarajatini ólçab bólmadi.',
    ru: 'У модели нет тарифов, поэтому её стоимость нельзя измерить.',
  },
  'Your plan does not include this.': {
    uz: 'Tarifingizga bu kirmaydi.',
    ru: 'Это не входит в ваш тариф.',
  },
  'Your organization’s policy does not allow this.': {
    uz: 'Taşkilotingiz siyosati bunga ruxsat bermaydi.',
    ru: 'Политика вашей организации этого не разрешает.',
  },
  'The model’s settings changed during the run, so it did not continue.': {
    uz: 'Işga tuşiş paytida model sozlamalari ózgardi, şuning uçun u davom etmadi.',
    ru: 'Во время запуска изменились настройки модели, поэтому он не продолжился.',
  },
  'The approved model was not available, so nothing was sent to another one.': {
    uz: 'Tasdiqlangan model mavjud emas edi, şuning uçun boşqasiga heç narsa yuborilmadi.',
    ru: 'Одобренная модель была недоступна, и ничего не отправлено другой.',
  },
  'The model’s key could not be used.': {
    uz: 'Model kalitidan foydalanib bólmadi.',
    ru: 'Не удалось использовать ключ модели.',
  },
  'The model’s answer could not be used.': {
    uz: 'Modelning javobidan foydalanib bólmadi.',
    ru: 'Ответ модели нельзя было использовать.',
  },
  'Agents were stopped on this deployment.': {
    uz: 'Bu órnatmada agentlar tóxtatilgan.',
    ru: 'В этом развёртывании агенты остановлены.',
  },
  'Someone stopped it.': { uz: 'Uni kimdir tóxtatdi.', ru: 'Его кто-то остановил.' },
  'The work it was on was stopped.': {
    uz: 'U bajarayotgan iş tóxtatildi.',
    ru: 'Работу, над которой он трудился, остановили.',
  },
  'The person who started it no longer has access.': {
    uz: 'Uni boşlagan odamda endi kiriş huquqi yóq.',
    ru: 'У того, кто его запустил, больше нет доступа.',
  },
  'We do not know whether something outside Ensemus took effect. A person has to find out and record it.':
    {
      uz: 'Ensemus’dan taşqarida nimadir amalga oşgan-oşmaganini bilmaymiz. Buni odam aniqlab, yozib qóyişi kerak.',
      ru: 'Неизвестно, произошло ли что-то за пределами Ensemus. Человек должен это выяснить и записать.',
    },
  'The person asked did not approve it.': {
    uz: 'Sóralgan odam buni tasdiqlamadi.',
    ru: 'Тот, кого просили, это не согласовал.',
  },
  'The approval it needed expired.': {
    uz: 'Unga kerak bólgan tasdiq muddati tugadi.',
    ru: 'Срок нужного ему согласования вышел.',
  },
  'It asked another agent for more than it could give.': {
    uz: 'U boşqa agentdan bera oladiganidan kóprogini sóradi.',
    ru: 'Он запросил у другого агента больше, чем мог дать.',
  },
  'Another agent it asked to help did not finish.': {
    uz: 'U yordam sóragan boşqa agent işni tugatmadi.',
    ru: 'Другой агент, которого он попросил о помощи, не закончил.',
  },
  'No worker was available to pick it up.': {
    uz: 'Uni bajaradigan işlovçi topilmadi.',
    ru: 'Не нашлось свободного исполнителя.',
  },
  'Its result could not be checked.': {
    uz: 'Uning natijasini tekşirib bólmadi.',
    ru: 'Его результат не удалось проверить.',
  },
  'The process running it was lost.': {
    uz: 'Uni bajarayotgan jarayon yóqoldi.',
    ru: 'Процесс, который его выполнял, потерян.',
  },
  'Something went wrong on our side.': {
    uz: 'Nosozlik biz tomonda yuz berdi.',
    ru: 'Что-то пошло не так у нас.',
  },
  'The reason is one this page does not recognise.': {
    uz: 'Sababi bu sahifaga noma’lum.',
    ru: 'Причина этой странице неизвестна.',
  },
  'Stop this run': { uz: 'Bu işga tuşişni tóxtatiş', ru: 'Остановить этот запуск' },
  Pause: { uz: 'Pauza', ru: 'Приостановить' },
  Resume: { uz: 'Davom ettiriş', ru: 'Продолжить' },
  Starting: { uz: 'Boşlanmoqda', ru: 'Запуск' },
  'Start a new run': { uz: 'Yangi işga tuşişni boşlaş', ru: 'Начать новый запуск' },
  'Start a run': { uz: 'Işga tuşişni boşlaş', ru: 'Начать запуск' },
  'Who can see what it has read': {
    uz: 'U óqigan narsani kim kóra oladi',
    ru: 'Кто может видеть то, что он прочитал',
  },
  'Model steps': { uz: 'Model qadamlari', ru: 'Шаги модели' },
  'Tool uses': { uz: 'Vositalardan foydalaniş', ru: 'Использование инструментов' },
  'Tokens in and out': { uz: 'Kirgan va çiqqan tokenlar', ru: 'Токены на входе и выходе' },
  '{input} in, {output} out': {
    uz: '{input} kirdi, {output} çiqdi',
    ru: '{input} на входе, {output} на выходе',
  },
  'No assistant has been published yet, so there is nothing to start. Someone who manages assistants has to publish one first.':
    {
      uz: 'Hali heç qaysi yordamçi naşr qilinmagan, şuning uçun boşlaydigan narsa yóq. Avval yordamçilarni boşqaradigan odam birini naşr qilişi kerak.',
      ru: 'Ни один ассистент ещё не опубликован, поэтому запускать нечего. Сначала это должен сделать тот, кто управляет ассистентами.',
    },
  'Back to the work': { uz: 'Işga qaytiş', ru: 'Назад к работе' },
  'What assistants have done on “{title}”, and starting a new run.': {
    uz: '“{title}” bóyiça yordamçilar nima qilgani va yangi işga tuşişni boşlaş.',
    ru: 'Что ассистенты сделали по работе «{title}» и как начать новый запуск.',
  },
  'This run': { uz: 'Şu işga tuşiş', ru: 'Этот запуск' },
  'Last run': { uz: 'Oxirgi işga tuşiş', ru: 'Последний запуск' },
  'An earlier run': { uz: 'Oldingi işga tuşiş', ru: 'Прежний запуск' },
  'Open the approval it is waiting for': {
    uz: 'U kutayotgan tasdiqlaşni oçiş',
    ru: 'Открыть согласование, которого он ждёт',
  },
  'Anything it saved is with {link}.': {
    uz: 'U saqlagan hamma narsa {link} bólimida.',
    ru: 'Всё, что он сохранил, находится здесь: {link}.',
  },
  'the work’s files': { uz: 'işning fayllari', ru: 'файлы работы' },
  'Another run can start once someone has checked the result and moved the work back to in progress.':
    {
      uz: 'Kimdir natijani tekşirib, işni yana bajarilayotgan holatga qaytargaç, navbatdagi işga tuşiş boşlanişi mumkin.',
      ru: 'Следующий запуск станет возможен, когда кто-то проверит результат и вернёт работу в процесс.',
    },
  'Recording that': { uz: 'Yozib qóyilmoqda', ru: 'Записываем' },
  'This page keeps itself up to date. {link}': {
    uz: 'Bu sahifa ózi yangilanib turadi. {link}',
    ru: 'Эта страница обновляется сама. {link}',
  },
  'Check again': { uz: 'Yana tekşiriş', ru: 'Проверить ещё раз' },
  'Nothing has run yet': { uz: 'Hali heç narsa işga tuşmagan', ru: 'Запусков ещё не было' },
  'No assistant has run on this work yet.': {
    uz: 'Bu işda hali heç qaysi yordamçi işlamagan.',
    ru: 'Ни один ассистент ещё не работал над этим.',
  },
  'You can start one below.': {
    uz: 'Quyida birini boşlaşingiz mumkin.',
    ru: 'Ниже можно начать запуск.',
  },
  'This shows what kind of step each one was. What the model read and wrote is not kept here, and it is deleted when the run ends.':
    {
      uz: 'Bu yerda har bir qadam qanday turda bólgani kórsatilgan. Model óqigan va yozgan narsa bu yerda saqlanmaydi va işga tuşiş tugaganda óçiriladi.',
      ru: 'Здесь видно, какого рода был каждый шаг. То, что модель прочитала и написала, здесь не хранится и удаляется, когда запуск заканчивается.',
    },
  'No steps yet.': { uz: 'Hali qadam yóq.', ru: 'Шагов пока нет.' },
  'Other runs on this work': {
    uz: 'Bu işdagi boşqa işga tuşişlar',
    ru: 'Другие запуски в этой работе',
  },
  '{name}, requested {when}': { uz: '{name}, sóralgan: {when}', ru: '{name}, запрошен {when}' },
  'Tell an assistant what you need, in your own words': {
    uz: 'Nima kerakligini yordamçiga óz sózlaringiz bilan ayting',
    ru: 'Расскажите ассистенту своими словами, что вам нужно',
  },
  'This run is recorded, and is waiting for a worker to pick it up.': {
    uz: 'Bu işga tuşiş yozib qóyildi va işlovçi uni olişini kutmoqda.',
    ru: 'Этот запуск записан и ждёт, пока его возьмёт исполнитель.',
  },
  'A worker has picked this up and is getting ready.': {
    uz: 'Işlovçi buni oldi va tayyorlanmoqda.',
    ru: 'Исполнитель взял его и готовится.',
  },
  'The agent is working. Each step checks again that it is still allowed.': {
    uz: 'Agent işlamoqda. Har bir qadamda unga hali ruxsat borligi qayta tekşiriladi.',
    ru: 'Агент работает. На каждом шаге снова проверяется, что ему это ещё разрешено.',
  },
  'Nothing further happens until someone resumes this run.': {
    uz: 'Kimdir bu işga tuşişni davom ettirmaguniça boşqa heç narsa bólmaydi.',
    ru: 'Ничего дальше не произойдёт, пока кто-то не продолжит этот запуск.',
  },
  'The agent asked to do something outside Ensemus. It will not happen unless the person asked approves it.':
    {
      uz: 'Agent Ensemus’dan taşqarida nimadir qilişni sóradi. Sóralgan odam tasdiqlamasa, bu bólmaydi.',
      ru: 'Агент попросил сделать что-то за пределами Ensemus. Этого не случится, пока тот, кого просили, не согласует.',
    },
  'This run asked another agent to do part of the work, and is waiting for it.': {
    uz: 'Bu işga tuşiş işning bir qismini boşqa agentdan sóradi va uni kutmoqda.',
    ru: 'Этот запуск попросил другого агента сделать часть работы и ждёт его.',
  },
  'The agent has finished, and its result is being checked.': {
    uz: 'Agent tugatdi, natijasi tekşirilmoqda.',
    ru: 'Агент закончил, его результат проверяется.',
  },
  'The agent finished and its result passed the checks. That does not mark the work done: a person still does that.':
    {
      uz: 'Agent tugatdi va natijasi tekşiruvlardan ótdi. Bu işni bajarilgan deb belgilamaydi: buni bari bir odam qiladi.',
      ru: 'Агент закончил, и его результат прошёл проверки. Работа от этого не становится выполненной: это по-прежнему отмечает человек.',
    },
  'This run did not finish, and it stays that way. To try again, start a new run.': {
    uz: 'Bu işga tuşiş oxiriga yetmadi va şundayliça qoladi. Qayta uriniş uçun yangisini boşlang.',
    ru: 'Этот запуск не завершился и таким останется. Чтобы попробовать снова, начните новый.',
  },
  'This run was stopped, and it stays that way. To try again, start a new run.': {
    uz: 'Bu işga tuşiş tóxtatildi va şundayliça qoladi. Qayta uriniş uçun yangisini boşlang.',
    ru: 'Этот запуск остановлен и таким останется. Чтобы попробовать снова, начните новый.',
  },
  'This run stopped because there was no budget left for its next step.': {
    uz: 'Keyingi qadamiga byudjet qolmagani uçun bu işga tuşiş tóxtadi.',
    ru: 'Этот запуск остановился: на следующий шаг не осталось бюджета.',
  },
  'Your organization’s policy did not allow this run’s next step, so it stopped there.': {
    uz: 'Taşkilotingiz siyosati keyingi qadamga ruxsat bermadi, şuning uçun bu işga tuşiş óşa yerda tóxtadi.',
    ru: 'Политика вашей организации не разрешила следующий шаг, поэтому запуск на нём остановился.',
  },
  'This run reached its time limit, and stopped. Time spent waiting does not count towards that limit.':
    {
      uz: 'Bu işga tuşiş vaqt çegarasiga yetib, tóxtadi. Kutişga ketgan vaqt bu çegaraga kirmaydi.',
      ru: 'Этот запуск исчерпал отведённое время и остановился. Время ожидания в этот предел не входит.',
    },
  'We could not confirm what happened. Something may or may not have taken effect outside Ensemus, and Ensemus will not retry it. Check before trying again.':
    {
      uz: 'Nima bólganini tasdiqlay olmadik. Ensemus’dan taşqarida nimadir amalga oşgan bólişi ham, oşmagan bólişi ham mumkin, Ensemus buni qayta urinmaydi. Qayta urinişdan oldin tekşiring.',
      ru: 'Мы не смогли подтвердить, что произошло. Что-то могло произойти за пределами Ensemus, а могло и нет, и Ensemus не будет повторять. Проверьте, прежде чем пробовать снова.',
    },
  'This run is in a state this page does not recognise, so it cannot say what the run is doing.': {
    uz: 'Bu işga tuşiş holati bu sahifaga noma’lum, şuning uçun u nima qilayotganini ayta olmaymiz.',
    ru: 'Этот запуск в состоянии, которое странице неизвестно, поэтому она не может сказать, что он делает.',
  },
  'Working out the next step': { uz: 'Keyingi qadam óylanmoqda', ru: 'Обдумывает следующий шаг' },
  'Reading this work': { uz: 'Bu iş óqilmoqda', ru: 'Читает эту работу' },
  'Reading an attached file': { uz: 'Biriktirilgan fayl óqilmoqda', ru: 'Читает приложенный файл' },
  'Drafting a file': { uz: 'Fayl qoralamasi yozilmoqda', ru: 'Готовит черновик файла' },
  'Proposing an email': { uz: 'Xat taklif qilinmoqda', ru: 'Предлагает письмо' },
  'Waiting for someone to approve': {
    uz: 'Kimningdir tasdiǵi kutilmoqda',
    ru: 'Ждёт чьего-то согласования',
  },
  'Sending an email': { uz: 'Xat yuborilmoqda', ru: 'Отправляет письмо' },
  'Asking another agent to help': {
    uz: 'Boşqa agentdan yordam sóralmoqda',
    ru: 'Просит помощи у другого агента',
  },
  'Waiting for the other agent': { uz: 'Boşqa agent kutilmoqda', ru: 'Ждёт другого агента' },
  Stopping: { uz: 'Tóxtatilmoqda', ru: 'Останавливается' },
  'Reading from a connected account': {
    uz: 'Ulangan hisobdan óqilmoqda',
    ru: 'Читает из подключённого аккаунта',
  },
  'Saving a draft in a connected account': {
    uz: 'Ulangan hisobda qoralama saqlanmoqda',
    ru: 'Сохраняет черновик в подключённом аккаунте',
  },
  'Proposing a change in a connected account': {
    uz: 'Ulangan hisobda ózgariş taklif qilinmoqda',
    ru: 'Предлагает изменение в подключённом аккаунте',
  },
  'A step this page does not name': {
    uz: 'Nomi bu sahifaga noma’lum qadam',
    ru: 'Шаг, названия которого эта страница не знает',
  },
  'We do not know how this ended': {
    uz: 'Bu qanday tugaganini bilmaymiz',
    ru: 'Чем это закончилось, неизвестно',
  },
  'Data of this sensitivity may not go there.': {
    uz: 'Bu maxfiylik darajasidagi ma’lumot u yerga yuborilişi mumkin emas.',
    ru: 'Данные такого уровня нельзя туда отправлять.',
  },
  'This model is not approved for data of this sensitivity.': {
    uz: 'Bu model bunday maxfiylik darajasidagi ma’lumot uçun tasdiqlanmagan.',
    ru: 'Эта модель не одобрена для данных такого уровня.',
  },
  'This model is not approved for this purpose.': {
    uz: 'Bu model bu maqsad uçun tasdiqlanmagan.',
    ru: 'Эта модель не одобрена для такой цели.',
  },
  'This model is in the wrong region.': {
    uz: 'Bu model boşqa mintaqada joylaşgan.',
    ru: 'Эта модель находится не в том регионе.',
  },
  'This model has no region recorded.': {
    uz: 'Bu modelning mintaqasi yozilmagan.',
    ru: 'Для этой модели не указан регион.',
  },
  "This model request could not meet your organization's data-region requirement.": {
    uz: 'Modelga bu sórov taşkilotingizning ma’lumotlar mintaqasi haqidagi talabiga mos kelmadi.',
    ru: 'Этот запрос к модели не соответствовал требованию вашей организации о регионе данных.',
  },
  'No contract is recorded for this model.': {
    uz: 'Bu model uçun şartnoma qayd etilmagan.',
    ru: 'Для этой модели не записан договор.',
  },
  'This model is not active.': { uz: 'Bu model faol emas.', ru: 'Эта модель не активна.' },
  'This model’s settings changed during the run.': {
    uz: 'Işga tuşiş paytida bu modelning sozlamalari ózgardi.',
    ru: 'Во время запуска изменились настройки этой модели.',
  },
  'This model has not passed its test.': {
    uz: 'Bu model sinovdan ótmagan.',
    ru: 'Эта модель не прошла проверку.',
  },
  'This model cannot do what the agent needs.': {
    uz: 'Bu model agentga kerak narsani qila olmaydi.',
    ru: 'Эта модель не умеет то, что нужно агенту.',
  },
  'Falling back to another model was not allowed.': {
    uz: 'Boşqa modelga ótişga ruxsat yóq edi.',
    ru: 'Переход на другую модель не был разрешён.',
  },
  'Falling back to a model billed differently was not allowed.': {
    uz: 'Boşqa hisobdan tólanadigan modelga ótişga ruxsat yóq edi.',
    ru: 'Переход на модель с другой оплатой не был разрешён.',
  },
  'No approved model could take this.': {
    uz: 'Heç qaysi tasdiqlangan model buni ola olmadi.',
    ru: 'Ни одна одобренная модель не смогла это принять.',
  },
  'No budget is set.': { uz: 'Byudjet belgilanmagan.', ru: 'Бюджет не задан.' },
  'This model has no rate card.': {
    uz: 'Bu modelning narx jadvali yóq.',
    ru: 'У этой модели нет тарифов.',
  },
  'Something that looks like a secret was found, so it was not sent.': {
    uz: 'Maxfiy kalitga óxşagan narsa topildi, şuning uçun bu yuborilmadi.',
    ru: 'Найдено что-то похожее на секрет, поэтому это не отправлено.',
  },
  'Agents were stopped.': { uz: 'Agentlar tóxtatildi.', ru: 'Агенты остановлены.' },
  'The policy could not be read, so this was refused.': {
    uz: 'Siyosatni óqib bólmadi, şuning uçun bu rad etildi.',
    ru: 'Политику не удалось прочитать, поэтому в этом отказано.',
  },
  'This was refused because something about it was not recognised.': {
    uz: 'Undagi nimadir tanilmagani uçun bu rad etildi.',
    ru: 'В этом отказано: что-то в запросе не распознано.',
  },
  'This agent has not been given that tool.': {
    uz: 'Bu agentga bunday vosita berilmagan.',
    ru: 'Этому агенту не дали такой инструмент.',
  },
  'This agent is not allowed that tool.': {
    uz: 'Bu agentga bunday vositadan foydalaniş mumkin emas.',
    ru: 'Этому агенту такой инструмент не разрешён.',
  },
  'The agent asked for a tool that does not exist.': {
    uz: 'Agent mavjud bólmagan vositani sóradi.',
    ru: 'Агент запросил инструмент, которого нет.',
  },
  'The agent’s request to a tool was not valid.': {
    uz: 'Agentning vositaga sórovi yaroqsiz edi.',
    ru: 'Запрос агента к инструменту был некорректным.',
  },
  'The person who started this does not have access to that.': {
    uz: 'Buni boşlagan odamda óşa narsaga kiriş huquqi yóq.',
    ru: 'У того, кто это запустил, нет доступа к этому.',
  },
  'Agents are not allowed to do something that cannot be undone.': {
    uz: 'Agentlarga qaytarib bólmaydigan narsani qilişga ruxsat yóq.',
    ru: 'Агентам не разрешено делать то, что нельзя отменить.',
  },
  'This needs someone’s approval first.': {
    uz: 'Buning uçun avval kimningdir tasdiǵi kerak.',
    ru: 'Сначала нужно чьё-то согласование.',
  },
  'The person who started this no longer has access.': {
    uz: 'Buni boşlagan odamda endi kiriş huquqi yóq.',
    ru: 'У того, кто это запустил, больше нет доступа.',
  },
  'It asked another agent to have more than it has itself.': {
    uz: 'U boşqa agentga ózida boridan kóproq huquq berişni sóradi.',
    ru: 'Он попросил для другого агента больше доступа, чем есть у него самого.',
  },
  'Agents asking agents went too deep.': {
    uz: 'Agentlarning bir-biridan sóraşi juda çuqurlaşib ketdi.',
    ru: 'Цепочка запросов между агентами стала слишком длинной.',
  },
  'It asked too many other agents.': {
    uz: 'U juda kóp boşqa agentlardan sóradi.',
    ru: 'Он обратился к слишком многим агентам.',
  },
  'That connected account was not given permission for this.': {
    uz: 'Óşa ulangan hisobga bunday huquq berilmagan.',
    ru: 'Тому подключённому аккаунту это не разрешено.',
  },
  'That connected account belongs to someone else.': {
    uz: 'Óşa ulangan hisob boşqa odamniki.',
    ru: 'Тот подключённый аккаунт принадлежит другому человеку.',
  },
  'That connected account cannot do this.': {
    uz: 'Óşa ulangan hisob buni qila olmaydi.',
    ru: 'Тот подключённый аккаунт этого не умеет.',
  },
  'A rule decided this, for a reason this page does not recognise.': {
    uz: 'Buni bir qoida hal qildi, sababi bu sahifaga noma’lum.',
    ru: 'Это решило правило по причине, которой эта страница не знает.',
  },
  'We do not know whether this took effect outside Ensemus, and it will not be retried.': {
    uz: 'Bu Ensemus’dan taşqarida amalga oşgan-oşmaganini bilmaymiz, u qayta urinilmaydi.',
    ru: 'Неизвестно, произошло ли это за пределами Ensemus, и повторять это не будут.',
  },
  'This was refused.': { uz: 'Bu rad etildi.', ru: 'В этом отказано.' },
  'The approved model was not available.': {
    uz: 'Tasdiqlangan model mavjud emas edi.',
    ru: 'Одобренная модель была недоступна.',
  },
  'There was no budget left for this.': {
    uz: 'Bunga byudjet qolmagan edi.',
    ru: 'На это не осталось бюджета.',
  },
  'Policy did not allow this.': {
    uz: 'Siyosat bunga ruxsat bermadi.',
    ru: 'Политика этого не разрешила.',
  },
  'A stop is recorded. The run ends at its next check, and this page will say when it has.': {
    uz: 'Tóxtatiş yozib qóyildi. Işga tuşiş keyingi tekşiruvda tugaydi, tugaganda bu sahifa xabar beradi.',
    ru: 'Остановка записана. Запуск закончится при следующей проверке, и эта страница об этом сообщит.',
  },
  'A pause is recorded. The run pauses at its next check.': {
    uz: 'Pauza yozib qóyildi. Işga tuşiş keyingi tekşiruvda pauzaga ótadi.',
    ru: 'Пауза записана. Запуск приостановится при следующей проверке.',
  },
  'A resume is recorded. The run continues at its next check.': {
    uz: 'Davom ettiriş yozib qóyildi. Işga tuşiş keyingi tekşiruvda davom etadi.',
    ru: 'Продолжение записано. Запуск продолжится при следующей проверке.',
  },
  'Estimated cost': { uz: 'Taxminiy xarajat', ru: 'Примерная стоимость' },
  Cost: { uz: 'Xarajat', ru: 'Стоимость' },
  'This is an estimate, not a bill. Your model provider’s own figure may differ.': {
    uz: 'Bu taxmin, hisob-faktura emas. Model provayderingizning óz raqami boşqaça bólişi mumkin.',
    ru: 'Это оценка, а не счёт. Цифра вашего поставщика модели может отличаться.',
  },
  'We have lost contact with Ensemus, so what you see here may be out of date. The run itself is not affected. Trying again.':
    {
      uz: 'Ensemus bilan aloqa uzildi, şuning uçun bu yerda kórayotganingiz eskirgan bólişi mumkin. Işga tuşişning óziga bu ta’sir qilmaydi. Qayta urinilmoqda.',
      ru: 'Связь с Ensemus потеряна, поэтому данные здесь могли устареть. На сам запуск это не влияет. Пробуем снова.',
    },
};
