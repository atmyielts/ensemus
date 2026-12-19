// Signing in, signing up, confirming an address, choosing a password and accepting an invitation.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const SIGN_IN: Phrases = {
  'Your organizations': { uz: 'Taşkilotlaringiz', ru: 'Ваши организации' },
  'AI assistants that work beside your people': {
    uz: 'Odamlaringiz bilan yonma-yon işlaydigan AI yordamçilar',
    ru: 'ИИ-ассистенты, которые работают рядом с вашими людьми',
  },
  'Run governed AI assistants beside your people. Every task has an owner, consequential actions wait for a person, and your data stays yours.':
    {
      uz: 'Nazorat ostidagi AI yordamçilarni odamlaringiz bilan yonma-yon işlating. Har bir vazifaning egasi bor, muhim amallar insonni kutadi, ma’lumotlaringiz esa sizniki bólib qoladi.',
      ru: 'Запускайте управляемых ИИ-ассистентов рядом с вашими людьми. У каждой задачи есть владелец, важные действия ждут человека, а данные остаются вашими.',
    },
  'Ensemus hosts this service and stores your organization’s data. The data stays yours.': {
    uz: 'Bu xizmat Ensemus serverlarida işlaydi va taşkilotingiz ma’lumotlari óşa yerda saqlanadi. Ma’lumotlar sizniki bólib qoladi.',
    ru: 'Этот сервис размещает Ensemus, и он хранит данные вашей организации. Данные остаются вашими.',
  },
  'Ensemus supplies the approved AI model providers. Content may be sent to those providers under the applicable terms and your organization’s policy.':
    {
      uz: 'Tasdiqlangan AI model provayderlarini Ensemus beradi. Mazmun tegişli şartlar va taşkilotingiz siyosatiga muvofiq óşa provayderlarga yuborilişi mumkin.',
      ru: 'Одобренных поставщиков моделей ИИ предоставляет Ensemus. Содержимое может передаваться им на действующих условиях и по правилам вашей организации.',
    },
  'For third-party providers, you connect models with your own keys and pay those providers directly.':
    {
      uz: 'Taşqi provayderlar uçun modellarni óz kalitlaringiz bilan ulaysiz va ularga bevosita tólaysiz.',
      ru: 'Модели сторонних поставщиков вы подключаете своими ключами и платите этим поставщикам напрямую.',
    },
  'Ensemus still processes your data in the hosted service.': {
    uz: 'Ensemus bari bir ma’lumotlaringizni óz xizmatida qayta işlaydi.',
    ru: 'Ensemus всё равно обрабатывает ваши данные в своём сервисе.',
  },
  'Your organization runs Ensemus on infrastructure it controls, including the database, the file storage and the AI models.':
    {
      uz: 'Taşkilotingiz Ensemus’ni ózi boşqaradigan infratuzilmada yuritadi: ma’lumotlar bazasi, fayllar ombori va AI modellari şunga kiradi.',
      ru: 'Ваша организация запускает Ensemus в своей инфраструктуре, включая базу данных, хранилище файлов и модели ИИ.',
    },
  'This installation can run independently of Ensemus-hosted services. Diagnostics leave only if you choose to send them.':
    {
      uz: 'Bu órnatma Ensemus xizmatlarisiz mustaqil işlay oladi. Taşxis ma’lumotlari faqat siz yuborişni tanlasangiz çiqadi.',
      ru: 'Эта установка может работать независимо от сервисов Ensemus. Диагностика уходит, только если вы сами решите её отправить.',
    },
  'Your organization is responsible for operating, securing and backing up this installation, and for what its models cost.':
    {
      uz: 'Bu órnatmani işlatiş, himoyalaş va zaxira nusxalaş, şuningdek modellar xarajati uçun taşkilotingiz javobgar.',
      ru: 'За работу, защиту и резервные копии этой установки, а также за расходы на модели отвечает ваша организация.',
    },
  'You are an owner': { uz: 'Siz egasisiz', ru: 'Вы владелец' },
  'You are an admin': { uz: 'Siz administratorsiz', ru: 'Вы администратор' },
  'You are a member': { uz: 'Siz a’zosiz', ru: 'Вы участник' },
  'Signed in as {email}': { uz: '{email} sifatida kirgansiz', ru: 'Вы вошли как {email}' },
  'An organization is the shared space for one company: its work, people and approvals. Choose the one you want to open.':
    {
      uz: 'Taşkilot bitta kompaniyaning umumiy maydoni: uning işlari, odamlari va tasdiqlaşlari. Oçmoqçi bólganingizni tanlang.',
      ru: 'Организация — это общее пространство одной компании: её работа, люди и согласования. Выберите ту, которую хотите открыть.',
    },
  'Set up your organization': { uz: 'Taşkilotingizni sozlang', ru: 'Настройте свою организацию' },
  'An organization is your company’s shared space in Ensemus. Your work, people and approvals live there, and you can invite colleagues as soon as it exists.':
    {
      uz: 'Taşkilot bu Ensemus’da kompaniyangizning umumiy maydoni. Işlaringiz, odamlaringiz va tasdiqlaşlaringiz şu yerda bóladi, u yaratilişi bilan hamkasblaringizni taklif qila olasiz.',
      ru: 'Организация — это общее пространство вашей компании в Ensemus. Здесь живут ваша работа, люди и согласования, а коллег можно пригласить сразу, как только она появится.',
    },
  'Enter a name of up to 120 characters.': {
    uz: '120 belgigaça nom kiriting.',
    ru: 'Введите название до 120 символов.',
  },
  'Organization name': { uz: 'Taşkilot nomi', ru: 'Название организации' },
  'Who is responsible for your data': {
    uz: 'Ma’lumotlaringiz uçun kim javobgar',
    ru: 'Кто отвечает за ваши данные',
  },
  'You are using {name}.': {
    uz: 'Siz foydalanayotgan muhit: {name}.',
    ru: 'Вы используете {name}.',
  },
  'AI features use models approved for your organization. Your organization’s policy controls what data those models can receive.':
    {
      uz: 'AI imkoniyatlari taşkilotingiz uçun tasdiqlangan modellar bilan işlaydi. Bu modellar qanday ma’lumot olişini taşkilotingiz siyosati belgilaydi.',
      ru: 'Функции ИИ используют модели, одобренные для вашей организации. Какие данные они получают, определяет политика организации.',
    },
  'Creating your organization': { uz: 'Taşkilotingiz yaratilmoqda', ru: 'Организация создаётся' },
  'Create organization': { uz: 'Taşkilot yaratiş', ru: 'Создать организацию' },
  'Reset your password': { uz: 'Parolni tiklaş', ru: 'Сброс пароля' },
  'Password reset by email isn’t set up here. Ask whoever looks after Ensemus at your company to help you get back in.':
    {
      uz: 'Bu yerda parolni elektron poçta orqali tiklaş sozlanmagan. Qayta kirişingizga yordam beriş uçun kompaniyangizda Ensemus’ga qaraydigan odamga murojaat qiling.',
      ru: 'Сброс пароля по почте здесь не настроен. Попросите того, кто отвечает за Ensemus в вашей компании, помочь вам снова войти.',
    },
  'If an account uses that address, we’ve sent it a link to choose a new password.': {
    uz: 'Agar şu manzilli hisob bólsa, unga yangi parol tanlaş havolasini yubordik.',
    ru: 'Если такой аккаунт есть, мы отправили на этот адрес ссылку для выбора нового пароля.',
  },
  'The link works once, for the next 30 minutes. Nothing there after a few minutes? Check your spam folder, or try again.':
    {
      uz: 'Havola bir marta, keyingi 30 daqiqa işlaydi. Bir neça daqiqadan keyin ham xat kelmadimi? Spam jildini tekşiring yoki qayta urining.',
      ru: 'Ссылка действует один раз, в течение 30 минут. Письма нет спустя несколько минут? Проверьте папку «Спам» или попробуйте снова.',
    },
  'Enter the email address you sign in with, and we’ll send you a link to choose a new password.': {
    uz: 'Kirişda işlatadigan elektron poçta manzilingizni kiriting, biz yangi parol tanlaş havolasini yuboramiz.',
    ru: 'Введите адрес почты, с которым вы входите, и мы пришлём ссылку для выбора нового пароля.',
  },
  'Too many requests from here. Wait a few minutes, then try again.': {
    uz: 'Bu yerdan juda kóp sórov keldi. Bir neça daqiqa kutib, qayta urining.',
    ru: 'Слишком много запросов отсюда. Подождите несколько минут и попробуйте снова.',
  },
  Email: { uz: 'Elektron poçta', ru: 'Электронная почта' },
  Sending: { uz: 'Yuborilmoqda', ru: 'Отправка' },
  'Send me a link': { uz: 'Menga havola yuboring', ru: 'Отправить мне ссылку' },
  'Other ways in': { uz: 'Kirişning boşqa yóllari', ru: 'Другие способы войти' },
  'Remembered it? {link}': { uz: 'Esladingizmi? {link}', ru: 'Вспомнили пароль? {link}' },
  'Sign in': { uz: 'Kiriş', ru: 'Войти' },
  'Password reset': { uz: 'Parol tiklandi', ru: 'Пароль сброшен' },
  'Your password is changed': { uz: 'Parolingiz ózgardi', ru: 'Пароль изменён' },
  'That link doesn’t work any more': {
    uz: 'Bu havola endi işlamaydi',
    ru: 'Эта ссылка больше не действует',
  },
  'You’ve been signed out everywhere. Sign in with your new password to carry on.': {
    uz: 'Hamma joydan çiqarildingiz. Davom etiş uçun yangi parol bilan kiring.',
    ru: 'Вы вышли на всех устройствах. Войдите с новым паролем, чтобы продолжить.',
  },
  'A reset link works once, for 30 minutes. Ask for a new one and use the latest email.': {
    uz: 'Parolni tiklaş havolasi bir marta, 30 daqiqa işlaydi. Yangisini sórang va eng oxirgi xatdan foydalaning.',
    ru: 'Ссылка для сброса действует один раз, 30 минут. Запросите новую и откройте последнее письмо.',
  },
  'Ask for a new link': { uz: 'Yangi havola sóraş', ru: 'Запросить новую ссылку' },
  'Set up your account': { uz: 'Hisobingizni sozlang', ru: 'Настройте свой аккаунт' },
  'That setup code does not work. It may have been used already, or run out. Ask the person who gave it to you for a new one.':
    {
      uz: 'Bu sozlaş kodi işlamaydi. U allaqaçon işlatilgan yoki muddati tugagan bólişi mumkin. Uni bergan odamdan yangisini sórang.',
      ru: 'Этот код настройки не работает. Возможно, он уже использован или истёк. Попросите новый у того, кто вам его дал.',
    },
  'We could not create that account, and your setup code still works. Check your details, and use a password of at least 12 characters.':
    {
      uz: 'Hisobni yaratib bólmadi, sozlaş kodingiz esa hali işlaydi. Ma’lumotlaringizni tekşiring va kamida 12 belgili paroldan foydalaning.',
      ru: 'Не удалось создать аккаунт, но код настройки ещё действует. Проверьте данные и задайте пароль не короче 12 символов.',
    },
  'Enter the setup code you were given, then your details. The code works once, for one account, and you can set up your organization as soon as you are in.':
    {
      uz: 'Sizga berilgan sozlaş kodini, keyin ma’lumotlaringizni kiriting. Kod bir marta, bitta hisob uçun işlaydi, kirganingizdan keyin darhol taşkilotingizni sozlay olasiz.',
      ru: 'Введите полученный код настройки, затем свои данные. Код действует один раз, для одного аккаунта, а организацию можно настроить сразу после входа.',
    },
  'Setup code': { uz: 'Sozlaş kodi', ru: 'Код настройки' },
  'From the person who runs Ensemus for your company.': {
    uz: 'Uni kompaniyangizda Ensemus’ni yuritadigan odam beradi.',
    ru: 'Его даёт тот, кто управляет Ensemus в вашей компании.',
  },
  Name: { uz: 'Nom', ru: 'Название' },
  Password: { uz: 'Parol', ru: 'Пароль' },
  'At least 12 characters. A short sentence is easy to remember.': {
    uz: 'Kamida 12 belgi. Qisqa gapni eslab qoliş oson.',
    ru: 'Не менее 12 символов. Короткую фразу легко запомнить.',
  },
  'Creating your account': { uz: 'Hisobingiz yaratilmoqda', ru: 'Аккаунт создаётся' },
  'Create account': { uz: 'Hisob yaratiş', ru: 'Создать аккаунт' },
  'Already have an account? {link}': {
    uz: 'Hisobingiz bormi? {link}',
    ru: 'Уже есть аккаунт? {link}',
  },
  'Sign in to Ensemus': { uz: 'Ensemus’ga kiriş', ru: 'Вход в Ensemus' },
  'Welcome back. Sign in to pick up your work, approvals and messages where you left them.': {
    uz: 'Xuş kelibsiz. Işlaringiz, tasdiqlaşlaringiz va xabarlaringizni qolgan joyidan davom ettiriş uçun kiring.',
    ru: 'С возвращением. Войдите, чтобы вернуться к работе, согласованиям и сообщениям с того же места.',
  },
  'Sign-in with {name} did not finish. Try again, or ask your administrator for help.': {
    uz: '{name} orqali kiriş tugallanmadi. Qayta urining yoki administratoringizdan yordam sórang.',
    ru: 'Вход через {name} не завершён. Попробуйте снова или обратитесь к администратору.',
  },
  'Too many attempts from here. Wait a minute, then try again.': {
    uz: 'Bu yerdan juda kóp urinildi. Bir daqiqa kutib, qayta urining.',
    ru: 'Слишком много попыток отсюда. Подождите минуту и попробуйте снова.',
  },
  'That email and password did not match.': {
    uz: 'Elektron poçta va parol bir-biriga mos kelmadi.',
    ru: 'Почта и пароль не подошли.',
  },
  'Signing in': { uz: 'Kirilmoqda', ru: 'Вход' },
  Continuing: { uz: 'Davom etilmoqda', ru: 'Продолжаем' },
  'Continue with {name}': { uz: '{name} orqali davom etiş', ru: 'Продолжить через {name}' },
  'New here? {link}': { uz: 'Birinçi martami? {link}', ru: 'Впервые здесь? {link}' },
  'Create an account': { uz: 'Hisob yaratiş', ru: 'Создать аккаунт' },
  'Given a setup code? {link}': {
    uz: 'Sizga sozlaş kodi berilganmi? {link}',
    ru: 'Вам дали код настройки? {link}',
  },
  'Use it here': { uz: 'Şu yerda işlatiş', ru: 'Ввести здесь' },
  'Does your company have its own sign-in? {link}': {
    uz: 'Kompaniyangizning óz kiriş xizmati bormi? {link}',
    ru: 'У вашей компании свой вход? {link}',
  },
  'Sign in through your company': {
    uz: 'Kompaniyangiz orqali kiriş',
    ru: 'Войти через свою компанию',
  },
  'Create your account': { uz: 'Hisobingizni yarating', ru: 'Создайте свой аккаунт' },
  'Your account is how you sign in. Next, you set up your organization or accept an invitation to join one.':
    {
      uz: 'Hisobingiz bilan tizimga kirasiz. Keyin taşkilotingizni sozlaysiz yoki taşkilotga qóşiliş taklifini qabul qilasiz.',
      ru: 'Аккаунт нужен для входа. Затем вы настроите свою организацию или примете приглашение в уже созданную.',
    },
  'We could not create that account. Check your details, and use a password of at least 12 characters.':
    {
      uz: 'Hisobni yaratib bólmadi. Ma’lumotlaringizni tekşiring va kamida 12 belgili paroldan foydalaning.',
      ru: 'Не удалось создать аккаунт. Проверьте данные и задайте пароль не короче 12 символов.',
    },
  'Email address': { uz: 'Elektron poçta manzili', ru: 'Адрес электронной почты' },
  'Your email address is confirmed': {
    uz: 'Elektron poçta manzilingiz tasdiqlandi',
    ru: 'Адрес почты подтверждён',
  },
  'Thank you. We’ll use it to tell you when something needs you.': {
    uz: 'Rahmat. Sizga nimadir kerak bólganda şu manzilga xabar beramiz.',
    ru: 'Спасибо. Мы напишем сюда, когда от вас что-то понадобится.',
  },
  'Your new password is saved, and everyone was signed out. Sign in with it now. If someone invited you to their company, open the invitation again after that.':
    {
      uz: 'Yangi parolingiz saqlandi va hamma çiqarildi. Endi u bilan kiring. Agar sizni kimdir kompaniyasiga taklif qilgan bólsa, keyin taklifni yana oçing.',
      ru: 'Новый пароль сохранён, и все сеансы завершены. Войдите с ним. Если вас пригласили в компанию, после этого снова откройте приглашение.',
    },
  'Nearly done': { uz: 'Deyarli tayyor', ru: 'Почти готово' },
  'We’ve sent a link to your new email address. Open it where you’re signed in to Ensemus to finish the move.':
    {
      uz: 'Yangi elektron poçta manzilingizga havola yubordik. Almaştirişni yakunlaş uçun uni Ensemus’ga kirgan qurilmangizda oçing.',
      ru: 'Мы отправили ссылку на новый адрес. Откройте её там, где вы вошли в Ensemus, чтобы завершить смену.',
    },
  'Your email address is changed': {
    uz: 'Elektron poçta manzilingiz ózgardi',
    ru: 'Адрес почты изменён',
  },
  'Sign in with your new address from now on. You’re signed out everywhere but here, and we’ve told your old address.':
    {
      uz: 'Bundan buyon yangi manzil bilan kiring. Şu yerdan boşqa hamma joydan çiqarildingiz, eski manzilingizga ham xabar berdik.',
      ru: 'Теперь входите с новым адресом. Вы вышли везде, кроме этого устройства, а на старый адрес мы отправили уведомление.',
    },
  'That link has run out': { uz: 'Bu havolaning muddati tugagan', ru: 'Срок этой ссылки истёк' },
  'Links like this work for 24 hours. Ask for a new one from your account’s security page.': {
    uz: 'Bunday havolalar 24 soat işlaydi. Yangisini hisobingizning xavfsizlik sahifasidan sórang.',
    ru: 'Такие ссылки действуют 24 часа. Запросите новую на странице безопасности аккаунта.',
  },
  'That link doesn’t work': { uz: 'Bu havola işlamaydi', ru: 'Эта ссылка не работает' },
  'It may have been used already, or copied only in part. Ask for a new one from your account’s security page.':
    {
      uz: 'U allaqaçon işlatilgan yoki tóliq kóçirilmagan bólişi mumkin. Yangisini hisobingizning xavfsizlik sahifasidan sórang.',
      ru: 'Возможно, её уже использовали или скопировали не целиком. Запросите новую на странице безопасности аккаунта.',
    },
  'Go to Ensemus': { uz: 'Ensemus’ga ótiş', ru: 'Перейти в Ensemus' },
  Invitation: { uz: 'Taklif', ru: 'Приглашение' },
  'You have been invited': { uz: 'Siz taklif qilindingiz', ru: 'Вас пригласили' },
  'Use the email address your inviter gave you to sign in or create an account.': {
    uz: 'Kiriş yoki hisob yaratiş uçun sizni taklif qilgan odam bergan elektron poçta manzilidan foydalaning.',
    ru: 'Чтобы войти или создать аккаунт, используйте адрес почты, который указал пригласивший вас человек.',
  },
  'We couldn’t create an account. Check the invited address and your details. If you already have an account, sign in.':
    {
      uz: 'Hisobni yaratib bólmadi. Taklif qilingan manzil va ma’lumotlaringizni tekşiring. Hisobingiz bólsa, kiring.',
      ru: 'Не удалось создать аккаунт. Проверьте приглашённый адрес и свои данные. Если аккаунт уже есть, войдите.',
    },
  'Too many attempts. Wait a minute before trying again.': {
    uz: 'Juda kóp urinildi. Qayta urinişdan oldin bir daqiqa kuting.',
    ru: 'Слишком много попыток. Подождите минуту и попробуйте снова.',
  },
  'Invited email address': {
    uz: 'Taklif yuborilgan elektron poçta manzili',
    ru: 'Адрес почты из приглашения',
  },
  'Use at least 12 characters.': {
    uz: 'Kamida 12 belgidan foydalaning.',
    ru: 'Не менее 12 символов.',
  },
  'You will see which organization invited you once you accept. Until then this page keeps those details private, because anyone holding the link could read them.':
    {
      uz: 'Sizni qaysi taşkilot taklif qilganini qabul qilganingizdan keyin kórasiz. Ungaça bu sahifa tafsilotlarni yaşiradi, çunki havola qólida bólgan istalgan odam ularni óqiy olardi.',
      ru: 'Какая организация вас пригласила, вы увидите после принятия. До этого страница скрывает подробности: их мог бы прочитать любой, у кого есть ссылка.',
    },
  'Already have a setup code? {link}.': {
    uz: 'Sozlaş kodingiz bormi? {link}.',
    ru: 'Уже есть код настройки? {link}.',
  },
  'Waiting for confirmation': { uz: 'Tasdiq kutilmoqda', ru: 'Ожидает подтверждения' },
  'Your request was sent. Ask the person who invited you to confirm it, then check your access here.':
    {
      uz: 'Sórovingiz yuborildi. Sizni taklif qilgan odamdan uni tasdiqlaşini sórang, keyin kiriş huquqingizni şu yerda tekşiring.',
      ru: 'Запрос отправлен. Попросите пригласившего вас человека подтвердить его, затем проверьте доступ здесь.',
    },
  'Check access': { uz: 'Kiriş huquqini tekşiriş', ru: 'Проверить доступ' },
  'Use a different account': { uz: 'Boşqa hisobdan foydalaniş', ru: 'Использовать другой аккаунт' },
  'Accept to join the organization that invited you. You will see which one it is once you have joined.':
    {
      uz: 'Sizni taklif qilgan taşkilotga qóşiliş uçun qabul qiling. Qaysi taşkilot ekanini qóşilganingizdan keyin kórasiz.',
      ru: 'Примите приглашение, чтобы войти в организацию. Какая она, вы увидите, когда присоединитесь.',
    },
  'You are signed in as {strong}. An invitation only works for the email address it was sent to.': {
    uz: 'Siz {strong} sifatida kirgansiz. Taklif faqat yuborilgan elektron poçta manzili uçun işlaydi.',
    ru: 'Вы вошли как {strong}. Приглашение действует только для адреса, на который его отправили.',
  },
  Accepting: { uz: 'Qabul qilinmoqda', ru: 'Принимаем' },
  'Accept invitation': { uz: 'Taklifni qabul qiliş', ru: 'Принять приглашение' },
  'Choose a new password': { uz: 'Yangi parol tanlang', ru: 'Выберите новый пароль' },
  'The two passwords were not the same. Type them again.': {
    uz: 'Ikkita parol bir xil emas. Ularni qaytadan kiriting.',
    ru: 'Пароли не совпали. Введите их ещё раз.',
  },
  'Use a password of at least 12 characters, and no more than 128.': {
    uz: 'Kamida 12, kópi bilan 128 belgili paroldan foydalaning.',
    ru: 'Пароль должен быть от 12 до 128 символов.',
  },
  'Once it’s saved, you’re signed out everywhere else, and you sign in again with the new password.':
    {
      uz: 'Saqlangandan keyin boşqa hamma joydan çiqarilasiz va yangi parol bilan qayta kirasiz.',
      ru: 'После сохранения вы выйдете на всех остальных устройствах и войдёте заново с новым паролем.',
    },
  'That did not work. Try again.': {
    uz: 'Bu ómmadi. Qayta urining.',
    ru: 'Не получилось. Попробуйте снова.',
  },
  'New password': { uz: 'Yangi parol', ru: 'Новый пароль' },
  'Type it again': { uz: 'Yana bir marta kiriting', ru: 'Введите ещё раз' },
  'Save new password': { uz: 'Yangi parolni saqlaş', ru: 'Сохранить новый пароль' },
  'Need a new link? {link}': {
    uz: 'Yangi havola kerakmi? {link}',
    ru: 'Нужна новая ссылка? {link}',
  },
  'Ask for another': { uz: 'Yana birini sóraş', ru: 'Запросить ещё одну' },
  'Company sign-in': { uz: 'Kompaniya orqali kiriş', ru: 'Вход через компанию' },
  'Enter your work email. We take you to your company’s own sign-in page, then bring you back here.':
    {
      uz: 'Iş elektron poçtangizni kiriting. Sizni kompaniyangizning kiriş sahifasiga olib boramiz, keyin şu yerga qaytaramiz.',
      ru: 'Введите рабочую почту. Мы откроем страницу входа вашей компании, а затем вернём вас сюда.',
    },
  'We could not connect company sign-in to this account. Check your password, or sign in again, then try once more. If it still does not work, ask your company administrator to check your access.':
    {
      uz: 'Kompaniya orqali kirişni bu hisobga ulab bólmadi. Parolingizni tekşiring yoki qaytadan kiring, keyin yana urinib kóring. Baribir işlamasa, kompaniya administratoridan kiriş huquqingizni tekşirişini sórang.',
      ru: 'Не удалось подключить вход через компанию к этому аккаунту. Проверьте пароль или войдите заново и попробуйте ещё раз. Если не поможет, попросите администратора компании проверить ваш доступ.',
    },
  'Company sign-in could not be completed. Check your work email, or ask your company administrator for help.':
    {
      uz: 'Kompaniya orqali kirişni yakunlab bólmadi. Iş elektron poçtangizni tekşiring yoki kompaniya administratoridan yordam sórang.',
      ru: 'Не удалось завершить вход через компанию. Проверьте рабочую почту или обратитесь к администратору компании.',
    },
  'Work email': { uz: 'Iş elektron poçtasi', ru: 'Рабочая почта' },
  'Continue with company sign-in': {
    uz: 'Kompaniya orqali kirişni davom ettiriş',
    ru: 'Продолжить вход через компанию',
  },
  'Connect company sign-in to this account': {
    uz: 'Kompaniya orqali kirişni şu hisobga ulaş',
    ru: 'Подключить вход через компанию к этому аккаунту',
  },
  'Want to use company sign-in for the account you are signed in to now? Confirm below, and your company will sign you in as {email} from now on. Your name and email stay the same.':
    {
      uz: 'Hozir kirgan hisobingiz uçun kompaniya orqali kirişdan foydalanmoqçimisiz? Quyida tasdiqlang, şunda kompaniyangiz bundan buyon sizni {email} sifatida kiritadi. Ism va elektron poçtangiz ózgarmaydi.',
      ru: 'Хотите входить через компанию в аккаунт, в котором вы сейчас? Подтвердите ниже, и компания будет впускать вас как {email}. Имя и почта не изменятся.',
    },
  'Password for this Ensemus account': {
    uz: 'Şu Ensemus hisobining paroli',
    ru: 'Пароль этого аккаунта Ensemus',
  },
  'Enter your password if this account has one. If you sign in another way, sign in that way again first. It counts for five minutes.':
    {
      uz: 'Agar bu hisobda parol bólsa, uni kiriting. Boşqa yól bilan kirsangiz, avval óşa yól bilan qayta kiring. Bu beş daqiqa amal qiladi.',
      ru: 'Введите пароль, если он есть у этого аккаунта. Если вы входите иначе, сначала войдите этим способом снова. Это действует пять минут.',
    },
  'I want to connect company sign-in to this Ensemus account.': {
    uz: 'Kompaniya orqali kirişni şu Ensemus hisobiga ulamoqçiman.',
    ru: 'Я хочу подключить вход через компанию к этому аккаунту Ensemus.',
  },
  Connecting: { uz: 'Ulanmoqda', ru: 'Подключение' },
  'Connect company sign-in': {
    uz: 'Kompaniya orqali kirişni ulaş',
    ru: 'Подключить вход через компанию',
  },
  'Sign in with a password instead': {
    uz: 'Buning órniga parol bilan kiriş',
    ru: 'Войти с паролем',
  },
  'Want company sign-in on an account you already have? {link} first, then come back to this page.':
    {
      uz: 'Mavjud hisobingizda kompaniya orqali kiriş kerakmi? {link}, keyin şu sahifaga qayting.',
      ru: 'Нужен вход через компанию в уже имеющемся аккаунте? {link}, затем вернитесь на эту страницу.',
    },
  'Sign in with a password': { uz: 'Parol bilan kiring', ru: 'Войдите с паролем' },
  'Confirm sign-in': { uz: 'Kirişni tasdiqlaş', ru: 'Подтвердить вход' },
  'Confirm your sign-in': { uz: 'Kirişingizni tasdiqlang', ru: 'Подтвердите вход' },
  'One more step. Enter the code your authenticator app shows now, or one of the recovery codes you saved.':
    {
      uz: 'Yana bir qadam. Autentifikator ilovangiz hozir kórsatayotgan kodni yoki saqlab qóygan tiklaş kodlaringizdan birini kiriting.',
      ru: 'Ещё один шаг. Введите код, который сейчас показывает приложение-аутентификатор, или один из сохранённых кодов восстановления.',
    },
  'Start again with your email and password': {
    uz: 'Elektron poçta va parol bilan boşidan boşlaş',
    ru: 'Начать заново с почтой и паролем',
  },
  'Lost your phone and your recovery codes? Ask whoever runs Ensemus for your company to reset your two-step sign-in.':
    {
      uz: 'Telefon va tiklaş kodlaringizni yóqotdingizmi? Kompaniyangizda Ensemus’ni yuritadigan odamdan ikki bosqiçli kirişingizni qayta sozlaşni sórang.',
      ru: 'Потеряли телефон и коды восстановления? Попросите того, кто управляет Ensemus в вашей компании, сбросить двухэтапный вход.',
    },
  'Ask to join your company': {
    uz: 'Kompaniyangizga qóşilişni sórang',
    ru: 'Попросите добавить вас в компанию',
  },
  'Company sign-in needs attention': {
    uz: 'Kompaniya orqali kirişga e’tibor kerak',
    ru: 'Вход через компанию требует внимания',
  },
  'Your company confirmed who you are, but you are not a member of its organization in Ensemus yet. Ask your company administrator to invite you, then sign in again.':
    {
      uz: 'Kompaniyangiz kimligingizni tasdiqladi, lekin siz hali uning Ensemus’dagi taşkiloti a’zosi emassiz. Kompaniya administratoridan sizni taklif qilişini sórang, keyin qayta kiring.',
      ru: 'Компания подтвердила, кто вы, но вы ещё не участник её организации в Ensemus. Попросите администратора компании пригласить вас, затем войдите снова.',
    },
  'Something about your company access or its sign-in settings has changed, so we could not sign you in. Ask your company administrator to check it, then try again.':
    {
      uz: 'Kompaniyadagi kiriş huquqingiz yoki kiriş sozlamalarida nimadir ózgargan, şuning uçun sizni kirita olmadik. Kompaniya administratoridan tekşirişini sórang, keyin qayta urining.',
      ru: 'Что-то изменилось в вашем доступе или в настройках входа компании, поэтому войти не удалось. Попросите администратора компании проверить это и попробуйте снова.',
    },
  'Go to your organizations': { uz: 'Taşkilotlaringizga ótiş', ru: 'Перейти к вашим организациям' },
  'Confirm your email address': {
    uz: 'Elektron poçta manzilingizni tasdiqlang',
    ru: 'Подтвердите адрес почты',
  },
  'Approve the new email address': {
    uz: 'Yangi elektron poçta manzilini tasdiqlang',
    ru: 'Подтвердите новый адрес почты',
  },
  'Use this email address': {
    uz: 'Şu elektron poçta manzilidan foydalaning',
    ru: 'Использовать этот адрес почты',
  },
  'Someone asked to move the Ensemus account that signs in as {account} to {strong}. If that was you, approve it here, and we’ll send one last link to the new address.':
    {
      uz: 'Kimdir {account} sifatida kiriladigan Ensemus hisobini {strong} manziliga kóçirişni sóradi. Bu siz bólsangiz, şu yerda tasdiqlang, biz yangi manzilga oxirgi havolani yuboramiz.',
      ru: 'Кто-то попросил перенести аккаунт Ensemus, в который входят как {account}, на адрес {strong}. Если это вы, подтвердите здесь, и мы отправим последнюю ссылку на новый адрес.',
    },
  'This moves the Ensemus account that signs in as {account} to {strong}. You sign in with the new address from then on.':
    {
      uz: 'Bu {account} sifatida kiriladigan Ensemus hisobini {strong} manziliga kóçiradi. Şundan keyin yangi manzil bilan kirasiz.',
      ru: 'Аккаунт Ensemus, в который входят как {account}, будет перенесён на адрес {strong}. С этого момента вы входите с новым адресом.',
    },
  'This is for the Ensemus account that signs in as {account}. You’re not signed in to it here, so choose a password for it. Then the address is confirmed, the account is yours alone, and anyone else who was using it is signed out.':
    {
      uz: 'Bu {account} sifatida kiriladigan Ensemus hisobi uçun. Siz bu yerda unga kirmagansiz, şuning uçun unga parol tanlang. Şunda manzil tasdiqlanadi, hisob faqat sizniki bóladi va uni işlatgan boşqa odamlar çiqariladi.',
      ru: 'Это для аккаунта Ensemus, в который входят как {account}. Здесь вы в него не вошли, поэтому задайте для него пароль. Тогда адрес будет подтверждён, аккаунт станет только вашим, а все, кто им пользовался, выйдут из него.',
    },
  'This is for the Ensemus account that signs in as {account}. Confirm that the address is yours, and we can tell you when something needs you, and help you back in if you forget your password.':
    {
      uz: 'Bu {account} sifatida kiriladigan Ensemus hisobi uçun. Manzil sizniki ekanini tasdiqlang, şunda sizga nimadir kerak bólganda xabar bera olamiz va parolni unutsangiz, qayta kirişga yordam beramiz.',
      ru: 'Это для аккаунта Ensemus, в который входят как {account}. Подтвердите, что адрес ваш, и мы сможем сообщать, когда от вас что-то нужно, и поможем войти, если вы забудете пароль.',
    },
  'Confirm my email address': {
    uz: 'Elektron poçta manzilimni tasdiqlaş',
    ru: 'Подтвердить мой адрес почты',
  },
  'Approve the change': { uz: 'Ózgarişni tasdiqlaş', ru: 'Подтвердить изменение' },
  'Use this address': { uz: 'Şu manzildan foydalaniş', ru: 'Использовать этот адрес' },
  'Save password and confirm': {
    uz: 'Parolni saqlaş va tasdiqlaş',
    ru: 'Сохранить пароль и подтвердить',
  },
  '{link}, then open the link in your email again.': {
    uz: '{link}, keyin xatingizdagi havolani qayta oçing.',
    ru: '{link}, затем снова откройте ссылку из письма.',
  },
  'Sign in as {email}': { uz: '{email} sifatida kiring', ru: 'Войдите как {email}' },
  'Other choices': { uz: 'Boşqa yóllar', ru: 'Другие варианты' },
  'Made this account yourself, and want to keep its password? {link}, then open the link in your email again.':
    {
      uz: 'Bu hisobni ózingiz yaratganmisiz va parolini saqlab qolmoqçimisiz? {link}, keyin xatingizdagi havolani qayta oçing.',
      ru: 'Создали этот аккаунт сами и хотите сохранить его пароль? {link}, затем снова откройте ссылку из письма.',
    },
  'Didn’t ask for this? Close this page, and change your password to be safe.': {
    uz: 'Buni siz sóramaganmisiz? Bu sahifani yoping va ehtiyot uçun parolingizni ózgartiring.',
    ru: 'Не просили об этом? Закройте эту страницу и на всякий случай смените пароль.',
  },
  'Not your account? Close this page. Nothing changes, and you don’t need to do anything else.': {
    uz: 'Bu sizning hisobingiz emasmi? Bu sahifani yoping. Heç narsa ózgarmaydi va boşqa heç narsa qilişingiz şart emas.',
    ru: 'Не ваш аккаунт? Закройте эту страницу. Ничего не изменится, и больше ничего делать не нужно.',
  },
};
