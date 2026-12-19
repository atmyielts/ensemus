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
    uz: 'Juda kóp urinildi. Biroz kutib, yangi kodni kiriting.',
    ru: 'Слишком много попыток. Подождите немного и введите новый код.',
  },
  'An authenticator setup is already waiting. Finish with the key you saved. If you lost that key, ask whoever set up Ensemus for your company to reset it before starting again.':
    {
      uz: 'Autentifikator ilovasini sozlaş allaqaçon boşlangan. Uni saqlab qóygan kalitingiz bilan yakunlang. Kalitni yóqotgan bólsangiz, qaytadan boşlaşdan oldin kompaniyangizda Ensemus’ni sozlagan mutaxassisdan uni bekor qilib berişni sórang.',
      ru: 'Настройка приложения-аутентификатора уже начата. Завершите её с ключом, который вы сохранили. Если ключ потерян, попросите специалиста, который настраивал Ensemus в вашей компании, сбросить его, и только потом начинайте заново.',
    },
  'Your authenticator app is already set up. Reload this page to manage it.': {
    uz: 'Autentifikator ilovasi allaqaçon sozlangan. Uni boşqariş uçun sahifani yangilang.',
    ru: 'Приложение-аутентификатор уже настроено. Обновите страницу, чтобы управлять им.',
  },
  'Set up an authenticator app first.': {
    uz: 'Avval autentifikator ilovasini sozlang.',
    ru: 'Сначала настройте приложение-аутентификатор.',
  },
  'Sign in again, then restart setup. If you sign in through your company, sign in there again first. If that still does not work, ask whoever set up Ensemus for your company.':
    {
      uz: 'Hisobingizga qaytadan kiring, keyin sozlaşni boşidan boşlang. Korporativ hisob orqali kirsangiz, avval óşa yerda qaytadan kiring. Baribir bólmasa, kompaniyangizda Ensemus’ni sozlagan mutaxassisga murojaat qiling.',
      ru: 'Войдите ещё раз и начните настройку заново. Если вы пользуетесь корпоративным входом, сначала заново войдите через него. Если не поможет, обратитесь к специалисту, который настраивал Ensemus в вашей компании.',
    },
  'We could not check that just now. Try again with a new code.': {
    uz: 'Hozir kodni tekşirib bólmadi. Yangi kod bilan qayta urining.',
    ru: 'Сейчас проверить код не удалось. Попробуйте ещё раз с новым кодом.',
  },
  'Those details could not be used. Check them, or wait for the next app code.': {
    uz: 'Kiritilgan ma’lumotlar mos kelmadi. Ularni tekşiring yoki ilovada keyingi kod çiqişini kuting.',
    ru: 'Введённые данные не подошли. Проверьте их или дождитесь следующего кода в приложении.',
  },
  'Files shared with your whole company': {
    uz: 'Butun kompaniyaga oçiq fayllar',
    ru: 'Файлы, открытые для всей компании',
  },
  On: { uz: 'Yoqilgan', ru: 'Включено' },
  Off: { uz: 'Óçirilgan', ru: 'Отключено' },
  'In Google Drive or Microsoft 365, a file can be shared with everyone at your company’s web address. {detail} Only files marked Public or Internal are included, never Confidential or Restricted ones, and never files open to anyone with a link.':
    {
      uz: 'Google Drive va Microsoft 365’da faylni poçtasi kompaniya domenida bólgan barça xodimlarga oçiş mumkin. {detail} Bu faqat “Oçiq” yoki “Içki” deb belgilangan fayllarga tegişli. “Maxfiy” va “Qat’iy maxfiy” fayllar, şuningdek havolasi bor har kimga oçiq fayllar bunga heç qaçon kirmaydi.',
      ru: 'В Google Drive и Microsoft 365 файл можно открыть всем, у кого почта на домене компании. {detail} Это касается только файлов с пометкой «Открыто» или «Для сотрудников». Файлы с пометкой «Конфиденциально» или «Строго конфиденциально», а также открытые всем по ссылке сюда никогда не входят.',
    },
  'Here, such a file can be found and read by the people below.': {
    uz: 'Ensemus’da bunday fayllarni quyidagi xodimlar topişi va óqişi mumkin.',
    ru: 'В Ensemus такой файл могут найти и прочитать сотрудники из списка ниже.',
  },
  'Here, such a file reaches nobody by itself until you turn this on.': {
    uz: 'Siz bu imkoniyatni yoqmaguningizça, Ensemus’da bunday fayllar óz-ózidan heç kimga oçilmaydi.',
    ru: 'В Ensemus такие файлы сами по себе никому не открываются, пока вы не включите эту возможность.',
  },
  'Confirm your company’s web address first': {
    uz: 'Avval kompaniya domenini tasdiqlang',
    ru: 'Сначала подтвердите домен компании',
  },
  'Set up company sign-in': { uz: 'Korporativ kirişni sozlaş', ru: 'Настроить корпоративный вход' },
  'This is on, but it reaches nobody.': {
    uz: 'Imkoniyat yoqilgan, lekin hozirça fayllar heç kimga oçilmaydi.',
    ru: 'Возможность включена, но пока файлы никому не открываются.',
  },
  'Ensemus needs to know which email addresses belong to your company. That is confirmed as part of company sign-in.':
    {
      uz: 'Ensemus qaysi elektron poçta manzillari kompaniyangizga tegişli ekanini bilişi kerak. Bu korporativ kirişni sozlaşda tasdiqlanadi.',
      ru: 'Ensemus нужно знать, какие адреса почты принадлежат вашей компании. Это подтверждается при настройке корпоративного входа.',
    },
  'Who can read these files': {
    uz: 'Bu fayllarni óqiy oladiganlar',
    ru: 'Кто может читать эти файлы',
  },
  'Who would be able to read these files': {
    uz: 'Yoqilsa, bu fayllarni óqiy oladiganlar',
    ru: 'Кто сможет читать эти файлы после включения',
  },
  'Everyone here with a confirmed email address at {addresses}. Anyone who joins later with such an address is included too.':
    {
      uz: 'Elektron poçta manzili tasdiqlangan va {addresses} bilan tugaydigan barça xodimlar. Keyinroq şunday manzil bilan qóşilganlar ham kiradi.',
      ru: 'Все сотрудники организации с подтверждённым адресом {addresses}. Сюда войдут и те, кто присоединится позже с таким адресом.',
    },
  'Nobody here has a confirmed address there yet.': {
    uz: 'Hozirça taşkilotda bunday tasdiqlangan manzilga ega xodim yóq.',
    ru: 'Пока ни у кого в организации нет такого подтверждённого адреса.',
  },
  'Turn this off': { uz: 'Imkoniyatni óçirib qóyiş', ru: 'Отключить эту возможность' },
  'Turn this on': { uz: 'Imkoniyatni yoqiş', ru: 'Включить эту возможность' },
  'Turn off files shared with your whole company': {
    uz: 'Butun kompaniyaga oçiq fayllarni Ensemus’da óqiş imkoniyatini óçirib qóyiş',
    ru: 'Отключить доступ к файлам, открытым для всей компании',
  },
  'Turn on files shared with your whole company': {
    uz: 'Butun kompaniyaga oçiq fayllarni Ensemus’da óqiş imkoniyatini yoqiş',
    ru: 'Включить доступ к файлам, открытым для всей компании',
  },
  'I understand these files stop being readable here for anyone who was not given them in another way.':
    {
      uz: 'Tuşunaman: boşqa yól bilan ruxsat berilmagan xodimlar bu fayllarni endi Ensemus’da óqiy olmaydi.',
      ru: 'Я понимаю, что эти файлы больше не смогут читать в Ensemus те, кому они не открыты другим способом.',
    },
  'I understand that {count} with an address at {addresses}, and anyone who joins with one later, will be able to read these files here.':
    {
      uz: 'Tuşunaman: bu fayllarni Ensemus’da manzili {addresses} bilan tugaydigan xodimlar (hozir {count}) va keyinroq şunday manzil bilan qóşilganlar óqiy oladi.',
      ru: 'Я понимаю, что эти файлы в Ensemus смогут читать сотрудники с адресом {addresses} (сейчас: {count}) и все, кто присоединится с таким адресом позже.',
    },
  'Turn off': { uz: 'Óçirib qóyiş', ru: 'Отключить' },
  'Turn on': { uz: 'Yoqiş', ru: 'Включить' },
  'Save your recovery codes': {
    uz: 'Tiklaş kodlaringizni saqlang',
    ru: 'Сохраните коды восстановления',
  },
  'If your phone is ever lost, a recovery code lets you sign in. Keep these somewhere private, away from this device. Each code works once, and they will not be shown again.':
    {
      uz: 'Telefoningizni yóqotsangiz, hisobga tiklaş kodi bilan kirasiz. Kodlarni bu qurilmadan alohida, boşqalar kórmaydigan joyda saqlang. Har bir kod bir marta işlaydi, kodlar qayta kórsatilmaydi.',
      ru: 'Если вы потеряете телефон, войти поможет код восстановления. Храните коды в надёжном месте, отдельно от этого устройства. Каждый код действует один раз, и больше мы их не покажем.',
    },
  'Step 1 of 3': { uz: '1-qadam, jami 3 ta', ru: 'Шаг 1 из 3' },
  'Add Ensemus to your authenticator app': {
    uz: 'Ensemus’ni autentifikator ilovasiga qóşing',
    ru: 'Добавьте Ensemus в приложение-аутентификатор',
  },
  'In your app, choose “Enter a setup key”, then type this key and choose a time-based code.': {
    uz: 'Ilovada “Sozlaş kalitini kiritiş” bandini tanlang, quyidagi kalitni kiriting va kalit turi sifatida “Vaqt asosida” variantini belgilang.',
    ru: 'В приложении выберите «Ввести ключ настройки», введите этот ключ и укажите тип ключа «По времени».',
  },
  'Open in an authenticator app on this device': {
    uz: 'Şu qurilmadagi autentifikator ilovasida oçiş',
    ru: 'Открыть в приложении-аутентификаторе на этом устройстве',
  },
  'Step 2 of 3': { uz: '2-qadam, jami 3 ta', ru: 'Шаг 2 из 3' },
  'Step 3 of 3': { uz: '3-qadam, jami 3 ta', ru: 'Шаг 3 из 3' },
  'Confirm the app is ready': {
    uz: 'Ilova işlayotganini tasdiqlang',
    ru: 'Подтвердите, что приложение работает',
  },
  'Enter the code your app shows now. Two-step sign-in stays off until you do.': {
    uz: 'Ilova hozir kórsatayotgan kodni kiriting. Şundan keyingina ikki bosqiçli kiriş yoqiladi.',
    ru: 'Введите код, который сейчас показывает приложение. Только после этого двухэтапный вход включится.',
  },
  'Confirm and turn on': { uz: 'Tasdiqlaş va yoqiş', ru: 'Подтвердить и включить' },
  'Password, if you use one': { uz: 'Parol (agar bólsa)', ru: 'Пароль (если он у вас есть)' },
  'Any authenticator app that makes time-based codes works. No text messages, and nothing else to sign up for.':
    {
      uz: 'Vaqt bóyiça yangilanadigan kod beradigan istalgan autentifikator ilovasi tóǵri keladi. SMS kerak emas, boşqa joyda róyxatdan ótiş ham şart emas.',
      ru: 'Подойдёт любое приложение-аутентификатор с кодами, которые меняются по времени. SMS не нужны, регистрироваться где-то ещё не придётся.',
    },
  'Set up authenticator app': {
    uz: 'Autentifikator ilovasini sozlaş',
    ru: 'Настроить приложение-аутентификатор',
  },
  'The new codes replace every unused recovery code you saved before.': {
    uz: 'Yangi kodlar berilgaç, ilgari saqlagan va hali işlatilmagan barça tiklaş kodlari bekor bóladi.',
    ru: 'После получения новых кодов все ранее сохранённые неиспользованные коды восстановления перестанут действовать.',
  },
  'Replacing codes': { uz: 'Kodlar yangilanmoqda', ru: 'Коды обновляются' },
  'Replace recovery codes': {
    uz: 'Tiklaş kodlarini yangilaş',
    ru: 'Получить новые коды восстановления',
  },
  Confirming: { uz: 'Tasdiqlanmoqda', ru: 'Подтверждается' },
  'Confirm and continue': { uz: 'Tasdiqlaş va davom etiş', ru: 'Подтвердить и продолжить' },
  'Too many changes. Wait a minute, then try again.': {
    uz: 'Ism juda kóp marta ózgartirildi. Bir daqiqa kutib, qayta urining.',
    ru: 'Слишком много изменений подряд. Подождите минуту и попробуйте ещё раз.',
  },
  'We could not save your name. Try again in a few minutes.': {
    uz: 'Ismni saqlab bólmadi. Bir neça daqiqadan keyin qayta urining.',
    ru: 'Не удалось сохранить имя. Попробуйте ещё раз через несколько минут.',
  },
  'Past records show your new name too.': {
    uz: 'Yangi ism avvalgi yozuvlarda ham kórinadi.',
    ru: 'Новое имя будет видно и в прежних записях.',
  },
  Security: { uz: 'Xavfsizlik', ru: 'Безопасность' },
  'Your name is saved.': { uz: 'Ism saqlandi.', ru: 'Имя сохранено.' },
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
    ru: 'Двухэтапный вход отключён.',
  },
  'Files shared with your whole company now reach the people listed below.': {
    uz: 'Butun kompaniyaga oçiq fayllarni endi quyida kórsatilgan xodimlar óqiy oladi.',
    ru: 'Файлы, открытые для всей компании, теперь могут читать сотрудники из списка ниже.',
  },
  'Files shared with your whole company no longer reach anyone here by themselves.': {
    uz: 'Butun kompaniyaga oçiq fayllar endi Ensemus’da óz-ózidan heç kimga oçilmaydi.',
    ru: 'Файлы, открытые для всей компании, больше не открываются в Ensemus автоматически.',
  },
  'Keep your own account safe, and choose when your company asks people to confirm it’s really them.':
    {
      uz: 'Óz hisobingizni himoyalang va kompaniya xodimlardan qaçon şaxsini tasdiqlaşni sóraşini belgilang.',
      ru: 'Защитите свой аккаунт и укажите, когда сотрудники компании должны подтверждать, что это действительно они.',
    },
  'Your sign-in': { uz: 'Hisobga kiriş', ru: 'Вход в аккаунт' },
  'Two-step sign-in is on': { uz: 'Ikki bosqiçli kiriş yoqilgan', ru: 'Двухэтапный вход включён' },
  'Two-step sign-in is off': {
    uz: 'Ikki bosqiçli kiriş óçirilgan',
    ru: 'Двухэтапный вход отключён',
  },
  'Signing in asks for a code from your authenticator app, and you have recovery codes for when your phone is not with you.':
    {
      uz: 'Hisobga kirişda autentifikator ilovasidagi kod sóraladi. Telefon yoningizda bólmasa, tiklaş kodlaridan foydalanasiz.',
      ru: 'При входе нужно ввести код из приложения-аутентификатора. Если телефона нет под рукой, помогут коды восстановления.',
    },
  'Add an authenticator app, so signing in needs a code from your phone as well. It also lets you make sensitive changes. It takes about two minutes.':
    {
      uz: 'Autentifikator ilovasini qóşing, şunda hisobga kirişda telefondagi kod ham sóraladi. Muhim ózgarişlar kiritiş uçun ham şu ilova kerak. Sozlaş taxminan ikki daqiqa oladi.',
      ru: 'Добавьте приложение-аутентификатор: тогда для входа понадобится ещё и код с телефона. Оно нужно и для того, чтобы вносить важные изменения. Настройка займёт около двух минут.',
    },
  'Manage authenticator app': {
    uz: 'Autentifikator ilovasini boşqariş',
    ru: 'Управление приложением-аутентификатором',
  },
  'Your details': { uz: 'Şaxsiy ma’lumotlar', ru: 'Личные данные' },
  'Change your name': { uz: 'Ismni ózgartiriş', ru: 'Изменить имя' },
  Change: { uz: 'Ózgartiriş', ru: 'Изменить' },
  'Change your email address': {
    uz: 'Elektron poçta manzilini almaştiriş',
    ru: 'Изменить адрес почты',
  },
  'Change your password': { uz: 'Parolni ózgartiriş', ru: 'Изменить пароль' },
  'Let people sign in through your company’s own sign-in service, and let it add and remove people for you.':
    {
      uz: 'Xodimlar kompaniyangizning óz kiriş tizimi orqali kiradi. Bu tizim xodimlarni avtomatik qóşişi va çiqarişi ham mumkin.',
      ru: 'Сотрудники смогут входить через систему входа вашей компании, а она — автоматически добавлять и удалять сотрудников.',
    },
  'Manage company sign-in': {
    uz: 'Korporativ kirişni boşqariş',
    ru: 'Управление корпоративным входом',
  },
  'Company confirmation rules': {
    uz: 'Kompaniyada kod sóraş qoidalari',
    ru: 'Правила запроса кода в компании',
  },
  'Sensitive changes always ask for a recent code. {administration} A confirmation lasts {time}.': {
    uz: 'Muhim ózgarişlarni har doim yaqinda kiritilgan kod bilan tasdiqlaş kerak. {administration} Kiritilgan kodning amal qiliş muddati: {time}.',
    ru: 'Важные изменения всегда нужно подтверждать недавно введённым кодом. {administration} Срок действия введённого кода: {time}.',
  },
  'Your company also asks when someone manages people, connections and company settings.': {
    uz: 'Kompaniyangizda xodimlar, ulanişlar va kompaniya sozlamalarini boşqarişda ham kod sóraladi.',
    ru: 'В вашей компании код запрашивается и при управлении сотрудниками, подключениями и настройками компании.',
  },
  'Your company does not yet ask when someone manages people, connections and company settings.': {
    uz: 'Xodimlar, ulanişlar va kompaniya sozlamalarini boşqarişda hozirça kod sóralmaydi.',
    ru: 'При управлении сотрудниками, подключениями и настройками компании код пока не запрашивается.',
  },
  '{count} minutes': {
    uz: '{count} daqiqa',
    ru: { one: '{count} минута', few: '{count} минуты', many: '{count} минут' },
  },
  '{count} seconds': {
    uz: '{count} soniya',
    ru: { one: '{count} секунда', few: '{count} секунды', many: '{count} секунд' },
  },
  'Also require a recent code for administration': {
    uz: 'Boşqaruv işlarida ham yaqinda kiritilgan kodni talab qiliş',
    ru: 'Требовать недавно введённый код и для административных действий',
  },
  'When someone manages people, connections or company settings.': {
    uz: 'Xodimlar, ulanişlar yoki kompaniya sozlamalarini boşqarişda.',
    ru: 'При управлении сотрудниками, подключениями или настройками компании.',
  },
  'Ask for another code after': {
    uz: 'Kiritilgan kodning amal qiliş muddati',
    ru: 'Срок действия введённого кода',
  },
  'Current: {time}': { uz: 'Hozir: {time}', ru: 'Сейчас: {time}' },
  'A shorter time asks for codes more often.': {
    uz: 'Muddat qança qisqa bólsa, kod şunça tez-tez sóraladi.',
    ru: 'Чем короче срок, тем чаще придётся вводить код.',
  },
  'Save security settings': {
    uz: 'Xavfsizlik sozlamalarini saqlaş',
    ru: 'Сохранить настройки безопасности',
  },
  'A company owner can change these rules.': {
    uz: 'Bu qoidalarni taşkilot egasi ózgartira oladi.',
    ru: 'Изменить эти правила может владелец организации.',
  },
  'Who has set up an authenticator app': {
    uz: 'Kimlar autentifikator ilovasini sozlagan',
    ru: 'Кто настроил приложение-аутентификатор',
  },
  'Only whether each person has set one up is shown here. Their keys and recovery codes stay private.':
    {
      uz: 'Bu yerda faqat xodim ilovani sozlagani yoki sozlamagani kórinadi. Uning kaliti va tiklaş kodlari kórsatilmaydi.',
      ru: 'Здесь видно только, настроил ли сотрудник приложение. Его ключ и коды восстановления не показываются.',
    },
  'Active members’ authenticator app status': {
    uz: 'Faol xodimlarda autentifikator ilovasi sozlangan-sozlanmagani',
    ru: 'Настроено ли приложение-аутентификатор у активных сотрудников',
  },
  Person: { uz: 'Xodim', ru: 'Сотрудник' },
  'Set up': { uz: 'Sozlangan', ru: 'Настроено' },
  'Not set up': { uz: 'Sozlanmagan', ru: 'Не настроено' },
  'Confirm it is you': { uz: 'Şaxsingizni tasdiqlang', ru: 'Подтвердите, что это вы' },
  'This change needs a recent code from your authenticator app or a saved recovery code.': {
    uz: 'Bu ózgariş uçun autentifikator ilovasidagi yangi kod yoki saqlab qóyilgan tiklaş kodi kerak.',
    ru: 'Для этого изменения нужен новый код из приложения-аутентификатора или сохранённый код восстановления.',
  },
  'Open your authenticator app and enter the code it shows now. If your phone is not with you, choose Recovery code and use one of the codes you saved.':
    {
      uz: 'Autentifikator ilovasini oçing va u hozir kórsatayotgan kodni kiriting. Telefon yoningizda bólmasa, “Tiklaş kodi” variantini tanlang va saqlab qóygan kodlaringizdan birini kiriting.',
      ru: 'Откройте приложение-аутентификатор и введите код, который оно сейчас показывает. Если телефона нет под рукой, выберите «Код восстановления» и введите один из сохранённых кодов.',
    },
  'Add an authenticator app before making this change. It takes about two minutes, and then you can come back here.':
    {
      uz: 'Bu ózgarişni kiritiş uçun avval autentifikator ilovasini qóşing. Bu taxminan ikki daqiqa oladi, keyin şu yerga qaytişingiz mumkin.',
      ru: 'Чтобы внести это изменение, сначала добавьте приложение-аутентификатор. Это займёт около двух минут, после чего вы сможете сюда вернуться.',
    },
  'Your email address': { uz: 'Elektron poçta manzilingiz', ru: 'Ваш адрес почты' },
  'Your password was not right.': { uz: 'Parol notóǵri.', ru: 'Неверный пароль.' },
  'That doesn’t look like an email address.': {
    uz: 'Elektron poçta manzilini tóǵri kiriting.',
    ru: 'Введите правильный адрес электронной почты.',
  },
  'That is already your email address.': {
    uz: 'Siz allaqaçon şu manzildan foydalanasiz.',
    ru: 'Вы уже используете этот адрес.',
  },
  'Too many attempts. Wait a few minutes, then try again.': {
    uz: 'Juda kóp urinildi. Bir neça daqiqa kutib, qayta urining.',
    ru: 'Слишком много попыток. Подождите несколько минут и попробуйте ещё раз.',
  },
  'We could not start the change. Try again in a few minutes.': {
    uz: 'Manzilni almaştirişni boşlab bólmadi. Bir neça daqiqadan keyin qayta urining.',
    ru: 'Не удалось начать смену адреса. Попробуйте ещё раз через несколько минут.',
  },
  'We’ve sent you a new link. Open it to confirm your address.': {
    uz: 'Sizga yangi havola yubordik. Manzilni tasdiqlaş uçun uni oçing.',
    ru: 'Мы отправили вам новую ссылку. Откройте её, чтобы подтвердить адрес.',
  },
  'Check your current inbox. Approve the change there, and we’ll send a last link to the new address. Open that one where you’re signed in.':
    {
      uz: 'Hozirgi poçtangizni tekşiring va xatdagi havola orqali almaştirişni tasdiqlang. Keyin yangi manzilga oxirgi havolani yuboramiz. Uni hisobingizga kirilgan brauzerda oçing.',
      ru: 'Проверьте текущую почту и подтвердите смену адреса по ссылке из письма. После этого мы отправим последнюю ссылку на новый адрес. Откройте её в браузере, где вы вошли в аккаунт.',
    },
  'Check the new address’s inbox, and open the link where you’re signed in to finish the change.': {
    uz: 'Yangi manzildagi poçtangizni tekşiring. Almaştirişni yakunlaş uçun xatdagi havolani hisobingizga kirilgan brauzerda oçing.',
    ru: 'Проверьте почту на новом адресе. Чтобы завершить смену, откройте ссылку из письма в браузере, где вы вошли в аккаунт.',
  },
  'Back to security': {
    uz: '“Xavfsizlik” sahifasiga qaytiş',
    ru: 'Назад к разделу «Безопасность»',
  },
  'You sign in with this address, and it is where we send your notifications and password resets.':
    {
      uz: 'Hisobingizga şu manzil bilan kirasiz. Bildirişnomalar va parolni tiklaş xatlari ham şu manzilga keladi.',
      ru: 'С этим адресом вы входите в аккаунт. На него же приходят уведомления и письма для восстановления пароля.',
    },
  'Not confirmed yet': { uz: 'Hali tasdiqlanmagan', ru: 'Ещё не подтверждено' },
  'Confirm it, and we can tell you by email when something needs you.': {
    uz: 'Manzilni tasdiqlasangiz, iştirokingiz kerak bólganda sizga xat yubora olamiz.',
    ru: 'Подтвердите адрес, и мы сможем писать вам, когда потребуется ваше участие.',
  },
  'Nothing changes until you follow the links we email you, first at this address, then at the new one. Then you’re signed out everywhere else, and we tell this address that it changed.':
    {
      uz: 'Avval hozirgi, keyin yangi manzilga havola yuboramiz. Ikkala havolani oçmaguningizça heç narsa ózgarmaydi. Manzil almaşgaç, boşqa barça qurilmalarda hisobingizdan çiqiladi, hozirgi manzilga esa bu haqda xabar yuboramiz.',
      ru: 'Мы пришлём ссылки: сначала на текущий адрес, затем на новый. Пока вы не откроете обе, ничего не изменится. После смены сеансы на всех остальных устройствах завершатся, а на прежний адрес придёт уведомление.',
    },
  'Nothing changes until you follow the links we email you. Then you’re signed out everywhere else, and we tell this address that it changed.':
    {
      uz: 'Xatdagi havolalarni oçmaguningizça heç narsa ózgarmaydi. Manzil almaşgaç, boşqa barça qurilmalarda hisobingizdan çiqiladi, hozirgi manzilga esa bu haqda xabar yuboramiz.',
      ru: 'Пока вы не откроете ссылки из писем, ничего не изменится. После смены сеансы на всех остальных устройствах завершатся, а на прежний адрес придёт уведомление.',
    },
  'New email address': { uz: 'Yangi elektron poçta manzili', ru: 'Новый адрес почты' },
  'Your password': { uz: 'Parolingiz', ru: 'Ваш пароль' },
  'We ask again to make sure it’s really you.': {
    uz: 'Bu siz ekaningizga işonç hosil qiliş uçun parolni yana sóraymiz.',
    ru: 'Спрашиваем ещё раз, чтобы убедиться, что это вы.',
  },
  'Email me a link': { uz: 'Havolani poçtaga yuboriş', ru: 'Прислать ссылку на почту' },
  'Changing your address needs email, which isn’t set up here. Ask whoever looks after Ensemus at your company.':
    {
      uz: 'Manzilni almaştiriş uçun xat yuboriş kerak, bu yerda esa xat yuboriş sozlanmagan. Kompaniyangizda Ensemus’ni boşqaradigan mutaxassisga murojaat qiling.',
      ru: 'Чтобы сменить адрес, нужна отправка писем, а здесь она не настроена. Обратитесь к специалисту, который обслуживает Ensemus в вашей компании.',
    },
  'Your name': { uz: 'Ismingiz', ru: 'Ваше имя' },
  'This is how people see you on work, approvals and messages, in every company you belong to.': {
    uz: 'Barça kompaniyalaringizda hamkasblar sizni vazifalar, tasdiqlaşlar va xabarlarda şu ism bilan kóradi.',
    ru: 'Под этим именем вас видят в задачах, согласованиях и сообщениях во всех ваших компаниях.',
  },
  'Your current password was not right.': {
    uz: 'Joriy parol notóǵri.',
    ru: 'Текущий пароль введён неверно.',
  },
  'The two new passwords were not the same. Type them again.': {
    uz: 'Yangi parollar bir-biriga mos kelmadi. Ularni qaytadan kiriting.',
    ru: 'Новые пароли не совпадают. Введите их ещё раз.',
  },
  'Use a new password of at least 12 characters, and no more than 128.': {
    uz: 'Yangi parol 12 tadan 128 tagaça belgidan iborat bólişi kerak.',
    ru: 'Новый пароль должен содержать от 12 до 128 символов.',
  },
  'Too many attempts. Wait a minute, then try again.': {
    uz: 'Juda kóp urinildi. Bir daqiqa kutib, qayta urining.',
    ru: 'Слишком много попыток. Подождите минуту и попробуйте ещё раз.',
  },
  'We could not change your password. If you sign in through your company, change it there instead.':
    {
      uz: 'Parolni ózgartirib bólmadi. Korporativ hisob orqali kirsangiz, parolni kompaniyangiz tizimida ózgartiring.',
      ru: 'Не удалось изменить пароль. Если вы входите через корпоративный аккаунт, смените пароль в системе вашей компании.',
    },
  'Your password is the same in every company you belong to. Changing it signs you out everywhere else.':
    {
      uz: 'Barça kompaniyalaringizga bitta parol bilan kirasiz. Uni ózgartirsangiz, boşqa barça qurilmalarda hisobingizdan çiqiladi.',
      ru: 'Пароль один для всех ваших компаний. После его смены сеансы на всех остальных устройствах завершатся.',
    },
  'Your password is changed. You’re still signed in here, and signed out everywhere else.': {
    uz: 'Parol ózgartirildi. Bu yerda işni davom ettirişingiz mumkin, boşqa barça qurilmalarda hisobingizdan çiqildi.',
    ru: 'Пароль изменён. Здесь вы можете продолжать работу, а на всех остальных устройствах сеансы завершены.',
  },
  'Current password': { uz: 'Joriy parol', ru: 'Текущий пароль' },
  'Type the new password again': { uz: 'Yangi parolni takrorlang', ru: 'Повторите новый пароль' },
  'Changing your password': { uz: 'Parol ózgartirilmoqda', ru: 'Пароль меняется' },
  'Change password': { uz: 'Parolni ózgartiriş', ru: 'Изменить пароль' },
  'Two-step sign-in asks for a code from your phone as well as your password. It protects your account in every company you belong to.':
    {
      uz: 'Ikki bosqiçli kirişda paroldan taşqari telefondagi kod ham sóraladi. U hisobingizni barça kompaniyalaringizda himoya qiladi.',
      ru: 'При двухэтапном входе, кроме пароля, нужен код с телефона. Так ваш аккаунт защищён во всех ваших компаниях.',
    },
  'Recovery codes': { uz: 'Tiklaş kodlari', ru: 'Коды восстановления' },
  'Recovery codes let you sign in when your phone is not with you. If you can’t find yours, replace them with a new set.':
    {
      uz: 'Telefon yoningizda bólmasa, hisobga tiklaş kodi bilan kirasiz. Kodlaringizni topa olmasangiz, yangilarini oling.',
      ru: 'Коды восстановления помогут войти, если телефона нет под рукой. Если не можете найти свои коды, получите новые.',
    },
  'Turn off two-step sign-in': {
    uz: 'Ikki bosqiçli kirişni óçirib qóyiş',
    ru: 'Отключить двухэтапный вход',
  },
  'This removes the app and every recovery code. It also clears recent confirmations from all your sessions.':
    {
      uz: 'Ilova hisobingizdan uziladi, barça tiklaş kodlari bekor bóladi. Barça qurilmalarda yaqinda kiritilgan kodlar ham óz kuçini yóqotadi.',
      ru: 'Приложение будет отвязано от аккаунта, а все коды восстановления перестанут действовать. Недавние подтверждения кодом на всех ваших устройствах тоже сбросятся.',
    },
  'Turning off': { uz: 'Óçirib qóyilmoqda', ru: 'Отключается' },
  'Set up your app': { uz: 'Ilovani sozlaş', ru: 'Настройка приложения' },
  'Have an authenticator app on your phone. Any app that makes time-based codes works.': {
    uz: 'Telefoningizga autentifikator ilovasini órnating. Vaqt bóyiça yangilanadigan kod beradigan istalgan ilova tóǵri keladi.',
    ru: 'Установите на телефон приложение-аутентификатор. Подойдёт любое с кодами, которые меняются по времени.',
  },
  'Confirm your password below, and Ensemus shows you a setup key.': {
    uz: 'Quyida parolingizni tasdiqlang, şundan keyin Ensemus sozlaş kalitini kórsatadi.',
    ru: 'Подтвердите пароль ниже, и Ensemus покажет ключ настройки.',
  },
  'Add the key to your app, save your recovery codes, then enter the code your app shows.': {
    uz: 'Kalitni ilovaga qóşing, tiklaş kodlarini saqlab qóying, keyin ilova kórsatgan kodni kiriting.',
    ru: 'Добавьте ключ в приложение, сохраните коды восстановления, затем введите код из приложения.',
  },
  'Already saved a setup key?': {
    uz: 'Sozlaş kalitini allaqaçon saqlab qóyganmisiz?',
    ru: 'Вы уже сохранили ключ настройки?',
  },
  'If you prepared your app during this sign-in, enter its current code to finish. An existing setup key is never silently replaced. If you lost it, ask whoever set up Ensemus for your company to reset it before starting again.':
    {
      uz: 'Ilovani hisobga şu safar kirganingizda sozlagan bólsangiz, yakunlaş uçun uning hozirgi kodini kiriting. Mavjud sozlaş kaliti sizga bildirilmasdan heç qaçon almaştirilmaydi. Kalitni yóqotgan bólsangiz, qaytadan boşlaşdan oldin kompaniyangizda Ensemus’ni sozlagan mutaxassisdan uni bekor qilib berişni sórang.',
      ru: 'Если вы подготовили приложение после последнего входа в аккаунт, введите его текущий код, чтобы завершить настройку. Существующий ключ никогда не заменяется без вашего ведома. Если ключ потерян, попросите специалиста, который настраивал Ensemus в вашей компании, сбросить его, и только потом начинайте заново.',
    },
  'Finish setup': { uz: 'Sozlaşni yakunlaş', ru: 'Завершить настройку' },
  'Lost both your app and your recovery codes? Whoever set up Ensemus for your company can reset it, after checking it’s you.':
    {
      uz: 'Ilovani ham, tiklaş kodlarini ham yóqotdingizmi? Kompaniyangizda Ensemus’ni sozlagan mutaxassis bu siz ekaningizga işonç hosil qilgaç, ikki bosqiçli kirişni bekor qilib berişi mumkin.',
      ru: 'Потеряли и приложение, и коды восстановления? Специалист, который настраивал Ensemus в вашей компании, убедится, что это вы, и сможет сбросить двухэтапный вход.',
    },
  'Type a name of up to 100 characters, with at least one letter or number.': {
    uz: 'Ismni kiriting: kópi bilan 100 belgi, kamida bitta harf yoki raqam bólsin.',
    ru: 'Введите имя: не больше 100 символов и хотя бы одна буква или цифра.',
  },
  'person:Save name': { uz: 'Ismni saqlaş', ru: 'Сохранить имя' },
};
