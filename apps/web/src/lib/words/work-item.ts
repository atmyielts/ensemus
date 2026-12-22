// One piece of work: its actions, comments, files, people, history and assistant chat.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const WORK_ITEM: Phrases = {
  'Write something first.': {
    uz: 'Avval izoh matnini yozing.',
    ru: 'Сначала напишите текст комментария.',
  },
  'Keep it to {limit} characters, or attach a file instead.': {
    uz: 'Izoh {limit} belgidan oşmasin. Matn uzun bólsa, uni fayl qilib biriktiring.',
    ru: 'Комментарий может содержать не больше {limit} символов. Длинный текст лучше прикрепить файлом.',
  },
  'Change your comment': { uz: 'Izohingizni tahrirlang', ru: 'Измените комментарий' },
  'Write a comment': { uz: 'Izoh yozing', ru: 'Напишите комментарий' },
  'Mention someone': { uz: 'Xodimni belgilaş', ru: 'Упомянуть сотрудника' },
  'Who should hear about this?': { uz: 'Kimga xabar berilsin?', ru: 'Кому сообщить?' },
  'They get a notice in their inbox, and an email if they have asked for one. You can also write @ and their full name in the comment.':
    {
      uz: 'Ularga “Xabarlar” bólimida bildirişnoma boradi. Xat olişni yoqqanlarga xat ham yuboriladi. Izohda @ belgisi bilan tóliq ismini yozsangiz ham bóladi.',
      ru: 'Они получат уведомление во «Входящих», а если включили письма, то и по почте. Можно также написать @ и полное имя прямо в комментарии.',
    },
  'Saving your comment': { uz: 'Izoh saqlanmoqda', ru: 'Комментарий сохраняется' },
  'Save comment': { uz: 'Izohni saqlaş', ru: 'Сохранить комментарий' },
  'Add comment': { uz: 'Izoh qóşiş', ru: 'Добавить комментарий' },
  'Your comment was added.': { uz: 'Izoh qóşildi.', ru: 'Комментарий добавлен.' },
  'This changed while you were editing. Your text is still below. Saving replaces what is there now:':
    {
      uz: 'Siz tahrirlayotganda bu yerda ózgariş bóldi. Matningiz quyida turibdi. Saqlasangiz, u hozirgisining órniga yoziladi. Hozirgisi:',
      ru: 'Пока вы редактировали, кто-то изменил задачу. Ваш текст остался ниже. Если сохранить его, он заменит текущий вариант. Сейчас в задаче указано:',
    },
  Title: { uz: 'Nomi', ru: 'Название' },
  Details: { uz: 'Tafsilotlar', ru: 'Описание' },
  None: { uz: 'Yóq', ru: 'Нет' },
  'Keep my text': { uz: 'Óz matnimni qoldiriş', ru: 'Оставить мой текст' },
  'Write what should be true when this is done.': {
    uz: 'Qanday natija kerakligini yozing.',
    ru: 'Укажите, какой результат нужен.',
  },
  'Optional.': { uz: 'Ixtiyoriy.', ru: 'Необязательно.' },
  'That is not a date.': { uz: 'Sanani tóǵri kiriting.', ru: 'Укажите правильную дату.' },
  'Save changes': { uz: 'Ózgarişlarni saqlaş', ru: 'Сохранить изменения' },
  'Choose which mail server this goes through.': {
    uz: 'Xat qaysi ulaniş orqali yuborilişini tanlang.',
    ru: 'Выберите подключение, через которое уйдёт письмо.',
  },
  'Choose who approves this.': {
    uz: 'Xatni kim tasdiqlaşini tanlang.',
    ru: 'Выберите, кто согласует письмо.',
  },
  'Check these addresses. Each one needs to be a whole email address.': {
    uz: 'Manzillarni tekşiring. Har bir elektron poçta manzili tóliq yozilişi kerak.',
    ru: 'Проверьте адреса. Каждый адрес электронной почты нужно указать полностью.',
  },
  'That is not a whole email address.': {
    uz: 'Elektron poçta manzilini tóliq kiriting.',
    ru: 'Укажите адрес электронной почты полностью.',
  },
  'Write a subject of up to 200 characters, on one line.': {
    uz: 'Mavzuni bir qatorda, 200 belgidan oşirmay yozing.',
    ru: 'Напишите тему в одну строку, не длиннее 200 символов.',
  },
  'Write the message.': { uz: 'Xat matnini yozing.', ru: 'Напишите текст письма.' },
  'Send through': { uz: 'Qaysi ulaniş orqali', ru: 'Через какое подключение' },
  'Choose a connection': { uz: 'Ulanişni tanlang', ru: 'Выберите подключение' },
  To: { uz: 'Kimga', ru: 'Кому' },
  'One or more addresses, separated by commas.': {
    uz: 'Bitta yoki bir neça manzil. Ularni vergul bilan ajrating.',
    ru: 'Один или несколько адресов через запятую.',
  },
  'Copy to': { uz: 'Nusxa', ru: 'Копия' },
  'Blind copy to': { uz: 'Yaşirin nusxa', ru: 'Скрытая копия' },
  'Optional. The other recipients do not see these, and your approver does.': {
    uz: 'Ixtiyoriy. Bu manzillarni boşqa oluvçilar kórmaydi, tasdiqlovçi esa kóradi.',
    ru: 'Необязательно. Другие получатели эти адреса не увидят, а согласующий увидит.',
  },
  'Replies go to': { uz: 'Javoblar uçun manzil', ru: 'Адрес для ответов' },
  Subject: { uz: 'Mavzu', ru: 'Тема' },
  Message: { uz: 'Xabar', ru: 'Сообщение' },
  'Plain text. It is sent exactly as written.': {
    uz: 'Oddiy matn. Qanday yozsangiz, şundayligiça yuboriladi.',
    ru: 'Простой текст без оформления. Будет отправлен ровно так, как написан.',
  },
  'Who approves it?': { uz: 'Kim tasdiqlaydi?', ru: 'Кто согласует?' },
  'Someone other than you, who can see this work. They see exactly this.': {
    uz: 'Sizdan boşqa, vazifani kóra oladigan xodim. U xatni aynan şunday kóradi.',
    ru: 'Другой сотрудник, которому доступна задача. Он увидит письмо именно в таком виде.',
  },
  'Choose a person': { uz: 'Xodimni tanlang', ru: 'Выберите сотрудника' },
  'Nothing is sent until they approve. Once it goes it cannot be taken back.': {
    uz: 'Xat faqat tasdiqlangandan keyin yuboriladi. Yuborilgan xatni qaytarib olib bólmaydi.',
    ru: 'Письмо уйдёт только после согласования. Отозвать отправленное письмо нельзя.',
  },
  'This closes the current version and its approval, even if it was already approved, and asks for a new one.':
    {
      uz: 'Hozirgi variant va uning tasdiǵi bekor bóladi, u allaqaçon tasdiqlangan bólsa ham. Yangi variant uçun yana tasdiq sóraladi.',
      ru: 'Текущий вариант и его согласование будут закрыты, даже если письмо уже согласовали. Для нового варианта будет запрошено новое согласование.',
    },
  'Ask for approval': { uz: 'Tasdiq sóraş', ru: 'Запросить согласование' },
  'Replace it and ask again': {
    uz: 'Almaştirib, qayta tasdiq sóraş',
    ru: 'Заменить и запросить снова',
  },
  Public: { uz: 'Oçiq', ru: 'Открыто' },
  'Everyone in your organization. Nothing in it is secret.': {
    uz: 'Taşkilotdagi barça xodimlar. Maxfiy ma’lumot yóq.',
    ru: 'Все сотрудники организации. Ничего секретного в задаче нет.',
  },
  Internal: { uz: 'Içki', ru: 'Для сотрудников' },
  'Everyone in your organization.': {
    uz: 'Taşkilotdagi barça xodimlar.',
    ru: 'Все сотрудники организации.',
  },
  Confidential: { uz: 'Maxfiy', ru: 'Конфиденциально' },
  'Only the people on this work, plus your organization’s owners and admins.': {
    uz: 'Faqat mas’ul xodim va iştirokçilar hamda taşkilot egalari va administratorlari.',
    ru: 'Только ответственный и участники задачи, а также владельцы и администраторы организации.',
  },
  Restricted: { uz: 'Qat’iy maxfiy', ru: 'Строго конфиденциально' },
  'Only the people on this work. Owners and admins cannot see it unless they are on it.': {
    uz: 'Faqat mas’ul xodim va iştirokçilar. Taşkilot egalari va administratorlari ózlari qatnaşmasa, vazifani kóra olmaydi.',
    ru: 'Только ответственный и участники задачи. Владельцы и администраторы организации её не видят, если сами в ней не участвуют.',
  },
  'Write what should be true when this is done. It cannot be only spaces.': {
    uz: 'Qanday natija kerakligini yozing. Bu maydon bóş qolmasligi kerak.',
    ru: 'Укажите, какой результат нужен. Поле не может быть пустым.',
  },
  'Optional. Anything someone needs to know to do this well.': {
    uz: 'Ixtiyoriy. Vazifani yaxşi bajariş uçun biliş kerak bólgan hamma narsa.',
    ru: 'Необязательно. Всё, что нужно знать, чтобы хорошо выполнить задачу.',
  },
  Project: { uz: 'Loyiha', ru: 'Проект' },
  'No project': { uz: 'Loyihasiz', ru: 'Без проекта' },
  'Who can see this': { uz: 'Kimga kórinadi', ru: 'Кому видно' },
  'This covers the work and its files, and it cannot be changed afterwards.': {
    uz: 'Bu tanlov vazifaga ham, uning fayllariga ham tegişli. Keyin ózgartirib bólmaydi.',
    ru: 'Это относится и к задаче, и к её файлам. Изменить выбор потом нельзя.',
  },
  'Done when': { uz: 'Qaçon bajarilgan hisoblanadi', ru: 'Готово, когда' },
  'It cannot be marked done until what you tick is true. Tick nothing, and its owner confirms it themselves.':
    {
      uz: 'Belgilangan şartlar bajarilmagunça vazifani “Bajarildi” deb belgilab bólmaydi. Heç narsa belgilamasangiz, bajarilganini mas’ul xodimning ózi tasdiqlaydi.',
      ru: 'Задачу нельзя отметить выполненной, пока не соблюдены отмеченные условия. Если ничего не отметить, выполнение подтверждает сам ответственный.',
    },
  'Someone attaches a file': { uz: 'Fayl biriktirilgan', ru: 'Прикреплён файл' },
  'A reviewer approves': { uz: 'Tekşiruvçi tasdiqlagan', ru: 'Проверяющий согласовал' },
  'The outside system confirms it happened': {
    uz: 'Taşqi tizim bajarilganini tasdiqlagan',
    ru: 'Внешняя система подтвердила выполнение',
  },
  'How it gets done': { uz: 'Qanday bajariladi', ru: 'Как выполнять' },
  'Create work': { uz: 'Vazifa yaratiş', ru: 'Создать задачу' },
  Cancel: { uz: 'Bekor qiliş', ru: 'Отмена' },
  Comments: { uz: 'Izohlar', ru: 'Комментарии' },
  'Everyone who can see this work can read these. Assistants are never shown them.': {
    uz: 'Izohlarni vazifani kóra oladigan hamma óqiydi. Yordamçilarga ular heç qaçon kórsatilmaydi.',
    ru: 'Комментарии видят все, кому доступна задача. Ассистентам они никогда не показываются.',
  },
  'Show earlier comments': {
    uz: 'Oldingi izohlarni kórsatiş',
    ru: 'Показать предыдущие комментарии',
  },
  'No comments yet. Ask a question or say what changed, and it stays with the work.': {
    uz: 'Hali izoh yóq. Savol bering yoki nima ózgarganini yozing. Izoh vazifada saqlanib qoladi.',
    ru: 'Комментариев пока нет. Задайте вопрос или напишите, что изменилось: комментарий сохранится в задаче.',
  },
  'Comments, oldest first': { uz: 'Izohlar, avval eskilari', ru: 'Комментарии, сначала старые' },
  'edited {when}': { uz: 'tahrirlangan: {when}', ru: 'изменено: {when}' },
  'Mentioned: {names}': { uz: 'Belgilanganlar: {names}', ru: 'Упомянуты: {names}' },
  Edit: { uz: 'Tahrirlaş', ru: 'Изменить' },
  Delete: { uz: 'Óçiriş', ru: 'Удалить' },
  'Delete your comment': { uz: 'Izohingizni óçiriş', ru: 'Удалить свой комментарий' },
  'Delete this comment for good. It cannot be recovered.': {
    uz: 'Izoh butunlay óçiriladi. Uni qayta tiklab bólmaydi.',
    ru: 'Удалить комментарий навсегда. Восстановить его будет нельзя.',
  },
  'Delete comment': { uz: 'Izohni óçiriş', ru: 'Удалить комментарий' },
  'Back to the newest comments': {
    uz: 'Eng yangi izohlarga qaytiş',
    ru: 'Вернуться к последним комментариям',
  },
  'Comments on finished or paused work are part of its record, so they cannot be changed now. You can still add one.':
    {
      uz: 'Vazifa tugagan yoki tóxtatib turilgan, izohlar esa uning tarixiga kiradi. Şuning uçun ularni hozir ózgartirib bólmaydi. Yangi izoh qóşişingiz mumkin.',
      ru: 'Задача завершена или приостановлена, а комментарии входят в её историю, поэтому изменить их сейчас нельзя. Новый комментарий добавить можно.',
    },
  'Does this come round again? {link}': {
    uz: 'Bu vazifa muntazam takrorlanadimi? {link}',
    ru: 'Эта задача повторяется? {link}',
  },
  'Set up repeating work': {
    uz: 'Takrorlanuvçi vazifa yaratiş',
    ru: 'Настроить регулярную задачу',
  },
  'This is in progress.': { uz: 'Vazifa bajarilmoqda.', ru: 'Задача в работе.' },
  'Paused while someone reviews it.': {
    uz: 'Tekşiruv tugagunça tóxtatib turilgan.',
    ru: 'Приостановлена на время проверки.',
  },
  'This is being checked.': { uz: 'Vazifa tekşirilmoqda.', ru: 'Задача на проверке.' },
  'This is done.': { uz: 'Vazifa bajarildi.', ru: 'Задача выполнена.' },
  'This did not finish. It can be tried again.': {
    uz: 'Vazifa bajarilmadi. Yana urinib kóriş mumkin.',
    ru: 'Задача не выполнена. Можно попробовать ещё раз.',
  },
  'This was stopped and cannot be restarted.': {
    uz: 'Vazifa tóxtatilgan. Uni qayta boşlab bólmaydi.',
    ru: 'Задача остановлена. Возобновить её нельзя.',
  },
  'A reviewer approves this version': {
    uz: 'Tekşiruvçi vazifaning şu holatini tasdiqlagan',
    ru: 'Проверяющий согласовал текущий вариант',
  },
  Contributor: { uz: 'Iştirokçi', ru: 'Участник' },
  Reviewer: { uz: 'Tekşiruvçi', ru: 'Проверяющий' },
  'Everyone in this organization. Nothing in it is secret.': {
    uz: 'Taşkilotdagi barça xodimlar. Maxfiy ma’lumot yóq.',
    ru: 'Все сотрудники организации. Ничего секретного в задаче нет.',
  },
  'Everyone in this organization.': {
    uz: 'Taşkilotdagi barça xodimlar.',
    ru: 'Все сотрудники организации.',
  },
  'The people on this work, and organization owners and admins.': {
    uz: 'Mas’ul xodim, iştirokçilar, taşkilot egalari va administratorlar.',
    ru: 'Ответственный, участники, владельцы и администраторы организации.',
  },
  'Only the people on this work. Owners and admins cannot see it.': {
    uz: 'Faqat mas’ul xodim va iştirokçilar. Taşkilot egalari va administratorlari kóra olmaydi.',
    ru: 'Только ответственный и участники задачи. Владельцы и администраторы организации её не видят.',
  },
  'Start by hand': { uz: 'Qólda boşlaş', ru: 'Начать вручную' },
  'Why does this need reopening?': {
    uz: 'Nega vazifani qayta oçiş kerak?',
    ru: 'Почему задачу нужно открыть снова?',
  },
  'Why is it worth trying again?': {
    uz: 'Nega yana urinib kóriş kerak?',
    ru: 'Почему стоит попробовать ещё раз?',
  },
  'Kept in its history. Earlier reviews stop counting.': {
    uz: 'Tarixda saqlanadi. Oldingi tekşiruvlar kuçini yóqotadi.',
    ru: 'Сохранится в истории. Прежние проверки перестанут действовать.',
  },
  Reopen: { uz: 'Qayta oçiş', ru: 'Открыть снова' },
  Summary: { uz: 'Qisqaça mazmuni', ru: 'Краткое описание' },
  'None yet. Add one': { uz: 'Hali yóq. Qóşiş', ru: 'Пока нет. Добавить' },
  '{count} comments': {
    uz: '{count} ta izoh',
    ru: { one: '{count} комментарий', few: '{count} комментария', many: '{count} комментариев' },
  },
  'Newest {when}': { uz: 'Oxirgisi: {when}', ru: 'Последний: {when}' },
  'Your review is needed by {when}.': {
    uz: 'Tekşirişingiz kerak. Muddat: {when}.',
    ru: 'Нужна ваша проверка. Срок: {when}.',
  },
  'Review and decide': { uz: 'Tekşiriş va qaror qiliş', ru: 'Проверить и принять решение' },
  'Next step': { uz: 'Keyingi qadam', ru: 'Следующий шаг' },
  'This cannot be marked ready until what it depends on is done.': {
    uz: '“Avval bajarilişi kerak” bólimidagi vazifalar tugagandan keyingina bu vazifani boşlaşga tayyor deb belgilaş mumkin.',
    ru: 'Эту задачу можно отметить готовой к работе, только когда завершены задачи из раздела «Сначала нужно завершить».',
  },
  'Something under Checks and reviews is still needed.': {
    uz: '“Tasdiqlovçi ma’lumotlar va tekşiruvlar” bólimida hali yetişmayotgan narsa bor.',
    ru: 'В разделе «Подтверждения и проверки» ещё не всё собрано.',
  },
  'Your word as owner is the only check on this work, and its history will say so.': {
    uz: 'Bu vazifada boşqa tekşiruv yóq, mas’ul sifatida siz tasdiqlasangiz kifoya. Vazifa tarixida ham şunday yoziladi.',
    ru: 'Других проверок у задачи нет: достаточно вашего подтверждения как ответственного. Так и будет указано в истории.',
  },
  'Only {ownerName}, as owner, can confirm this is done.': {
    uz: 'Bajarilganini faqat {ownerName} tasdiqlay oladi: vazifaga şu xodim mas’ul.',
    ru: 'Подтвердить выполнение может только {ownerName}: за задачу отвечает этот сотрудник.',
  },
  'its owner': { uz: 'mas’ul xodim', ru: 'ответственный' },
  'Adds a checklist, asks for a review and sends the work for checking. It does not do the work, and it does not mark it done.':
    {
      uz: 'Tekşiruv róyxatini qóşadi, tekşiruv sóraydi va vazifani tekşiruvga yuboradi. Vazifani ózi bajarmaydi va “Bajarildi” deb belgilamaydi.',
      ru: 'Добавит чек-лист, запросит проверку и отправит задачу на проверку. Сам план задачу не выполняет и не отмечает выполненной.',
    },
  'Adds a checklist and sends the work for checking. It does not do the work, and it does not mark it done.':
    {
      uz: 'Tekşiruv róyxatini qóşadi va vazifani tekşiruvga yuboradi. Vazifani ózi bajarmaydi va “Bajarildi” deb belgilamaydi.',
      ru: 'Добавит чек-лист и отправит задачу на проверку. Сам план задачу не выполняет и не отмечает выполненной.',
    },
  'Who should review it?': { uz: 'Vazifani kim tekşiradi?', ru: 'Кто проверит задачу?' },
  'They have 3 days to decide.': {
    uz: 'Qaror uçun 3 kun beriladi.',
    ru: 'На решение даётся 3 дня.',
  },
  'This plan needs a review, and nobody else who can see this work can give one.': {
    uz: 'Bu reja uçun tekşiruv kerak, lekin vazifani kóra oladiganlar orasida uni tekşira oladigan boşqa xodim yóq.',
    ru: 'Для этого плана нужна проверка, но среди тех, кому доступна задача, проверить её больше некому.',
  },
  'Add someone to this work first.': {
    uz: 'Avval vazifaga yana bir xodimni qóşing.',
    ru: 'Сначала добавьте в задачу ещё одного сотрудника.',
  },
  'Ask {ownerName} to add someone first.': {
    uz: 'Avval mas’ul xodimdan ({ownerName}) vazifaga yana kimnidir qóşişni sórang.',
    ru: 'Попросите ответственного ({ownerName}) сначала добавить в задачу ещё кого-нибудь.',
  },
  'Ask its owner to add someone first.': {
    uz: 'Avval mas’ul xodimdan vazifaga yana kimnidir qóşişni sórang.',
    ru: 'Попросите ответственного сначала добавить в задачу ещё кого-нибудь.',
  },
  'Run the plan': { uz: 'Rejani işga tuşiriş', ru: 'Запустить план' },
  'Reopen this work': { uz: 'Vazifani qayta oçiş', ru: 'Открыть задачу снова' },
  'Stopped work cannot be edited or restarted.': {
    uz: 'Tóxtatilgan vazifani tahrirlab ham, qayta boşlab ham bólmaydi.',
    ru: 'Остановленную задачу нельзя изменить или возобновить.',
  },
  'What you can still do': { uz: 'Nima qilsa bóladi', ru: 'Что ещё можно сделать' },
  'Its files can be deleted, people can be taken off it, and it can be handed to a new owner.': {
    uz: 'Fayllarini óçiriş, iştirokçilarni çiqariş va mas’ulni almaştiriş mumkin.',
    ru: 'Можно удалить её файлы, убрать участников и сменить ответственного.',
  },
  'Your decision lets this carry on, or stops it for good.': {
    uz: 'Vazifa davom etişi yoki butunlay tóxtaşi sizning qaroringizga boǵliq.',
    ru: 'От вашего решения зависит, продолжится задача или остановится окончательно.',
  },
  'Only the reviewer’s decision lets this carry on.': {
    uz: 'Vazifa faqat tekşiruvçining qaroridan keyin davom etadi.',
    ru: 'Задача продолжится только после решения проверяющего.',
  },
  'Stop this work': { uz: 'Vazifani tóxtatiş', ru: 'Остановить задачу' },
  'Why is this being stopped?': {
    uz: 'Vazifa nega tóxtatilmoqda?',
    ru: 'Почему задачу нужно остановить?',
  },
  'Stop this work for good. It cannot be restarted, and any running plan and open review end too.':
    {
      uz: 'Vazifa butunlay tóxtaydi. Uni qayta boşlab bólmaydi. Işlayotgan reja va oçiq tekşiruv ham tóxtaydi.',
      ru: 'Остановить задачу окончательно. Возобновить её будет нельзя. Запущенный план и открытая проверка тоже прекратятся.',
    },
  Purpose: { uz: 'Maqsad', ru: 'Цель' },
  'No details were written.': { uz: 'Tafsilotlar yozilmagan.', ru: 'Описание не добавлено.' },
  'Edit the details': { uz: 'Vazifani tahrirlaş', ru: 'Изменить задачу' },
  'Locked while it is being reviewed.': {
    uz: 'Tekşiruv tugagunça ózgartirib bólmaydi.',
    ru: 'Пока идёт проверка, изменить нельзя.',
  },
  Progress: { uz: 'Bajarilişi', ru: 'Ход выполнения' },
  'Assistant activity': { uz: 'Yordamçilar faoliyati', ru: 'Действия ассистентов' },
  'The reviewer': { uz: 'Tekşiruvçi', ru: 'Проверяющий' },
  'has until {when} to decide. If they deny it, or time runs out, it stops for good.': {
    uz: 'qaror qiladi. Muddat: {when}. Rad etilsa yoki muddat ótsa, vazifa butunlay tóxtaydi.',
    ru: 'принимает решение. Срок: {when}. Если задачу отклонят или срок истечёт, она остановится окончательно.',
  },
  'The time for its review has run out, so it stops at the next periodic check, usually within 15 minutes.':
    {
      uz: 'Tekşiruv muddati tugadi. Vazifa avtomatik tóxtaydi, odatda 15 daqiqa içida.',
      ru: 'Срок проверки истёк. Задача остановится автоматически, обычно в течение 15 минут.',
    },
  'The reviewer can no longer decide. It stays paused until someone decides.': {
    uz: 'Tekşiruvçi endi qaror qila olmaydi. Kimdir qaror qilgunça vazifa tóxtab turadi.',
    ru: 'Проверяющий больше не может принять решение. Пока решения нет, задача приостановлена.',
  },
  'To keep it going, ask someone else under Checks and reviews before then.': {
    uz: 'Vazifa tóxtab qolmasligi uçun ungaça “Tasdiqlovçi ma’lumotlar va tekşiruvlar” bólimida boşqa xodimdan tekşiruv sórang.',
    ru: 'Чтобы этого не произошло, запросите проверку у другого сотрудника в разделе «Подтверждения и проверки».',
  },
  'Ask someone else under Checks and reviews.': {
    uz: '“Tasdiqlovçi ma’lumotlar va tekşiruvlar” bólimida boşqa xodimdan tekşiruv sórang.',
    ru: 'Запросите проверку у другого сотрудника в разделе «Подтверждения и проверки».',
  },
  '{ownerName} confirms when it is done.': {
    uz: 'Bajarilganini tasdiqlaydi: {ownerName}.',
    ru: 'Выполнение подтверждает {ownerName}.',
  },
  'Everything it needs is in place.': {
    uz: 'Kerakli hamma narsa bor.',
    ru: 'Всё необходимое собрано.',
  },
  'The plan was asked to run. Starting by hand instead cancels that.': {
    uz: 'Rejani işga tuşiriş sóralgan. Qólda boşlasangiz, bu bekor bóladi.',
    ru: 'Запуск плана уже запрошен. Если начать вручную, он отменится.',
  },
  'How this works': { uz: 'Bu qanday işlaydi', ru: 'Как это работает' },
  'The status changes here when the plan starts. If nothing picks it up, Ensemus asks again about every 15 minutes.':
    {
      uz: 'Reja boşlanganda bu yerdagi holat ózgaradi. Boşlanmasa, Ensemus taxminan har 15 daqiqada qayta urinadi.',
      ru: 'Когда план начнётся, статус здесь изменится. Если он не начинается, Ensemus повторяет попытку примерно раз в 15 минут.',
    },
  'Checks and reviews': {
    uz: 'Tasdiqlovçi ma’lumotlar va tekşiruvlar',
    ru: 'Подтверждения и проверки',
  },
  'This is done. Its results are under Files.': {
    uz: 'Vazifa bajarildi. Natijalari “Fayllar” bólimida.',
    ru: 'Задача выполнена. Результаты в разделе «Файлы».',
  },
  'Owner confirms: no file or review was asked for.': {
    uz: 'Mas’ul tasdiqlaydi: fayl ham, tekşiruv ham sóralmagan.',
    ru: 'Подтверждает ответственный: ни файл, ни проверка не требуются.',
  },
  'Still needed': { uz: 'Hali yóq', ru: 'Пока нет' },
  'The plan’s checklist does not count. Attach the result.': {
    uz: 'Rejaning tekşiruv róyxati hisobga olinmaydi. Natija faylini biriktiring.',
    ru: 'Чек-лист плана не засчитывается. Прикрепите результат.',
  },
  'An email below counts once your mail server accepts it, or once someone who answers for this work says it went. The email shows whose word it rests on.':
    {
      uz: 'Quyidagi xat poçta serveri uni qabul qilganda yoki vazifaga javob beradigan xodim xat ketganini aytganda hisobga olinadi. Kimning sóziga tayanilgani xatda kórinadi.',
      ru: 'Письмо ниже засчитывается, когда его примет почтовый сервер или когда отвечающий за задачу сотрудник подтвердит отправку. В письме видно, на чьём слове это основано.',
    },
  'Nobody was asked to review this.': {
    uz: 'Bu vazifa uçun tekşiruv sóralmagan.',
    ru: 'Проверку этой задачи не запрашивали.',
  },
  'Nobody has been asked to review this yet.': {
    uz: 'Hali heç kimdan tekşiruv sóralmagan.',
    ru: 'Проверку пока ни у кого не запрашивали.',
  },
  'Review by {name}': { uz: 'Tekşiruvçi: {name}', ru: 'Проверяющий: {name}' },
  'Until {when}': { uz: 'Muddat: {when}', ru: 'Срок: {when}' },
  'This work has changed since, or the approval has run out. It needs a new review.': {
    uz: 'Vazifa şundan keyin ózgargan yoki tasdiq muddati ótgan. Yangi tekşiruv kerak.',
    ru: 'С тех пор задача изменилась или срок согласования истёк. Нужна новая проверка.',
  },
  'One review at a time.': {
    uz: 'Bir vaqtda bitta tekşiruv bóladi.',
    ru: 'Одновременно идёт только одна проверка.',
  },
  'Ask for a review from': { uz: 'Kim tekşiradi', ru: 'Кто проверит' },
  'Request review': { uz: 'Tekşiruv sóraş', ru: 'Запросить проверку' },
  'They have 3 days. Changing this work afterwards needs a new review.': {
    uz: 'Qaror uçun 3 kun bor. Keyin vazifa ózgarsa, yangi tekşiruv kerak bóladi.',
    ru: 'На решение 3 дня. Если потом изменить задачу, понадобится новая проверка.',
  },
  'It is paused until then. If they deny it or the time runs out, it stops for good.': {
    uz: 'Şu paytgaça vazifa tóxtab turadi. Rad etilsa yoki muddat ótsa, butunlay tóxtaydi.',
    ru: 'До решения задача приостановлена. Если её отклонят или срок истечёт, она остановится окончательно.',
  },
  Files: { uz: 'Fayllar', ru: 'Файлы' },
  'No files yet.': { uz: 'Hali fayl yóq.', ru: 'Файлов пока нет.' },
  '{size}, added {date}': { uz: '{size}, qóşilgan: {date}', ru: '{size}, добавлен: {date}' },
  'Delete {name}': { uz: 'Óçiriş: {name}', ru: 'Удалить: {name}' },
  'Delete {name} for good. It cannot be recovered.': {
    uz: '{name} fayli butunlay óçiriladi. Uni qayta tiklab bólmaydi.',
    ru: 'Удалить файл {name} навсегда. Восстановить его будет нельзя.',
  },
  'Delete permanently': { uz: 'Butunlay óçiriş', ru: 'Удалить навсегда' },
  'Files on finished work are its record. Reopen it to change them.': {
    uz: 'Vazifa tugagan, fayllari uning tarixi sifatida saqlanadi. Ularni ózgartiriş uçun vazifani qayta oçing.',
    ru: 'Задача завершена, и её файлы хранятся как часть истории. Чтобы изменить их, откройте задачу снова.',
  },
  'Attach a file': { uz: 'Fayl biriktiriş', ru: 'Прикрепить файл' },
  'Up to 25 MB. Anyone who can see this work can see it.': {
    uz: '25 MB gaça. Vazifani kóra oladigan hamma faylni ham kóradi.',
    ru: 'До 25 МБ. Файл увидят все, кому доступна задача.',
  },
  Uploading: { uz: 'Yuklanmoqda', ru: 'Загружается' },
  Upload: { uz: 'Yuklaş', ru: 'Загрузить' },
  'Changes outside Ensemus': {
    uz: 'Taşqi tizimlardagi amallar',
    ru: 'Действия во внешних системах',
  },
  'Nothing proposed yet. Someone else approves each change before it goes out.': {
    uz: 'Hali heç narsa taklif qilinmagan. Har bir amalni avval boşqa xodim tasdiqlaydi.',
    ru: 'Пока ничего не предложено. Каждое действие сначала согласует другой сотрудник.',
  },
  'An action outside Ensemus': { uz: 'Taşqi tizimdagi amal', ru: 'Действие во внешней системе' },
  'Showing only the 50 most recent.': {
    uz: 'Faqat oxirgi 50 tasi kórsatilmoqda.',
    ru: 'Показаны только последние 50.',
  },
  'Restricted work cannot be emailed outside Ensemus.': {
    uz: '“Qat’iy maxfiy” vazifa bóyiça Ensemus’dan taşqariga xat yuborib bólmaydi.',
    ru: 'По задаче с уровнем «Строго конфиденциально» нельзя отправлять письма за пределы Ensemus.',
  },
  'This organization has no connection that can send email.': {
    uz: 'Taşkilotda xat yuboradigan ulaniş yóq.',
    ru: 'У организации нет подключения для отправки писем.',
  },
  'Add one under Connections.': {
    uz: 'Uni “Ulanişlar” bólimida qóşing.',
    ru: 'Добавьте его в разделе «Подключения».',
  },
  'An organization owner or admin can add one.': {
    uz: 'Uni taşkilot egasi yoki administratori qóşa oladi.',
    ru: 'Его может добавить владелец или администратор организации.',
  },
  'Propose an email': {
    uz: 'Tasdiqlaş uçun xat tayyorlaş',
    ru: 'Подготовить письмо на согласование',
  },
  '{displayName} (sends as {fromAddress})': {
    uz: '{displayName} (yuboruvçi: {fromAddress})',
    ru: '{displayName} (отправитель: {fromAddress})',
  },
  People: { uz: 'Xodimlar', ru: 'Сотрудники' },
  'Accountable owner': { uz: 'Mas’ul xodim', ru: 'Ответственный' },
  'Hand over to someone else': {
    uz: 'Boşqa xodimga topşiriş',
    ru: 'Передать другому сотруднику',
  },
  'Hand over to': { uz: 'Kimga topşiriladi', ru: 'Кому передать' },
  'They answer for it from then on.': {
    uz: 'Vazifaga endi şu xodim javob beradi.',
    ru: 'Теперь за задачу отвечает этот сотрудник.',
  },
  'Change owner': { uz: 'Mas’ulni almaştiriş', ru: 'Сменить ответственного' },
  'Also on this work': { uz: 'Boşqa iştirokçilar', ru: 'Также участвуют' },
  'Nobody else yet.': { uz: 'Hali boşqa heç kim yóq.', ru: 'Пока больше никого.' },
  'Take yourself off this work': { uz: 'Vazifadan çiqiş', ru: 'Выйти из задачи' },
  'Take yourself off': { uz: 'Vazifadan çiqiş', ru: 'Выйти из задачи' },
  'Remove {name} from this work': {
    uz: 'Vazifadan olib taşlaş: {name}',
    ru: 'Убрать из задачи: {name}',
  },
  'Only {ownerName} or an organization admin can change the owner, add or remove people, or stop it.':
    {
      uz: 'Mas’ulni almaştiriş, xodim qóşiş yoki çiqariş va vazifani tóxtatiş huquqi bor: {ownerName} va taşkilot administratori.',
      ru: 'Сменить ответственного, добавить или убрать участников и остановить задачу может только {ownerName} или администратор организации.',
    },
  'Add someone': { uz: 'Xodim qóşiş', ru: 'Добавить сотрудника' },
  Add: { uz: 'Qóşiş', ru: 'Добавить' },
  'Waits for': { uz: 'Avval bajarilişi kerak', ru: 'Сначала нужно завершить' },
  'Nothing you can see.': {
    uz: 'Siz kóra oladigan vazifa yóq.',
    ru: 'Задач, которые вам видны, здесь нет.',
  },
  'Nothing.': { uz: 'Bunday vazifa yóq.', ru: 'Таких задач нет.' },
  'Stop waiting on {title}': { uz: 'Róyxatdan olib taşlaş: {title}', ru: 'Не ждать: {title}' },
  'Stop waiting': { uz: 'Róyxatdan olib taşlaş', ru: 'Не ждать' },
  'This is also waiting on {count} pieces of work you do not have access to.': {
    uz: 'Avval bajarilişi kerak bólgan yana {count} ta vazifa bor, lekin siz ularni kóra olmaysiz.',
    ru: {
      one: 'Нужно завершить ещё {count} задачу, к которой у вас нет доступа.',
      few: 'Нужно завершить ещё {count} задачи, к которым у вас нет доступа.',
      many: 'Нужно завершить ещё {count} задач, к которым у вас нет доступа.',
    },
  },
  'Someone who can see it can tell you more.': {
    uz: 'Batafsil ma’lumotni ularni kóra oladigan xodimdan sórang.',
    ru: 'Подробности можно узнать у тех, у кого есть доступ.',
  },
  '{count} of these were stopped, so they can never finish.': {
    uz: 'Ulardan {count} tasi tóxtatilgan, ular endi tugamaydi.',
    ru: {
      one: '{count} из них остановлена и уже никогда не завершится.',
      few: '{count} из них остановлены и уже никогда не завершатся.',
      many: '{count} из них остановлены и уже никогда не завершатся.',
    },
  },
  'You can stop waiting on stopped work. This does not show it to you, or change it.': {
    uz: 'Tóxtatilgan vazifalarni bu róyxatdan olib taşlaş mumkin. Bunda ular sizga kórinmaydi va ózgarmaydi.',
    ru: 'Остановленную задачу можно больше не ждать. Она при этом вам не откроется и не изменится.',
  },
  'Stop waiting on stopped work': {
    uz: 'Tóxtatilganlarini róyxatdan olib taşlaş',
    ru: 'Не ждать остановленные задачи',
  },
  'Add work it waits for': {
    uz: 'Yana qaysi vazifa avval bajarilişi kerak',
    ru: 'Какую ещё задачу нужно завершить сначала',
  },
  'Choose work': { uz: 'Vazifani tanlang', ru: 'Выберите задачу' },
  'Add dependency': { uz: 'Vazifani qóşiş', ru: 'Добавить задачу' },
  'Showing only your 50 most recent items.': {
    uz: 'Faqat oxirgi 50 ta vazifangiz kórsatilmoqda.',
    ru: 'Показаны только 50 ваших последних задач.',
  },
  'What it waits for can only change before it is ready, or while it is blocked.': {
    uz: 'Bu róyxatni faqat vazifa boşlaşga tayyor bólguniça yoki unga tósiq bor paytda ózgartiriş mumkin.',
    ru: 'Этот список можно изменить, только пока задача не готова к работе или пока у неё есть препятствие.',
  },
  'Waiting on this': {
    uz: 'Şu vazifani kutayotganlar',
    ru: 'Ждут завершения этой задачи',
  },
  History: { uz: 'Tarix', ru: 'История' },
  'No status changes yet.': {
    uz: 'Holati hali ózgarmagan.',
    ru: 'Статус ещё не менялся.',
  },
  to: { uz: '→', ru: '→' },
  'changed to': { uz: 'keyingi holat:', ru: 'новый статус:' },
  'Confirmed by {actorName} as owner. No file or review was asked for.': {
    uz: 'Mas’ul sifatida tasdiqladi: {actorName}. Fayl ham, tekşiruv ham talab qilinmagan edi.',
    ru: 'Подтверждено ответственным: {actorName}. Ни файл, ни проверка не требовались.',
  },
  'Last changed {when}.': { uz: 'Oxirgi ózgariş: {when}.', ru: 'Последнее изменение: {when}.' },
  'Back to work': { uz: 'Vazifalarga qaytiş', ru: 'Вернуться к задачам' },
  'Ask an assistant': { uz: 'Yordamçiga yoziş', ru: 'Написать ассистенту' },
  'Back to assistant activity': {
    uz: 'Yordamçilar faoliyatiga qaytiş',
    ru: 'Вернуться к действиям ассистентов',
  },
  'Say what you need on “{title}”. Each message starts a run, and the assistant reads your earlier messages here.':
    {
      uz: '“{title}” vazifasi bóyiça nima kerakligini yozing. Har bir xabaringiz yordamçini işga tuşiradi, u bu yerdagi oldingi xabarlaringizni ham óqiydi.',
      ru: 'Напишите, что нужно сделать по задаче «{title}». Каждое сообщение запускает ассистента. Он читает и ваши прежние сообщения на этой странице.',
    },
  'Sent. The assistant is working on it.': {
    uz: 'Yuborildi. Yordamçi işga kirişdi.',
    ru: 'Отправлено. Ассистент работает над этим.',
  },
  'Your messages': { uz: 'Xabarlaringiz', ru: 'Ваши сообщения' },
  'Owners and admins can also read what you send from now on. An assistant reads these messages only on runs you start on this work. Its answer is what it saves to the work’s files; what the model wrote along the way is deleted when the run ends.':
    {
      uz: 'Endi yuboradigan xabarlaringizni egalar va administratorlar ham óqiy oladi. Yordamçi ularni faqat siz uni şu vazifada işga tuşirganingizda óqiydi. Javobini vazifa fayllariga saqlaydi. AI modeli iş davomida yozgan matnlar yordamçi işini tugatgaç óçiriladi.',
      ru: 'То, что вы отправите отныне, смогут прочитать также владельцы и администраторы. Ассистент читает эти сообщения, только когда вы сами запускаете его в этой задаче. Ответ он сохраняет в файлы задачи. Промежуточные тексты модели ИИ удаляются, когда запуск завершается.',
    },
  'You have not said anything to an assistant on this work yet.': {
    uz: 'Bu vazifada yordamçiga hali heç narsa yozmagansiz.',
    ru: 'Вы ещё ничего не писали ассистенту по этой задаче.',
  },
  'You, {when}': { uz: 'Siz, {when}', ru: 'Вы, {when}' },
  'to {assistantName}': { uz: 'kimga: {assistantName}', ru: 'кому: {assistantName}' },
  'What it did': { uz: 'Yordamçi nima qildi', ru: 'Что сделал ассистент' },
  'It saved no file for this message.': {
    uz: 'Yordamçi bu xabar bóyiça fayl saqlamadi.',
    ru: 'По этому сообщению ассистент не сохранил ни одного файла.',
  },
  'Say something': { uz: 'Yangi xabar', ru: 'Новое сообщение' },
  'You can read your messages here, but you cannot start assistants on this work.': {
    uz: 'Bu yerda xabarlaringizni óqiy olasiz, lekin bu vazifada yordamçini işga tuşira olmaysiz.',
    ru: 'Здесь можно читать свои сообщения, но запускать ассистентов в этой задаче вы не можете.',
  },
  'An assistant is still working on this work. You can send the next message once it has finished. {link}':
    {
      uz: 'Bu vazifada yordamçi hali işlamoqda. U tugatgandan keyin navbatdagi xabarni yuborasiz. {link}',
      ru: 'Ассистент ещё работает над этой задачей. Следующее сообщение можно отправить, когда он закончит. {link}',
    },
  'See what it is doing': { uz: 'Nima qilayotganini kóriş', ru: 'Посмотреть, что он делает' },
  'The work has to be in progress before an assistant can take another message.': {
    uz: 'Yordamçiga yangi xabar yuboriş uçun vazifa “Bajarilmoqda” holatida bólişi kerak.',
    ru: 'Новое сообщение ассистенту можно отправить, только когда задача в статусе «В работе».',
  },
  '{name} (version {versionNumber})': {
    uz: '{name} ({versionNumber}-versiya)',
    ru: '{name} (версия {versionNumber})',
  },
  'It works with your access and no more, within the limits set when it was published. Anything it wants to send outside Ensemus needs someone’s approval first.':
    {
      uz: 'Yordamçi faqat siz kóra oladigan ma’lumotlar bilan va e’lon qilinganda belgilangan çegaralarda işlaydi. Ensemus’dan taşqariga biror narsa yubormoqçi bólsa, avval xodim tasdiqlaşi kerak.',
      ru: 'Ассистенту доступно только то, что доступно вам, и работает он в пределах, заданных при публикации. Всё, что он хочет отправить за пределы Ensemus, сначала должен согласовать сотрудник.',
    },
  Send: { uz: 'Yuboriş', ru: 'Отправить' },
  'Getting ready': { uz: 'Tayyorlanmoqda', ru: 'Подготовка' },
  Running: { uz: 'Işlamoqda', ru: 'Выполняется' },
  'Waiting for another agent': {
    uz: 'Boşqa yordamçini kutmoqda',
    ru: 'Ожидает другого ассистента',
  },
  'Checking the result': { uz: 'Natija tekşirilmoqda', ru: 'Проверка результата' },
  'Budget used up': { uz: 'Byudjet tugadi', ru: 'Бюджет исчерпан' },
  'Stopped by policy': { uz: 'Qoida bóyiça tóxtatildi', ru: 'Остановлено по правилу' },
  'Outcome unknown': { uz: 'Natija noma’lum', ru: 'Результат неизвестен' },
  'It reached the most steps this agent is allowed.': {
    uz: 'Yordamçi qadamlar soni çegarasiga yetdi.',
    ru: 'Ассистент сделал все шаги, которые ему разрешены за один запуск.',
  },
  'It reached the most tool uses this agent is allowed.': {
    uz: 'Yordamçi vositalardan foydalaniş çegarasiga yetdi.',
    ru: 'Ассистент использовал инструменты максимально разрешённое число раз.',
  },
  'It reached the most text this agent is allowed to process.': {
    uz: 'Yordamçi qayta işlanadigan matn hajmi çegarasiga yetdi.',
    ru: 'Ассистент обработал максимально разрешённый объём текста.',
  },
  'The information needed for the next step did not fit the approved model.': {
    uz: 'Keyingi qadam uçun kerakli ma’lumot tasdiqlangan AI modeliga siǵmadi.',
    ru: 'Для следующего шага нужно слишком много данных: они не поместились в одобренную модель ИИ.',
  },
  'It reached the most this agent is allowed to spend on one run.': {
    uz: 'Yordamçi bir marta işga tuşiriş uçun belgilangan xarajat çegarasiga yetdi.',
    ru: 'Ассистент исчерпал лимит расходов на один запуск.',
  },
  'It reached this agent’s time limit.': {
    uz: 'Yordamçiga ajratilgan vaqt tugadi.',
    ru: 'Время, отведённое ассистенту, истекло.',
  },
  'The budget for this has been used up.': {
    uz: 'Buning uçun ajratilgan byudjet tugadi.',
    ru: 'Бюджет на это исчерпан.',
  },
  'No budget is set, so no model could be used.': {
    uz: 'Byudjet belgilanmagan, şuning uçun AI modelidan foydalanib bólmadi.',
    ru: 'Бюджет не задан, поэтому воспользоваться моделью ИИ не удалось.',
  },
  'The model has no rate card, so its cost could not be measured.': {
    uz: 'AI modelining narxlari kiritilmagan, şuning uçun xarajatni hisoblab bólmadi.',
    ru: 'Для модели ИИ не указаны цены, поэтому рассчитать расходы не удалось.',
  },
  'Your plan does not include this.': {
    uz: 'Bu sizning tarifingizga kirmaydi.',
    ru: 'Это не входит в ваш тариф.',
  },
  'Your organization’s policy does not allow this.': {
    uz: 'Taşkilotingiz qoidalari bunga ruxsat bermaydi.',
    ru: 'Правила вашей организации этого не разрешают.',
  },
  'The model’s settings changed during the run, so it did not continue.': {
    uz: 'Iş davomida AI modelining sozlamalari ózgardi, şuning uçun yordamçi davom etmadi.',
    ru: 'Во время работы изменились настройки модели ИИ, поэтому ассистент не продолжил.',
  },
  'The approved model was not available, so nothing was sent to another one.': {
    uz: 'Tasdiqlangan AI modeli işlamadi. Ma’lumot boşqa modelga yuborilmadi.',
    ru: 'Одобренная модель ИИ была недоступна. Другой модели ничего не отправлено.',
  },
  'The model’s key could not be used.': {
    uz: 'AI modeliga kiriş kaliti işlamadi.',
    ru: 'Ключ доступа к модели ИИ не сработал.',
  },
  'The model’s answer could not be used.': {
    uz: 'AI modelining javobidan foydalanib bólmadi.',
    ru: 'Ответ модели ИИ оказался непригоден.',
  },
  'Agents were stopped on this deployment.': {
    uz: 'Ensemus’da barça yordamçilar tóxtatilgan.',
    ru: 'Работа всех ассистентов в Ensemus остановлена.',
  },
  'Someone stopped it.': {
    uz: 'Yordamçini kimdir tóxtatdi.',
    ru: 'Ассистента кто-то остановил.',
  },
  'The work it was on was stopped.': {
    uz: 'Yordamçi işlayotgan vazifa tóxtatildi.',
    ru: 'Задачу, над которой работал ассистент, остановили.',
  },
  'The person who started it no longer has access.': {
    uz: 'Yordamçini işga tuşirgan xodimning endi ruxsati yóq.',
    ru: 'У сотрудника, который запустил ассистента, больше нет доступа.',
  },
  'We do not know whether something outside Ensemus took effect. A person has to find out and record it.':
    {
      uz: 'Taşqi tizimda amal bajarildimi yoki yóqmi, bilmaymiz. Buni xodim aniqlab, yozib qóyişi kerak.',
      ru: 'Неизвестно, выполнено ли действие во внешней системе. Сотрудник должен выяснить это и отметить.',
    },
  'The person asked did not approve it.': {
    uz: 'Tasdiqlovçi rad etdi.',
    ru: 'Согласующий отклонил запрос.',
  },
  'The approval it needed expired.': {
    uz: 'Kerakli tasdiqning muddati tugadi.',
    ru: 'Срок нужного согласования истёк.',
  },
  'It asked another agent for more than it could give.': {
    uz: 'Yordamçi boşqa yordamçiga ruxsat etilganidan kóp narsa topşirmoqçi bóldi.',
    ru: 'Ассистент хотел поручить другому ассистенту больше, чем разрешено.',
  },
  'Another agent it asked to help did not finish.': {
    uz: 'Yordamga çaqirilgan boşqa yordamçi işni tugatmadi.',
    ru: 'Другой ассистент, к которому он обратился за помощью, не закончил работу.',
  },
  'No worker was available to pick it up.': {
    uz: 'Tizimda bóş órin bólmagani uçun yordamçi işga tuşmadi.',
    ru: 'Ассистент не запустился: в системе не было свободных ресурсов.',
  },
  'Its result could not be checked.': {
    uz: 'Yordamçining natijasini tekşirib bólmadi.',
    ru: 'Результат ассистента не удалось проверить.',
  },
  'The process running it was lost.': {
    uz: 'Texnik nosozlik tufayli yordamçining işi uzilib qoldi.',
    ru: 'Работа ассистента прервалась из-за технического сбоя.',
  },
  'Something went wrong on our side.': {
    uz: 'Xatolik biz tomonda yuz berdi.',
    ru: 'Ошибка произошла на нашей стороне.',
  },
  'The reason is one this page does not recognise.': {
    uz: 'Sababini aniqlab bólmadi.',
    ru: 'Причину определить не удалось.',
  },
  'Stop this run': { uz: 'Yordamçini tóxtatiş', ru: 'Остановить ассистента' },
  Pause: { uz: 'Tóxtatib turiş', ru: 'Приостановить' },
  Resume: { uz: 'Davom ettiriş', ru: 'Продолжить' },
  Starting: { uz: 'Işga tuşirilmoqda', ru: 'Запускается' },
  'Start a new run': { uz: 'Yordamçini yana işga tuşiriş', ru: 'Запустить ассистента ещё раз' },
  'Start a run': { uz: 'Yordamçini işga tuşiriş', ru: 'Запустить ассистента' },
  'Who can see what it has read': {
    uz: 'Yordamçi óqigan ma’lumotni kim kóra oladi',
    ru: 'Кому доступно то, что прочитал ассистент',
  },
  'Model steps': { uz: 'AI modeli qadamlari', ru: 'Шаги модели ИИ' },
  'Tool uses': { uz: 'Vositalardan foydalaniş', ru: 'Использование инструментов' },
  'Tokens in and out': { uz: 'Matn hajmi, token', ru: 'Объём текста, токены' },
  '{input} in, {output} out': {
    uz: 'óqildi: {input}, yozildi: {output}',
    ru: 'прочитано: {input}, написано: {output}',
  },
  'Back to the work': { uz: 'Vazifaga qaytiş', ru: 'Вернуться к задаче' },
  'What assistants have done on “{title}”, and starting a new run.': {
    uz: '“{title}” vazifasida yordamçilar nima qilgani. Yordamçini şu yerdan işga tuşiriş ham mumkin.',
    ru: 'Что ассистенты сделали по задаче «{title}». Здесь же можно запустить ассистента.',
  },
  'This run': { uz: 'Hozirgi işga tuşiriş', ru: 'Текущий запуск' },
  'Last run': { uz: 'Oxirgi işga tuşiriş', ru: 'Последний запуск' },
  'An earlier run': { uz: 'Oldingi işga tuşiriş', ru: 'Один из прошлых запусков' },
  'Open the approval it is waiting for': {
    uz: 'Kutilayotgan tasdiq sórovini oçiş',
    ru: 'Открыть запрос на согласование',
  },
  'Anything it saved is with {link}.': {
    uz: 'Yordamçi saqlagan hamma narsa şu yerda: {link}.',
    ru: 'Всё, что сохранил ассистент, находится здесь: {link}.',
  },
  'the work’s files': { uz: 'vazifa fayllari', ru: 'файлы задачи' },
  'Another run can start once someone has checked the result and moved the work back to in progress.':
    {
      uz: 'Xodim natijani tekşirib, vazifani “Bajarilmoqda” holatiga qaytargaç, yordamçini yana işga tuşiriş mumkin.',
      ru: 'Снова запустить ассистента можно будет, когда сотрудник проверит результат и вернёт задачу в статус «В работе».',
    },
  'Recording that': { uz: 'Saqlanmoqda', ru: 'Сохраняется' },
  'This page keeps itself up to date. {link}': {
    uz: 'Sahifa avtomatik yangilanadi. {link}',
    ru: 'Страница обновляется автоматически. {link}',
  },
  'Check again': { uz: 'Hozir yangilaş', ru: 'Обновить сейчас' },
  'Nothing has run yet': { uz: 'Hali işga tuşirilmagan', ru: 'Запусков пока не было' },
  'No assistant has run on this work yet.': {
    uz: 'Bu vazifada yordamçilar hali işlamagan.',
    ru: 'Ассистенты ещё не работали над этой задачей.',
  },
  'You can start one below.': {
    uz: 'Yordamçini quyida işga tuşirişingiz mumkin.',
    ru: 'Запустить ассистента можно ниже.',
  },
  'This shows what kind of step each one was. What the model read and wrote is not kept here, and it is deleted when the run ends.':
    {
      uz: 'Bu yerda faqat qadamlarning turi kórsatiladi. AI modeli óqigan va yozgan matnlar bu yerda saqlanmaydi, yordamçi işini tugatgaç ular óçiriladi.',
      ru: 'Здесь показано только, какими были шаги. Тексты, которые модель ИИ прочитала и написала, здесь не хранятся и удаляются, когда запуск завершается.',
    },
  'No steps yet.': { uz: 'Hali qadamlar yóq.', ru: 'Шагов пока нет.' },
  'Other runs on this work': {
    uz: 'Bu vazifadagi boşqa işga tuşirişlar',
    ru: 'Другие запуски в этой задаче',
  },
  '{name}, requested {when}': {
    uz: '{name}, sóralgan vaqti: {when}',
    ru: '{name}, время запроса: {when}',
  },
  'Tell an assistant what you need, in your own words': {
    uz: 'Nima kerakligini yordamçiga óz sózlaringiz bilan yozing',
    ru: 'Напишите ассистенту своими словами, что вам нужно',
  },
  'This run is recorded, and is waiting for a worker to pick it up.': {
    uz: 'Sórov qabul qilindi va navbatda turibdi. Yordamçi hali işga tuşmagan.',
    ru: 'Запрос принят и стоит в очереди. Ассистент ещё не начал работу.',
  },
  'A worker has picked this up and is getting ready.': {
    uz: 'Yordamçi işga tayyorlanmoqda.',
    ru: 'Ассистент готовится к работе.',
  },
  'The agent is working. Each step checks again that it is still allowed.': {
    uz: 'Yordamçi işlamoqda. Har bir qadamda unga ruxsat borligi qayta tekşiriladi.',
    ru: 'Ассистент работает. На каждом шаге заново проверяется, что ему это разрешено.',
  },
  'Nothing further happens until someone resumes this run.': {
    uz: 'Yordamçi tóxtatib turilgan. Kimdir davom ettirmaguniça heç narsa bólmaydi.',
    ru: 'Работа ассистента приостановлена. Пока её кто-нибудь не продолжит, ничего не произойдёт.',
  },
  'The agent asked to do something outside Ensemus. It will not happen unless the person asked approves it.':
    {
      uz: 'Yordamçi taşqi tizimda amal bajarişni sóradi. Tasdiqlovçi rozi bólmasa, amal bajarilmaydi.',
      ru: 'Ассистент запросил действие во внешней системе. Без согласования оно не будет выполнено.',
    },
  'This run asked another agent to do part of the work, and is waiting for it.': {
    uz: 'Yordamçi işning bir qismini boşqa yordamçiga topşirdi va natijasini kutmoqda.',
    ru: 'Ассистент поручил часть работы другому ассистенту и ждёт результата.',
  },
  'The agent has finished, and its result is being checked.': {
    uz: 'Yordamçi işni tugatdi, natijasi tekşirilmoqda.',
    ru: 'Ассистент закончил работу, результат проверяется.',
  },
  'The agent finished and its result passed the checks. That does not mark the work done: a person still does that.':
    {
      uz: 'Yordamçi işni tugatdi, natijasi tekşiruvdan ótdi. Bu vazifa bajarildi degani emas: uni “Bajarildi” deb xodim belgilaydi.',
      ru: 'Ассистент закончил работу, результат прошёл проверку. Сама задача от этого не считается выполненной: отметить это должен сотрудник.',
    },
  'This run did not finish, and it stays that way. To try again, start a new run.': {
    uz: 'Yordamçi işni tugata olmadi, uni davom ettirib bólmaydi. Qayta uriniş uçun yordamçini yana işga tuşiring.',
    ru: 'Ассистент не смог закончить работу, и продолжить её нельзя. Чтобы попробовать снова, запустите ассистента ещё раз.',
  },
  'This run was stopped, and it stays that way. To try again, start a new run.': {
    uz: 'Yordamçining işi tóxtatildi, uni davom ettirib bólmaydi. Qayta uriniş uçun yordamçini yana işga tuşiring.',
    ru: 'Работу ассистента остановили, и продолжить её нельзя. Чтобы попробовать снова, запустите ассистента ещё раз.',
  },
  'This run stopped because there was no budget left for its next step.': {
    uz: 'Keyingi qadam uçun byudjet yetmadi, şuning uçun yordamçi tóxtadi.',
    ru: 'Ассистент остановился: на следующий шаг не хватило бюджета.',
  },
  'Your organization’s policy did not allow this run’s next step, so it stopped there.': {
    uz: 'Taşkilotingiz qoidalari keyingi qadamga ruxsat bermadi, şuning uçun yordamçi tóxtadi.',
    ru: 'Правила вашей организации не разрешили следующий шаг, поэтому ассистент остановился.',
  },
  'This run reached its time limit, and stopped. Time spent waiting does not count towards that limit.':
    {
      uz: 'Ajratilgan vaqt tugadi va yordamçi tóxtadi. Kutişga ketgan vaqt hisobga olinmaydi.',
      ru: 'Отведённое время истекло, и ассистент остановился. Время ожидания в него не входит.',
    },
  'We could not confirm what happened. Something may or may not have taken effect outside Ensemus, and Ensemus will not retry it. Check before trying again.':
    {
      uz: 'Nima bólganini aniqlay olmadik. Taşqi tizimda amal bajarilgan ham, bajarilmagan ham bólişi mumkin. Ensemus uni takrorlamaydi. Qayta urinişdan oldin tekşirib kóring.',
      ru: 'Не удалось установить, что произошло. Действие во внешней системе могло выполниться, а могло и нет. Ensemus не будет его повторять. Прежде чем пробовать снова, проверьте это.',
    },
  'This run is in a state this page does not recognise, so it cannot say what the run is doing.': {
    uz: 'Holatni aniqlab bólmadi, şuning uçun yordamçi nima qilayotganini ayta olmaymiz.',
    ru: 'Состояние определить не удалось, поэтому сказать, что делает ассистент, нельзя.',
  },
  'Working out the next step': { uz: 'Keyingi qadam aniqlanmoqda', ru: 'Определяет следующий шаг' },
  'Reading this work': { uz: 'Vazifa óqilmoqda', ru: 'Читает задачу' },
  'Reading an attached file': {
    uz: 'Biriktirilgan fayl óqilmoqda',
    ru: 'Читает прикреплённый файл',
  },
  'Drafting a file': { uz: 'Fayl qoralamasi tayyorlanmoqda', ru: 'Готовит черновик файла' },
  'Proposing an email': {
    uz: 'Tasdiqlaş uçun xat tayyorlanmoqda',
    ru: 'Готовит письмо на согласование',
  },
  'Waiting for someone to approve': { uz: 'Tasdiq kutilmoqda', ru: 'Ожидает согласования' },
  'Sending an email': { uz: 'Xat yuborilmoqda', ru: 'Отправляет письмо' },
  'Asking another agent to help': {
    uz: 'Boşqa yordamçidan yordam sóralmoqda',
    ru: 'Обращается за помощью к другому ассистенту',
  },
  'Waiting for the other agent': {
    uz: 'Boşqa yordamçi kutilmoqda',
    ru: 'Ожидает другого ассистента',
  },
  Stopping: { uz: 'Tóxtatilmoqda', ru: 'Останавливается' },
  'Reading from a connected account': {
    uz: 'Ulangan hisobdan ma’lumot óqilmoqda',
    ru: 'Читает данные из подключённого аккаунта',
  },
  'Saving a draft in a connected account': {
    uz: 'Ulangan hisobda qoralama saqlanmoqda',
    ru: 'Сохраняет черновик в подключённом аккаунте',
  },
  'Proposing a change in a connected account': {
    uz: 'Ulangan hisobda ózgariş taklif qilinmoqda',
    ru: 'Предлагает изменение в подключённом аккаунте',
  },
  'A step this page does not name': { uz: 'Boşqa qadam', ru: 'Другой шаг' },
  'We do not know how this ended': {
    uz: 'Qanday tugagani noma’lum',
    ru: 'Чем закончилось, неизвестно',
  },
  'Data of this sensitivity may not go there.': {
    uz: 'Bu darajadagi maxfiy ma’lumotni u yerga yuborişga ruxsat yóq.',
    ru: 'Данные такого уровня конфиденциальности туда отправлять нельзя.',
  },
  'This model is not approved for data of this sensitivity.': {
    uz: 'Bu AI modeli şu darajadagi maxfiy ma’lumot uçun tasdiqlanmagan.',
    ru: 'Эта модель ИИ не одобрена для данных такого уровня конфиденциальности.',
  },
  'This model is not approved for this purpose.': {
    uz: 'Bu AI modeli bunday maqsad uçun tasdiqlanmagan.',
    ru: 'Эта модель ИИ не одобрена для такой цели.',
  },
  'This model is in the wrong region.': {
    uz: 'Bu AI modeli ruxsat etilmagan hududda joylaşgan.',
    ru: 'Эта модель ИИ размещена в неподходящем регионе.',
  },
  'This model has no region recorded.': {
    uz: 'Bu AI modeli qaysi hududda joylaşgani kórsatilmagan.',
    ru: 'Для этой модели ИИ не указан регион.',
  },
  "This model request could not meet your organization's data-region requirement.": {
    uz: 'Taşkilotingiz ma’lumotlar qaysi hududda saqlanişini belgilab qóygan. Bu sórov óşa talabga mos kelmadi.',
    ru: 'Запрос к модели ИИ не соответствует требованию вашей организации к региону хранения данных.',
  },
  'No contract is recorded for this model.': {
    uz: 'Bu AI modeli uçun şartnoma kórsatilmagan.',
    ru: 'Для этой модели ИИ не указан договор.',
  },
  'This model is not active.': { uz: 'Bu AI modeli faol emas.', ru: 'Эта модель ИИ не активна.' },
  'This model’s settings changed during the run.': {
    uz: 'Yordamçi işlayotganda AI modelining sozlamalari ózgardi.',
    ru: 'Во время работы ассистента изменились настройки модели ИИ.',
  },
  'This model has not passed its test.': {
    uz: 'Bu AI modeli sinovdan ótmagan.',
    ru: 'Эта модель ИИ не прошла проверку.',
  },
  'This model cannot do what the agent needs.': {
    uz: 'Bu AI modeli yordamçiga kerakli işni qila olmaydi.',
    ru: 'Эта модель ИИ не умеет того, что нужно ассистенту.',
  },
  'Falling back to another model was not allowed.': {
    uz: 'Boşqa AI modeliga ótişga ruxsat yóq.',
    ru: 'Перейти на другую модель ИИ не разрешено.',
  },
  'Falling back to a model billed differently was not allowed.': {
    uz: 'Tólovi boşqaça bólgan AI modeliga ótişga ruxsat yóq.',
    ru: 'Перейти на модель ИИ с другим порядком оплаты не разрешено.',
  },
  'No approved model could take this.': {
    uz: 'Tasdiqlangan AI modellarining heç biri mos kelmadi.',
    ru: 'Ни одна из одобренных моделей ИИ не подошла.',
  },
  'No budget is set.': { uz: 'Byudjet belgilanmagan.', ru: 'Бюджет не задан.' },
  'This model has no rate card.': {
    uz: 'Bu AI modelining narxlari kiritilmagan.',
    ru: 'Для этой модели ИИ не указаны цены.',
  },
  'Something that looks like a secret was found, so it was not sent.': {
    uz: 'Matnda parol yoki kalitga óxşagan ma’lumot topildi, şuning uçun u yuborilmadi.',
    ru: 'В тексте нашлось что-то похожее на пароль или ключ, поэтому он не отправлен.',
  },
  'Agents were stopped.': {
    uz: 'Yordamçilar tóxtatilgan.',
    ru: 'Работа ассистентов остановлена.',
  },
  'The policy could not be read, so this was refused.': {
    uz: 'Qoidalarni óqib bólmadi, şuning uçun ruxsat berilmadi.',
    ru: 'Не удалось прочитать правила, поэтому в действии отказано.',
  },
  'This was refused because something about it was not recognised.': {
    uz: 'Sórovda tizimga noma’lum narsa bor, şuning uçun ruxsat berilmadi.',
    ru: 'В действии отказано: часть запроса не распознана.',
  },
  'This agent has not been given that tool.': {
    uz: 'Bu yordamçiga bunday vosita berilmagan.',
    ru: 'Этому ассистенту такой инструмент не выдан.',
  },
  'This agent is not allowed that tool.': {
    uz: 'Bu yordamçiga bunday vositadan foydalaniş taqiqlangan.',
    ru: 'Этому ассистенту запрещено использовать такой инструмент.',
  },
  'The agent asked for a tool that does not exist.': {
    uz: 'Yordamçi sóragan vosita yóq.',
    ru: 'Ассистент запросил инструмент, которого не существует.',
  },
  'The agent’s request to a tool was not valid.': {
    uz: 'Yordamçi vositaga notóǵri sórov yubordi.',
    ru: 'Ассистент неправильно обратился к инструменту.',
  },
  'The person who started this does not have access to that.': {
    uz: 'Yordamçini işga tuşirgan xodimda bunga ruxsat yóq.',
    ru: 'У сотрудника, который запустил ассистента, нет к этому доступа.',
  },
  'Agents are not allowed to do something that cannot be undone.': {
    uz: 'Ortga qaytarib bólmaydigan amallar yordamçilarga taqiqlangan.',
    ru: 'Ассистентам запрещены действия, которые нельзя отменить.',
  },
  'This needs someone’s approval first.': {
    uz: 'Avval xodimning tasdiǵi kerak.',
    ru: 'Сначала нужно согласование сотрудника.',
  },
  'The person who started this no longer has access.': {
    uz: 'Yordamçini işga tuşirgan xodimning endi ruxsati yóq.',
    ru: 'Сотрудник, который запустил ассистента, больше не имеет доступа.',
  },
  'It asked another agent to have more than it has itself.': {
    uz: 'Yordamçi boşqa yordamçiga ózida yóq huquqni bermoqçi bóldi.',
    ru: 'Ассистент хотел дать другому ассистенту больше прав, чем есть у него самого.',
  },
  'Agents asking agents went too deep.': {
    uz: 'Yordamçilar işni bir-biriga topşiraverib, ruxsat etilgan çegaradan çiqdi.',
    ru: 'Ассистенты слишком много раз передали работу друг другу по цепочке.',
  },
  'It asked too many other agents.': {
    uz: 'Yordamçi juda kóp boşqa yordamçilarga murojaat qildi.',
    ru: 'Ассистент обратился к слишком большому числу других ассистентов.',
  },
  'That connected account was not given permission for this.': {
    uz: 'Ulangan hisobga bunday ruxsat berilmagan.',
    ru: 'У подключённого аккаунта нет на это разрешения.',
  },
  'That connected account belongs to someone else.': {
    uz: 'Bu ulangan hisob boşqa xodimga tegişli.',
    ru: 'Этот подключённый аккаунт принадлежит другому сотруднику.',
  },
  'That connected account cannot do this.': {
    uz: 'Ulangan hisob orqali buni qilib bólmaydi.',
    ru: 'Через этот подключённый аккаунт сделать это нельзя.',
  },
  'A rule decided this, for a reason this page does not recognise.': {
    uz: 'Bu qaror qoida bóyiça qabul qilingan, aniq sababi noma’lum.',
    ru: 'Решение принято по правилу, точная причина неизвестна.',
  },
  'We do not know whether this took effect outside Ensemus, and it will not be retried.': {
    uz: 'Taşqi tizimda amal bajarildimi yoki yóqmi, bilmaymiz. U takrorlanmaydi.',
    ru: 'Неизвестно, выполнено ли это действие во внешней системе. Повторяться оно не будет.',
  },
  'This was refused.': { uz: 'Ruxsat berilmadi.', ru: 'В действии отказано.' },
  'The approved model was not available.': {
    uz: 'Tasdiqlangan AI modeli işlamadi.',
    ru: 'Одобренная модель ИИ была недоступна.',
  },
  'There was no budget left for this.': {
    uz: 'Buning uçun byudjet qolmagan edi.',
    ru: 'На это не осталось бюджета.',
  },
  'Policy did not allow this.': {
    uz: 'Qoidalar bunga ruxsat bermadi.',
    ru: 'Правила этого не разрешили.',
  },
  'A stop is recorded. The run ends at its next check, and this page will say when it has.': {
    uz: 'Tóxtatiş sórovi qabul qilindi. Yordamçi navbatdagi tekşiruvda tóxtaydi, bu şu sahifada kórinadi.',
    ru: 'Запрос на остановку принят. Ассистент остановится при ближайшей проверке, и это появится на странице.',
  },
  'A pause is recorded. The run pauses at its next check.': {
    uz: 'Sórov qabul qilindi. Yordamçi navbatdagi tekşiruvda tóxtatib turiladi.',
    ru: 'Запрос принят. Ассистент приостановит работу при ближайшей проверке.',
  },
  'A resume is recorded. The run continues at its next check.': {
    uz: 'Sórov qabul qilindi. Yordamçi navbatdagi tekşiruvdan keyin davom etadi.',
    ru: 'Запрос принят. Ассистент продолжит работу после ближайшей проверки.',
  },
  'Estimated cost': { uz: 'Taxminiy xarajat', ru: 'Примерная стоимость' },
  Cost: { uz: 'Xarajat', ru: 'Стоимость' },
  'This is an estimate, not a bill. Your model provider’s own figure may differ.': {
    uz: 'Bu taxminiy summa, tólov uçun hisob emas. AI modeli provayderining hisobida summa boşqaça bólişi mumkin.',
    ru: 'Это примерная сумма, а не счёт. У поставщика модели ИИ она может отличаться.',
  },
  'We have lost contact with Ensemus, so what you see here may be out of date. The run itself is not affected. Trying again.':
    {
      uz: 'Ensemus bilan aloqa uzildi, sahifadagi ma’lumot eskirgan bólişi mumkin. Yordamçining işiga bu ta’sir qilmaydi. Qayta ulanilmoqda.',
      ru: 'Связь с Ensemus прервалась, поэтому данные на странице могли устареть. На работу ассистента это не влияет. Подключаемся снова.',
    },
  'work:People': { uz: 'Mas’ul va iştirokçilar', ru: 'Ответственный и участники' },
  'This run could not be shown': {
    uz: 'Yordamçining işini kórsatib bólmadi',
    ru: 'Не удалось показать работу ассистента',
  },
  'We could not read this run just now, so we cannot say what it is doing. If it was running, it may still be, and nothing on this page stopped it.':
    {
      uz: 'Hozir ma’lumotni ola olmadik, şuning uçun yordamçi nima qilayotganini ayta olmaymiz. U işlayotgan bólsa, hali ham işlayotgan bólişi mumkin: bu sahifa uni tóxtatmagan.',
      ru: 'Сейчас не удалось получить данные, поэтому сказать, что делает ассистент, нельзя. Если он работал, то, возможно, работает и сейчас: эта страница его не останавливала.',
    },
  'If this keeps happening, give your administrator this reference: {code}': {
    uz: 'Xatolik takrorlansa, administratorga şu murojaat kodini yuboring: {code}',
    ru: 'Если ошибка повторяется, передайте администратору этот код обращения: {code}',
  },
  'Not found': { uz: 'Topilmadi', ru: 'Не найдено' },
  'Something went wrong': { uz: 'Xatolik yuz berdi', ru: 'Произошла ошибка' },
  'Review deliverable': { uz: 'Natijani tekşiriş', ru: 'Проверка результата' },
  'Review this deliverable': { uz: 'Natijani tekşiring', ru: 'Проверьте результат' },
  'Read the file in its work, check the passages it relies on, and compare it with what the work asks for. Then record your decision.':
    {
      uz: 'Faylni vazifa sahifasida óqing, u asoslangan parçalarni tekşiring va vazifada sóralgan natija bilan soliştiring. Keyin qaroringizni saqlang.',
      ru: 'Прочитайте файл на странице задачи, проверьте фрагменты, на которые он опирается, и сравните его с тем, что требуется в задаче. Затем сохраните своё решение.',
    },
  'Every claim points to a real passage. That does not prove the claims are true, so a person still has to read them.':
    {
      uz: 'Har bir fikr haqiqiy parçaga asoslangan. Bu fikrlar tóǵri degani emas, şuning uçun ularni xodim óqib çiqişi kerak.',
      ru: 'Каждое утверждение опирается на реальный фрагмент. Это ещё не доказывает, что утверждения верны, поэтому их должен прочитать сотрудник.',
    },
  'Some claims do not point to a real passage, so this cannot be accepted until a new check passes.':
    {
      uz: 'Ayrim fikrlar haqiqiy parçaga asoslanmagan. Yangi tekşiruvdan ótmagunça natijani qabul qilib bólmaydi.',
      ru: 'Некоторые утверждения не опираются на реальный фрагмент. Принять результат нельзя, пока не пройдена новая проверка.',
    },
  'The check that each claim points to a real passage has not run yet. It can be accepted once that check passes.':
    {
      uz: 'Fikrlar haqiqiy parçalarga asoslanganmi, hali tekşirilmagan. Tekşiruvdan ótgaç, natijani qabul qiliş mumkin.',
      ru: 'Ещё не проверено, что каждое утверждение опирается на реальный фрагмент. Принять результат можно будет, когда эта проверка будет пройдена.',
    },
  'Latest human decision:': { uz: 'Xodimning oxirgi qarori:', ru: 'Последнее решение сотрудника:' },
  'Passages it relies on': {
    uz: 'Natija asoslangan parçalar',
    ru: 'Фрагменты, на которые опирается результат',
  },
  'No passages are recorded for this deliverable.': {
    uz: 'Bu natija uçun parçalar kórsatilmagan.',
    ru: 'Для этого результата фрагменты не указаны.',
  },
  'Source passage': { uz: 'Manbadan parça', ru: 'Фрагмент источника' },
  'Source unavailable': { uz: 'Manba mavjud emas', ru: 'Источник недоступен' },
  'This passage is no longer available to you. It cannot support acceptance.': {
    uz: 'Endi bu parçani kóra olmaysiz. Unga asoslanib natijani qabul qilib bólmaydi.',
    ru: 'Этот фрагмент вам больше не доступен. Принять результат на его основании нельзя.',
  },
  'Record my decision': { uz: 'Qarorimni saqlaş', ru: 'Сохранить решение' },
  'Choose a decision': { uz: 'Qarorni tanlang', ru: 'Выберите решение' },
  'Accept this exact deliverable': {
    uz: 'Natijani aynan şu holida qabul qiliş',
    ru: 'Принять результат именно в этом виде',
  },
  'Reject this deliverable': { uz: 'Natijani rad etiş', ru: 'Отклонить результат' },
  'Review note': { uz: 'Izoh', ru: 'Комментарий' },
  'A reason is required when rejecting a deliverable.': {
    uz: 'Natijani rad etsangiz, sababini yozişingiz şart.',
    ru: 'Если вы отклоняете результат, обязательно укажите причину.',
  },
  'File digest': { uz: 'Faylning nazorat kodi', ru: 'Контрольный код файла' },
  'Objective digest': {
    uz: 'Vazifa tavsifining nazorat kodi',
    ru: 'Контрольный код описания задачи',
  },
  'Citation digest': { uz: 'Parçalarning nazorat kodi', ru: 'Контрольный код фрагментов' },
  'work:Purpose': { uz: 'Vazifa tavsifi', ru: 'Описание задачи' },
  'What needs to be done?': { uz: 'Nima qiliş kerak?', ru: 'Что нужно сделать?' },
  'A short title, such as “Print the spring brochure”.': {
    uz: 'Qisqa yozing, masalan: “Bahorgi bukletni çop etiş”.',
    ru: 'Кратко, например: «Напечатать весенний буклет».',
  },
  'Write what needs to be done. It cannot be only spaces.': {
    uz: 'Nima qiliş kerakligini yozing. Faqat boş joy qoldirib bólmaydi.',
    ru: 'Напишите, что нужно сделать. Одних пробелов недостаточно.',
  },
  'Who does it?': { uz: 'Kim bajaradi?', ru: 'Кто выполняет?' },
  'They are told at once, and answer for it. You can still follow it.': {
    uz: 'Unga darrov xabar boradi va vazifa uçun u javob beradi. Siz ham kuzatib turasiz.',
    ru: 'Сотрудник сразу получит уведомление и будет отвечать за задачу. Вы сможете следить за ней.',
  },
  'I do': { uz: 'Ózim', ru: 'Я' },
  'Who can see it, and when it counts as done': {
    uz: 'Vazifani kim kóradi va u qaçon bajarilgan hisoblanadi',
    ru: 'Кто видит задачу и когда она считается выполненной',
  },
  'Unless you change this, everyone in your company can see it, and whoever does it says when it is done.':
    {
      uz: 'Ózgartirmasangiz, vazifani kompaniyadagi hamma kóradi va bajarilganini uni bajargan xodim aytadi.',
      ru: 'Если ничего не менять, задачу видят все в компании, а о выполнении сообщает тот, кто её делает.',
    },
  'Add a checklist and arrange the checking for me': {
    uz: 'Tekşiruv róyxatini qóşib, tekşirişni ózi taşkil qilsin',
    ru: 'Добавить чек-лист и организовать проверку за меня',
  },
  'For work with set steps. Once someone presses Run the plan, Ensemus adds a checklist, asks for any review and sends the work for checking. People still do the work, and a person marks it done.':
    {
      uz: 'Qadamlari aniq vazifalar uçun. Kimdir “Rejani işga tuşiriş” tugmasini bossa, Ensemus tekşiruv róyxatini qóşadi, kerak bólsa tekşiruv sóraydi va vazifani tekşiruvga yuboradi. Işni baribir xodimlar bajaradi, bajarilganini ham xodim belgilaydi.',
      ru: 'Для задач с понятными шагами. Когда кто-нибудь нажмёт «Запустить план», Ensemus добавит чек-лист, при необходимости запросит проверку и отправит задачу на проверку. Работу всё равно делают люди, и выполненной её отмечает человек.',
    },
  'Write down what needs doing, and choose who does it. You can change everything except who can see it later.':
    {
      uz: 'Nima qiliş kerakligini yozing va kim bajarişini tanlang. Keyin kim kóra olişidan boşqa hamma narsani ózgartirsa bóladi.',
      ru: 'Запишите, что нужно сделать, и выберите исполнителя. Потом можно изменить всё, кроме того, кто видит задачу.',
    },
  'Not started yet. Press Start now when you begin.': {
    uz: 'Hali boşlanmagan. Işga kirişganda “Hozir boşlaş” tugmasini bosing.',
    ru: 'Ещё не начато. Нажмите «Начать сейчас», когда приступите.',
  },
  'Ready to begin. Press Start when you do.': {
    uz: 'Boşlaşga tayyor. Işga kirişganda “Boşlaş” tugmasini bosing.',
    ru: 'Можно начинать. Нажмите «Начать», когда приступите.',
  },
  'Something is in the way. Carry on when it is out of the way.': {
    uz: 'Işga nimadir tósqinlik qilyapti. Tósiq yóqolgaç, davom ettiring.',
    ru: 'Что-то мешает работе. Продолжите, когда препятствие исчезнет.',
  },
  'attach a file': { uz: 'fayl biriktiriş', ru: 'прикрепить файл' },
  'get a reviewer’s approval': {
    uz: 'tekşiruvçining tasdiǵini oliş',
    ru: 'получить одобрение проверяющего',
  },
  'wait for the outside system to confirm it': {
    uz: 'taşqi tizim tasdiqlaşini kutiş',
    ru: 'дождаться подтверждения внешней системы',
  },
  'Ask an owner or admin to invite a colleague first.': {
    uz: 'Avval taşkilot egasi yoki administratordan hamkasb taklif qilişni sórang.',
    ru: 'Сначала попросите владельца или администратора пригласить коллегу.',
  },
  'This is done': { uz: 'Bajarildi', ru: 'Готово' },
  'Give it to someone else': { uz: 'Boşqa xodimga topşiriş', ru: 'Передать другому' },
  'Before it can be marked done: {checks}.': {
    uz: 'Bajarilgan deb belgilaşdan oldin: {checks}.',
    ru: 'Чтобы отметить выполненной, нужно: {checks}.',
  },
  'Start now': { uz: 'Hozir boşlaş', ru: 'Начать сейчас' },
  'Other steps': { uz: 'Boşqa amallar', ru: 'Другие действия' },
  'Ask my assistant to help': {
    uz: 'Yordamçimdan yordam sóraş',
    ru: 'Попросить помощи у моего ассистента',
  },
  'No connected service can confirm this yet.': {
    uz: 'Buni tasdiqlay oladigan ulangan xizmat hali yóq.',
    ru: 'Пока нет подключённого сервиса, который может это подтвердить.',
  },
  'Someone else has to check this, and nobody else can see it yet.': {
    uz: 'Buni boşqa xodim tekşirişi kerak, lekin vazifani hali boşqa heç kim kórmaydi.',
    ru: 'Это должен проверить другой человек, но задачу пока больше никто не видит.',
  },
  'Sending email is not turned on here. Whoever set up Ensemus for you can turn it on.': {
    uz: 'Bu yerda xat yuboriş yoqilmagan. Uni Ensemus’ni sozlab bergan mutaxassis yoqa oladi.',
    ru: 'Отправка писем здесь не включена. Включить её может тот, кто настраивал вам Ensemus.',
  },
  'Someone else has to approve an email, and nobody else can see this work yet.': {
    uz: 'Xatni boşqa xodim tasdiqlaşi kerak, lekin vazifani hali boşqa heç kim kórmaydi.',
    ru: 'Письмо должен согласовать другой человек, но задачу пока больше никто не видит.',
  },
};
