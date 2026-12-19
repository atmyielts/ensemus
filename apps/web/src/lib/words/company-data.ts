// Export and import, license, where data is kept, company sign-in and sharing with other companies.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const COMPANY_DATA: Phrases = {
  'Approval decision': { uz: 'Tasdiq bóyiça qaror', ru: 'Решение по согласованию' },
  'Status change': { uz: 'Holat ózgarişi', ru: 'Изменение статуса' },
  Comment: { uz: 'Izoh', ru: 'Комментарий' },
  'Outside action': { uz: 'Taşqi tizimdagi amal', ru: 'Действие во внешней системе' },
  'Outside action receipt': { uz: 'Taşqi tizim tasdiǵi', ru: 'Подтверждение из внешней системы' },
  'Audit record': { uz: 'Amallar tarixidagi yozuv', ru: 'Запись в истории действий' },
  'No history came with this work.': {
    uz: 'Bu vazifa bilan birga tarix kelmagan.',
    ru: 'Вместе с этой задачей история не передавалась.',
  },
  'What was recorded': { uz: 'Qayd etilgan ma’lumotlar', ru: 'Записанные данные' },
  'Was an owner where this came from.': {
    uz: 'Avvalgi taşkilotdagi roli: egasi.',
    ru: 'Роль в прежней организации: владелец.',
  },
  'Was an admin where this came from.': {
    uz: 'Avvalgi taşkilotdagi roli: administrator.',
    ru: 'Роль в прежней организации: администратор.',
  },
  'Was a member where this came from.': {
    uz: 'Avvalgi taşkilotdagi roli: xodim.',
    ru: 'Роль в прежней организации: сотрудник.',
  },
  'Linked to {name} on {date}.': {
    uz: 'Boǵlangan xodim: {name}. Sana: {date}.',
    ru: 'Связь с сотрудником: {name}. Дата: {date}.',
  },
  'Linked to {name}.': { uz: 'Boǵlangan xodim: {name}.', ru: 'Связь с сотрудником: {name}.' },
  'Linked to a member here on {date}.': {
    uz: 'Bu taşkilotdagi xodim bilan boǵlangan. Sana: {date}.',
    ru: 'Есть связь с сотрудником этой организации. Дата: {date}.',
  },
  'Linked to a member here.': {
    uz: 'Bu taşkilotdagi xodim bilan boǵlangan.',
    ru: 'Есть связь с сотрудником этой организации.',
  },
  'No people have come from an archive yet.': {
    uz: 'Arxivdan hali xodimlar kóçirilmagan.',
    ru: 'Из архива пока никто не перенесён.',
  },
  'Invite each person as usual, then link them here. Linking moves what they owned to them, and grants no role: they keep the access they joined with.':
    {
      uz: 'Har bir xodimni odatdagidek taklif qiling, keyin şu yerda boǵlang. Şunda u avval mas’ul bólgan hamma narsa unga ótadi. Roli ózgarmaydi: taşkilotga qanday huquq bilan qóşilgan bólsa, óşa huquq qoladi.',
      ru: 'Пригласите каждого сотрудника как обычно, затем свяжите его здесь с записью из архива. К нему перейдёт всё, за что он отвечал раньше. Роль при этом не меняется: у сотрудника остаётся тот доступ, с которым он присоединился.',
    },
  'Nobody here is free to link yet. Invite them first.': {
    uz: 'Hozirça boǵlaş mumkin bólgan xodim yóq. Avval uni taklif qiling.',
    ru: 'Пока нет сотрудника, с которым можно связать эту запись. Сначала пригласите его.',
  },
  'Member here': { uz: 'Bu taşkilotdagi xodim', ru: 'Сотрудник этой организации' },
  'Link {name}': { uz: 'Boǵlaş: {name}', ru: 'Связать: {name}' },
  Linking: { uz: 'Boǵlanmoqda', ru: 'Связывание' },
  'action:Link': { uz: 'Boǵlaş', ru: 'Связать' },
  'Waiting to be brought in': { uz: 'Import qilinişini kutmoqda', ru: 'Ожидает импорта' },
  'Done, with warnings': {
    uz: 'Bajarildi, ogohlantirişlar bor',
    ru: 'Выполнено, есть предупреждения',
  },
  '{count} restricted records were left out when the archive was made, so they are not here.': {
    uz: 'Arxiv tayyorlanganda kiritilmagan qat’iy maxfiy yozuvlar: {count}. Şuning uçun ular bu yerda yóq.',
    ru: 'Строго конфиденциальных записей, не включённых в архив: {count}. Поэтому здесь их нет.',
  },
  '{count} Sandbox run receipts stayed private in the source workspace.': {
    uz: 'Avvalgi taşkilotda qolgan sinov hisobotlari: {count}. Ular boşqalarga berilmaydi.',
    ru: 'Отчётов о пробных запусках, оставшихся в прежней организации: {count}. Они не передаются.',
  },
  '{count} files had been deleted at the source, so they were not brought back, and they stay deleted here.':
    {
      uz: 'Avvalgi taşkilotda óçirilgan fayllar: {count}. Ular tiklanmadi, bu yerda ham óçirilganiça qoladi.',
      ru: 'Файлов, удалённых ещё в прежней организации: {count}. Они не восстановлены и здесь тоже считаются удалёнными.',
    },
  '{count} people are not linked to a member here yet. What they owned is held by whoever asked for this import until you link them.':
    {
      uz: 'Bu taşkilot xodimi bilan hali boǵlanmaganlar: {count}. Boǵlamaguningizça, ular mas’ul bólgan hamma narsa importni sóragan xodimda turadi.',
      ru: 'Ещё не связаны с сотрудниками этой организации: {count}. Пока вы их не свяжете, за их задачи и материалы отвечает тот, кто запросил импорт.',
    },
  '{count} connections came with no credential, and stay off until someone here sets them up again.':
    {
      uz: 'Kiriş ma’lumotlarisiz kelgan ulanişlar: {count}. Kimdir qayta sozlamaguniça, ular óçirilgan turadi.',
      ru: 'Подключений, перенесённых без данных для входа: {count}. Они отключены, пока кто-нибудь не настроит их заново.',
    },
  '{count} sections of the archive are not something this release can read, so they were not imported.':
    {
      uz: 'Bu versiya óqiy olmaydigan arxiv bólimlari: {count}. Ular import qilinmadi.',
      ru: 'Разделов архива, которые эта версия не умеет читать: {count}. Они не импортированы.',
    },
  '{count} files had no contents in the archive, so only their records could be noted.': {
    uz: 'Arxivda mazmuni bólmagan fayllar: {count}. Ular haqidagi yozuvlargina saqlandi.',
    ru: 'Файлов, содержимого которых в архиве не оказалось: {count}. Сохранены только записи о них.',
  },
  '{count} links pointed at something the archive does not hold, so those links were left out.': {
    uz: 'Arxivda yóq yozuvlarga olib boradigan boǵlanişlar: {count}. Ular kiritilmadi.',
    ru: 'Связей с записями, которых нет в архиве: {count}. Они не перенесены.',
  },
  '{count} pieces of work were moving when the archive was made. Nothing restarted: each one waits here as blocked, for a person.':
    {
      uz: 'Arxiv tayyorlanayotganda bajarilayotgan vazifalar: {count}. Ularning heç biri óz-ózidan davom etmadi: har biri “Tósiq bor” holatida xodimni kutmoqda.',
      ru: 'Задач, которые выполнялись, когда создавался архив: {count}. Ни одна не возобновилась сама: каждая ждёт сотрудника в статусе «Есть препятствие».',
    },
  '{count} definitions or historical records need review before they can be used here.': {
    uz: 'Bu yerda işlatişdan oldin tekşiriş kerak bólgan sozlamalar va tarixiy yozuvlar: {count}.',
    ru: 'Настроек и записей истории, которые нужно проверить перед использованием: {count}.',
  },
  '{count} uploaded originals need local processing before they can be searched. Their old search index was not copied.':
    {
      uz: 'Qidiruvda çiqişi uçun şu yerda qayta işlanişi kerak bólgan asl fayllar: {count}. Ularning avvalgi qidiruv ma’lumotlari kóçirilmadi.',
      ru: 'Исходных файлов, которые нужно обработать здесь, чтобы они находились в поиске: {count}. Прежние данные для поиска не скопированы.',
    },
  '{count} provider-backed documents remain reference material until the connection and its current permissions have been checked again.':
    {
      uz: 'Taşqi xizmatdan olingan hujjatlar: {count}. Ulaniş va undagi ruxsatlar qayta tekşirilmaguniça, ulardan faqat ma’lumot uçun foydalaning.',
      ru: 'Документов из внешних сервисов: {count}. Пока подключение и текущие права доступа не проверены заново, используйте их только как справочные.',
    },
  '{count} archive uses the older core-only format. It does not carry the complete agent and knowledge inventory.':
    {
      uz: 'Eski, qisqartirilgan formatdagi arxivlar: {count}. Bunday arxivda yordamçilar va bilimlar bazasi tóliq bólmaydi.',
      ru: 'Архивов в старом, сокращённом формате: {count}. Ассистенты и база знаний в них представлены не полностью.',
    },
  '{count} files were placed in separate review storage. Their original input permissions could not be proven, so they were not added to work.':
    {
      uz: 'Tekşiruv uçun alohida saqlanayotgan fayllar: {count}. Ularga avval kimlar ruxsat olganini tasdiqlab bólmadi, şuning uçun vazifalarga biriktirilmadi.',
      ru: 'Файлов, отложенных для проверки: {count}. Подтвердить прежние права доступа к ним не удалось, поэтому к задачам они не прикреплены.',
    },
  '{count} file links were left inactive. Review the downloaded file and attach it yourself to the right work when appropriate.':
    {
      uz: 'Faol bólmagan fayl boǵlanişlari: {count}. Faylni yuklab olib tekşiring va kerak bólsa, tegişli vazifaga ózingiz biriktiring.',
      ru: 'Связей с файлами, которые не действуют: {count}. Скачайте файл, проверьте его и при необходимости сами прикрепите к нужной задаче.',
    },
  'The archive could not be read as an archive.': {
    uz: 'Arxivni óqib bólmadi.',
    ru: 'Не удалось прочитать архив.',
  },
  'The private key given does not open this archive. It was sealed to a different key.': {
    uz: 'Berilgan yopiq kalit bu arxivni oçmaydi. Arxiv boşqa kalit bilan himoyalangan.',
    ru: 'Указанный закрытый ключ не открывает этот архив: он защищён другим ключом.',
  },
  'The list of contents inside the archive could not be trusted.': {
    uz: 'Arxiv mundarijasining haqiqiyligini tasdiqlab bólmadi.',
    ru: 'Не удалось подтвердить подлинность списка содержимого архива.',
  },
  'The archive does not hold exactly what its list of contents says it holds.': {
    uz: 'Arxivdagi narsalar uning mundarijasiga tóliq mos kelmaydi.',
    ru: 'Содержимое архива не совпадает с его списком содержимого.',
  },
  'A part of the archive does not match its recorded checksum.': {
    uz: 'Arxivning bir qismi tayyorlangandan keyin ózgargan yoki buzilgan: nazorat yiǵindisi mos kelmadi.',
    ru: 'Часть архива изменена или повреждена: контрольная сумма не совпадает.',
  },
  'The archive holds a path this format never makes, so it was refused.': {
    uz: 'Arxivda bu formatda bólmaydigan fayl manzili bor, şuning uçun u qabul qilinmadi.',
    ru: 'В архиве есть путь к файлу, которого в этом формате быть не может, поэтому архив отклонён.',
  },
  'A record in the archive did not pass the checks it has to pass.': {
    uz: 'Arxivdagi yozuvlardan biri majburiy tekşiruvdan ótmadi.',
    ru: 'Одна из записей архива не прошла обязательную проверку.',
  },
  'This archive was made by a newer release than this one can read.': {
    uz: 'Arxiv Ensemus’ning yangiroq versiyasida tayyorlangan, bu versiya uni óqiy olmaydi.',
    ru: 'Архив создан в более новой версии Ensemus, эта версия не может его прочитать.',
  },
  'This organization is no longer empty, so an archive cannot go into it.': {
    uz: 'Bu taşkilot endi bóş emas, şuning uçun unga arxiv import qilib bólmaydi.',
    ru: 'Эта организация уже не пустая, поэтому импортировать в неё архив нельзя.',
  },
  'File storage could not be confirmed. Whoever runs Ensemus for you has to check what was saved before trying again. Nothing is sent again by itself.':
    {
      uz: 'Fayllar saqlanganini tasdiqlab bólmadi. Qayta urinişdan oldin Ensemus’ni boşqaradigan mutaxassis nimalar saqlanganini tekşirişi kerak. Heç narsa óz-ózidan qayta yuborilmaydi.',
      ru: 'Не удалось подтвердить, что файлы сохранены. Прежде чем повторять попытку, специалист, который обслуживает Ensemus, должен проверить, что сохранилось. Само по себе ничего повторно не отправляется.',
    },
  'Some of it may already be here. Whoever runs Ensemus for you has to look at what went wrong before carrying on with the same archive. Nothing is sent again by itself.':
    {
      uz: 'Arxivning bir qismi allaqaçon kóçirilgan bólişi mumkin. Şu arxiv bilan davom etişdan oldin Ensemus’ni boşqaradigan mutaxassis xato sababini aniqlaşi kerak. Heç narsa óz-ózidan qayta yuborilmaydi.',
      ru: 'Часть данных, возможно, уже перенесена. Прежде чем продолжать с этим же архивом, специалист, который обслуживает Ensemus, должен выяснить причину ошибки. Само по себе ничего повторно не отправляется.',
    },
  'Whoever runs Ensemus for you brings the archive in from their own machine, so the private key that opens it never reaches this page. Give them the two references below.':
    {
      uz: 'Arxivni Ensemus’ni boşqaradigan mutaxassis óz kompyuteridan import qiladi, şuning uçun uni oçadigan yopiq kalit bu sahifaga tuşmaydi. Mutaxassisga quyidagi ikkita kodni bering.',
      ru: 'Архив импортирует со своего компьютера специалист, который обслуживает Ensemus, поэтому закрытый ключ от архива не попадает на эту страницу. Передайте ему два кода ниже.',
    },
  'Reference for this organization': { uz: 'Taşkilot kodi', ru: 'Код организации' },
  'Reference for this import': { uz: 'Import kodi', ru: 'Код импорта' },
  'Archive made': { uz: 'Arxiv tayyorlangan vaqt', ru: 'Архив создан' },
  'Made by release': { uz: 'Qaysi versiyada tayyorlangan', ru: 'Версия, в которой создан архив' },
  'What arrived, by kind of record': {
    uz: 'Yozuv turlari bóyiça import qilinganlar',
    ru: 'Что импортировано, по видам записей',
  },
  'Kind of record': { uz: 'Yozuv turi', ru: 'Вид записей' },
  Imported: { uz: 'Import qilindi', ru: 'Импортировано' },
  Warnings: { uz: 'Ogohlantirişlar', ru: 'Предупреждения' },
  'These files are kept separately because their original input permissions could not be proven. They are not attached to work and are never used by an assistant automatically.':
    {
      uz: 'Bu fayllar alohida saqlanadi, çunki ularga avval kimlar ruxsat olganini tasdiqlab bólmadi. Ular vazifalarga biriktirilmagan va yordamçilar ulardan óz-ózidan foydalanmaydi.',
      ru: 'Эти файлы хранятся отдельно, потому что подтвердить прежние права доступа к ним не удалось. Они не прикреплены к задачам, и ассистенты не используют их автоматически.',
    },
  "Download a ready file to review it. If appropriate, attach it yourself using Files on the {link}. This creates a new human upload; it does not approve the archive's original provenance.":
    {
      uz: 'Tayyor faylni yuklab olib tekşiring. Kerak bólsa, {link} sahifasini oçib, “Fayllar” bólimida uni ózingiz biriktiring. Bunda fayl siz yuklagan yangi fayl hisoblanadi. Bu uning arxivdagi asl manbasini tasdiqlamaydi.',
      ru: 'Скачайте готовый файл и проверьте его. При необходимости откройте {link} и прикрепите его сами в разделе «Файлы». Он будет считаться новым файлом, который загрузили вы. Исходное происхождение файла из архива это не подтверждает.',
    },
  'right piece of work': { uz: 'tegişli vazifa', ru: 'нужную задачу' },
  'No archived files are ready for this account. Files can also be blocked by current permissions or awaiting cleanup.':
    {
      uz: 'Hozirça siz tekşira oladigan arxiv fayllari yóq. Ba’zi fayllarni joriy ruxsatlar tufayli oçib bólmasligi yoki ular óçirilişini kutayotgan bólişi mumkin.',
      ru: 'Пока нет файлов из архива, которые вы можете проверить. Некоторые могут быть закрыты текущими правами доступа или ожидать удаления.',
    },
  'Archived files held for review': {
    uz: 'Tekşiruvni kutayotgan arxiv fayllari',
    ru: 'Файлы из архива, ожидающие проверки',
  },
  File: { uz: 'Fayl', ru: 'Файл' },
  'date:Received': { uz: 'Kelgan vaqti', ru: 'Получен' },
  State: { uz: 'Holati', ru: 'Состояние' },
  'column:Review': { uz: 'Tekşiriş', ru: 'Проверка' },
  'Protected archived file': { uz: 'Himoyalangan arxiv fayli', ru: 'Защищённый файл из архива' },
  'Awaiting verified cleanup': {
    uz: 'Óçirilişi tasdiqlanişini kutmoqda',
    ru: 'Ожидает подтверждённого удаления',
  },
  'Needs whoever runs Ensemus for you': {
    uz: 'Ensemus’ni boşqaradigan mutaxassis yordami kerak',
    ru: 'Нужна помощь специалиста, который обслуживает Ensemus',
  },
  'Awaiting your review': { uz: 'Tekşiruvingizni kutmoqda', ru: 'Ожидает вашей проверки' },
  'Blocked by current permissions': {
    uz: 'Joriy ruxsatlar tufayli oçib bólmaydi',
    ru: 'Закрыт текущими правами доступа',
  },
  'Download to review': { uz: 'Tekşiriş uçun yuklab oliş', ru: 'Скачать для проверки' },
  'Not available for download': { uz: 'Yuklab olib bólmaydi', ru: 'Скачать нельзя' },
  'More archived files': { uz: 'Arxivdagi boşqa fayllar', ru: 'Другие файлы из архива' },
  'Back to the first files': { uz: 'Róyxat boşiga qaytiş', ru: 'К началу списка' },
  'severity:Low': { uz: 'Xavfi past', ru: 'Низкая опасность' },
  'severity:Moderate': { uz: 'Xavfi órtaça', ru: 'Средняя опасность' },
  'severity:High': { uz: 'Xavfi yuqori', ru: 'Высокая опасность' },
  'severity:Critical': { uz: 'Xavfi juda yuqori', ru: 'Критическая опасность' },
  'The version running here is not known, so compare the versions below yourself.': {
    uz: 'Bu yerda qaysi versiya işlayotgani noma’lum, şuning uçun quyidagi versiyalarni ózingiz soliştiring.',
    ru: 'Неизвестно, какая версия здесь работает, поэтому сравните версии ниже самостоятельно.',
  },
  'This advisory names the release running here.': {
    uz: 'Bu xabarnoma sizda işlayotgan versiyaga taalluqli.',
    ru: 'Этот бюллетень касается версии, которая работает у вас.',
  },
  'This advisory does not name the release running here.': {
    uz: 'Bu xabarnoma sizda işlayotgan versiyaga taalluqli emas.',
    ru: 'В этом бюллетене ваша версия не указана.',
  },
  'Security advisories': { uz: 'Xavfsizlik xabarnomalari', ru: 'Бюллетени безопасности' },
  'No advisories are installed. An advisory arrives as a signed file, and an owner installs it below.':
    {
      uz: 'Órnatilgan xabarnomalar yóq. Xabarnoma imzolangan fayl kórinişida keladi va taşkilot egasi uni quyida órnatadi.',
      ru: 'Установленных бюллетеней нет. Бюллетень приходит подписанным файлом, владелец организации устанавливает его ниже.',
    },
  'Test key': { uz: 'Sinov kaliti', ru: 'Тестовый ключ' },
  Advisory: { uz: 'Xabarnoma raqami', ru: 'Номер бюллетеня' },
  'Affected versions': { uz: 'Qaysi versiyalarga taalluqli', ru: 'Затронутые версии' },
  'None listed': { uz: 'Kórsatilmagan', ru: 'Не указаны' },
  'Fixed in': { uz: 'Tuzatilgan versiyalar', ru: 'Исправлено в версиях' },
  'The license was checked and installed.': {
    uz: 'Litsenziya tekşirildi va órnatildi.',
    ru: 'Лицензия проверена и установлена.',
  },
  'The maintenance statement was checked and installed.': {
    uz: 'Texnik xizmat kórsatiş hujjati tekşirildi va órnatildi.',
    ru: 'Документ об обслуживании проверен и установлен.',
  },
  'The advisory was checked and installed.': {
    uz: 'Xavfsizlik xabarnomasi tekşirildi va órnatildi.',
    ru: 'Бюллетень безопасности проверен и установлен.',
  },
  'The support policy was checked and installed.': {
    uz: 'Qóllab-quvvatlaş qoidalari tekşirildi va órnatildi.',
    ru: 'Правила поддержки проверены и установлены.',
  },
  'This license was already installed, so nothing changed.': {
    uz: 'Bu litsenziya avval órnatilgan, heç narsa ózgarmadi.',
    ru: 'Эта лицензия уже была установлена, ничего не изменилось.',
  },
  'This maintenance statement was already installed, so nothing changed.': {
    uz: 'Bu texnik xizmat kórsatiş hujjati avval órnatilgan, heç narsa ózgarmadi.',
    ru: 'Этот документ об обслуживании уже был установлен, ничего не изменилось.',
  },
  'This advisory was already installed, so nothing changed.': {
    uz: 'Bu xavfsizlik xabarnomasi avval órnatilgan, heç narsa ózgarmadi.',
    ru: 'Этот бюллетень безопасности уже был установлен, ничего не изменилось.',
  },
  'This support policy was already installed, so nothing changed.': {
    uz: 'Bu qóllab-quvvatlaş qoidalari avval órnatilgan, heç narsa ózgarmadi.',
    ru: 'Эти правила поддержки уже были установлены, ничего не изменилось.',
  },
  'It was signed with a generated test key.': {
    uz: 'U sinov uçun yaratilgan kalit bilan imzolangan.',
    ru: 'Документ подписан тестовым ключом.',
  },
  'Signed file': { uz: 'Imzolangan fayl', ru: 'Подписанный файл' },
  'Or paste what the file holds': {
    uz: 'Yoki fayl mazmunini şu yerga qóying',
    ru: 'Или вставьте содержимое файла',
  },
  'Checking the file': { uz: 'Fayl tekşirilmoqda', ru: 'Файл проверяется' },
  'Check and install': { uz: 'Tekşirib, órnatiş', ru: 'Проверить и установить' },
  'A license is installed, and its signature checks out.': {
    uz: 'Litsenziya órnatilgan, imzosi haqiqiy.',
    ru: 'Лицензия установлена, её подпись подлинная.',
  },
  'No license is installed for this organization.': {
    uz: 'Bu taşkilot uçun litsenziya órnatilmagan.',
    ru: 'Для этой организации лицензия не установлена.',
  },
  'A license is installed here, and it could not be checked.': {
    uz: 'Litsenziya órnatilgan, lekin uni tekşirib bólmadi.',
    ru: 'Лицензия установлена, но проверить её не удалось.',
  },
  'No maintenance agreement is installed.': {
    uz: 'Texnik xizmat kórsatiş şartnomasi órnatilmagan.',
    ru: 'Договор на обслуживание не установлен.',
  },
  'The maintenance agreement installed here has not started yet.': {
    uz: 'Órnatilgan texnik xizmat kórsatiş şartnomasi hali kuçga kirmagan.',
    ru: 'Установленный договор на обслуживание ещё не начал действовать.',
  },
  'Maintenance is active.': {
    uz: 'Texnik xizmat kórsatiş amal qilmoqda.',
    ru: 'Обслуживание действует.',
  },
  'Maintenance has lapsed. This is a support status, and the software keeps running as it does today.':
    {
      uz: 'Texnik xizmat kórsatiş muddati tugagan. Bu faqat qóllab-quvvatlaş holatiga taalluqli, dastur avvalgidek işlayveradi.',
      ru: 'Срок обслуживания истёк. Это касается только поддержки, программа продолжает работать как прежде.',
    },
  'No license is installed for this organization. The software keeps running without one.': {
    uz: 'Bu taşkilot uçun litsenziya órnatilmagan. Dastur litsenziyasiz ham işlayveradi.',
    ru: 'Для этой организации лицензия не установлена. Программа продолжает работать и без неё.',
  },
  'A license is installed, and it could not be checked here. The software keeps running, and only what this page can tell you changes.':
    {
      uz: 'Litsenziya órnatilgan, lekin uni bu yerda tekşirib bólmadi. Dastur işlayveradi, faqat bu sahifadagi ma’lumot tóliq bólmaydi.',
      ru: 'Лицензия установлена, но проверить её здесь не удалось. Программа продолжает работать, только сведения на этой странице неполные.',
    },
  'No maintenance agreement is installed. The license stands without one.': {
    uz: 'Texnik xizmat kórsatiş şartnomasi órnatilmagan. Litsenziya usiz ham amal qiladi.',
    ru: 'Договор на обслуживание не установлен. Лицензия действует и без него.',
  },
  'Maintenance has lapsed. This changes your support status, and the software keeps running as it does today.':
    {
      uz: 'Texnik xizmat kórsatiş muddati tugagan. Qóllab-quvvatlaş holatingiz ózgardi, dastur esa avvalgidek işlayveradi.',
      ru: 'Срок обслуживания истёк. Изменились условия поддержки, а программа продолжает работать как прежде.',
    },
  'Your maintenance agreement starts later. Until then this page shows no active maintenance.': {
    uz: 'Texnik xizmat kórsatiş şartnomangiz keyinroq kuçga kiradi. Ungaça bu sahifada amaldagi xizmat kórsatilmaydi.',
    ru: 'Ваш договор на обслуживание начнёт действовать позже. До этого обслуживание на этой странице не отображается как действующее.',
  },
  'This is a pilot license, and its review date has arrived. That date is for people to talk, and nothing stops because of it.':
    {
      uz: 'Bu sinov davri uçun berilgan litsenziya, uni qayta kórib çiqiş sanasi keldi. Bu sana muzokara uçun belgilangan, u tufayli heç narsa tóxtamaydi.',
      ru: 'Это пилотная лицензия, и наступила дата её пересмотра. Эта дата нужна только для переговоров, из-за неё ничего не остановится.',
    },
  'Something shown on this page was signed with a generated test key. It is for rehearsal, and nobody was issued it.':
    {
      uz: 'Bu sahifadagi ma’lumotlarning bir qismi sinov kaliti bilan imzolangan. Bunday hujjat faqat maşq uçun, u heç kimga rasman berilmagan.',
      ru: 'Часть сведений на этой странице подписана тестовым ключом. Такой документ нужен только для проверки, официально он никому не выдавался.',
    },
  'This document was signed with a key that has since been retired. It stays good, because it was issued while that key was in use.':
    {
      uz: 'Hujjatni imzolagan kalit endi işlatilmaydi. Hujjat óz kuçida qoladi, çunki u kalit amalda bólgan paytda berilgan.',
      ru: 'Ключ, которым подписан документ, больше не используется. Документ остаётся в силе: он выпущен, когда ключ ещё действовал.',
    },
  "This machine's clock reads earlier than the license's issue date, so the dates on this page may be wrong. Nothing stops because of it.":
    {
      uz: 'Serverdagi soat litsenziya berilgan sanadan oldingi vaqtni kórsatmoqda, şuning uçun bu sahifadagi sanalar notóǵri bólişi mumkin. Bu tufayli heç narsa tóxtamaydi.',
      ru: 'Часы на сервере показывают время раньше даты выпуска лицензии, поэтому даты на этой странице могут быть неверными. Из-за этого ничего не остановится.',
    },
  'The release running here is outside the update rights in this license. It keeps running. This only matters when choosing what to install next.':
    {
      uz: 'Sizda işlayotgan versiya bu litsenziyadagi yangilaniş huquqiga kirmaydi. U işlayveradi. Bu faqat keyingi versiyani tanlaşda muhim.',
      ru: 'Версия, которая работает у вас, не входит в право на обновления по этой лицензии. Она продолжает работать. Это важно только при выборе следующей версии.',
    },
  'More people are using this organization than the seat count this license states. This is shown for your records, and nothing is limited because of it.':
    {
      uz: 'Taşkilotdagi foydalanuvçilar soni litsenziyada kórsatilganidan kóp. Bu faqat ma’lumot uçun, u tufayli heç narsa çeklanmaydi.',
      ru: 'В организации больше пользователей, чем указано в лицензии. Это только для сведения, ограничений из-за этого нет.',
    },
  'Test key.': { uz: 'Sinov kaliti.', ru: 'Тестовый ключ.' },
  'There is no trust root here, the file that shows a license is genuine, so signed documents cannot be checked or installed. The software keeps running. Whoever runs Ensemus for you adds the file that came with your contract.':
    {
      uz: 'Litsenziya haqiqiyligini tasdiqlaydigan fayl (trust root) bu yerda yóq, şuning uçun imzolangan hujjatlarni tekşirib va órnatib bólmaydi. Dastur işlayveradi. Şartnoma bilan birga berilgan faylni Ensemus’ni boşqaradigan mutaxassis qóşadi.',
      ru: 'Здесь нет файла, который подтверждает подлинность лицензии (trust root), поэтому проверить и установить подписанные документы нельзя. Программа продолжает работать. Файл, полученный вместе с договором, добавит специалист, который обслуживает Ensemus.',
    },
  'The trust root, the file that shows a license is genuine, could not be read, so signed documents cannot be checked or installed. The software keeps running. Whoever runs Ensemus for you can put the file right.':
    {
      uz: 'Litsenziya haqiqiyligini tasdiqlaydigan faylni (trust root) óqib bólmadi, şuning uçun imzolangan hujjatlarni tekşirib va órnatib bólmaydi. Dastur işlayveradi. Faylni Ensemus’ni boşqaradigan mutaxassis tuzata oladi.',
      ru: 'Не удалось прочитать файл, который подтверждает подлинность лицензии (trust root), поэтому проверить и установить подписанные документы нельзя. Программа продолжает работать. Исправить файл может специалист, который обслуживает Ensemus.',
    },
  'Not stated': { uz: 'Kórsatilmagan', ru: 'Не указано' },
  'Security patches after maintenance ends': {
    uz: 'Xizmat muddati tugagandan keyingi xavfsizlik yangilanişlari',
    ru: 'Обновления безопасности после окончания обслуживания',
  },
  'Included on the licensed line': {
    uz: 'Litsenziyadagi versiyalar seriyasi uçun beriladi',
    ru: 'Предоставляются для серии версий из лицензии',
  },
  'Not included': { uz: 'Kirmaydi', ru: 'Не входят' },
  'New major versions': { uz: 'Yangi yirik versiyalar', ru: 'Новые крупные версии' },
  'Included while maintained': {
    uz: 'Texnik xizmat kórsatiş davrida beriladi',
    ru: 'Предоставляются, пока действует обслуживание',
  },
  'A separate purchase': { uz: 'Alohida sotib olinadi', ru: 'Приобретаются отдельно' },
  'Releases published while maintained': {
    uz: 'Xizmat davrida çiqqan versiyalar',
    ru: 'Версии, выпущенные в период обслуживания',
  },
  'Can still be installed after maintenance ends': {
    uz: 'Xizmat muddati tugagandan keyin ham órnatiş mumkin',
    ru: 'Можно установить и после окончания обслуживания',
  },
  'Can be installed only while maintained': {
    uz: 'Faqat xizmat davrida órnatiş mumkin',
    ru: 'Можно установить, только пока действует обслуживание',
  },
  'Installing a release outside these rights': {
    uz: 'Bu huquqqa kirmaydigan versiyani órnatiş',
    ru: 'Установка версии, не входящей в это право',
  },
  'The install tool refuses it. Nothing already running changes': {
    uz: 'Órnatiş dasturi bunga yól qóymaydi. Işlab turgan versiyada heç narsa ózgarmaydi',
    ru: 'Программа установки её не примет. Уже работающая версия не меняется',
  },
  'The install tool asks you to confirm. Nothing already running changes': {
    uz: 'Órnatiş dasturi tasdiq sóraydi. Işlab turgan versiyada heç narsa ózgarmaydi',
    ru: 'Программа установки попросит подтверждение. Уже работающая версия не меняется',
  },
  Licensee: { uz: 'Kimga berilgan', ru: 'Кому выдана' },
  'Contract reference': { uz: 'Şartnoma raqami', ru: 'Номер договора' },
  'License ID': { uz: 'Litsenziya raqami', ru: 'Номер лицензии' },
  Term: { uz: 'Amal qiliş muddati', ru: 'Срок действия' },
  'Pilot, with a review on {date}': {
    uz: 'Sinov davri uçun, qayta kórib çiqiş sanasi: {date}',
    ru: 'Пилотная, дата пересмотра: {date}',
  },
  'Perpetual, for the licensed version': {
    uz: 'Muddatsiz, litsenziyada kórsatilgan versiya uçun',
    ru: 'Бессрочная, для версии, указанной в лицензии',
  },
  'Licensed version': { uz: 'Litsenziyadagi versiya', ru: 'Версия по лицензии' },
  '{version} (line {line})': { uz: '{version} (seriya: {line})', ru: '{version} (серия {line})' },
  'Signed by': { uz: 'Imzolagan kalit', ru: 'Ключ подписи' },
  Components: { uz: 'Tarkibiy qismlar', ru: 'Компоненты' },
  'There is no license to show here yet.': {
    uz: 'Bu yerda kórsatiladigan litsenziya hali yóq.',
    ru: 'Пока нет лицензии, которую можно показать.',
  },
  'Support and maintenance': {
    uz: 'Qóllab-quvvatlaş va texnik xizmat',
    ru: 'Поддержка и обслуживание',
  },
  'Last day covered': { uz: 'Xizmatning oxirgi kuni', ru: 'Последний день обслуживания' },
  'None installed': { uz: 'Şartnoma órnatilmagan', ru: 'Договор не установлен' },
  'The version you are running': { uz: 'Sizda işlayotgan versiya', ru: 'Ваша текущая версия' },
  'Running release': { uz: 'Versiya', ru: 'Версия' },
  "Within this license's update rights": {
    uz: 'Litsenziyadagi yangilaniş huquqiga kiradimi',
    ru: 'Входит в право на обновления по лицензии',
  },
  'No. It keeps running': { uz: 'Yóq. Lekin işlayveradi', ru: 'Нет. Но продолжает работать' },
  'The version running here could not be confirmed from a signed release, so it is not shown. The software keeps running.':
    {
      uz: 'Bu yerda qaysi versiya işlayotganini imzolangan versiya ma’lumotlari bilan tasdiqlab bólmadi, şuning uçun u kórsatilmadi. Dastur işlayveradi.',
      ru: 'Подтвердить работающую версию по подписанным данным не удалось, поэтому она не показана. Программа продолжает работать.',
    },
  'What the license states': { uz: 'Litsenziyada nima kórsatilgan', ru: 'Что указано в лицензии' },
  'These come from the signed license. They are shown for your records, and nothing here is enforced.':
    {
      uz: 'Bu ma’lumotlar imzolangan litsenziyadan olingan. Ular faqat ma’lumot uçun kórsatiladi va heç narsani çeklamaydi.',
      ru: 'Эти сведения взяты из подписанной лицензии. Они показаны только для справки и ничего не ограничивают.',
    },
  Seats: { uz: 'Foydalanuvçilar soni', ru: 'Количество пользователей' },
  '{stated} stated, {used} in use': {
    uz: 'Litsenziyada: {stated}, hozir: {used}',
    ru: 'По лицензии: {stated}, сейчас: {used}',
  },
  Organizations: { uz: 'Taşkilotlar', ru: 'Организации' },
  'Live installations': { uz: 'Amaldagi órnatmalar', ru: 'Рабочие установки' },
  'Test and other installations': {
    uz: 'Sinov va boşqa órnatmalar',
    ru: 'Тестовые и прочие установки',
  },
  'License and support': { uz: 'Litsenziya va qóllab-quvvatlaş', ru: 'Лицензия и поддержка' },
  'What your signed documents say. This is for you to read: a lapse, a missing file or a wrong clock changes what this page says, and the software keeps running.':
    {
      uz: 'Imzolangan hujjatlaringizdagi ma’lumotlar. Sahifa faqat ma’lumot beradi: muddat tugasa, fayl yetişmasa yoki soat notóǵri bólsa, bu yerdagi yozuvlar ózgaradi, dastur esa işlayveradi.',
      ru: 'Сведения из ваших подписанных документов. Страница только информирует: если истёк срок, не хватает файла или неверно идут часы, изменится её текст, а программа продолжит работать.',
    },
  'Install a signed document': {
    uz: 'Imzolangan hujjatni órnatiş',
    ru: 'Установка подписанного документа',
  },
  'A license, a maintenance statement, an advisory or a support policy. A file that does not verify changes nothing.':
    {
      uz: 'Litsenziya, texnik xizmat kórsatiş hujjati, xavfsizlik xabarnomasi yoki qóllab-quvvatlaş qoidalari. Haqiqiyligi tasdiqlanmagan fayl heç narsani ózgartirmaydi.',
      ru: 'Лицензия, документ об обслуживании, бюллетень безопасности или правила поддержки. Если подлинность файла не подтвердится, ничего не изменится.',
    },
  'You can read this page. Only an owner can install a signed document.': {
    uz: 'Siz bu sahifani kóra olasiz. Imzolangan hujjatni faqat taşkilot egasi órnata oladi.',
    ru: 'Вы можете просматривать эту страницу. Устанавливать подписанные документы может только владелец организации.',
  },
  'Team member': { uz: 'Jamoa xodimi', ru: 'Сотрудник команды' },
  'Access to a client': { uz: 'Mijoz ma’lumotlariga ruxsat', ru: 'Доступ к клиенту' },
  'Piece of work': { uz: 'Vazifa', ru: 'Задача' },
  'Person assigned to work': {
    uz: 'Vazifaga biriktirilgan xodim',
    ru: 'Сотрудник, назначенный на задачу',
  },
  'Link between pieces of work': { uz: 'Vazifalar orasidagi boǵlaniş', ru: 'Связь между задачами' },
  'File on a piece of work': {
    uz: 'Vazifaga biriktirilgan fayl',
    ru: 'Файл, прикреплённый к задаче',
  },
  'Links between records': { uz: 'Yozuvlar orasidagi boǵlanişlar', ru: 'Связи между записями' },
  Connection: { uz: 'Ulaniş', ru: 'Подключение' },
  Connections: { uz: 'Ulanişlar', ru: 'Подключения' },
  'Record of a deletion': { uz: 'Óçiriş haqidagi yozuv', ru: 'Запись об удалении' },
  'Records of deletions': { uz: 'Óçirişlar haqidagi yozuvlar', ru: 'Записи об удалении' },
  'Audit records': { uz: 'Amallar tarixi', ru: 'История действий' },
  'Knowledge document': { uz: 'Bilimlar bazasi hujjati', ru: 'Документ базы знаний' },
  'Access to a knowledge source': {
    uz: 'Bilimlar bazasi manbasiga ruxsat',
    ru: 'Доступ к источнику базы знаний',
  },
  'Search index settings': { uz: 'Qidiruv sozlamalari', ru: 'Настройки поиска' },
  'Evidence for a fact': { uz: 'Faktni tasdiqlovçi ma’lumot', ru: 'Подтверждение факта' },
  'Link between facts': { uz: 'Faktlar orasidagi boǵlaniş', ru: 'Связь между фактами' },
  'Source cited in a file': { uz: 'Faylda keltirilgan manba', ru: 'Источник, указанный в файле' },
  'Assistant version': { uz: 'Yordamçi versiyasi', ru: 'Версия ассистента' },
  'Assistant run': { uz: 'Yordamçini işga tuşiriş', ru: 'Запуск ассистента' },
  'Work given to an assistant': {
    uz: 'Yordamçiga topşirilgan vazifa',
    ru: 'Задача, порученная ассистенту',
  },
  'Step of a run': { uz: 'Işga tuşiriş qadami', ru: 'Шаг запуска' },
  'Attempt at an outside action': {
    uz: 'Taşqi tizimda amal bajarişga uriniş',
    ru: 'Попытка действия во внешней системе',
  },
  'Assistant’s own account': {
    uz: 'Yordamçining xizmat hisobi',
    ru: 'Служебный аккаунт ассистента',
  },
  'AI model settings': { uz: 'AI modeli sozlamalari', ru: 'Настройки модели ИИ' },
  'AI model prices': { uz: 'AI modeli narxlari', ru: 'Цены на модели ИИ' },
  'Spending limit': { uz: 'Xarajat çegarasi', ru: 'Лимит расходов' },
  'Usage record': { uz: 'Foydalaniş haqidagi yozuv', ru: 'Запись об использовании' },
  'Assistant tool settings': {
    uz: 'Yordamçi vositalari sozlamalari',
    ru: 'Настройки инструментов ассистента',
  },
  Rule: { uz: 'Qoida', ru: 'Правило' },
  'Security settings': { uz: 'Xavfsizlik sozlamalari', ru: 'Настройки безопасности' },
  'Outside system record': { uz: 'Taşqi tizim yozuvi', ru: 'Запись из внешней системы' },
  'Access in an outside system': { uz: 'Taşqi tizimdagi ruxsat', ru: 'Доступ во внешней системе' },
  'Link to an outside system record': {
    uz: 'Taşqi tizim yozuviga boǵlaniş',
    ru: 'Связь с записью внешней системы',
  },
  'Link to an outside action': {
    uz: 'Taşqi tizimdagi amalga boǵlaniş',
    ru: 'Связь с действием во внешней системе',
  },
  Workflow: { uz: 'Jarayon', ru: 'Процесс' },
  'Installed pack': { uz: 'Órnatilgan tayyor yeçim', ru: 'Установленное готовое решение' },
  'Part of a pack': { uz: 'Tayyor yeçim qismi', ru: 'Часть готового решения' },
  'Custom record type': { uz: 'Reyestr', ru: 'Реестр' },
  'Custom record type version': { uz: 'Reyestr versiyasi', ru: 'Версия реестра' },
  'Link between custom records': {
    uz: 'Reyestr yozuvlari orasidagi boǵlaniş',
    ru: 'Связь между записями реестров',
  },
  Skills: { uz: 'Kónikmalar', ru: 'Навыки' },
  'Skill details': { uz: 'Kónikma haqida ma’lumot', ru: 'Сведения о навыке' },
  'Skill author details': {
    uz: 'Kónikma muallifi haqida ma’lumot',
    ru: 'Сведения об авторе навыка',
  },
  'Skill test': { uz: 'Kónikma sinovi', ru: 'Проверка навыка' },
  'Removed skill upload': {
    uz: 'Yuklangan va óçirilgan kónikma',
    ru: 'Удалённый загруженный навык',
  },
  'Skill trial record': {
    uz: 'Kónikma sinovi haqidagi yozuv',
    ru: 'Отчёт о пробном запуске навыка',
  },
  'Marketplace publisher': { uz: 'Katalogda e’lon qiluvçi', ru: 'Издатель в каталоге решений' },
  'Marketplace submission': {
    uz: 'Katalogga yuborilgan yeçim',
    ru: 'Решение, отправленное в каталог',
  },
  'Marketplace review': { uz: 'Katalog tekşiruvi', ru: 'Проверка для каталога' },
  'Marketplace installation': {
    uz: 'Katalogdan órnatilgan yeçim',
    ru: 'Решение, установленное из каталога',
  },
  'Failed marketplace installation': {
    uz: 'Katalogdan órnatib bólmagan yeçim',
    ru: 'Неудачная установка из каталога',
  },
  'Where data must stay': {
    uz: 'Ma’lumotlar qayerda saqlanişi kerak',
    ru: 'Где должны храниться данные',
  },
  'Meeting settings': { uz: 'Uçraşuv sozlamalari', ru: 'Настройки встреч' },
  'Meeting service approval': { uz: 'Uçraşuv xizmatiga ruxsat', ru: 'Разрешение сервису встреч' },
  'Imported meeting': { uz: 'Import qilingan uçraşuv', ru: 'Импортированная встреча' },
  'Meeting participant': { uz: 'Uçraşuv iştirokçisi', ru: 'Участник встречи' },
  'Consent to a meeting recording': {
    uz: 'Uçraşuvni yozib olişga rozilik',
    ru: 'Согласие на запись встречи',
  },
  'Meeting summary': { uz: 'Uçraşuv xulosasi', ru: 'Итоги встречи' },
  'Suggestion from a meeting': {
    uz: 'Uçraşuvdan çiqqan taklif',
    ru: 'Предложение по итогам встречи',
  },
  'Deleted meeting': { uz: 'Óçirilgan uçraşuv', ru: 'Удалённая встреча' },
  'Deleted meeting note': { uz: 'Óçirilgan uçraşuv qaydi', ru: 'Удалённая заметка о встрече' },
  'Deleted meeting summary': { uz: 'Óçirilgan uçraşuv xulosasi', ru: 'Удалённые итоги встречи' },
  'Export and import': { uz: 'Eksport va import', ru: 'Экспорт и импорт' },
  'History that came with imported work': {
    uz: 'Import qilingan vazifalar tarixi',
    ru: 'История импортированных задач',
  },
  'Only an owner can do this': {
    uz: 'Buni faqat taşkilot egasi qila oladi',
    ru: 'Это может сделать только владелец',
  },
  'An archive holds nearly everything in an organization, so only an owner can export one, import one or link the people in it. Ask an owner of this organization if you need one.':
    {
      uz: 'Arxivda taşkilotning deyarli barça ma’lumotlari bóladi, şuning uçun uni faqat taşkilot egasi eksport va import qila oladi hamda undagi kişilarni xodimlar bilan boǵlay oladi. Arxiv kerak bólsa, taşkilot egasiga murojaat qiling.',
      ru: 'В архиве почти все данные организации, поэтому экспортировать и импортировать его, а также связывать людей из архива с сотрудниками может только владелец. Если нужен архив, обратитесь к владельцу организации.',
    },
  'Review imported definitions': {
    uz: 'Import qilingan sozlamalarni kóriş',
    ru: 'Посмотреть импортированные настройки',
  },
  'Take a copy of this organization with you, or bring one in.': {
    uz: 'Taşkilot ma’lumotlarining nusxasini oling yoki boşqa taşkilot arxivini kiriting.',
    ru: 'Получите копию данных организации или перенесите данные из другой.',
  },
  'Export this organization': {
    uz: 'Taşkilot ma’lumotlarini eksport qiliş',
    ru: 'Экспорт данных организации',
  },
  'An archive is sealed to a key you hold, so not even whoever runs Ensemus for your company can read it. Restricted work is left out, because it is limited to the people on it, and each export says how much was left out.':
    {
      uz: 'Arxivni faqat sizdagi kalit bilan oçiş mumkin, hatto Ensemus’ni boşqaradigan mutaxassis ham uni óqiy olmaydi. Qat’iy maxfiy vazifalar arxivga kirmaydi, çunki ular faqat iştirokçilariga oçiq. Har bir eksportda nimalar kiritilmagani kórsatiladi.',
      ru: 'Открыть архив можно только вашим ключом: его не прочитает даже специалист, который обслуживает Ensemus. Строго конфиденциальные задачи в архив не входят, потому что они доступны только своим участникам. В каждом экспорте указано, сколько данных не включено.',
    },
  'Import an archive': { uz: 'Arxivni import qiliş', ru: 'Импорт архива' },
  'An archive goes into a new, empty organization, and an organization takes only one. If this one already holds work, clients, projects, teams, files or other members, create a new organization for it.':
    {
      uz: 'Arxiv faqat yangi, bóş taşkilotga import qilinadi, har bir taşkilotga bittadan. Bu taşkilotda vazifa, mijoz, loyiha, jamoa, fayl yoki boşqa xodimlar bólsa, arxiv uçun yangi taşkilot yarating.',
      ru: 'Архив импортируется только в новую, пустую организацию, и только один раз. Если в этой уже есть задачи, клиенты, проекты, команды, файлы или другие сотрудники, создайте для архива новую организацию.',
    },
  'Bringing one in starts nothing: no work runs, nothing is sent, and approvals come across as history. Nobody gets an account from it.':
    {
      uz: 'Import heç narsani işga tuşirmaydi: vazifalar boşlanmaydi, heç narsa yuborilmaydi, tasdiqlar esa tarix sifatida kóçadi. Arxivdagi kişilar uçun hisob yaratilmaydi.',
      ru: 'Импорт ничего не запускает: задачи не начинаются, ничего не отправляется, а согласования переносятся как история. Аккаунты для людей из архива не создаются.',
    },
  'Take an archive into this organization': {
    uz: 'Arxivni şu taşkilotga import qiliş',
    ru: 'Импортировать архив в эту организацию',
  },
  'This organization will take one archive, and it cannot take a second.': {
    uz: 'Bu taşkilotga faqat bitta arxiv import qilinadi, ikkinçisini import qilib bólmaydi.',
    ru: 'В эту организацию будет импортирован один архив, второй импортировать нельзя.',
  },
  'Get this organization ready': {
    uz: 'Taşkilotni importga tayyorlaş',
    ru: 'Подготовить организацию к импорту',
  },
  'People from the archive': { uz: 'Arxivdagi xodimlar', ru: 'Сотрудники из архива' },
  'Files awaiting review': { uz: 'Tekşiruvni kutayotgan fayllar', ru: 'Файлы, ожидающие проверки' },
  'Review imported definitions and settings': {
    uz: 'Import qilingan sozlamalar va ma’lumotlarni kóriş',
    ru: 'Посмотреть импортированные настройки и справочные записи',
  },
  'Approvals, decisions and status changes from the archive are kept as a record, by work. {link}.':
    {
      uz: 'Arxivdagi tasdiqlar, qarorlar va holat ózgarişlari har bir vazifa bóyiça tarix sifatida saqlanadi. {link}.',
      ru: 'Согласования, решения и изменения статусов из архива хранятся как история по каждой задаче. {link}.',
    },
  'Imported definitions': { uz: 'Import qilingan sozlamalar', ru: 'Импортированные настройки' },
  'Review the settings and reference records brought from another organization.': {
    uz: 'Boşqa taşkilotdan kóçirilgan sozlamalar va ma’lumot uçun yozuvlarni kórib çiqing.',
    ru: 'Просмотрите настройки и справочные записи, перенесённые из другой организации.',
  },
  'These records need review': {
    uz: 'Bu yozuvlarni tekşiriş kerak',
    ru: 'Эти записи нужно проверить',
  },
  'Nothing listed here is active. Agent publications, provider permissions and verified facts must be checked again here before use. Uploaded originals are processed locally; search indexes and private transcripts are not imported.':
    {
      uz: 'Bu róyxatdagi heç narsa hozir amalda emas. Işlatişdan oldin e’lon qilingan yordamçilar, taşqi xizmatlarga berilgan ruxsatlar va tasdiqlangan faktlarni şu yerda qayta tekşiriş kerak. Yuklangan asl fayllar şu yerda qayta işlanadi. Qidiruv ma’lumotlari va şaxsiy suhbat yozuvlari import qilinmaydi.',
      ru: 'Ничего из этого списка сейчас не действует. Перед использованием нужно заново проверить опубликованных ассистентов, разрешения внешних сервисов и подтверждённые факты. Загруженные исходные файлы обрабатываются здесь. Данные для поиска и личные расшифровки не импортируются.',
    },
  'Review each definition with its owner before entering it through the relevant setup screen. Connections need new credentials and a fresh permission check. Imported fact claims remain unverified reference material.':
    {
      uz: 'Har bir sozlamani mas’ul xodim bilan kórib çiqing, keyin uni tegişli sozlamalar sahifasida kiriting. Ulanişlar uçun yangi kiriş ma’lumotlari va ruxsatlarni qayta tekşiriş kerak. Import qilingan faktlar tasdiqlanmagan hisoblanadi va faqat ma’lumot uçun turadi.',
      ru: 'Проверьте каждую настройку вместе с ответственным, затем введите её на соответствующей странице настроек. Для подключений нужны новые данные для входа и повторная проверка прав. Импортированные факты считаются неподтверждёнными и служат только для справки.',
    },
  'No imported definitions are available on this page.': {
    uz: 'Bu sahifada import qilingan sozlamalar yóq.',
    ru: 'На этой странице нет импортированных настроек.',
  },
  'See where your data is kept': {
    uz: 'Ma’lumotlaringiz qayerda saqlanişini kóriş',
    ru: 'Посмотреть, где хранятся ваши данные',
  },
  'More imported definitions': {
    uz: 'Import qilingan boşqa sozlamalar',
    ru: 'Другие импортированные настройки',
  },
  'Back to export and import': {
    uz: 'Eksport va importga qaytiş',
    ru: 'Вернуться к экспорту и импорту',
  },
  Residency: { uz: 'Ma’lumotlar saqlanadigan hudud', ru: 'Регион хранения данных' },
  'All data': { uz: 'Barça ma’lumotlar', ru: 'Все данные' },
  'Imported history': { uz: 'Import qilingan tarix', ru: 'Импортированная история' },
  'Choose a piece of work to read what came with it from an archive. Work made here has none.': {
    uz: 'Arxivdan birga kelgan tarixni kóriş uçun vazifani tanlang. Şu yerda yaratilgan vazifalarda bunday tarix yóq.',
    ru: 'Выберите задачу, чтобы посмотреть историю, перенесённую из архива. У задач, созданных здесь, такой истории нет.',
  },
  'There is no work here that you can read.': {
    uz: 'Bu yerda siz kóra oladigan vazifalar yóq.',
    ru: 'Здесь нет доступных вам задач.',
  },
  'What came with this work from an archive. This is a record of what happened elsewhere, and nothing here can be acted on.':
    {
      uz: 'Bu vazifa bilan birga arxivdan kelgan tarix. Bu boşqa taşkilotda bólib ótgan işlar qaydi, bu yerda ular ustida heç qanday amal bajarib bólmaydi.',
      ru: 'История, перенесённая из архива вместе с задачей. Это записи о том, что происходило в другой организации, никаких действий с ними здесь выполнить нельзя.',
    },
  'Open this work': { uz: 'Vazifani oçiş', ru: 'Открыть задачу' },
  'Where your data is kept': {
    uz: 'Ma’lumotlaringiz qayerda saqlanadi',
    ru: 'Где хранятся ваши данные',
  },
  Database: { uz: 'Ma’lumotlar bazasi', ru: 'База данных' },
  Network: { uz: 'Tarmoq', ru: 'Сеть' },
  'Background processing': { uz: 'Fon rejimida qayta işlaş', ru: 'Фоновая обработка' },
  'Workflow records': { uz: 'Jarayon yozuvlari', ru: 'Записи процессов' },
  'File storage': { uz: 'Fayllar saqlanadigan joy', ru: 'Хранилище файлов' },
  Backups: { uz: 'Zaxira nusxalar', ru: 'Резервные копии' },
  'Search index': { uz: 'Qidiruv ma’lumotlari', ru: 'Данные для поиска' },
  'Monitoring records': { uz: 'Tizim işini kuzatiş ma’lumotlari', ru: 'Данные о работе системы' },
  'Encryption keys': { uz: 'Şifrlaş kalitlari', ru: 'Ключи шифрования' },
  'Checked for this version': {
    uz: 'Bu versiya uçun tekşirilgan',
    ru: 'Проверено для этой версии',
  },
  'Did not pass its check': { uz: 'Tekşiruvdan ótmadi', ru: 'Проверка не пройдена' },
  'Stated, not checked': { uz: 'Ma’lum qilingan, tekşirilmagan', ru: 'Заявлено, не проверено' },
  'Not checked yet': { uz: 'Hali tekşirilmagan', ru: 'Ещё не проверено' },
  'Checked for another version': {
    uz: 'Boşqa versiya uçun tekşirilgan',
    ru: 'Проверено для другой версии',
  },
  Storage: { uz: 'Saqlaş', ru: 'Хранение' },
  'Support access': { uz: 'Yordam xizmatiga berilgan ruxsat', ru: 'Доступ службы поддержки' },
  'AI models': { uz: 'AI modellari', ru: 'Модели ИИ' },
  'Stays in your home region': {
    uz: 'Asosiy hududdan çiqmaydi',
    ru: 'Остаётся в основном регионе',
  },
  'Uses other regions': {
    uz: 'Boşqa hududlardan ham foydalanadi',
    ru: 'Используются другие регионы',
  },
  'Region not confirmed': { uz: 'Hudud tasdiqlanmagan', ru: 'Регион не подтверждён' },
  'Which regions handle your company’s data, and how it is kept apart from other companies’. The regions are as stated by whoever runs Ensemus for you.':
    {
      uz: 'Kompaniyangiz ma’lumotlari qaysi hududlarda saqlanadi va qayta işlanadi hamda boşqa kompaniyalarnikidan qanday ajratilgan. Hududlarni Ensemus’ni boşqaradigan mutaxassis kórsatgan.',
      ru: 'В каких регионах хранятся и обрабатываются данные вашей компании и как они отделены от данных других компаний. Регионы указал специалист, который обслуживает Ensemus.',
    },
  'Kept apart from others': {
    uz: 'Ma’lumotlar boşqa kompaniyalardan qanday ajratilgan',
    ru: 'Как данные отделены от других компаний',
  },
  'This Ensemus is set aside for your company alone.': {
    uz: 'Bu Ensemus faqat sizning kompaniyangizga ajratilgan.',
    ru: 'Этот Ensemus выделен только для вашей компании.',
  },
  'This Ensemus is shared with other companies, and each one can see only its own data.': {
    uz: 'Bu Ensemus’dan boşqa kompaniyalar ham foydalanadi, har biri faqat óz ma’lumotlarini kóradi.',
    ru: 'Этим Ensemus пользуются и другие компании, каждая видит только свои данные.',
  },
  'Every part that can be checked passed for this version, and the rest are stated by whoever runs Ensemus for you.':
    {
      uz: 'Tekşiriş mumkin bólgan barça qismlar bu versiya uçun tekşiruvdan ótgan. Qolganlarini Ensemus’ni boşqaradigan mutaxassis ma’lum qilgan.',
      ru: 'Всё, что можно проверить, для этой версии проверку прошло. Об остальном сообщил специалист, который обслуживает Ensemus.',
    },
  'What is kept apart': { uz: 'Nimalar ajratilgan', ru: 'Что отделено' },
  'Last recorded {date}': { uz: 'Oxirgi qayd: {date}', ru: 'Последняя запись: {date}' },
  'Data regions': { uz: 'Ma’lumotlar hududlari', ru: 'Регионы данных' },
  'Home region {region}': { uz: 'Asosiy hudud: {region}', ru: 'Основной регион: {region}' },
  'No home region has been confirmed yet. Ask whoever runs Ensemus for you where your data is kept.':
    {
      uz: 'Asosiy hudud hali tasdiqlanmagan. Ma’lumotlaringiz qayerda saqlanişini Ensemus’ni boşqaradigan mutaxassisdan sórang.',
      ru: 'Основной регион ещё не подтверждён. Уточните, где хранятся ваши данные, у специалиста, который обслуживает Ensemus.',
    },
  'Everything listed here stays in your home region.': {
    uz: 'Bu yerda kórsatilgan hamma narsa asosiy hududda qoladi.',
    ru: 'Всё перечисленное здесь остаётся в основном регионе.',
  },
  'Data handling regions': {
    uz: 'Ma’lumotlar qayta işlanadigan hududlar',
    ru: 'Регионы обработки данных',
  },
  'Regions: {regions}': { uz: 'Hududlar: {regions}', ru: 'Регионы: {regions}' },
  'Where this is written down: {place}': {
    uz: 'Qaysi hujjatda yozilgan: {place}',
    ru: 'Где это зафиксировано: {place}',
  },
  'Also found in use: {regions}': {
    uz: 'Amalda foydalanilayotgan boşqa hududlar: {regions}',
    ru: 'Фактически используются и другие регионы: {regions}',
  },
  'Remove the all data requirement': {
    uz: '“Barça ma’lumotlar” talabini olib taşlaş',
    ru: 'Убрать требование «Все данные»',
  },
  'Remove the public requirement': {
    uz: '“Oçiq” ma’lumotlar talabini olib taşlaş',
    ru: 'Убрать требование для уровня «Открыто»',
  },
  'Remove the internal requirement': {
    uz: '“Içki” ma’lumotlar talabini olib taşlaş',
    ru: 'Убрать требование для уровня «Для сотрудников»',
  },
  'Remove the confidential requirement': {
    uz: '“Maxfiy” ma’lumotlar talabini olib taşlaş',
    ru: 'Убрать требование для уровня «Конфиденциально»',
  },
  'Remove the restricted requirement': {
    uz: '“Qat’iy maxfiy” ma’lumotlar talabini olib taşlaş',
    ru: 'Убрать требование для уровня «Строго конфиденциально»',
  },
  'Where your data must stay': {
    uz: 'Ma’lumotlaringiz qayerda qolişi kerak',
    ru: 'Где должны оставаться ваши данные',
  },
  'Your choice is saved.': { uz: 'Tanlovingiz saqlandi.', ru: 'Ваш выбор сохранён.' },
  'This information may then be handled in other regions. A requirement for all data still applies.':
    {
      uz: 'Şundan keyin bu ma’lumotlar boşqa hududlarda ham qayta işlanişi mumkin. Barça ma’lumotlarga qóyilgan talab bólsa, u óz kuçida qoladi.',
      ru: 'После этого такая информация может обрабатываться и в других регионах. Требование для всех данных, если оно есть, продолжит действовать.',
    },
  'Remove requirement': { uz: 'Talabni olib taşlaş', ru: 'Убрать требование' },
  'Your company has not said where its data must stay.': {
    uz: 'Kompaniyangiz óz ma’lumotlari qaysi hududda qolişi kerakligini belgilamagan.',
    ru: 'Ваша компания не указала, где должны оставаться её данные.',
  },
  'Confirm your identity to make changes': {
    uz: 'Ózgartiriş uçun şaxsingizni tasdiqlang',
    ru: 'Подтвердите личность, чтобы внести изменения',
  },
  'Required region {region}': {
    uz: 'Talab qilinadigan hudud: {region}',
    ru: 'Обязательный регион: {region}',
  },
  'Which information': { uz: 'Qaysi ma’lumotlar', ru: 'Какая информация' },
  'Saving requirement': { uz: 'Talab saqlanmoqda', ru: 'Требование сохраняется' },
  'Save requirement': { uz: 'Talabni saqlaş', ru: 'Сохранить требование' },
  'This metadata could not be used. Paste the complete SAML metadata file from your sign-in service, with a current signing certificate and a secure (https) sign-in address.':
    {
      uz: 'Bu metadata faylidan foydalanib bólmadi. Kiriş xizmatingiz bergan SAML metadata faylini tóliq qóying. Unda amaldagi imzo sertifikati va himoyalangan (https) kiriş manzili bólişi kerak.',
      ru: 'Использовать этот файл метаданных не удалось. Вставьте полный файл метаданных SAML из вашей службы входа. В нём должны быть действующий сертификат подписи и защищённый (https) адрес входа.',
    },
  'Confirm your identity before changing company sign-in.': {
    uz: 'Korporativ kirişni ózgartirişdan oldin şaxsingizni tasdiqlang.',
    ru: 'Прежде чем менять корпоративный вход, подтвердите свою личность.',
  },
  'Before this can be turned on, whoever set up Ensemus for your company needs to check your domain and sign-in service.':
    {
      uz: 'Yoqişdan oldin Ensemus’ni kompaniyangizda sozlagan mutaxassis domeningiz va kiriş xizmatingizni tekşirişi kerak.',
      ru: 'Прежде чем включить вход, специалист, который настраивал Ensemus в вашей компании, должен проверить ваш домен и службу входа.',
    },
  'These settings changed. Refresh the page before saving again.': {
    uz: 'Sozlamalar ózgargan. Qayta saqlaşdan oldin sahifani yangilang.',
    ru: 'Настройки изменились. Обновите страницу, прежде чем сохранять снова.',
  },
  'Check the company sign-in fields and try again.': {
    uz: 'Korporativ kiriş maydonlarini tekşirib, qayta urinib kóring.',
    ru: 'Проверьте поля корпоративного входа и попробуйте ещё раз.',
  },
  'Company sign-in could not be updated. Refresh the page before trying again.': {
    uz: 'Korporativ kiriş sozlamalarini yangilab bólmadi. Sahifani yangilang va qayta urinib kóring.',
    ru: 'Не удалось изменить корпоративный вход. Обновите страницу и попробуйте ещё раз.',
  },
  'Connection saved. Next, whoever set up Ensemus for your company checks the domain and sign-in service, and then you can turn it on.':
    {
      uz: 'Ulaniş saqlandi. Endi Ensemus’ni kompaniyangizda sozlagan mutaxassis domen va kiriş xizmatini tekşiradi, şundan keyin ulanişni yoqişingiz mumkin.',
      ru: 'Подключение сохранено. Теперь специалист, который настраивал Ensemus в вашей компании, проверит домен и службу входа, после чего подключение можно будет включить.',
    },
  'Metadata saved, and the connection is turned off. Changed settings need checking again by whoever set up Ensemus for your company.':
    {
      uz: 'Metadata saqlandi, ulaniş óçirildi. Ózgargan sozlamalarni Ensemus’ni kompaniyangizda sozlagan mutaxassis qayta tekşirişi kerak.',
      ru: 'Метаданные сохранены, подключение отключено. Изменённые настройки должен заново проверить специалист, который настраивал Ensemus в вашей компании.',
    },
  'Provisioning token revoked.': { uz: 'SCIM kaliti bekor qilindi.', ru: 'Ключ SCIM отозван.' },
  'Company sign-in settings saved.': {
    uz: 'Korporativ kiriş sozlamalari saqlandi.',
    ru: 'Настройки корпоративного входа сохранены.',
  },
  'Let people sign in through your company’s own sign-in service (an identity provider, using SAML), and take away their access when they leave.':
    {
      uz: 'Xodimlar Ensemus’ga kompaniyangizning óz kiriş xizmati (SAML asosidagi identity provider) orqali kiradi. Işdan ketganda esa ularning ruxsati óçiriladi.',
      ru: 'Сотрудники входят через собственную службу входа вашей компании (поставщик удостоверений, SAML), а после увольнения их доступ отключается.',
    },
  'Who must use company sign-in': {
    uz: 'Kimlar korporativ hisob orqali kirişi şart',
    ru: 'Кто обязан использовать корпоративный вход',
  },
  'Owners always keep a password or authenticator app as a way back in. If no sign-in service is turned on, people can still sign in as before.':
    {
      uz: 'Taşkilot egalari har doim parol yoki autentifikator ilovasi orqali kira oladi. Yoqilgan kiriş xizmati bólmasa, hamma avvalgidek kiraveradi.',
      ru: 'Владельцы всегда могут войти по паролю или через приложение-аутентификатор. Если ни одна служба входа не включена, все входят как раньше.',
    },
  'Company sign-in requirement': {
    uz: 'Korporativ kiriş talabi',
    ru: 'Требование корпоративного входа',
  },
  'Required for members and administrators': {
    uz: 'Xodimlar va administratorlar uçun majburiy',
    ru: 'Обязательно для сотрудников и администраторов',
  },
  'Save sign-in requirement': { uz: 'Kiriş talabini saqlaş', ru: 'Сохранить требование' },
  'A company owner can change this requirement. It is currently required.': {
    uz: 'Bu talabni taşkilot egasi ózgartira oladi. Hozir korporativ kiriş majburiy.',
    ru: 'Изменить это требование может владелец организации. Сейчас корпоративный вход обязателен.',
  },
  'A company owner can change this requirement. It is currently optional.': {
    uz: 'Bu talabni taşkilot egasi ózgartira oladi. Hozir korporativ kiriş ixtiyoriy.',
    ru: 'Изменить это требование может владелец организации. Сейчас корпоративный вход необязателен.',
  },
  'Waiting for a domain check': { uz: 'Domen tekşiruvini kutmoqda', ru: 'Ожидает проверки домена' },
  'Ready to activate': { uz: 'Yoqişga tayyor', ru: 'Можно включить' },
  'Whoever set up Ensemus for your company checks this domain and the current sign-in service. Until then, the connection can’t be turned on. Domains can’t be claimed or verified on this page.':
    {
      uz: 'Bu domen va amaldagi kiriş xizmatini Ensemus’ni kompaniyangizda sozlagan mutaxassis tekşiradi. Ungaça ulanişni yoqib bólmaydi. Bu sahifada domenni óz nomingizga biriktirib yoki tasdiqlab bólmaydi.',
      ru: 'Домен и текущую службу входа проверяет специалист, который настраивал Ensemus в вашей компании. До этого включить подключение нельзя. Закрепить за собой или подтвердить домен на этой странице нельзя.',
    },
  'Provider setup details': {
    uz: 'Kiriş xizmati uçun ma’lumotlar',
    ru: 'Данные для настройки службы входа',
  },
  'What your sign-in service asks for when you add Ensemus to it.': {
    uz: 'Kiriş xizmatingizga Ensemus’ni qóşayotganda sóraladigan ma’lumotlar.',
    ru: 'Эти данные запросит ваша служба входа, когда вы будете добавлять в неё Ensemus.',
  },
  'Service provider entity ID': {
    uz: 'Ensemus identifikatori (SP Entity ID)',
    ru: 'Идентификатор Ensemus (SP Entity ID)',
  },
  'Assertion consumer address': {
    uz: 'Kirişdan keyin qaytiş manzili (ACS URL)',
    ru: 'Адрес возврата после входа (ACS URL)',
  },
  'Connection reference': { uz: 'Ulaniş kodi', ru: 'Код подключения' },
  'Configuration fingerprint, for the domain check': {
    uz: 'Sozlamalar nazorat kodi, domen tekşiruvi uçun',
    ru: 'Контрольный код настроек для проверки домена',
  },
  'Open service provider metadata': {
    uz: 'Ensemus metadata faylini oçiş (SP metadata)',
    ru: 'Открыть метаданные Ensemus (SP metadata)',
  },
  'Connection name': { uz: 'Ulaniş nomi', ru: 'Название подключения' },
  'Connection status': { uz: 'Ulaniş holati', ru: 'Состояние подключения' },
  'Let people in this verified domain join as members': {
    uz: 'Tasdiqlangan domendagi xodimlar taşkilotga ózi qóşila olsin',
    ru: 'Разрешить сотрудникам с адресами подтверждённого домена присоединяться к организации',
  },
  'New people join as members. The sign-in service can’t make anyone an administrator or owner, and people who were removed can’t rejoin by signing in.':
    {
      uz: 'Yangi kelganlar “Xodim” roli bilan qóşiladi. Kiriş xizmati heç kimni administrator yoki egasi qila olmaydi. Taşkilotdan çiqarilganlar esa kiriş orqali qaytib qóşila olmaydi.',
      ru: 'Новые сотрудники получают роль «Сотрудник». Служба входа никого не может сделать администратором или владельцем, а те, кого исключили из организации, не смогут вернуться, просто войдя снова.',
    },
  'Save connection': { uz: 'Ulanişni saqlaş', ru: 'Сохранить подключение' },
  'Replace provider metadata': {
    uz: 'Kiriş xizmati metadata faylini almaştiriş',
    ru: 'Заменить метаданные службы входа',
  },
  'This turns the connection off before changing its settings. Changed settings need checking again by whoever set up Ensemus for your company.':
    {
      uz: 'Sozlamalar ózgarişidan oldin ulaniş óçiriladi. Ózgargan sozlamalarni Ensemus’ni kompaniyangizda sozlagan mutaxassis qayta tekşirişi kerak.',
      ru: 'Перед изменением настроек подключение будет отключено. Изменённые настройки должен заново проверить специалист, который настраивал Ensemus в вашей компании.',
    },
  'New identity provider metadata (XML)': {
    uz: 'Kiriş xizmatining yangi metadata fayli (IdP metadata, XML)',
    ru: 'Новые метаданные службы входа (IdP metadata, XML)',
  },
  'Saving metadata': { uz: 'Metadata saqlanmoqda', ru: 'Метаданные сохраняются' },
  'Disable and replace metadata': {
    uz: 'Ulanişni óçirib, metadata faylini almaştiriş',
    ru: 'Отключить и заменить метаданные',
  },
  'Remove access through your sign-in service': {
    uz: 'Ruxsatni kiriş xizmati orqali olib qóyiş',
    ru: 'Отключение доступа через службу входа',
  },
  'Provisioning (SCIM) lets your sign-in service list people and turn their access off or back on. It can’t create people or change roles or groups.':
    {
      uz: 'SCIM yordamida kiriş xizmatingiz xodimlar róyxatini kóradi, ularning ruxsatini óçiradi yoki qayta yoqadi. U yangi xodim qóşa olmaydi, rol va guruhlarni ham ózgartira olmaydi.',
      ru: 'С помощью SCIM служба входа видит список сотрудников, отключает им доступ и включает его снова. Добавлять сотрудников, менять роли и группы она не может.',
    },
  'Provisioning base address': { uz: 'SCIM manzili (base URL)', ru: 'Адрес SCIM (base URL)' },
  'Activate the reviewed connection before creating a provisioning token.': {
    uz: 'SCIM kalitini yaratişdan oldin tekşirilgan ulanişni yoqing.',
    ru: 'Прежде чем создавать ключ SCIM, включите проверенное подключение.',
  },
  'Token created {date}': { uz: 'Kalit yaratilgan: {date}', ru: 'Ключ создан: {date}' },
  'Last used {date}': {
    uz: 'Oxirgi marta işlatilgan: {date}',
    ru: 'Последнее использование: {date}',
  },
  Revoking: { uz: 'Bekor qilinmoqda', ru: 'Отзывается' },
  'Revoke token': { uz: 'Kalitni bekor qiliş', ru: 'Отозвать ключ' },
  'Add an identity provider': { uz: 'Kiriş xizmatini qóşiş', ru: 'Добавить службу входа' },
  'Paste the SAML metadata file your sign-in service gives you. Ensemus doesn’t download it or contact any server you name.':
    {
      uz: 'Kiriş xizmatingiz bergan SAML metadata faylini qóying. Ensemus uni ózi yuklab olmaydi va faylda kórsatilgan serverlarga murojaat qilmaydi.',
      ru: 'Вставьте файл метаданных SAML из вашей службы входа. Ensemus не скачивает его сам и не обращается к указанным в нём серверам.',
    },
  'Company email domain': {
    uz: 'Kompaniya elektron poçtasi domeni',
    ru: 'Домен корпоративной почты',
  },
  'Identity provider metadata (XML)': {
    uz: 'Kiriş xizmatining metadata fayli (IdP metadata, XML)',
    ru: 'Метаданные службы входа (IdP metadata, XML)',
  },
  'Before it can be turned on, whoever set up Ensemus for your company checks that you own the domain and that the sign-in service is current.':
    {
      uz: 'Yoqişdan oldin Ensemus’ni kompaniyangizda sozlagan mutaxassis domen sizga tegişli ekanini va kiriş xizmati ma’lumotlari eskirmaganini tekşiradi.',
      ru: 'Перед включением специалист, который настраивал Ensemus в вашей компании, проверит, что домен принадлежит вам и данные службы входа актуальны.',
    },
  'Saving connection': { uz: 'Ulaniş saqlanmoqda', ru: 'Подключение сохраняется' },
  'Save connection for review': {
    uz: 'Saqlab, tekşiruvga yuboriş',
    ru: 'Сохранить и отправить на проверку',
  },
  'A provisioning token could not be created. Refresh the page and confirm your identity before trying again.':
    {
      uz: 'SCIM kalitini yaratib bólmadi. Sahifani yangilang, şaxsingizni tasdiqlang va qayta urinib kóring.',
      ru: 'Не удалось создать ключ SCIM. Обновите страницу, подтвердите свою личность и попробуйте ещё раз.',
    },
  'Copy this provisioning token now. It is shown only once.': {
    uz: 'SCIM kalitini (secret token) hozir nusxalab oling. U faqat bir marta kórsatiladi.',
    ru: 'Скопируйте ключ SCIM (secret token) сейчас. Он показывается только один раз.',
  },
  'Paste it into your sign-in service’s provisioning settings, where it is kept protected. Never send it in a link or an email.':
    {
      uz: 'Uni kiriş xizmatingizning SCIM sozlamalariga (provisioning) kiriting, u yerda kalit himoyalangan holda saqlanadi. Kalitni havola yoki xat orqali heç qaçon yubormang.',
      ru: 'Вставьте его в настройки SCIM (provisioning) вашей службы входа, там он хранится под защитой. Никогда не отправляйте ключ ссылкой или по почте.',
    },
  'Creating token': { uz: 'Kalit yaratilmoqda', ru: 'Ключ создаётся' },
  'Create provisioning token': { uz: 'SCIM kalitini yaratiş', ru: 'Создать ключ SCIM' },
  Collaboration: {
    uz: 'Boşqa kompaniyalar bilan hamkorlik',
    ru: 'Совместная работа с другими компаниями',
  },
  'Delegated work': { uz: 'Vazifalarni topşiriş', ru: 'Передача задач' },
  'Document review': { uz: 'Hujjatlarni tekşiriş', ru: 'Проверка документов' },
  'Highest classification': {
    uz: 'Eng yuqori maxfiylik darajasi',
    ru: 'Максимальный уровень конфиденциальности',
  },
  'Sharing side may send': {
    uz: 'Beruvçi taşkilot nima yuborişi mumkin',
    ru: 'Что может отправлять передающая организация',
  },
  'Receiving side may send': {
    uz: 'Qabul qiluvçi taşkilot nima yuborişi mumkin',
    ru: 'Что может отправлять принимающая организация',
  },
  'Grant expires': { uz: 'Kelişuv tugaydigan vaqt', ru: 'Договорённость действует до' },
  Note: { uz: 'Izoh', ru: 'Примечание' },
  'Note (optional)': { uz: 'Izoh (ixtiyoriy)', ru: 'Примечание (необязательно)' },
  'Create invitation': { uz: 'Taklif yaratiş', ru: 'Создать приглашение' },
  'Creating invitation': { uz: 'Taklif yaratilmoqda', ru: 'Приглашение создаётся' },
  'Invitation token': { uz: 'Taklif kodi', ru: 'Код приглашения' },
  'Copy this token now and give it directly to the other organization. You can retrieve it only from this screen.':
    {
      uz: 'Kodni hozir nusxalab oling va boşqa taşkilotga bevosita bering. Uni faqat şu sahifada kóriş mumkin.',
      ru: 'Скопируйте код сейчас и передайте его другой организации напрямую. Увидеть его можно только на этом экране.',
    },
  'Grant days': { uz: 'Kelişuv muddati, kun', ru: 'Срок договорённости, дней' },
  'Invitation days': { uz: 'Taklif muddati, kun', ru: 'Срок приглашения, дней' },
  'Review invitation': { uz: 'Taklifni kórib çiqiş', ru: 'Посмотреть приглашение' },
  'Token from the other organization': {
    uz: 'Boşqa taşkilot bergan kod',
    ru: 'Код от другой организации',
  },
  'Opening invitation': { uz: 'Taklif oçilmoqda', ru: 'Приглашение открывается' },
  'Compare this fingerprint with the other organization.': {
    uz: 'Bu nazorat kodini boşqa taşkilotdagi kod bilan soliştiring.',
    ru: 'Сверьте этот контрольный код с другой организацией.',
  },
  'Invitation expires {date}': {
    uz: 'Taklif tugaydigan vaqt: {date}',
    ru: 'Приглашение действует до: {date}',
  },
  'I have reviewed this scope. The sharing owner must still confirm the recipient.': {
    uz: 'Kelişuv şartlarini kórib çiqdim. Beruvçi taşkilot egasi hali qabul qiluvçini tasdiqlaşi kerak.',
    ru: 'Условия договорённости просмотрены. Владелец передающей организации ещё должен подтвердить получателя.',
  },
  'Awaiting confirmation': { uz: 'Tasdiqlanişini kutmoqda', ru: 'Ожидает подтверждения' },
  'Revoke grant': { uz: 'Kelişuvni bekor qiliş', ru: 'Прекратить договорённость' },
  'Cancel invitation': { uz: 'Taklifni bekor qiliş', ru: 'Отменить приглашение' },
  'Withdraw acceptance': { uz: 'Rozilikni qaytarib oliş', ru: 'Отозвать согласие' },
  'Working with other organizations is off': {
    uz: 'Boşqa taşkilotlar bilan hamkorlik óçirilgan',
    ru: 'Совместная работа с другими организациями отключена',
  },
  'Here you could share chosen work and files with another organization that uses this Ensemus.': {
    uz: 'Bu yerda tanlangan vazifa va fayllarni şu Ensemus’dan foydalanadigan boşqa taşkilot bilan ulaşiş mumkin.',
    ru: 'Здесь можно делиться выбранными задачами и файлами с другой организацией, которая пользуется этим же Ensemus.',
  },
  'Review invitations and manage which organizations this workspace can collaborate with.': {
    uz: 'Takliflarni kórib çiqing va qaysi taşkilotlar bilan hamkorlik qilişni belgilang.',
    ru: 'Просматривайте приглашения и решайте, с какими организациями работать совместно.',
  },
  'Collaboration updated.': { uz: 'Hamkorlik sozlamalari yangilandi.', ru: 'Изменения сохранены.' },
  'Workspace collaboration': { uz: 'Hamkorlik holati', ru: 'Состояние совместной работы' },
  Enabled: { uz: 'Yoqilgan', ru: 'Включено' },
  'Turn off collaboration': { uz: 'Hamkorlikni óçiriş', ru: 'Отключить совместную работу' },
  'This ends every open grant. To collaborate again, both organizations will need a new grant.': {
    uz: 'Amaldagi barça kelişuvlar tugatiladi. Yana hamkorlik qiliş uçun ikkala taşkilot yangi kelişuv tuzişi kerak bóladi.',
    ru: 'Все действующие договорённости будут прекращены. Чтобы снова работать вместе, организациям понадобится новая договорённость.',
  },
  'Enabling collaboration': { uz: 'Hamkorlik yoqilmoqda', ru: 'Совместная работа включается' },
  'Enable collaboration': { uz: 'Hamkorlikni yoqiş', ru: 'Включить совместную работу' },
  Grants: { uz: 'Kelişuvlar', ru: 'Договорённости' },
  'Awaiting recipient': { uz: 'Qabul qiluvçi kutilmoqda', ru: 'Ожидается получатель' },
  'Sharing side': { uz: 'Siz beruvçi tomonsiz', ru: 'Вы передающая сторона' },
  'Receiving side': { uz: 'Siz qabul qiluvçi tomonsiz', ru: 'Вы принимающая сторона' },
  'Expires {date}': { uz: 'Tugaydigan vaqti: {date}', ru: 'Действует до: {date}' },
  'Fingerprint {code}': { uz: 'Nazorat kodi: {code}', ru: 'Контрольный код: {code}' },
  'Shared items': { uz: 'Umumiy materiallar', ru: 'Общие материалы' },
  'Review scope': { uz: 'Kelişuv şartlari', ru: 'Условия договорённости' },
  'Confirm recipient': { uz: 'Qabul qiluvçini tasdiqlaş', ru: 'Подтвердить получателя' },
  'Activate grant': { uz: 'Kelişuvni kuçga kiritiş', ru: 'Ввести договорённость в действие' },
  'I have checked the other organization’s fingerprint and reviewed the scope.': {
    uz: 'Boşqa taşkilotning nazorat kodini soliştirdim va kelişuv şartlarini kórib çiqdim.',
    ru: 'Контрольный код другой организации сверен, условия договорённости просмотрены.',
  },
  'This ends the grant permanently. The other organization may already have read material shared under it.':
    {
      uz: 'Kelişuv butunlay tugatiladi. Boşqa taşkilot şu kelişuv bóyiça yuborilgan materiallarni allaqaçon óqigan bólişi mumkin.',
      ru: 'Договорённость будет прекращена навсегда. Другая организация могла уже прочитать переданные материалы.',
    },
  'No collaboration grants yet.': {
    uz: 'Hamkorlik bóyiça kelişuvlar hali yóq.',
    ru: 'Договорённостей о совместной работе пока нет.',
  },
  'Work summary': { uz: 'Vazifaning qisqa tavsifi', ru: 'Краткое описание задачи' },
  'Status update': { uz: 'Holat haqida xabar', ru: 'Сообщение о статусе' },
  'Waiting to be sent': { uz: 'Yuborilişini kutmoqda', ru: 'Ожидает отправки' },
  Delivered: { uz: 'Yetkazilgan', ru: 'Доставлено' },
  'Not sent': { uz: 'Yuborilmadi', ru: 'Не отправлено' },
  Received: { uz: 'Qabul qilib olindi', ru: 'Получено' },
  'Queued for delivery.': {
    uz: 'Yuboriş navbatiga qóyildi.',
    ru: 'Поставлено в очередь на отправку.',
  },
  'Withdrawal queued.': { uz: 'Qaytarib oliş navbatga qóyildi.', ru: 'Отзыв поставлен в очередь.' },
  'Accepted.': { uz: 'Qabul qilindi.', ru: 'Принято.' },
  'Declined.': { uz: 'Rad etildi.', ru: 'Отклонено.' },
  'This file was not sent. The malware check found something harmful in it. Remove the file from where you keep it, and share a clean copy.':
    {
      uz: 'Fayl yuborilmadi. Tekşiruvda unda zararli dastur topildi. Faylni saqlanayotgan joyidan óçiring va toza nusxasini yuboring.',
      ru: 'Файл не отправлен: проверка нашла в нём вредоносную программу. Удалите файл там, где он хранится, и отправьте чистую копию.',
    },
  'This file was not sent, because it is larger than 25 MB. Share a smaller one.': {
    uz: 'Fayl yuborilmadi, çunki hajmi 25 MB’dan katta. Kiçikroq fayl yuboring.',
    ru: 'Файл не отправлен, потому что он больше 25 МБ. Отправьте файл меньшего размера.',
  },
  'This file was not sent, because the original could not be read. Add it again, then share it.': {
    uz: 'Fayl yuborilmadi, çunki asl nusxasini óqib bólmadi. Uni qaytadan qóşing, keyin yuboring.',
    ru: 'Файл не отправлен, потому что исходный не удалось прочитать. Добавьте его заново и отправьте ещё раз.',
  },
  'This file was not sent, because the original changed after you shared it. Share it again.': {
    uz: 'Fayl yuborilmadi, çunki asl nusxasi siz yuborgandan keyin ózgargan. Uni qayta yuboring.',
    ru: 'Файл не отправлен, потому что исходный изменился после отправки. Отправьте его ещё раз.',
  },
  'This was not sent. Share it again.': {
    uz: 'Yuborilmadi. Qayta yuboring.',
    ru: 'Не отправлено. Отправьте ещё раз.',
  },
  'All grants': { uz: 'Barça kelişuvlar', ru: 'Все договорённости' },
  'None of your recent work is within the classification limit for this grant.': {
    uz: 'Sónggi vazifalaringiz orasida maxfiylik darajasi bu kelişuvga mos keladigani yóq.',
    ru: 'Среди ваших последних задач нет таких, уровень конфиденциальности которых разрешён этой договорённостью.',
  },
  'Send a work summary': {
    uz: 'Vazifaning qisqa tavsifini yuboriş',
    ru: 'Отправить краткое описание задачи',
  },
  'Send a status update': { uz: 'Holat haqida xabar yuboriş', ru: 'Отправить сообщение о статусе' },
  'Title to share': { uz: 'Boşqa taşkilot kóradigan nom', ru: 'Название для другой организации' },
  'Queuing delivery': { uz: 'Navbatga qóyilmoqda', ru: 'Ставится в очередь' },
  'Queue delivery': { uz: 'Yuboriş', ru: 'Отправить' },
  'list:Received': { uz: 'Qabul qilinganlar', ru: 'Полученные' },
  'list:Sent': { uz: 'Yuborilganlar', ru: 'Отправленные' },
  'No items are available under this grant.': {
    uz: 'Bu kelişuv bóyiça hali heç narsa kelmagan.',
    ru: 'По этой договорённости пока ничего не получено.',
  },
  'Nobody checked this file for malware before it reached you. Open it only if you expected it from {name}.':
    {
      uz: 'Bu fayl sizga yetib kelgunça zararli dasturga tekşirilmagan. Yuboruvçi: {name}. Faylni faqat undan kutgan bólsangiz oçing.',
      ru: 'Этот файл не проверяли на вредоносные программы. Отправитель: {name}. Открывайте файл, только если ждали его от этого отправителя.',
    },
  'Checked before it was sent: no malware detected.': {
    uz: 'Yuborilişidan oldin tekşirilgan: zararli dastur topilmadi.',
    ru: 'Проверен перед отправкой: вредоносных программ не найдено.',
  },
  'Download file': { uz: 'Faylni yuklab oliş', ru: 'Скачать файл' },
  'No items are queued or recorded as sent.': {
    uz: 'Yuborilgan yoki navbatda turgan materiallar yóq.',
    ru: 'Отправленных и ожидающих отправки материалов нет.',
  },
  Withdraw: { uz: 'Qaytarib oliş', ru: 'Отозвать' },
  'Withdraw {title}': { uz: 'Qaytarib oliş: {title}', ru: 'Отозвать: {title}' },
  'Withdraw item': { uz: 'Materialni qaytarib oliş', ru: 'Отозвать материал' },
  'The other organization may already have read or downloaded this copy.': {
    uz: 'Boşqa taşkilot bu nusxani allaqaçon óqigan yoki yuklab olgan bólişi mumkin.',
    ru: 'Другая организация могла уже прочитать или скачать эту копию.',
  },
  'Send a file': { uz: 'Fayl yuboriş', ru: 'Отправить файл' },
  'No recent work files are available within this grant’s classification limit.': {
    uz: 'Vazifalardagi sónggi fayllar orasida maxfiylik darajasi bu kelişuvga mos keladigani yóq.',
    ru: 'Среди последних файлов в задачах нет таких, уровень конфиденциальности которых разрешён этой договорённостью.',
  },
  'Work file': { uz: 'Vazifadagi fayl', ru: 'Файл из задачи' },
  'Choose a file': { uz: 'Faylni tanlang', ru: 'Выберите файл' },
  'File name to share': {
    uz: 'Boşqa taşkilot kóradigan fayl nomi',
    ru: 'Название файла для другой организации',
  },
  'Queuing file': { uz: 'Fayl navbatga qóyilmoqda', ru: 'Файл ставится в очередь' },
  'Queue file': { uz: 'Faylni yuboriş', ru: 'Отправить файл' },
  'document:Issued': { uz: 'Berilgan sana', ru: 'Дата выпуска' },
  'item:Decline': { uz: 'Rad etiş', ru: 'Отклонить' },
  'Listing in the marketplace': { uz: 'Katalogdagi yeçim', ru: 'Решение в каталоге' },
  '{size} bytes': {
    uz: '{size} bayt',
    ru: { one: '{size} байт', few: '{size} байта', many: '{size} байт' },
  },
};
