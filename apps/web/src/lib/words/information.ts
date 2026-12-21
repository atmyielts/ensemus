// Documents, facts, the company graph, search and Company Pulse.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const INFORMATION: Phrases = {
  'A fact has to be backed by a passage from one of your documents. Find the passage first, then propose the fact from it.':
    {
      uz: 'Har bir fakt hujjatdagi parçaga asoslanişi kerak. Avval kerakli parçani toping, keyin undan fakt taklif qiling.',
      ru: 'Каждый факт должен опираться на фрагмент документа. Сначала найдите фрагмент, затем предложите факт на его основе.',
    },
  'A former member': { uz: 'Sobiq xodim', ru: 'Бывший сотрудник' },
  'A more private level can stop some people and teams from reading it. You cannot make it less private here.':
    {
      uz: 'Daraja oşirilsa, ayrim xodimlar va jamoalar hujjatni óqiy olmay qolişi mumkin. Darajani bu yerda pasaytirib bólmaydi.',
      ru: 'Если повысить уровень, часть сотрудников и команд может потерять доступ к документу. Понизить уровень здесь нельзя.',
    },
  'A person': { uz: 'Xodim', ru: 'Сотрудник' },
  'About the latest version: {reason}': {
    uz: 'Oxirgi versiya haqida: {reason}',
    ru: 'О последней версии: {reason}',
  },
  'About this document': { uz: 'Hujjat haqida', ru: 'О документе' },
  'Add access': { uz: 'Ruxsat beriş', ru: 'Открыть доступ' },
  'Adding documents is not part of your role': {
    uz: 'Sizda hujjat qóşiş huquqi yóq',
    ru: 'У вас нет права добавлять документы',
  },
  'An assistant': { uz: 'Yordamçi', ru: 'Ассистент' },
  'Approvals waiting': { uz: 'Tasdiq kutmoqda', ru: 'Ждут согласования' },
  'Ask an administrator in your organization to add the document for you.': {
    uz: 'Taşkilotingiz administratoridan hujjatni qóşib berişni sórang.',
    ru: 'Попросите администратора организации добавить документ за вас.',
  },
  'Automatic repair has reached its limit. An administrator needs to investigate; the source remains closed.':
    {
      uz: 'Avtomatik urinişlar tugadi. Sababini administrator aniqlaşi kerak. Manba yopiqligiça qoladi.',
      ru: 'Автоматические попытки исчерпаны. Администратору нужно выяснить причину. Источник остаётся закрытым.',
    },
  'Back to Company Pulse': {
    uz: '“Kompaniya holati” sahifasiga qaytiş',
    ru: 'Назад к «Пульсу компании»',
  },
  'Back to facts': { uz: 'Faktlarga qaytiş', ru: 'Назад к фактам' },
  'Back to home': { uz: 'Boş sahifaga qaytiş', ru: 'На главную' },
  'Back to sources': { uz: 'Manbalarga qaytiş', ru: 'Назад к источникам' },
  'Check progress': { uz: 'Holatini tekşiriş', ru: 'Проверить ход удаления' },
  'Check version progress': { uz: 'Versiya holatini tekşiriş', ru: 'Проверить состояние версии' },
  'Checked by': { uz: 'Kim tekşirgan', ru: 'Кто проверил' },
  'Checked {when}, from work you can see. An email nobody has confirmed is never counted as sent.':
    {
      uz: 'Tekşirilgan vaqti: {when}. Faqat siz kóra oladigan vazifalar olingan. Yuborilgani tasdiqlanmagan xat heç qaçon yuborilgan deb sanalmaydi.',
      ru: 'Проверено: {when}. Учтены только доступные вам задачи. Письмо без подтверждения отправки никогда не считается отправленным.',
    },
  'Choose a named person': { uz: 'Xodimni tanlang', ru: 'Выберите сотрудника' },
  'Choose a person, team or eligible organization access': {
    uz: 'Xodim, jamoa yoki mumkin bólsa, butun taşkilotni tanlang',
    ru: 'Выберите сотрудника, команду или, если доступно, всю организацию',
  },
  'Choose a record': { uz: 'Yozuvni tanlang', ru: 'Выберите запись' },
  'Close source and start removal': {
    uz: 'Manbani yopiş va óçirişni boşlaş',
    ru: 'Закрыть источник и начать удаление',
  },
  'Coming up': { uz: 'Yaqin kunlarda', ru: 'В ближайшее время' },
  'Company facts': { uz: 'Kompaniya haqidagi faktlar', ru: 'Факты о компании' },
  'Connected records': { uz: 'Boǵliq yozuvlar', ru: 'Связанные записи' },
  Contact: { uz: 'Aloqa ma’lumoti', ru: 'Контакт' },
  'Copied work awaiting removal': {
    uz: 'Kóçirilgan ma’lumot hali óçirilmagan vazifalar',
    ru: 'Задачи, где скопированное ещё не удалено',
  },
  'Copied work redacted': {
    uz: 'Kóçirilgan ma’lumot óçirilgan vazifalar',
    ru: 'Задачи, где скопированное удалено',
  },
  'Custom record': { uz: 'Reyestr yozuvi', ru: 'Запись реестра' },
  Deadline: { uz: 'Muddat', ru: 'Срок' },
  'Delete source': { uz: 'Manbani óçiriş', ru: 'Удалить источник' },
  'Dismissed for you': { uz: 'Siz yaşirganlar', ru: 'Скрытые вами' },
  'Earlier source verification': { uz: 'Avvalgi tasdiq', ru: 'Предыдущее подтверждение' },
  'Every fact starts from a passage in one of your documents. Find the passage, then propose the fact from it.':
    {
      uz: 'Har bir fakt hujjatdagi parçadan boşlanadi. Kerakli parçani toping va undan fakt taklif qiling.',
      ru: 'Каждый факт начинается с фрагмента документа. Найдите нужный фрагмент и предложите факт на его основе.',
    },
  'Everyone in this organization': {
    uz: 'Taşkilotdagi barça xodimlar',
    ru: 'Все сотрудники организации',
  },
  Fact: { uz: 'Fakt', ru: 'Факт' },
  'Fact review': { uz: 'Faktni tekşiriş', ru: 'Проверка факта' },
  Facts: { uz: 'Faktlar', ru: 'Факты' },
  'Facts removed or invalidated': {
    uz: 'Óçirilgan yoki bekor qilingan faktlar',
    ru: 'Факты, удалённые или признанные недействительными',
  },
  'Files on hold': { uz: 'Óçiriş taqiqlangan fayllar', ru: 'Файлы под запретом на удаление' },
  'Find work, people, teams, clients, projects, custom records, facts and passages in documents. You only see what you are allowed to see.':
    {
      uz: 'Vazifalar, xodimlar, jamoalar, mijozlar, loyihalar, reyestr yozuvlari, faktlar va hujjatlardagi parçalarni toping. Natijalarda faqat sizga ruxsat berilgan ma’lumotlar çiqadi.',
      ru: 'Ищите задачи, сотрудников, команды, клиентов, проекты, записи реестров, факты и фрагменты документов. В результатах только то, что вам разрешено видеть.',
    },
  'Generated files': { uz: 'Yaratilgan fayllar', ru: 'Созданные файлы' },
  'Hide dismissed signals': { uz: 'Yaşirilganlarni kórsatmaslik', ru: 'Не показывать скрытые' },
  'How they are connected': { uz: 'Ular qanday boǵlangan', ru: 'Как они связаны' },
  'I understand this source cannot be reopened': {
    uz: 'Bu manbani qayta oçib bólmasligini tuşunaman',
    ru: 'Я понимаю, что открыть этот источник снова будет нельзя',
  },
  'If the upload fails, choose the file again.': {
    uz: 'Fayl yuklanmasa, uni qayta tanlang.',
    ru: 'Если загрузить файл не удастся, выберите его снова.',
  },
  'In numbers': { uz: 'Raqamlarda', ru: 'В цифрах' },
  'Keep it to one specific statement. Who can see it follows the document and what it is about, so it can only be as open as they are.':
    {
      uz: 'Faqat bitta aniq narsani yozing. Faktni kim kórişi hujjatga va u nima haqida ekaniga boǵliq: faqat ikkalasini ham kóra oladiganlar kóradi.',
      ru: 'Запишите одно конкретное утверждение. Факт увидят только те, кому доступны и сам документ, и то, к чему этот факт относится.',
    },
  'Kind of fact': { uz: 'Fakt turi', ru: 'Вид факта' },
  'Knowledge source': { uz: 'Bilimlar bazasidagi manba', ru: 'Источник в базе знаний' },
  'Latest version: {number}': { uz: 'Oxirgi versiya: {number}', ru: 'Последняя версия: {number}' },
  'Make more private': { uz: 'Maxfiylikni oşiriş', ru: 'Повысить конфиденциальность' },
  'Make this source more private': {
    uz: 'Manba maxfiyligini oşiriş',
    ru: 'Повысить конфиденциальность источника',
  },
  'Malware check': { uz: 'Virusga tekşiruv', ru: 'Проверка на вирусы' },
  'More facts': { uz: 'Yana faktlar', ru: 'Ещё факты' },
  'Named person': { uz: 'Tanlangan xodim', ru: 'Выбранный сотрудник' },
  'Named team': { uz: 'Tanlangan jamoa', ru: 'Выбранная команда' },
  'Need attention': { uz: 'E’tibor kerak', ru: 'Требуют внимания' },
  'New level': { uz: 'Yangi daraja', ru: 'Новый уровень' },
  'Next scheduled check': { uz: 'Keyingi tekşiruv vaqti', ru: 'Следующая проверка' },
  'No facts yet': { uz: 'Hali faktlar yóq', ru: 'Фактов пока нет' },
  'No other records you can see are connected to this one.': {
    uz: 'Sizga oçiq yozuvlar orasida bunga boǵliq boşqasi yóq.',
    ru: 'Среди доступных вам записей нет связанных с этой.',
  },
  'Nobody can read it from the moment you confirm. Its file and everything made from it are then removed in the background; holds and unfinished work can delay the confirmation.':
    {
      uz: 'Tasdiqlaşingiz bilan manbani heç kim óqiy olmaydi. Keyin uning fayli va u asosida yaratilgan hamma narsa avtomatik óçiriladi. Óçiriş taqiqlari va tugallanmagan vazifalar yakuniy tasdiqni keçiktirişi mumkin.',
      ru: 'Как только вы подтвердите удаление, источник никто не сможет прочитать. Затем его файл и всё, что на нём основано, удалятся автоматически. Запреты на удаление и незавершённые задачи могут задержать окончательное подтверждение.',
    },
  'Nobody can read this document any more. Below is what has been confirmed removed so far.': {
    uz: 'Bu hujjatni endi heç kim óqiy olmaydi. Hozirgaça óçirilgani tasdiqlangan narsalar quyida.',
    ru: 'Этот документ больше никто не может прочитать. Ниже указано, удаление чего уже подтверждено.',
  },
  'Not in effect at this privacy level': {
    uz: 'Bu maxfiylik darajasida amal qilmaydi',
    ru: 'Не действует на этом уровне конфиденциальности',
  },
  'Not known': { uz: 'Noma’lum', ru: 'Неизвестно' },
  'Not yet confirmed': { uz: 'Hali tasdiqlanmagan', ru: 'Ещё не подтверждено' },
  'Nothing connected yet': {
    uz: 'Hozirça boǵliq yozuvlar yóq',
    ru: 'Связанных записей пока нет',
  },
  'Nothing matches that search': { uz: 'Heç narsa topilmadi', ru: 'Ничего не найдено' },
  'Nothing needs a look right now': {
    uz: 'Hozir e’tibor kerak bólgan narsa yóq',
    ru: 'Сейчас ничего не требует внимания',
  },
  'Older delegated work awaiting verification': {
    uz: 'Tekşirilişi kerak bólgan eski topşirilgan vazifalar',
    ru: 'Старые переданные задачи, которые ещё нужно проверить',
  },
  'People keep searching the earlier version while the new one is read.': {
    uz: 'Yangi versiya tayyor bólgunça qidiruvda oldingisi çiqadi.',
    ru: 'Пока новая версия обрабатывается, поиск идёт по предыдущей.',
  },
  'Person: {name}': { uz: 'Xodim: {name}', ru: 'Сотрудник: {name}' },
  'Pick a document, piece of work, person or team to see what it is connected to. You only ever see records you are allowed to see.':
    {
      uz: 'Hujjat, vazifa, xodim yoki jamoani tanlang va u nimalar bilan boǵliqligini kóring. Bu yerda faqat sizga ruxsat berilgan yozuvlar kórinadi.',
      ru: 'Выберите документ, задачу, сотрудника или команду и посмотрите, с чем они связаны. Здесь видны только те записи, к которым у вас есть доступ.',
    },
  'Propose a fact': { uz: 'Fakt taklif qiliş', ru: 'Предложить факт' },
  'Propose fact': { uz: 'Faktni taklif qiliş', ru: 'Предложить факт' },
  'Propose from a passage': {
    uz: 'Parçadan fakt taklif qiliş',
    ru: 'Предложить факт из фрагмента',
  },
  'Proposed by': { uz: 'Kim taklif qilgan', ru: 'Кто предложил' },
  'Proposed by a person': { uz: 'Xodim taklifi', ru: 'Предложение сотрудника' },
  'Pulse checked the work, approvals, emails and assistant activity you can see, and found nothing late, stuck or failed. It only knows what is recorded here, so this is not a promise that everything is fine.':
    {
      uz: 'Siz kóra oladigan vazifalar, tasdiq sórovlari, xatlar va yordamçilar işi tekşirildi. Keçikkan, tóxtab qolgan yoki bajarilmagan narsa topilmadi. Tekşiruv faqat Ensemus’dagi yozuvlarni biladi, şuning uçun bu hammasi joyida degan va’da emas.',
      ru: 'Проверены доступные вам задачи, согласования, письма и работа ассистентов. Ничего просроченного, застрявшего или невыполненного не найдено. Проверка видит только то, что записано в Ensemus, поэтому не гарантирует, что всё в порядке.',
    },
  'Pulse source evidence': { uz: 'Ogohlantiriş asosi', ru: 'Основание сигнала' },
  'Pulse worked this out again just now, from the record below and only what you can see.': {
    uz: 'Ogohlantiriş hozirgina quyidagi yozuv bóyiça qayta tekşirildi. Faqat siz kóra oladigan ma’lumotlar olindi.',
    ru: 'Сигнал только что проверен заново по записи ниже. Учтены только данные, доступные вам.',
  },
  'Read the passages above first. Someone other than the person who proposed it has to check it.': {
    uz: 'Avval yuqoridagi parçalarni óqing. Faktni taklif qilgan xodimning ózi emas, boşqa xodim tekşirişi kerak.',
    ru: 'Сначала прочитайте фрагменты выше. Проверить факт должен не тот, кто его предложил, а другой сотрудник.',
  },
  Reading: { uz: 'Hujjatni qayta işlaş', ru: 'Обработка документа' },
  'Reading this document did not finish. Ensemus tries again on its own while the document stays open.':
    {
      uz: 'Hujjat oxirigaça qayta işlanmadi. Hujjat oçiq tursa, Ensemus ózi yana urinib kóradi.',
      ru: 'Обработка документа не завершилась. Пока документ не закрыт, Ensemus будет сам повторять попытки.',
    },
  Record: { uz: 'Yozuv', ru: 'Запись' },
  'Reject this claim': { uz: 'Faktni rad etiş', ru: 'Отклонить факт' },
  'Related company records': { uz: 'Kompaniya boǵlanişlari', ru: 'Связи в компании' },
  'Related records': { uz: 'Kompaniya boǵlanişlari', ru: 'Связи в компании' },
  Removal: { uz: 'Nima qilinsin', ru: 'Что сделать' },
  'Removal is still being checked. Unknown writes, storage failures or unavailable workers prevent a completed result.':
    {
      uz: 'Óçiriş hali tekşirilmoqda. Fayllarni saqlaş tugamagani, fayllar omboridagi nosozlik yoki óçiriş xizmati vaqtinça işlamayotgani uni yakunlaşga xalaqit beradi.',
      ru: 'Удаление ещё проверяется. Завершить его мешают незаконченное сохранение файлов, сбой хранилища или временно недоступная служба удаления.',
    },
  'Remove access for {name}': {
    uz: 'Ruxsatni olib taşlaş: {name}',
    ru: 'Закрыть доступ: {name}',
  },
  'Remove this source': { uz: 'Manbani butunlay óçiriş', ru: 'Удалить источник навсегда' },
  'Replacement document': { uz: 'Hujjatning yangi fayli', ru: 'Новый файл документа' },
  Requirement: { uz: 'Talab', ru: 'Требование' },
  Results: { uz: 'Natijalar', ru: 'Результаты' },
  'Review dismissed signals': { uz: 'Yaşirilganlarni kóriş', ru: 'Посмотреть скрытые' },
  'Review the claim': { uz: 'Faktni tekşiring', ru: 'Проверьте факт' },
  'Revoke source access': { uz: 'Manbaga kirişni yopiş', ru: 'Закрыть доступ к источнику' },
  'Run closures awaiting confirmation': {
    uz: 'Yakunlangani hali tasdiqlanmagan işga tuşirişlar',
    ru: 'Запуски, завершение которых ещё не подтверждено',
  },
  'Run transcripts': { uz: 'Yordamçilar işining yozuvlari', ru: 'Записи работы ассистентов' },
  'Save review': { uz: 'Qarorni saqlaş', ru: 'Сохранить решение' },
  'Search by meaning': { uz: 'Ma’no bóyiça qidiruv', ru: 'Поиск по смыслу' },
  'Search vectors': {
    uz: 'Ma’no bóyiça qidiruv ma’lumotlari',
    ru: 'Данные для поиска по смыслу',
  },
  'Searchable since': { uz: 'Qidiruvga qóşilgan', ru: 'Добавлен в поиск' },
  'Share with': { uz: 'Kimga ruxsat beriladi', ru: 'Кому открыть доступ' },
  'Short statements, such as a deadline or a contact, each backed by a passage from your documents. A fact is trusted once a second person has checked it.':
    {
      uz: 'Muddat yoki aloqa ma’lumoti kabi qisqa faktlar. Har biri hujjatdagi parçaga asoslanadi. Ikkinçi xodim tekşirgaç, fakt işonçli bóladi.',
      ru: 'Короткие утверждения, например срок или контакт. Каждое опирается на фрагмент документа. Факт считается подтверждённым после проверки вторым сотрудником.',
    },
  'Show related records': { uz: 'Boǵlanişlarni kórsatiş', ru: 'Показать связи' },
  'Snoozed for you': { uz: 'Siz keyinga qoldirganlar', ru: 'Отложенные вами' },
  'Some generated files are on hold. Removal cannot be confirmed while those holds apply.': {
    uz: 'Ayrim yaratilgan fayllarni óçiriş taqiqlangan. Taqiq amalda ekan, óçirilganini tasdiqlab bólmaydi.',
    ru: 'Некоторые созданные файлы под запретом на удаление. Пока запрет действует, подтвердить удаление нельзя.',
  },
  'Some older delegated work still needs an administrator to verify its removal. The source remains closed.':
    {
      uz: 'Ayrim eski topşirilgan vazifalardagi ma’lumot óçirilganini administrator tekşirişi kerak. Manba yopiqligiça qoladi.',
      ru: 'Администратору ещё нужно проверить, что данные удалены из некоторых старых переданных задач. Источник остаётся закрытым.',
    },
  Source: { uz: 'Manba', ru: 'Источник' },
  'Source access': { uz: 'Manbaga kiriş huquqi', ru: 'Доступ к источнику' },
  'Source files': { uz: 'Manba fayllari', ru: 'Файлы источника' },
  'Source files already gone before removal': {
    uz: 'Óçirişdan oldin ham yóq bólgan manba fayllari',
    ru: 'Файлы источника, которых не было ещё до удаления',
  },
  'Source name': { uz: 'Manba nomi', ru: 'Название источника' },
  'Source removal': { uz: 'Manbani butunlay óçiriş', ru: 'Удаление источника навсегда' },
  'Source versions': { uz: 'Hujjat versiyalari', ru: 'Версии документа' },
  'Source-backed fact': { uz: 'Manbasi kórsatilgan fakt', ru: 'Факт со ссылкой на источник' },
  'Source: {title}': { uz: 'Manba: {title}', ru: 'Источник: {title}' },
  Sources: { uz: 'Manbalar', ru: 'Источники' },
  'Start from': { uz: 'Boşlanǵiç yozuv', ru: 'Начать с записи' },
  'Start from a passage': { uz: 'Parçadan boşlang', ru: 'Начните с фрагмента' },
  'Structured claim': { uz: 'Bir neça qiymatdan iborat fakt', ru: 'Факт из нескольких значений' },
  'Subject reference: {reference}': {
    uz: 'Fakt tegişli bólgan yozuv kodi: {reference}',
    ru: 'Код записи, к которой относится факт: {reference}',
  },
  'Supporting passages': { uz: 'Asos bólgan parçalar', ru: 'Фрагменты, на которых основан факт' },
  'Team: {name}': { uz: 'Jamoa: {name}', ru: 'Команда: {name}' },
  'That file and name are the same as the latest version, so nothing changed.': {
    uz: 'Fayl ham, nom ham oxirgi versiyadagi bilan bir xil, şuning uçun heç narsa ózgarmadi.',
    ru: 'Файл и название совпадают с последней версией, поэтому ничего не изменилось.',
  },
  'The document is saved. You can search it as soon as Ensemus has finished reading it.': {
    uz: 'Hujjat saqlandi. Ensemus uni qayta işlab bólgaç, içida qidiriş mumkin bóladi.',
    ru: 'Документ сохранён. Искать по нему можно будет, как только Ensemus закончит обработку.',
  },
  'The fact': { uz: 'Fakt matni', ru: 'Текст факта' },
  'The fact, in your own words': { uz: 'Fakt, óz sózlaringiz bilan', ru: 'Факт своими словами' },
  'The latest version is still being read. Check its progress before uploading another one.': {
    uz: 'Oxirgi versiya hali qayta işlanmoqda. Yangisini yuklaşdan oldin uning holatini tekşiring.',
    ru: 'Последняя версия ещё обрабатывается. Прежде чем загружать другую, проверьте её состояние.',
  },
  "The new file keeps this document's privacy level and who can read it. The current version stays searchable until the new one is ready.":
    {
      uz: 'Maxfiylik darajasi va hujjatni kim óqiy olişi yangi faylda ham ózgarmaydi. Yangi versiya tayyor bólguniça qidiruvda joriy versiya qoladi.',
      ru: 'Уровень конфиденциальности и список тех, кто может читать документ, для нового файла останутся прежними. Пока новая версия не готова, поиск идёт по текущей.',
    },
  'The new version could not be made searchable. The earlier version is still the one people search.':
    {
      uz: 'Yangi versiyani qidiruvga qóşib bólmadi. Qidiruvda hali oldingi versiya işlatilmoqda.',
      ru: 'Новую версию не удалось добавить в поиск. Поиск по-прежнему идёт по предыдущей.',
    },
  'The passage': { uz: 'Parça', ru: 'Фрагмент' },
  'The people and teams who can read this document.': {
    uz: 'Bu hujjatni óqiy oladigan xodimlar va jamoalar.',
    ru: 'Сотрудники и команды, которые могут читать этот документ.',
  },
  'The record behind this signal could not be read just now. Go back to Pulse, or open the related work once it is available again.':
    {
      uz: 'Ogohlantirişga asos bólgan yozuv hozir oçilmadi. “Kompaniya holati” sahifasiga qayting yoki tegişli vazifa yana oçiq bólganda uni oçing.',
      ru: 'Запись, на которой основан сигнал, сейчас не удалось открыть. Вернитесь к «Пульсу компании» или откройте связанную задачу позже, когда она снова будет доступна.',
    },
  'The replacement file was saved. Its current processing state is shown below.': {
    uz: 'Yangi fayl saqlandi. Uning holati quyida kórsatilgan.',
    ru: 'Новый файл сохранён. Его состояние показано ниже.',
  },
  'The virus check stopped this version, so it was never read and is not available in search.': {
    uz: 'Virusga tekşiruv bu versiyani tóxtatdi, şuning uçun u qayta işlanmadi va qidiruvda çiqmaydi.',
    ru: 'Проверка на вирусы остановила эту версию, поэтому она не обрабатывалась и недоступна в поиске.',
  },
  'The words in your documents this fact rests on.': {
    uz: 'Bu faktga asos bólgan hujjat matni.',
    ru: 'Текст документов, на котором основан этот факт.',
  },
  'The worker confirmed removal of the source projections, related transcripts, generated files and copied work for this source. Retained audit records contain IDs and hashes.':
    {
      uz: 'Óçirilgani tasdiqlandi: manbadan olingan ma’lumotlar, yordamçilar işining tegişli yozuvlari, yaratilgan fayllar va vazifalarga kóçirilgan ma’lumotlar óçirildi. Saqlab qolingan tarixda kodlar va nazorat belgilari bor.',
      ru: 'Удаление подтверждено: стёрты данные, полученные из источника, связанные записи работы ассистентов, созданные файлы и всё скопированное в задачи. В сохранённой истории есть коды и контрольные отметки.',
    },
  'There are more connections than fit here, so only the closest ones are shown. Start from a nearer record to see the rest.':
    {
      uz: 'Boǵlanişlar juda kóp, şuning uçun faqat eng yaqinlari kórsatildi. Qolganlarini kóriş uçun ularga yaqinroq yozuvdan boşlang.',
      ru: 'Связей больше, чем здесь помещается, поэтому показаны только ближайшие. Чтобы увидеть остальные, начните с записи, которая к ним ближе.',
    },
  'This document could not be made searchable.': {
    uz: 'Hujjatni qidiruvga qóşib bólmadi.',
    ru: 'Документ не удалось добавить в поиск.',
  },
  'This document exists, but its contents are not shared with you. Being able to manage a document does not let you read its words.':
    {
      uz: 'Bunday hujjat bor, lekin uning mazmuni sizga oçilmagan. Hujjatni boşqara oliş uni óqiy oliş degani emas.',
      ru: 'Такой документ есть, но его содержание вам не открыто. Право управлять документом не даёт права его читать.',
    },
  'This document is ready: you can find passages in it and ask questions about it.': {
    uz: 'Hujjat tayyor: undan parçalar topiş va u haqida savol beriş mumkin.',
    ru: 'Документ готов: в нём можно искать фрагменты и задавать по нему вопросы.',
  },
  'This fact disagrees with a record or document that takes priority, so it is not treated as trusted.':
    {
      uz: 'Bu fakt muhimroq yozuv yoki hujjatga zid, şuning uçun u işonçli deb qaralmaydi.',
      ru: 'Этот факт расходится с записью или документом, у которых приоритет выше, поэтому подтверждённым он не считается.',
    },
  'This record cannot be read right now': {
    uz: 'Bu yozuvni hozir oçib bólmaydi',
    ru: 'Сейчас эту запись нельзя открыть',
  },
  'This version could not be read, so it is not available in search.': {
    uz: 'Bu versiyani qayta işlab bólmadi, şuning uçun u qidiruvda çiqmaydi.',
    ru: 'Эту версию не удалось обработать, поэтому она недоступна в поиске.',
  },
  'Try a shorter word, or part of a name. Results only include things you have access to.': {
    uz: 'Qisqaroq sóz yoki nomning bir qismini yozib kóring. Natijalarda faqat sizga oçiq ma’lumotlar çiqadi.',
    ru: 'Попробуйте слово покороче или часть названия. В результатах только то, к чему у вас есть доступ.',
  },
  'Up to three steps away. Choose one to start from it instead.': {
    uz: 'Kópi bilan uç qadam naridagi yozuvlar. Boşqasidan boşlaş uçun uni tanlang.',
    ru: 'Записи не дальше трёх шагов. Чтобы начать с другой, выберите её.',
  },
  'Upload a document your team relies on. Ensemus reads it in the background, and then you can search it and ask questions about it.':
    {
      uz: 'Jamoangizga kerakli hujjatni yuklang. Ensemus uni ózi qayta işlaydi, keyin hujjat içida qidirib, savol berişingiz mumkin.',
      ru: 'Загрузите документ, который нужен команде в работе. Ensemus сам его обработает, и после этого по документу можно будет искать и задавать вопросы.',
    },
  'Upload a newer copy of this document when it changes.': {
    uz: 'Hujjat ózgarsa, yangi nusxasini şu yerga yuklang.',
    ru: 'Когда документ изменится, загрузите его новую версию.',
  },
  'Upload replacement version': { uz: 'Yangi versiyani yuklaş', ru: 'Загрузить новую версию' },
  'Verification is required again for copied work and run closures. Earlier confirmed removal counts are retained; any unknown work or control proof still prevents completion.':
    {
      uz: 'Vazifalarga kóçirilgan ma’lumot óçirilgani va işga tuşirişlar yakunlangani qayta tekşirilişi kerak. Avval tasdiqlangan sonlar saqlab qolindi, lekin bitta vazifa yoki işga tuşiriş tekşirilmagan bólsa ham, óçiriş yakunlanmaydi.',
      ru: 'Нужно заново проверить, что скопированное удалено из задач, а запуски завершены. Ранее подтверждённые цифры сохранены, но пока не проверена хотя бы одна задача или один запуск, удаление не завершится.',
    },
  'Verify this claim': { uz: 'Faktni tasdiqlaş', ru: 'Подтвердить факт' },
  'Version details are not available right now. Check again before uploading.': {
    uz: 'Versiya haqidagi ma’lumot hozir mavjud emas. Fayl yuklaşdan oldin qayta tekşiring.',
    ru: 'Сведения о версии сейчас недоступны. Проверьте ещё раз, прежде чем загружать файл.',
  },
  'View removal progress': {
    uz: 'Óçiriş qanday borayotganini kóriş',
    ru: 'Посмотреть, как идёт удаление',
  },
  'What has been removed': { uz: 'Nimalar óçirildi', ru: 'Что удалено' },
  'What is recorded': { uz: 'Nima qayd etilgan', ru: 'Что записано' },
  'What it is about': { uz: 'Nimaga tegişli', ru: 'К чему относится' },
  'What needs a look across the work you can see: what is late, stuck or about to run out. Pulse shows facts from the records, with a link to each. It never scores people, and it does not guess why something happened.':
    {
      uz: 'Siz kóra oladigan vazifalarda nimaga e’tibor beriş kerak: keçikkan, tóxtab qolgan yoki muddati tugayotgan narsalar. Bu yerda faqat yozuvlardagi faktlar turadi, har birining havolasi bor. Xodimlarga baho berilmaydi, sabablar taxmin qilinmaydi.',
      ru: 'На что обратить внимание в доступных вам задачах: что просрочено, застряло или скоро истекает. Здесь только факты из записей, и у каждого есть ссылка. Раздел не оценивает сотрудников и не строит догадок о причинах.',
    },
  'Where this signal comes from': {
    uz: 'Bu ogohlantiriş nimaga asoslangan',
    ru: 'На чём основан этот сигнал',
  },
  'Where you started': { uz: 'Siz şundan boşladingiz', ru: 'Вы начали отсюда' },
  'Who can read this follows the connected service. Change it there, then sync the connection.': {
    uz: 'Buni kim óqiy olişi ulangan xizmatda belgilanadi. Óşa yerda ózgartiring, keyin ulanişni yangilang.',
    ru: 'Кто может это читать, определяется в подключённом сервисе. Измените доступ там, затем обновите подключение.',
  },
  'Why it is pointed out': {
    uz: 'Nega bunga e’tibor qaratilmoqda',
    ru: 'Почему на это стоит обратить внимание',
  },
  'Work: {title}': { uz: 'Vazifa: {title}', ru: 'Задача: {title}' },
  'Write down one thing this passage says. It becomes a trusted fact once someone else has checked it against the passage.':
    {
      uz: 'Parçada aytilgan bitta narsani yozing. Boşqa xodim uni parça bilan soliştirib tekşirgaç, fakt işonçli bóladi.',
      ru: 'Запишите одно утверждение из этого фрагмента. Оно станет подтверждённым фактом, когда другой сотрудник сверит его с текстом.',
    },
  'account lead for': { uz: 'biriktirilgan mijozi', ru: 'ведёт клиента' },
  'accountable for': { uz: 'mas’ul bólgan vazifasi', ru: 'отвечает за задачу' },
  'assigned to': { uz: 'iştirok etayotgan vazifasi', ru: 'участвует в задаче' },
  documents: { uz: 'nimaga tegişli', ru: 'относится к' },
  'for client': { uz: 'mijozi', ru: 'клиент' },
  'in project': { uz: 'loyihasi', ru: 'проект' },
  'member of': { uz: 'jamoasi', ru: 'состоит в команде' },
  'part of': { uz: 'quyidagining tarkibida', ru: 'входит в состав' },
  'related to': { uz: 'boǵliq', ru: 'связано с' },
  'responsible for': { uz: 'mas’uliyatida', ru: 'отвечает за' },
  '{count} matches': {
    uz: '{count} ta natija',
    ru: { one: '{count} результат', few: '{count} результата', many: '{count} результатов' },
  },
  '{count} steps away': {
    uz: '{count} qadam narida',
    ru: { one: 'через {count} шаг', few: 'через {count} шага', many: 'через {count} шагов' },
  },
  '· A document has a newer version. Check the passage again.': {
    uz: '· Hujjatning yangiroq versiyasi bor. Parçani qayta tekşiring.',
    ru: '· У документа есть более новая версия. Проверьте фрагмент ещё раз.',
  },
  '· backed by {count} passages': {
    uz: '· asosi: {count} ta parça',
    ru: {
      one: '· основание: {count} фрагмент',
      few: '· основание: {count} фрагмента',
      many: '· основание: {count} фрагментов',
    },
  },
  'Add source': { uz: 'Manba qóşiş', ru: 'Добавить источник' },
  'Also from:': { uz: 'Boşqa asoslar:', ru: 'Также основано на:' },
  'Assistant {name}': { uz: 'Yordamçi: {name}', ru: 'Ассистент: {name}' },
  'Nothing private in it. You can share it with everyone in the company.': {
    uz: 'Maxfiy ma’lumot yóq. Kompaniyadagi barça xodimlarga ruxsat beriş mumkin.',
    ru: 'Ничего конфиденциального. Доступ можно открыть всем сотрудникам компании.',
  },
  'For people in the company. You can share it with everyone here.': {
    uz: 'Kompaniya xodimlari uçun. Barça xodimlarga ruxsat beriş mumkin.',
    ru: 'Для сотрудников компании. Доступ можно открыть всем сотрудникам.',
  },
  'Business-sensitive. You can share it with named people and teams.': {
    uz: 'Biznes uçun muhim ma’lumot. Tanlangan xodimlar va jamoalarga ruxsat beriş mumkin.',
    ru: 'Важная для бизнеса информация. Доступ можно открыть выбранным сотрудникам и командам.',
  },
  'The most private. You can share it only with people you name.': {
    uz: 'Eng maxfiy ma’lumot. Faqat siz tanlagan xodimlarga ruxsat beriş mumkin.',
    ru: 'Самая закрытая информация. Доступ можно открыть только тем, кого вы выберете.',
  },
  'Checked: no malware detected': {
    uz: 'Tekşirilgan, virus topilmadi',
    ru: 'Проверено, вирусов не найдено',
  },
  'Not scanned': { uz: 'Tekşirilmagan', ru: 'Не проверялось' },
  'Unsafe: malware found': { uz: 'Xavfli: virus topildi', ru: 'Опасно: найден вирус' },
  'The check did not finish': { uz: 'Tekşiruv oxiriga yetmadi', ru: 'Проверка не завершилась' },
  'Choose someone this level allows.': {
    uz: 'Bu darajada ruxsat etilgan xodim yoki jamoani tanlang.',
    ru: 'Выберите того, кому доступ разрешён на этом уровне.',
  },
  'Choose the level of the most private thing in the document.': {
    uz: 'Darajani hujjatdagi eng maxfiy ma’lumotga qarab tanlang.',
    ru: 'Выберите уровень по самой конфиденциальной информации в документе.',
  },
  'Choose who can read this source': {
    uz: 'Manbani kim óqiy olişini tanlang',
    ru: 'Выберите, кто сможет читать источник',
  },
  'Compatible with this proposal': { uz: 'Ruxsat beradi', ru: 'Разрешают' },
  'Data-sharing policy for this proposal. This comparison sends nothing.': {
    uz: 'Bu variantda AI modeliga ma’lumot beriş qoidalari. Taqqoslaşda heç narsa yuborilmaydi.',
    ru: 'Правила передачи данных модели ИИ для этого варианта. При сравнении ничего не отправляется.',
  },
  'Dismiss for me': { uz: 'Men uçun yaşiriş', ru: 'Скрыть для меня' },
  'Dismissed only for you.': { uz: 'Faqat siz uçun yaşirilgan.', ru: 'Скрыто только для вас.' },
  'Download source file': { uz: 'Asl faylni yuklab oliş', ru: 'Скачать исходный файл' },
  'If saving fails, choose the file again.': {
    uz: 'Saqlab bólmasa, faylni qayta tanlang.',
    ru: 'Если сохранить не удастся, выберите файл снова.',
  },
  'No current workloads were available to compare.': {
    uz: 'Hozirça taqqoslaş uçun heç narsa yóq.',
    ru: 'Сейчас сравнивать нечего.',
  },
  'Not permitted': { uz: 'Ruxsat bermaydi', ru: 'Не разрешают' },
  'Only me': { uz: 'Faqat men', ru: 'Только я' },
  'Only you stop seeing it here. Everyone else still does.': {
    uz: 'U bu yerda faqat sizga kórinmaydi. Boşqalar uni kóraveradi.',
    ru: 'Здесь сигнал перестанете видеть только вы. Остальные по-прежнему будут его видеть.',
  },
  'Open Work to check individual records': {
    uz: '“Vazifalar” bólimiga ótib, yozuvlarni alohida tekşiriş',
    ru: 'Открыть «Задачи» и проверить записи по отдельности',
  },
  'Open the approval': { uz: 'Tasdiq sórovini oçiş', ru: 'Открыть запрос на согласование' },
  'Open the email and its receipts': {
    uz: 'Xat va uning tasdiqlarini oçiş',
    ru: 'Открыть письмо и подтверждения',
  },
  'Open what was recorded': { uz: 'Yozuvni oçiş', ru: 'Открыть запись' },
  'Passage ranking': { uz: 'Parçalarni saralaş', ru: 'Упорядочивание фрагментов' },
  'Policy permits sharing?': { uz: 'Qoidalar ruxsat beradimi?', ru: 'Правила разрешают передачу?' },
  'Pulse could not check all of the {parts} this time, so some signals may be missing. A missing signal does not mean all is well there.':
    {
      uz: 'Bu safar quyidagilarni tóliq tekşirib bólmadi: {parts}. Ayrim ogohlantirişlar kórinmay qolgan bólişi mumkin. Ogohlantiriş yóqligi u yerda hammasi joyida degani emas.',
      ru: 'На этот раз не удалось полностью проверить: {parts}. Некоторых сигналов может не хватать. Если сигнала нет, это ещё не значит, что там всё в порядке.',
    },
  'Restore for me': { uz: 'Menga yana kórsatiş', ru: 'Снова показывать мне' },
  'Search by meaning could not be set up; word search still works.': {
    uz: 'Ma’no bóyiça qidiruvni sozlab bólmadi. Sózlar bóyiça qidiruv işlayveradi.',
    ru: 'Поиск по смыслу настроить не удалось. Поиск по словам работает.',
  },
  'Search by meaning is off for this document, because no AI model is approved to prepare it. An owner or admin can approve one in the AI model settings. Word search still works.':
    {
      uz: 'Bu hujjatda ma’no bóyiça qidiruv óçirilgan, çunki hujjatni bunga tayyorlaydigan AI modeli tasdiqlanmagan. Taşkilot egasi yoki administrator uni AI modellari sozlamalarida tasdiqlaşi mumkin. Sózlar bóyiça qidiruv işlayveradi.',
      ru: 'Поиск по смыслу для этого документа выключен: ни одной модели ИИ не разрешено его подготовить. Владелец или администратор организации может дать разрешение в настройках моделей ИИ. Поиск по словам работает.',
    },
  'Search by meaning is still being set up.': {
    uz: 'Ma’no bóyiça qidiruv hali tayyorlanmoqda.',
    ru: 'Поиск по смыслу ещё готовится.',
  },
  'Search by meaning is turned off for documents at this level of privacy; word search still works.':
    {
      uz: 'Bu maxfiylik darajasidagi hujjatlar uçun ma’no bóyiça qidiruv óçirilgan. Sózlar bóyiça qidiruv işlayveradi.',
      ru: 'Для документов с таким уровнем конфиденциальности поиск по смыслу выключен. Поиск по словам работает.',
    },
  'Search indexing': {
    uz: 'Hujjatlarni qidiruvga tayyorlaş',
    ru: 'Подготовка документов к поиску',
  },
  Sensitivity: { uz: 'Maxfiylik darajasi', ru: 'Уровень конфиденциальности' },
  'Simulation result': { uz: 'Taqqoslaş natijasi', ru: 'Результат сравнения' },
  'Snooze for': { uz: 'Qança vaqtga', ru: 'На сколько' },
  'Snooze for me': { uz: 'Men uçun keyinga qoldiriş', ru: 'Отложить для меня' },
  'Snooze or dismiss': { uz: 'Keyinga qoldiriş yoki yaşiriş', ru: 'Отложить или скрыть' },
  'Snoozed until {when}.': {
    uz: 'Keyinga qoldirilgan, qayta kórinadi: {when}.',
    ru: 'Отложено, появится снова: {when}.',
  },
  'The malware check of this file did not finish, so it may not be safe. Be careful if you download it.':
    {
      uz: 'Faylning virus tekşiruvi oxiriga yetmadi, şuning uçun u xavfli bólişi mumkin. Yuklab olsangiz, ehtiyot bóling.',
      ru: 'Проверка файла на вирусы не завершилась, поэтому он может быть небезопасен. Будьте осторожны, если решите его скачать.',
    },
  'The name people will see in search results and answers.': {
    uz: 'Xodimlar qidiruv natijalari va javoblarda kóradigan nom.',
    ru: 'Название, которое сотрудники увидят в результатах поиска и ответах.',
  },
  'These results cover company knowledge only. Everything else is shown as not permitted, because the rules for assistants cannot be compared here yet.':
    {
      uz: 'Natijalar faqat bilimlar bazasiga tegişli. Qolgan hammasi “Ruxsat bermaydi” deb kórsatiladi, çunki yordamçilar uçun qoidalarni bu yerda hozirça taqqoslab bólmaydi.',
      ru: 'Результаты относятся только к базе знаний. Для всего остального указано «Не разрешают», потому что правила для ассистентов здесь пока нельзя сравнить.',
    },
  'This file was not checked for malware. That is separate from who can see it.': {
    uz: 'Bu fayl virusga tekşirilmagan. Bu uni kim kóra olişiga boǵliq emas.',
    ru: 'Этот файл не проверялся на вирусы. Это не связано с тем, кому он доступен.',
  },
  'To share with a team without JavaScript, add the document first, then use Source access on its page. Restricted documents can only be shared with people you name.':
    {
      uz: 'Brauzeringizda JavaScript óçirilgan. Jamoaga ruxsat beriş uçun avval hujjatni qóşing, keyin uning sahifasidagi “Manbaga kiriş huquqi” bólimidan foydalaning. Qat’iy maxfiy hujjatlarga faqat siz tanlagan xodimlarga ruxsat beriş mumkin.',
      ru: 'В браузере выключен JavaScript. Чтобы открыть доступ команде, сначала добавьте документ, затем перейдите на его странице в раздел «Доступ к источнику». Доступ к строго конфиденциальным документам можно открыть только выбранным сотрудникам.',
    },
  'What this proposal would allow': {
    uz: 'Bu variantda nimalarga ruxsat beriladi',
    ru: 'Что будет разрешено в этом варианте',
  },
  Workload: { uz: 'Nima uçun', ru: 'Для чего' },
  'You can always read it yourself, and you can add more people after it is saved.': {
    uz: 'Ózingiz uni har doim óqiy olasiz. Saqlangandan keyin yana xodim qóşiş mumkin.',
    ru: 'Сами вы всегда сможете его читать. Добавить других сотрудников можно и после сохранения.',
  },
  approvals: { uz: 'tasdiqlar', ru: 'согласования' },
  'assistant activity': { uz: 'yordamçilar işi', ru: 'работа ассистентов' },
  automations: { uz: 'avtomatlaştirilgan jarayonlar', ru: 'автоматические процессы' },
  'emails sent outside': { uz: 'taşqariga yuborilgan xatlar', ru: 'исходящие письма' },
  'file format:text': { uz: 'oddiy matn', ru: 'текстовый файл' },
  'the approval': { uz: 'tasdiq sórovi', ru: 'запрос на согласование' },
  'the assistant run': { uz: 'yordamçining işga tuşirilişi', ru: 'запуск ассистента' },
  'the email and its receipts': { uz: 'xat va uning tasdiqlari', ru: 'письмо и подтверждения' },
  'the work': { uz: 'vazifa', ru: 'задача' },
  'what was recorded': { uz: 'qayd etilgan yozuv', ru: 'сделанная запись' },
  work: { uz: 'vazifalar', ru: 'задачи' },
  '{kinds} or {last}, up to {size} MB. Save older Word, PowerPoint and Excel files in the current format first. A scanned PDF needs selectable text.':
    {
      uz: '{kinds} yoki {last}, {size} MB gaça. Eski formatdagi Word, PowerPoint va Excel fayllarini avval yangi formatda saqlang. Skanerlangan PDF’dagi matnni belgilab bóladigan bólişi kerak.',
      ru: '{kinds} или {last}, до {size} МБ. Старые файлы Word, PowerPoint и Excel сначала сохраните в новом формате. В отсканированном PDF текст должен выделяться.',
    },
  'source:Kind': { uz: 'Manba turi', ru: 'Вид источника' },
  'removed:Answers': { uz: 'Javoblar', ru: 'Ответы' },
  'See who to ask': { uz: 'Kimdan sóraşni kóriş', ru: 'Посмотреть, к кому обратиться' },
  'Record types, such as Suppliers or Equipment, are lists your team fills in. An owner or admin can add one.':
    {
      uz: 'Reyestr jamoangiz tóldiradigan róyxat, masalan, “Yetkazib beruvçilar” yoki “Uskunalar”. Uni taşkilot egasi yoki administrator qóşadi.',
      ru: 'Реестр — это список, который заполняет ваша команда, например «Поставщики» или «Оборудование». Добавить его может владелец или администратор.',
    },
};
