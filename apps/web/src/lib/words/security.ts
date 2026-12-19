// A person’s own sign-in settings and the company’s rules for them.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const SECURITY: Phrases = {
  'Code type': { uz: 'Kod turi', ru: 'Тип кода' },
  'Authenticator app': { uz: 'Autentifikator ilovasi', ru: 'Приложение-аутентификатор' },
  'Recovery code': { uz: 'Tiklaş kodi', ru: 'Код восстановления' },
  'Verification code': { uz: 'Tasdiqlaş kodi', ru: 'Код подтверждения' },
  'Too many attempts. Wait before trying a new code.': {
    uz: 'Juda kóp urinildi. Yangi kodni sinaşdan oldin kuting.',
    ru: 'Слишком много попыток. Подождите, прежде чем вводить новый код.',
  },
  'An authenticator setup is already waiting. Finish with the key you saved. If you lost that key, ask whoever set up Ensemus for your company to reset it before starting again.':
    {
      uz: 'Autentifikator sozlaş allaqaçon boşlangan. Saqlab qóygan kalitingiz bilan yakunlang. Kalitni yóqotgan bólsangiz, qaytadan boşlaşdan oldin kompaniyangizda Ensemus’ni sozlagan odamdan uni bekor qilişini sórang.',
      ru: 'Настройка аутентификатора уже начата. Завершите её с сохранённым ключом. Если ключ потерян, попросите того, кто настраивал Ensemus в вашей компании, сбросить её, прежде чем начинать снова.',
    },
  'Your authenticator app is already set up. Reload this page to manage it.': {
    uz: 'Autentifikator ilovangiz allaqaçon sozlangan. Uni boşqariş uçun sahifani qayta yuklang.',
    ru: 'Приложение-аутентификатор уже настроено. Обновите страницу, чтобы управлять им.',
  },
  'Set up an authenticator app first.': {
    uz: 'Avval autentifikator ilovasini sozlang.',
    ru: 'Сначала настройте приложение-аутентификатор.',
  },
  'Sign in again, then restart setup. If you sign in through your company, sign in there again first. If that still does not work, ask whoever set up Ensemus for your company.':
    {
      uz: 'Qaytadan kiring, keyin sozlaşni qayta boşlang. Kompaniyangiz orqali kirsangiz, avval óşa yerda qayta kiring. Baribir işlamasa, kompaniyangizda Ensemus’ni sozlagan odamga murojaat qiling.',
      ru: 'Войдите снова и начните настройку заново. Если вы входите через компанию, сначала войдите там. Если не поможет, обратитесь к тому, кто настраивал Ensemus в вашей компании.',
    },
  'We could not check that just now. Try again with a new code.': {
    uz: 'Hozir buni tekşirib bólmadi. Yangi kod bilan qayta urining.',
    ru: 'Сейчас проверить не удалось. Попробуйте с новым кодом.',
  },
  'Those details could not be used. Check them, or wait for the next app code.': {
    uz: 'Bu ma’lumotlar mos kelmadi. Ularni tekşiring yoki ilovadagi keyingi kodni kuting.',
    ru: 'Эти данные не подошли. Проверьте их или дождитесь следующего кода в приложении.',
  },
  'Files shared with your whole company': {
    uz: 'Butun kompaniyaga oçilgan fayllar',
    ru: 'Файлы, открытые всей компании',
  },
  On: { uz: 'Yoqilgan', ru: 'Включено' },
  Off: { uz: 'Óçirilgan', ru: 'Выключено' },
  'In Google Drive or Microsoft 365, a file can be shared with everyone at your company’s web address. {detail} Only files marked Public or Internal are included, never Confidential or Restricted ones, and never files open to anyone with a link.':
    {
      uz: 'Google Drive yoki Microsoft 365’da faylni kompaniyangizning veb-manzilidagi hammaga oçiş mumkin. {detail} Faqat Ommaviy yoki Içki deb belgilangan fayllar kiradi, Maxfiy yoki Çeklangan fayllar heç qaçon kirmaydi, havolasi bor har kimga oçiq fayllar ham kirmaydi.',
      ru: 'В Google Drive или Microsoft 365 файл можно открыть всем на веб-адресе вашей компании. {detail} Учитываются только файлы с пометкой «Общедоступный» или «Внутренний», но не «Конфиденциальный» и «Ограниченный», и никогда — файлы, открытые любому по ссылке.',
    },
  'Here, such a file can be found and read by the people below.': {
    uz: 'Bu yerda bunday faylni quyidagi odamlar topişi va óqişi mumkin.',
    ru: 'Здесь такой файл могут найти и прочитать люди, указанные ниже.',
  },
  'Here, such a file reaches nobody by itself until you turn this on.': {
    uz: 'Bu yerda bunday fayl siz buni yoqmaguningizça óz-ózidan heç kimga yetib bormaydi.',
    ru: 'Здесь такой файл сам по себе никому не доступен, пока вы это не включите.',
  },
  'Confirm your company’s web address first': {
    uz: 'Avval kompaniyangizning veb-manzilini tasdiqlang',
    ru: 'Сначала подтвердите веб-адрес компании',
  },
  'Set up company sign-in': {
    uz: 'Kompaniya orqali kirişni sozlaş',
    ru: 'Настроить вход через компанию',
  },
  'This is on, but it reaches nobody.': {
    uz: 'Bu yoqilgan, lekin heç kimga yetib bormaydi.',
    ru: 'Это включено, но никого не охватывает.',
  },
  'Ensemus needs to know which email addresses belong to your company. That is confirmed as part of company sign-in.':
    {
      uz: 'Ensemus qaysi elektron poçta manzillari kompaniyangizga tegişli ekanini bilişi kerak. Bu kompaniya orqali kirişni sozlaşda tasdiqlanadi.',
      ru: 'Ensemus должен знать, какие адреса почты принадлежат вашей компании. Это подтверждается при настройке входа через компанию.',
    },
  'Who can read these files': {
    uz: 'Bu fayllarni kim óqiy oladi',
    ru: 'Кто может читать эти файлы',
  },
  'Who would be able to read these files': {
    uz: 'Bu fayllarni kim óqiy olardi',
    ru: 'Кто сможет читать эти файлы',
  },
  'Everyone here with a confirmed email address at {addresses}. Anyone who joins later with such an address is included too.':
    {
      uz: '{addresses} manzilida tasdiqlangan elektron poçtasi bor hamma. Keyinroq şunday manzil bilan qóşilganlar ham kiradi.',
      ru: 'Все, у кого здесь подтверждена почта на {addresses}. Сюда войдут и те, кто присоединится позже с таким адресом.',
    },
  'Nobody here has a confirmed address there yet.': {
    uz: 'Hozirça bu yerda heç kimning óşa yerda tasdiqlangan manzili yóq.',
    ru: 'Пока ни у кого здесь нет подтверждённого адреса там.',
  },
  'Turn this off': { uz: 'Buni óçiriş', ru: 'Выключить это' },
  'Turn this on': { uz: 'Buni yoqiş', ru: 'Включить это' },
  'Turn off files shared with your whole company': {
    uz: 'Butun kompaniyaga oçilgan fayllarni óçiriş',
    ru: 'Выключить файлы, открытые всей компании',
  },
  'Turn on files shared with your whole company': {
    uz: 'Butun kompaniyaga oçilgan fayllarni yoqiş',
    ru: 'Включить файлы, открытые всей компании',
  },
  'I understand these files stop being readable here for anyone who was not given them in another way.':
    {
      uz: 'Bu fayllar boşqa yól bilan berilmagan odamlar uçun endi bu yerda óqilmasligini tuşunaman.',
      ru: 'Я понимаю, что эти файлы перестанут быть доступны здесь всем, кому их не открыли иначе.',
    },
  'I understand that {count} with an address at {addresses}, and anyone who joins with one later, will be able to read these files here.':
    {
      uz: '{addresses} manzili bor odamlar ({count}) va keyinroq şunday manzil bilan qóşilganlar bu fayllarni şu yerda óqiy olişini tuşunaman.',
      ru: 'Я понимаю, что эти файлы смогут читать здесь те, у кого адрес на {addresses} ({count}), и те, кто присоединится с таким адресом позже.',
    },
  'Turn off': { uz: 'Óçiriş', ru: 'Выключить' },
  'Turn on': { uz: 'Yoqiş', ru: 'Включить' },
  'Save your recovery codes': {
    uz: 'Tiklaş kodlaringizni saqlang',
    ru: 'Сохраните коды восстановления',
  },
  'If your phone is ever lost, a recovery code lets you sign in. Keep these somewhere private, away from this device. Each code works once, and they will not be shown again.':
    {
      uz: 'Telefoningiz yóqolsa, tiklaş kodi bilan kira olasiz. Kodlarni şu qurilmadan alohida, yaşirin joyda saqlang. Har bir kod bir marta işlaydi va ular boşqa kórsatilmaydi.',
      ru: 'Если телефон потеряется, войти поможет код восстановления. Храните коды в надёжном месте, отдельно от этого устройства. Каждый действует один раз, и больше они не будут показаны.',
    },
  'Step 1 of 3': { uz: '3 qadamdan 1-si', ru: 'Шаг 1 из 3' },
  'Add Ensemus to your authenticator app': {
    uz: 'Ensemus’ni autentifikator ilovangizga qóşing',
    ru: 'Добавьте Ensemus в приложение-аутентификатор',
  },
  'In your app, choose “Enter a setup key”, then type this key and choose a time-based code.': {
    uz: 'Ilovada “Sozlaş kalitini kiritiş”ni tanlang, keyin şu kalitni kiriting va vaqtga asoslangan kodni tanlang.',
    ru: 'В приложении выберите «Ввести ключ настройки», затем введите этот ключ и выберите код по времени.',
  },
  'Open in an authenticator app on this device': {
    uz: 'Şu qurilmadagi autentifikator ilovasida oçiş',
    ru: 'Открыть в приложении-аутентификаторе на этом устройстве',
  },
  'Step 2 of 3': { uz: '3 qadamdan 2-si', ru: 'Шаг 2 из 3' },
  'Step 3 of 3': { uz: '3 qadamdan 3-si', ru: 'Шаг 3 из 3' },
  'Confirm the app is ready': {
    uz: 'Ilova tayyorligini tasdiqlang',
    ru: 'Подтвердите, что приложение готово',
  },
  'Enter the code your app shows now. Two-step sign-in stays off until you do.': {
    uz: 'Ilovangiz hozir kórsatayotgan kodni kiriting. Ungaça ikki bosqiçli kiriş yoqilmaydi.',
    ru: 'Введите код, который сейчас показывает приложение. До этого двухэтапный вход остаётся выключенным.',
  },
  'Confirm and turn on': { uz: 'Tasdiqlaş va yoqiş', ru: 'Подтвердить и включить' },
  'Password, if you use one': {
    uz: 'Parol, agar işlatsangiz',
    ru: 'Пароль, если вы им пользуетесь',
  },
  'Any authenticator app that makes time-based codes works. No text messages, and nothing else to sign up for.':
    {
      uz: 'Vaqtga asoslangan kod beradigan istalgan autentifikator ilovasi bóladi. SMS kerak emas va boşqa heç qayerda róyxatdan ótiş şart emas.',
      ru: 'Подойдёт любое приложение-аутентификатор с кодами по времени. Никаких SMS и никаких других регистраций.',
    },
  'Set up authenticator app': {
    uz: 'Autentifikator ilovasini sozlaş',
    ru: 'Настроить приложение-аутентификатор',
  },
  'The new codes replace every unused recovery code you saved before.': {
    uz: 'Yangi kodlar avval saqlagan va işlatilmagan barça tiklaş kodlarining órnini egallaydi.',
    ru: 'Новые коды заменят все неиспользованные коды восстановления, которые вы сохранили раньше.',
  },
  'Replacing codes': { uz: 'Kodlar almaştirilmoqda', ru: 'Коды заменяются' },
  'Replace recovery codes': {
    uz: 'Tiklaş kodlarini almaştiriş',
    ru: 'Заменить коды восстановления',
  },
  Confirming: { uz: 'Tasdiqlanmoqda', ru: 'Подтверждение' },
  'Confirm and continue': { uz: 'Tasdiqlaş va davom etiş', ru: 'Подтвердить и продолжить' },
  'Too many changes. Wait a minute, then try again.': {
    uz: 'Juda kóp ózgartirildi. Bir daqiqa kutib, qayta urining.',
    ru: 'Слишком много изменений. Подождите минуту и попробуйте снова.',
  },
  'We could not save your name. Try again in a few minutes.': {
    uz: 'Ismingizni saqlab bólmadi. Bir neça daqiqadan keyin qayta urining.',
    ru: 'Не удалось сохранить имя. Попробуйте снова через несколько минут.',
  },
  'Past records show your new name too.': {
    uz: 'Oldingi yozuvlarda ham yangi ismingiz kórinadi.',
    ru: 'В прошлых записях тоже будет новое имя.',
  },
  Security: { uz: 'Xavfsizlik', ru: 'Безопасность' },
  'Your name is saved.': { uz: 'Ismingiz saqlandi.', ru: 'Имя сохранено.' },
  'Security settings saved.': {
    uz: 'Xavfsizlik sozlamalari saqlandi.',
    ru: 'Настройки безопасности сохранены.',
  },
  'Two-step sign-in is on.': {
    uz: 'Ikki bosqiçli kiriş yoqilgan.',
    ru: 'Двухэтапный вход включён.',
  },
  'Two-step sign-in is off.': {
    uz: 'Ikki bosqiçli kiriş óçirilgan.',
    ru: 'Двухэтапный вход выключен.',
  },
  'Files shared with your whole company now reach the people listed below.': {
    uz: 'Butun kompaniyaga oçilgan fayllar endi quyidagi odamlarga yetib boradi.',
    ru: 'Файлы, открытые всей компании, теперь доступны людям, указанным ниже.',
  },
  'Files shared with your whole company no longer reach anyone here by themselves.': {
    uz: 'Butun kompaniyaga oçilgan fayllar endi bu yerda óz-ózidan heç kimga yetib bormaydi.',
    ru: 'Файлы, открытые всей компании, больше никому здесь не доступны сами по себе.',
  },
  'Keep your own account safe, and choose when your company asks people to confirm it’s really them.':
    {
      uz: 'Hisobingizni himoyalang va kompaniyangiz odamlardan óz kimligini tasdiqlaşni qaçon sóraşini tanlang.',
      ru: 'Защитите свой аккаунт и выберите, когда компания просит людей подтвердить, что это действительно они.',
    },
  'Your sign-in': { uz: 'Sizning kirişingiz', ru: 'Ваш вход' },
  'Two-step sign-in is on': { uz: 'Ikki bosqiçli kiriş yoqilgan', ru: 'Двухэтапный вход включён' },
  'Two-step sign-in is off': {
    uz: 'Ikki bosqiçli kiriş óçirilgan',
    ru: 'Двухэтапный вход выключен',
  },
  'Signing in asks for a code from your authenticator app, and you have recovery codes for when your phone is not with you.':
    {
      uz: 'Kirişda autentifikator ilovangizdagi kod sóraladi, telefon yoningizda bólmasa, tiklaş kodlaringiz bor.',
      ru: 'При входе нужен код из приложения-аутентификатора, а если телефона нет под рукой, есть коды восстановления.',
    },
  'Add an authenticator app, so signing in needs a code from your phone as well. It also lets you make sensitive changes. It takes about two minutes.':
    {
      uz: 'Autentifikator ilovasini qóşing, şunda kirişda telefoningizdagi kod ham kerak bóladi. U muhim ózgarişlar qilişga ham imkon beradi. Bu taxminan ikki daqiqa oladi.',
      ru: 'Добавьте приложение-аутентификатор, и для входа понадобится ещё и код с телефона. Оно же позволяет делать важные изменения. Это займёт около двух минут.',
    },
  'Manage authenticator app': {
    uz: 'Autentifikator ilovasini boşqariş',
    ru: 'Управлять приложением-аутентификатором',
  },
  'Your details': { uz: 'Ma’lumotlaringiz', ru: 'Ваши данные' },
  'Change your name': { uz: 'Ismingizni ózgartiriş', ru: 'Изменить имя' },
  Change: { uz: 'Ózgartiriş', ru: 'Изменить' },
  'Change your email address': {
    uz: 'Elektron poçta manzilingizni ózgartiriş',
    ru: 'Изменить адрес почты',
  },
  'Change your password': { uz: 'Parolingizni ózgartiriş', ru: 'Изменить пароль' },
  'Let people sign in through your company’s own sign-in service, and let it add and remove people for you.':
    {
      uz: 'Odamlar kompaniyangizning óz kiriş xizmati orqali kirsin va u siz uçun odamlarni qóşib, olib tursin.',
      ru: 'Позвольте людям входить через собственную службу входа вашей компании, а ей — добавлять и убирать людей за вас.',
    },
  'Manage company sign-in': {
    uz: 'Kompaniya orqali kirişni boşqariş',
    ru: 'Управлять входом через компанию',
  },
  'Company confirmation rules': {
    uz: 'Kompaniyaning tasdiqlaş qoidalari',
    ru: 'Правила подтверждения в компании',
  },
  'Sensitive changes always ask for a recent code. {administration} A confirmation lasts {time}.': {
    uz: 'Muhim ózgarişlar doim yaqinda kiritilgan kodni talab qiladi. {administration} Tasdiq {time} amal qiladi.',
    ru: 'Важные изменения всегда требуют недавнего кода. {administration} Подтверждение действует {time}.',
  },
  'Your company also asks when someone manages people, connections and company settings.': {
    uz: 'Kimdir odamlar, ulanişlar va kompaniya sozlamalarini boşqarganda ham kompaniyangiz kod sóraydi.',
    ru: 'Компания спрашивает код и тогда, когда кто-то управляет людьми, подключениями и настройками компании.',
  },
  'Your company does not yet ask when someone manages people, connections and company settings.': {
    uz: 'Kimdir odamlar, ulanişlar va kompaniya sozlamalarini boşqarganda kompaniyangiz hozirça kod sóramaydi.',
    ru: 'Когда кто-то управляет людьми, подключениями и настройками компании, код пока не спрашивается.',
  },
  '{count} minutes': {
    uz: '{count} daqiqa',
    ru: { one: '{count} минуту', few: '{count} минуты', many: '{count} минут' },
  },
  '{count} seconds': {
    uz: '{count} soniya',
    ru: { one: '{count} секунду', few: '{count} секунды', many: '{count} секунд' },
  },
  'Also require a recent code for administration': {
    uz: 'Boşqaruv uçun ham yaqinda kiritilgan kodni talab qiliş',
    ru: 'Требовать недавний код и для администрирования',
  },
  'When someone manages people, connections or company settings.': {
    uz: 'Kimdir odamlar, ulanişlar yoki kompaniya sozlamalarini boşqarganda.',
    ru: 'Когда кто-то управляет людьми, подключениями или настройками компании.',
  },
  'Ask for another code after': {
    uz: 'Şundan keyin yana kod sóraş',
    ru: 'Запрашивать новый код через',
  },
  'Current: {time}': { uz: 'Hozir: {time}', ru: 'Сейчас: {time}' },
  'A shorter time asks for codes more often.': {
    uz: 'Vaqt qisqaroq bólsa, kod tez-tez sóraladi.',
    ru: 'Чем короче время, тем чаще нужен код.',
  },
  'Save security settings': {
    uz: 'Xavfsizlik sozlamalarini saqlaş',
    ru: 'Сохранить настройки безопасности',
  },
  'A company owner can change these rules.': {
    uz: 'Bu qoidalarni kompaniya egasi ózgartira oladi.',
    ru: 'Эти правила может изменить владелец компании.',
  },
  'Who has set up an authenticator app': {
    uz: 'Autentifikator ilovasini kimlar sozlagan',
    ru: 'Кто настроил приложение-аутентификатор',
  },
  'Only whether each person has set one up is shown here. Their keys and recovery codes stay private.':
    {
      uz: 'Bu yerda faqat har bir odam ilova sozlagan-sozlamagani kórinadi. Ularning kalitlari va tiklaş kodlari maxfiy qoladi.',
      ru: 'Здесь видно только, настроил ли человек приложение. Ключи и коды восстановления остаются в тайне.',
    },
  'Active members’ authenticator app status': {
    uz: 'Faol a’zolarning autentifikator ilovasi holati',
    ru: 'Статус приложения-аутентификатора у активных участников',
  },
  Person: { uz: 'Odam', ru: 'Человек' },
  'Set up': { uz: 'Sozlangan', ru: 'Настроено' },
  'Not set up': { uz: 'Sozlanmagan', ru: 'Не настроено' },
  'Confirm it is you': { uz: 'Bu siz ekaningizni tasdiqlang', ru: 'Подтвердите, что это вы' },
  'This change needs a recent code from your authenticator app or a saved recovery code.': {
    uz: 'Bu ózgariş uçun autentifikator ilovangizdagi yangi kod yoki saqlangan tiklaş kodi kerak.',
    ru: 'Для этого изменения нужен свежий код из приложения-аутентификатора или сохранённый код восстановления.',
  },
  'Open your authenticator app and enter the code it shows now. If your phone is not with you, choose Recovery code and use one of the codes you saved.':
    {
      uz: 'Autentifikator ilovangizni oçing va u hozir kórsatayotgan kodni kiriting. Telefon yoningizda bólmasa, Tiklaş kodini tanlang va saqlagan kodlaringizdan birini işlating.',
      ru: 'Откройте приложение-аутентификатор и введите код, который оно сейчас показывает. Если телефона нет под рукой, выберите «Код восстановления» и введите один из сохранённых.',
    },
  'Add an authenticator app before making this change. It takes about two minutes, and then you can come back here.':
    {
      uz: 'Bu ózgarişdan oldin autentifikator ilovasini qóşing. Bu taxminan ikki daqiqa oladi, keyin şu yerga qaytişingiz mumkin.',
      ru: 'Прежде чем делать это изменение, добавьте приложение-аутентификатор. Это займёт около двух минут, а потом можно вернуться сюда.',
    },
  'Your email address': { uz: 'Elektron poçta manzilingiz', ru: 'Ваш адрес почты' },
  'Your password was not right.': { uz: 'Parolingiz notóǵri.', ru: 'Пароль неверный.' },
  'That doesn’t look like an email address.': {
    uz: 'Bu elektron poçta manziliga óxşamaydi.',
    ru: 'Это не похоже на адрес почты.',
  },
  'That is already your email address.': {
    uz: 'Bu allaqaçon sizning elektron poçta manzilingiz.',
    ru: 'Это уже ваш адрес почты.',
  },
  'Too many attempts. Wait a few minutes, then try again.': {
    uz: 'Juda kóp urinildi. Bir neça daqiqa kutib, qayta urining.',
    ru: 'Слишком много попыток. Подождите несколько минут и попробуйте снова.',
  },
  'We could not start the change. Try again in a few minutes.': {
    uz: 'Ózgartirişni boşlab bólmadi. Bir neça daqiqadan keyin qayta urining.',
    ru: 'Не удалось начать смену. Попробуйте снова через несколько минут.',
  },
  'We’ve sent you a new link. Open it to confirm your address.': {
    uz: 'Sizga yangi havola yubordik. Manzilingizni tasdiqlaş uçun uni oçing.',
    ru: 'Мы отправили новую ссылку. Откройте её, чтобы подтвердить адрес.',
  },
  'Check your current inbox. Approve the change there, and we’ll send a last link to the new address. Open that one where you’re signed in.':
    {
      uz: 'Hozirgi poçtangizni tekşiring. Óşa yerda ózgarişni tasdiqlang, biz yangi manzilga oxirgi havolani yuboramiz. Uni hisobingizga kirgan qurilmada oçing.',
      ru: 'Проверьте текущую почту. Подтвердите изменение там, и мы отправим последнюю ссылку на новый адрес. Её откройте там, где вы вошли.',
    },
  'Check the new address’s inbox, and open the link where you’re signed in to finish the change.': {
    uz: 'Yangi manzil poçtasini tekşiring va ózgarişni yakunlaş uçun havolani hisobingizga kirgan qurilmada oçing.',
    ru: 'Проверьте почту нового адреса и откройте ссылку там, где вы вошли, чтобы завершить смену.',
  },
  'Back to security': { uz: 'Xavfsizlikka qaytiş', ru: 'Назад к безопасности' },
  'You sign in with this address, and it is where we send your notifications and password resets.':
    {
      uz: 'Siz şu manzil bilan kirasiz, bildirişnomalar va parolni tiklaş xatlarini ham şu yerga yuboramiz.',
      ru: 'С этим адресом вы входите, и сюда мы отправляем уведомления и письма для сброса пароля.',
    },
  'Not confirmed yet': { uz: 'Hali tasdiqlanmagan', ru: 'Ещё не подтверждён' },
  'Confirm it, and we can tell you by email when something needs you.': {
    uz: 'Uni tasdiqlang, şunda sizga nimadir kerak bólganda elektron poçta orqali xabar bera olamiz.',
    ru: 'Подтвердите его, и мы сможем писать вам, когда от вас что-то нужно.',
  },
  'Nothing changes until you follow the links we email you, first at this address, then at the new one. Then you’re signed out everywhere else, and we tell this address that it changed.':
    {
      uz: 'Biz avval şu manzilga, keyin yangi manzilga yuboradigan havolalarni oçmaguningizça heç narsa ózgarmaydi. Keyin boşqa hamma joydan çiqarilasiz va şu manzilga ózgariş haqida xabar beramiz.',
      ru: 'Ничего не изменится, пока вы не откроете ссылки из писем: сначала на этом адресе, потом на новом. Затем вы выйдете на всех остальных устройствах, а на этот адрес мы сообщим об изменении.',
    },
  'Nothing changes until you follow the links we email you. Then you’re signed out everywhere else, and we tell this address that it changed.':
    {
      uz: 'Biz yuboradigan havolalarni oçmaguningizça heç narsa ózgarmaydi. Keyin boşqa hamma joydan çiqarilasiz va şu manzilga ózgariş haqida xabar beramiz.',
      ru: 'Ничего не изменится, пока вы не откроете ссылки из писем. Затем вы выйдете на всех остальных устройствах, а на этот адрес мы сообщим об изменении.',
    },
  'New email address': { uz: 'Yangi elektron poçta manzili', ru: 'Новый адрес почты' },
  'Your password': { uz: 'Parolingiz', ru: 'Ваш пароль' },
  'We ask again to make sure it’s really you.': {
    uz: 'Bu haqiqatan siz ekaningizga işonç hosil qiliş uçun yana sóraymiz.',
    ru: 'Спрашиваем ещё раз, чтобы убедиться, что это вы.',
  },
  'Email me a link': { uz: 'Menga havola yuboring', ru: 'Прислать мне ссылку' },
  'Changing your address needs email, which isn’t set up here. Ask whoever looks after Ensemus at your company.':
    {
      uz: 'Manzilni ózgartiriş uçun elektron poçta kerak, u esa bu yerda sozlanmagan. Kompaniyangizda Ensemus’ga qaraydigan odamga murojaat qiling.',
      ru: 'Для смены адреса нужна почта, а она здесь не настроена. Обратитесь к тому, кто отвечает за Ensemus в вашей компании.',
    },
  'Your name': { uz: 'Ismingiz', ru: 'Ваше имя' },
  'This is how people see you on work, approvals and messages, in every company you belong to.': {
    uz: 'Siz a’zo bólgan har bir kompaniyada odamlar işlar, tasdiqlaşlar va xabarlarda sizni şunday kóradi.',
    ru: 'Так вас видят в работе, согласованиях и сообщениях во всех компаниях, где вы состоите.',
  },
  'Your current password was not right.': {
    uz: 'Joriy parolingiz notóǵri.',
    ru: 'Текущий пароль неверный.',
  },
  'The two new passwords were not the same. Type them again.': {
    uz: 'Ikkita yangi parol bir xil emas. Ularni qaytadan kiriting.',
    ru: 'Новые пароли не совпали. Введите их ещё раз.',
  },
  'Use a new password of at least 12 characters, and no more than 128.': {
    uz: 'Kamida 12, kópi bilan 128 belgili yangi paroldan foydalaning.',
    ru: 'Новый пароль должен быть от 12 до 128 символов.',
  },
  'Too many attempts. Wait a minute, then try again.': {
    uz: 'Juda kóp urinildi. Bir daqiqa kutib, qayta urining.',
    ru: 'Слишком много попыток. Подождите минуту и попробуйте снова.',
  },
  'We could not change your password. If you sign in through your company, change it there instead.':
    {
      uz: 'Parolingizni ózgartirib bólmadi. Kompaniyangiz orqali kirsangiz, uni óşa yerda ózgartiring.',
      ru: 'Не удалось изменить пароль. Если вы входите через компанию, смените его там.',
    },
  'Your password is the same in every company you belong to. Changing it signs you out everywhere else.':
    {
      uz: 'Parolingiz siz a’zo bólgan har bir kompaniyada bir xil. Uni ózgartirsangiz, boşqa hamma joydan çiqarilasiz.',
      ru: 'Пароль один и тот же во всех ваших компаниях. После смены вы выйдете на всех остальных устройствах.',
    },
  'Your password is changed. You’re still signed in here, and signed out everywhere else.': {
    uz: 'Parolingiz ózgardi. Siz bu yerda qoldingiz, boşqa hamma joydan çiqarildingiz.',
    ru: 'Пароль изменён. Здесь вы остались в системе, а на остальных устройствах вышли.',
  },
  'Current password': { uz: 'Joriy parol', ru: 'Текущий пароль' },
  'Type the new password again': {
    uz: 'Yangi parolni yana bir marta kiriting',
    ru: 'Введите новый пароль ещё раз',
  },
  'Changing your password': { uz: 'Parolingiz ózgartirilmoqda', ru: 'Пароль меняется' },
  'Change password': { uz: 'Parolni ózgartiriş', ru: 'Изменить пароль' },
  'Two-step sign-in asks for a code from your phone as well as your password. It protects your account in every company you belong to.':
    {
      uz: 'Ikki bosqiçli kiriş paroldan taşqari telefoningizdagi kodni ham sóraydi. U siz a’zo bólgan har bir kompaniyada hisobingizni himoya qiladi.',
      ru: 'Двухэтапный вход, кроме пароля, просит код с телефона. Он защищает ваш аккаунт во всех компаниях, где вы состоите.',
    },
  'Recovery codes': { uz: 'Tiklaş kodlari', ru: 'Коды восстановления' },
  'Recovery codes let you sign in when your phone is not with you. If you can’t find yours, replace them with a new set.':
    {
      uz: 'Telefon yoningizda bólmaganda tiklaş kodlari bilan kirasiz. Ularni topa olmasangiz, yangi tóplamga almaştiring.',
      ru: 'Коды восстановления помогают войти, когда телефона нет под рукой. Если не можете их найти, замените их новым набором.',
    },
  'Turn off two-step sign-in': {
    uz: 'Ikki bosqiçli kirişni óçiriş',
    ru: 'Выключить двухэтапный вход',
  },
  'This removes the app and every recovery code. It also clears recent confirmations from all your sessions.':
    {
      uz: 'Bu ilovani va barça tiklaş kodlarini olib taşlaydi. Barça seanslaringizdagi yaqinda berilgan tasdiqlar ham bekor bóladi.',
      ru: 'Это удалит приложение и все коды восстановления, а также сбросит недавние подтверждения во всех ваших сеансах.',
    },
  'Turning off': { uz: 'Óçirilmoqda', ru: 'Выключение' },
  'Set up your app': { uz: 'Ilovangizni sozlang', ru: 'Настройте приложение' },
  'Have an authenticator app on your phone. Any app that makes time-based codes works.': {
    uz: 'Telefoningizda autentifikator ilovasi bólsin. Vaqtga asoslangan kod beradigan istalgan ilova bóladi.',
    ru: 'Понадобится приложение-аутентификатор на телефоне. Подойдёт любое с кодами по времени.',
  },
  'Confirm your password below, and Ensemus shows you a setup key.': {
    uz: 'Quyida parolingizni tasdiqlang, Ensemus sizga sozlaş kalitini kórsatadi.',
    ru: 'Подтвердите пароль ниже, и Ensemus покажет ключ настройки.',
  },
  'Add the key to your app, save your recovery codes, then enter the code your app shows.': {
    uz: 'Kalitni ilovangizga qóşing, tiklaş kodlaringizni saqlang, keyin ilova kórsatgan kodni kiriting.',
    ru: 'Добавьте ключ в приложение, сохраните коды восстановления и введите код, который покажет приложение.',
  },
  'Already saved a setup key?': {
    uz: 'Sozlaş kalitini allaqaçon saqlaganmisiz?',
    ru: 'Уже сохранили ключ настройки?',
  },
  'If you prepared your app during this sign-in, enter its current code to finish. An existing setup key is never silently replaced. If you lost it, ask whoever set up Ensemus for your company to reset it before starting again.':
    {
      uz: 'Ilovangizni şu kirişda tayyorlagan bólsangiz, yakunlaş uçun uning hozirgi kodini kiriting. Mavjud sozlaş kaliti heç qaçon sizga bildirmasdan almaştirilmaydi. Uni yóqotgan bólsangiz, qaytadan boşlaşdan oldin kompaniyangizda Ensemus’ni sozlagan odamdan uni bekor qilişini sórang.',
      ru: 'Если вы подготовили приложение во время этого входа, введите его текущий код, чтобы закончить. Ключ настройки никогда не заменяется незаметно. Если он потерян, попросите того, кто настраивал Ensemus в вашей компании, сбросить его, прежде чем начинать снова.',
    },
  'Finish setup': { uz: 'Sozlaşni yakunlaş', ru: 'Завершить настройку' },
  'Lost both your app and your recovery codes? Whoever set up Ensemus for your company can reset it, after checking it’s you.':
    {
      uz: 'Ilova va tiklaş kodlarining ikkalasini ham yóqotdingizmi? Kompaniyangizda Ensemus’ni sozlagan odam bu siz ekaningizni tekşirib, uni qayta sozlab bera oladi.',
      ru: 'Потеряли и приложение, и коды восстановления? Тот, кто настраивал Ensemus в вашей компании, может сбросить вход, убедившись, что это вы.',
    },
};
