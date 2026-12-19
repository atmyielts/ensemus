// Signing in, signing up, confirming an address, choosing a password and accepting an invitation.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const SIGN_IN: Phrases = {
  'Your organizations': { uz: 'Taşkilotlaringiz', ru: 'Ваши организации' },
  'AI assistants that work beside your people': {
    uz: 'Xodimlaringiz bilan yonma-yon işlaydigan AI yordamçilar',
    ru: 'ИИ-ассистенты, которые работают вместе с вашими сотрудниками',
  },
  'Run governed AI assistants beside your people. Every task has an owner, consequential actions wait for a person, and your data stays yours.':
    {
      uz: 'Xodimlaringiz yonida AI yordamçilar ham işlasin, nazorat esa sizda qolsin. Har bir vazifaning mas’uli bor, muhim amallar inson qarorini kutadi, ma’lumotlaringiz ózingizniki bólib qoladi.',
      ru: 'Пусть рядом с вашими сотрудниками работают ИИ-ассистенты, а контроль остаётся у вас. У каждой задачи есть ответственный, важные действия ждут решения человека, данные принадлежат только вам.',
    },
  'Ensemus hosts this service and stores your organization’s data. The data stays yours.': {
    uz: 'Xizmatni Ensemus yuritadi va taşkilotingiz ma’lumotlarini ózida saqlaydi. Ma’lumotlar sizniki bólib qoladi.',
    ru: 'Сервис работает на стороне Ensemus, там же хранятся данные вашей организации. Данные остаются вашими.',
  },
  'Ensemus supplies the approved AI model providers. Content may be sent to those providers under the applicable terms and your organization’s policy.':
    {
      uz: 'Tasdiqlangan AI modeli provayderlarini Ensemus taqdim etadi. Ma’lumotlar ularga amaldagi şartlar va taşkilotingiz qoidalariga muvofiq yuborilişi mumkin.',
      ru: 'Одобренных поставщиков моделей ИИ предоставляет Ensemus. Данные могут передаваться им на действующих условиях и по правилам вашей организации.',
    },
  'For third-party providers, you connect models with your own keys and pay those providers directly.':
    {
      uz: 'Boşqa provayderlarning modellarini óz kalitlaringiz bilan ulaysiz va haqini bevosita ularga tólaysiz.',
      ru: 'Модели сторонних поставщиков вы подключаете с собственными ключами доступа и оплачиваете им напрямую.',
    },
  'Ensemus still processes your data in the hosted service.': {
    uz: 'Bunda ham ma’lumotlaringizni Ensemus óz xizmatida qayta işlaydi.',
    ru: 'При этом ваши данные по-прежнему обрабатываются в сервисе Ensemus.',
  },
  'Your organization runs Ensemus on infrastructure it controls, including the database, the file storage and the AI models.':
    {
      uz: 'Ensemus taşkilotingiz ózi boşqaradigan serverlarda işlaydi. Ma’lumotlar bazasi, fayllar ombori va AI modellari ham şu yerda joylaşgan.',
      ru: 'Ensemus работает на серверах, которыми управляет ваша организация. Там же находятся база данных, хранилище файлов и модели ИИ.',
    },
  'This installation can run independently of Ensemus-hosted services. Diagnostics leave only if you choose to send them.':
    {
      uz: 'Bu tizim Ensemus serverlariga boǵlanmasdan mustaqil işlay oladi. Nosozliklarni aniqlaş uçun kerakli texnik ma’lumotlar faqat ózingiz yuborsangiz taşqariga çiqadi.',
      ru: 'Эта система может работать независимо от серверов Ensemus. Технические данные для поиска неполадок передаются, только если вы сами решите их отправить.',
    },
  'Your organization is responsible for operating, securing and backing up this installation, and for what its models cost.':
    {
      uz: 'Tizimning işlaşi, himoyasi va zaxira nusxalari, şuningdek AI modellari xarajatlari uçun taşkilotingiz javob beradi.',
      ru: 'За работу системы, её защиту и резервные копии, а также за расходы на модели ИИ отвечает ваша организация.',
    },
  'You are an owner': { uz: 'Rolingiz: taşkilot egasi', ru: 'Ваша роль: владелец' },
  'You are an admin': { uz: 'Rolingiz: administrator', ru: 'Ваша роль: администратор' },
  'You are a member': { uz: 'Rolingiz: xodim', ru: 'Ваша роль: сотрудник' },
  'Signed in as {email}': { uz: 'Siz kirgan hisob: {email}', ru: 'Вы вошли как {email}' },
  'An organization is the shared space for one company: its work, people and approvals. Choose the one you want to open.':
    {
      uz: 'Taşkilot — bitta kompaniyaning Ensemus’dagi umumiy joyi: vazifalari, xodimlari va tasdiqlaşlari şu yerda. Oçmoqçi bólgan taşkilotingizni tanlang.',
      ru: 'Организация — это общее пространство одной компании: её задачи, сотрудники и согласования. Выберите организацию, которую хотите открыть.',
    },
  'Set up your organization': { uz: 'Taşkilotingizni yarating', ru: 'Создайте свою организацию' },
  'An organization is your company’s shared space in Ensemus. Your work, people and approvals live there, and you can invite colleagues as soon as it exists.':
    {
      uz: 'Taşkilot — kompaniyangizning Ensemus’dagi umumiy joyi. Vazifalar, xodimlar va tasdiqlaşlar şu yerda bóladi. Taşkilotni yaratişingiz bilan hamkasblaringizni taklif qila olasiz.',
      ru: 'Организация — это общее пространство вашей компании в Ensemus: здесь собраны задачи, сотрудники и согласования. Коллег можно пригласить сразу после её создания.',
    },
  'Enter a name of up to 120 characters.': {
    uz: 'Nom kiriting, kópi bilan 120 belgi.',
    ru: 'Введите название не длиннее 120 символов.',
  },
  'Organization name': { uz: 'Taşkilot nomi', ru: 'Название организации' },
  'Who is responsible for your data': {
    uz: 'Ma’lumotlaringiz uçun kim javob beradi',
    ru: 'Кто отвечает за ваши данные',
  },
  'You are using {name}.': {
    uz: 'Siz foydalanayotgan variant: {name}.',
    ru: 'Вы используете {name}.',
  },
  'AI features use models approved for your organization. Your organization’s policy controls what data those models can receive.':
    {
      uz: 'AI imkoniyatlari taşkilotingiz uçun tasdiqlangan modellar yordamida işlaydi. Bu modellarga qanday ma’lumotlar berilişini taşkilotingiz qoidalari belgilaydi.',
      ru: 'Функции ИИ работают на моделях, одобренных для вашей организации. Какие данные можно передавать этим моделям, определяют правила организации.',
    },
  'Creating your organization': { uz: 'Taşkilotingiz yaratilmoqda', ru: 'Организация создаётся' },
  'Create organization': { uz: 'Taşkilot yaratiş', ru: 'Создать организацию' },
  'Reset your password': { uz: 'Parolni tiklaş', ru: 'Восстановление пароля' },
  'Password reset by email isn’t set up here. Ask whoever looks after Ensemus at your company to help you get back in.':
    {
      uz: 'Bu yerda parolni elektron poçta orqali tiklab bólmaydi. Hisobingizga qayta kiriş uçun kompaniyangizda Ensemus’ni boşqaradigan mutaxassisga murojaat qiling.',
      ru: 'Восстановить пароль по почте здесь нельзя. Обратитесь к специалисту, который обслуживает Ensemus в вашей компании: он поможет вам снова войти.',
    },
  'If an account uses that address, we’ve sent it a link to choose a new password.': {
    uz: 'Agar bu manzilga oçilgan hisob bólsa, unga yangi parol órnatiş uçun havola yubordik.',
    ru: 'Если аккаунт с таким адресом существует, мы отправили на него ссылку для создания нового пароля.',
  },
  'The link works once, for the next 30 minutes. Nothing there after a few minutes? Check your spam folder, or try again.':
    {
      uz: 'Havola 30 daqiqa amal qiladi va undan bir marta foydalaniş mumkin. Bir neça daqiqada xat kelmasa, “Spam” jildini tekşiring yoki qayta urining.',
      ru: 'Ссылка действует 30 минут, воспользоваться ею можно один раз. Если письма нет через несколько минут, проверьте папку «Спам» или попробуйте ещё раз.',
    },
  'Enter the email address you sign in with, and we’ll send you a link to choose a new password.': {
    uz: 'Ensemus’ga kirişda işlatadigan elektron poçta manzilingizni kiriting. Unga yangi parol órnatiş uçun havola yuboramiz.',
    ru: 'Введите адрес почты, с которым вы входите в Ensemus. Мы пришлём ссылку для создания нового пароля.',
  },
  'Too many requests from here. Wait a few minutes, then try again.': {
    uz: 'Sizning tarmoǵingizdan juda kóp sórov yuborildi. Bir neça daqiqa kutib, qayta urining.',
    ru: 'Из вашей сети поступило слишком много запросов. Подождите несколько минут и попробуйте ещё раз.',
  },
  Email: { uz: 'Elektron poçta', ru: 'Электронная почта' },
  Sending: { uz: 'Yuborilmoqda', ru: 'Отправляется' },
  'Send me a link': { uz: 'Havolani yuboriş', ru: 'Отправить ссылку' },
  'Other ways in': { uz: 'Kirişning boşqa usullari', ru: 'Другие способы входа' },
  'Remembered it? {link}': {
    uz: 'Parol esingizga tuşdimi? {link}',
    ru: 'Вспомнили пароль? {link}',
  },
  'Sign in': { uz: 'Kiriş', ru: 'Войти' },
  'Password reset': { uz: 'Parolni tiklaş', ru: 'Восстановление пароля' },
  'Your password is changed': { uz: 'Parol ózgartirildi', ru: 'Пароль изменён' },
  'That link doesn’t work any more': {
    uz: 'Havola endi işlamaydi',
    ru: 'Ссылка больше не действует',
  },
  'You’ve been signed out everywhere. Sign in with your new password to carry on.': {
    uz: 'Barça qurilmalarda hisobingizdan çiqildi. Davom etiş uçun yangi parol bilan kiring.',
    ru: 'Мы завершили все сеансы на всех устройствах. Чтобы продолжить, войдите с новым паролем.',
  },
  'A reset link works once, for 30 minutes. Ask for a new one and use the latest email.': {
    uz: 'Parolni tiklaş havolasi 30 daqiqa amal qiladi va undan bir marta foydalaniş mumkin. Yangi havola sórang va eng sónggi xatdagisini oçing.',
    ru: 'Ссылка для восстановления пароля действует 30 минут и только один раз. Запросите новую и откройте последнее письмо.',
  },
  'Ask for a new link': { uz: 'Yangi havola sóraş', ru: 'Запросить новую ссылку' },
  'Set up your account': { uz: 'Hisob yaratiş', ru: 'Создание аккаунта' },
  'That setup code does not work. It may have been used already, or run out. Ask the person who gave it to you for a new one.':
    {
      uz: 'Bu faollaştiriş kodi işlamaydi. U allaqaçon işlatilgan yoki muddati tugagan bólişi mumkin. Kodni bergan xodimdan yangisini sórang.',
      ru: 'Этот код активации не подходит. Возможно, его уже использовали или срок его действия истёк. Попросите новый у того, кто вам его дал.',
    },
  'We could not create that account, and your setup code still works. Check your details, and use a password of at least 12 characters.':
    {
      uz: 'Hisobni yaratib bólmadi, lekin faollaştiriş kodingiz hali amal qiladi. Ma’lumotlaringizni tekşiring, parol kamida 12 belgidan iborat bólsin.',
      ru: 'Не удалось создать аккаунт, но код активации ещё действует. Проверьте данные. Пароль должен быть не короче 12 символов.',
    },
  'Enter the setup code you were given, then your details. The code works once, for one account, and you can set up your organization as soon as you are in.':
    {
      uz: 'Avval sizga berilgan faollaştiriş kodini, keyin ma’lumotlaringizni kiriting. Kod bir marta, bitta hisob uçun amal qiladi. Hisobga kirganingizdan keyin darhol taşkilotingizni yaratişingiz mumkin.',
      ru: 'Введите код активации, который вам дали, затем свои данные. Код действует один раз и только для одного аккаунта. Сразу после входа можно создать свою организацию.',
    },
  'Setup code': { uz: 'Faollaştiriş kodi', ru: 'Код активации' },
  'From the person who runs Ensemus for your company.': {
    uz: 'Kodni kompaniyangizda Ensemus’ni boşqaradigan mutaxassis beradi.',
    ru: 'Код даёт специалист, который обслуживает Ensemus в вашей компании.',
  },
  Name: { uz: 'Nomi', ru: 'Название' },
  Password: { uz: 'Parol', ru: 'Пароль' },
  'At least 12 characters. A short sentence is easy to remember.': {
    uz: 'Kamida 12 ta belgi. Qisqa gapdan iborat parolni eslab qoliş oson.',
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
    uz: 'Xuş kelibsiz. Vazifalar, tasdiqlaşlar va xabarlar bilan işni tóxtagan joyingizdan davom ettiriş uçun hisobingizga kiring.',
    ru: 'С возвращением. Войдите, чтобы вернуться к задачам, согласованиям и сообщениям.',
  },
  'Sign-in with {name} did not finish. Try again, or ask your administrator for help.': {
    uz: '{name} orqali kirib bólmadi. Qayta urining yoki administratorga murojaat qiling.',
    ru: 'Не удалось войти через {name}. Попробуйте ещё раз или обратитесь к администратору.',
  },
  'Too many attempts from here. Wait a minute, then try again.': {
    uz: 'Sizning tarmoǵingizdan juda kóp urinildi. Bir daqiqa kutib, qayta urining.',
    ru: 'Слишком много попыток из вашей сети. Подождите минуту и попробуйте ещё раз.',
  },
  'That email and password did not match.': {
    uz: 'Elektron poçta yoki parol notóǵri.',
    ru: 'Неверный адрес почты или пароль.',
  },
  'Signing in': { uz: 'Kirilmoqda', ru: 'Выполняется вход' },
  Continuing: { uz: 'Davom etilmoqda', ru: 'Переходим дальше' },
  'Continue with {name}': { uz: '{name} orqali davom etiş', ru: 'Продолжить через {name}' },
  'New here? {link}': { uz: 'Hali hisobingiz yóqmi? {link}', ru: 'Ещё нет аккаунта? {link}' },
  'Create an account': { uz: 'Hisob yaratiş', ru: 'Создать аккаунт' },
  'Given a setup code? {link}': {
    uz: 'Sizga faollaştiriş kodi berilganmi? {link}',
    ru: 'Вам дали код активации? {link}',
  },
  'Use it here': { uz: 'Kodni kiritiş', ru: 'Ввести код' },
  'Does your company have its own sign-in? {link}': {
    uz: 'Kompaniyangizning óz kiriş tizimi bormi? {link}',
    ru: 'У вашей компании своя система входа? {link}',
  },
  'Sign in through your company': {
    uz: 'Korporativ hisob orqali kiriş',
    ru: 'Войти через корпоративный аккаунт',
  },
  'Create your account': { uz: 'Hisob yaratiş', ru: 'Создание аккаунта' },
  'Your account is how you sign in. Next, you set up your organization or accept an invitation to join one.':
    {
      uz: 'Ensemus’ga şu hisob bilan kirasiz. Keyin taşkilotingizni yaratasiz yoki mavjud taşkilotga taklifni qabul qilasiz.',
      ru: 'С этим аккаунтом вы будете входить в Ensemus. Дальше вы создадите свою организацию или примете приглашение в существующую.',
    },
  'We could not create that account. Check your details, and use a password of at least 12 characters.':
    {
      uz: 'Hisobni yaratib bólmadi. Ma’lumotlaringizni tekşiring, parol kamida 12 belgidan iborat bólsin.',
      ru: 'Не удалось создать аккаунт. Проверьте данные. Пароль должен быть не короче 12 символов.',
    },
  'Email address': { uz: 'Elektron poçta manzili', ru: 'Адрес электронной почты' },
  'Your email address is confirmed': {
    uz: 'Elektron poçta manzilingiz tasdiqlandi',
    ru: 'Адрес почты подтверждён',
  },
  'Thank you. We’ll use it to tell you when something needs you.': {
    uz: 'Rahmat. Sizning iştirokingiz kerak bólganda şu manzilga xabar beramiz.',
    ru: 'Спасибо. Мы напишем на этот адрес, когда потребуется ваше участие.',
  },
  'Your new password is saved, and everyone was signed out. Sign in with it now. If someone invited you to their company, open the invitation again after that.':
    {
      uz: 'Yangi parol saqlandi, barça qurilmalarda hisobdan çiqildi. Endi yangi parol bilan kiring. Agar sizni kompaniyaga taklif qilişgan bólsa, kirganingizdan keyin taklifni qayta oçing.',
      ru: 'Новый пароль сохранён, все сеансы на всех устройствах завершены. Теперь войдите с новым паролем. Если вас пригласили в компанию, после входа снова откройте приглашение.',
    },
  'Nearly done': { uz: 'Oxirgi qadam qoldi', ru: 'Остался последний шаг' },
  'We’ve sent a link to your new email address. Open it where you’re signed in to Ensemus to finish the move.':
    {
      uz: 'Yangi elektron poçta manzilingizga havola yubordik. Manzilni almaştirişni yakunlaş uçun uni Ensemus hisobingizga kirilgan brauzerda oçing.',
      ru: 'Мы отправили ссылку на новый адрес. Чтобы завершить смену адреса, откройте её в браузере, где вы уже вошли в Ensemus.',
    },
  'Your email address is changed': {
    uz: 'Elektron poçta manzili ózgartirildi',
    ru: 'Адрес почты изменён',
  },
  'Sign in with your new address from now on. You’re signed out everywhere but here, and we’ve told your old address.':
    {
      uz: 'Endi yangi manzil bilan kiring. Bu qurilmadan taşqari hamma joyda hisobingizdan çiqildi. Eski manzilingizga ham bu haqda xabar yubordik.',
      ru: 'Теперь входите с новым адресом. На всех остальных устройствах сеансы завершены. На старый адрес мы отправили уведомление.',
    },
  'That link has run out': { uz: 'Havolaning muddati tugagan', ru: 'Срок действия ссылки истёк' },
  'Links like this work for 24 hours. Ask for a new one from your account’s security page.': {
    uz: 'Bunday havolalar 24 soat amal qiladi. Yangisini hisobingizning “Xavfsizlik” sahifasida sóraşingiz mumkin.',
    ru: 'Такие ссылки действуют 24 часа. Новую можно запросить на странице «Безопасность».',
  },
  'That link doesn’t work': { uz: 'Havola işlamaydi', ru: 'Ссылка не работает' },
  'It may have been used already, or copied only in part. Ask for a new one from your account’s security page.':
    {
      uz: 'Havola allaqaçon işlatilgan yoki tóliq nusxalanmagan bólişi mumkin. Yangisini hisobingizning “Xavfsizlik” sahifasida sóraşingiz mumkin.',
      ru: 'Возможно, ссылкой уже воспользовались или скопировали её не полностью. Новую можно запросить на странице «Безопасность».',
    },
  'Go to Ensemus': { uz: 'Ensemus’ga ótiş', ru: 'Перейти в Ensemus' },
  Invitation: { uz: 'Taklif', ru: 'Приглашение' },
  'You have been invited': { uz: 'Sizni taklif qilişdi', ru: 'Вас пригласили' },
  'Use the email address your inviter gave you to sign in or create an account.': {
    uz: 'Hisobingizga kiring yoki yangi hisob yarating. Bunda taklif yuborilgan elektron poçta manzilidan foydalaning.',
    ru: 'Войдите или создайте аккаунт с тем адресом почты, на который вас пригласили.',
  },
  'We couldn’t create an account. Check the invited address and your details. If you already have an account, sign in.':
    {
      uz: 'Hisobni yaratib bólmadi. Taklif yuborilgan manzil va ma’lumotlaringizni tekşiring. Hisobingiz bólsa, unga kiring.',
      ru: 'Не удалось создать аккаунт. Проверьте адрес из приглашения и свои данные. Если аккаунт у вас уже есть, войдите в него.',
    },
  'Too many attempts. Wait a minute before trying again.': {
    uz: 'Juda kóp urinildi. Bir daqiqa kutib, qayta urining.',
    ru: 'Слишком много попыток. Подождите минуту и попробуйте ещё раз.',
  },
  'Invited email address': {
    uz: 'Taklif yuborilgan elektron poçta manzili',
    ru: 'Адрес почты из приглашения',
  },
  'Use at least 12 characters.': { uz: 'Kamida 12 ta belgi.', ru: 'Не менее 12 символов.' },
  'You will see which organization invited you once you accept. Until then this page keeps those details private, because anyone holding the link could read them.':
    {
      uz: 'Sizni qaysi taşkilot taklif qilganini taklifni qabul qilganingizdan keyin kórasiz. Ungaça bu ma’lumot yaşirin turadi, aks holda uni havola qóliga tuşgan har kim óqişi mumkin edi.',
      ru: 'Какая организация вас пригласила, вы увидите, когда примете приглашение. До этого сведения скрыты: иначе их мог бы прочитать любой, у кого есть ссылка.',
    },
  'Already have a setup code? {link}.': {
    uz: 'Faollaştiriş kodingiz bormi? {link}.',
    ru: 'Уже есть код активации? {link}.',
  },
  'Waiting for confirmation': { uz: 'Tasdiq kutilmoqda', ru: 'Ждём подтверждения' },
  'Your request was sent. Ask the person who invited you to confirm it, then check your access here.':
    {
      uz: 'Sórovingiz yuborildi. Sizni taklif qilgan xodimdan uni tasdiqlaşni sórang, keyin şu yerda ruxsat berilganini tekşiring.',
      ru: 'Запрос отправлен. Попросите того, кто вас пригласил, подтвердить его, затем проверьте здесь, открыт ли доступ.',
    },
  'Check access': { uz: 'Ruxsatni tekşiriş', ru: 'Проверить доступ' },
  'Use a different account': { uz: 'Boşqa hisob bilan kiriş', ru: 'Войти с другим аккаунтом' },
  'Accept to join the organization that invited you. You will see which one it is once you have joined.':
    {
      uz: 'Sizni taklif qilgan taşkilotga qóşiliş uçun taklifni qabul qiling. Qaysi taşkilot ekanini qóşilganingizdan keyin kórasiz.',
      ru: 'Примите приглашение, чтобы присоединиться к организации. Какая это организация, вы увидите сразу после этого.',
    },
  'You are signed in as {strong}. An invitation only works for the email address it was sent to.': {
    uz: 'Siz kirgan hisob: {strong}. Taklif faqat u yuborilgan elektron poçta manzili uçun amal qiladi.',
    ru: 'Вы вошли как {strong}. Приглашение действует только для того адреса, на который его отправили.',
  },
  Accepting: { uz: 'Qabul qilinmoqda', ru: 'Принимается' },
  'Accept invitation': { uz: 'Taklifni qabul qiliş', ru: 'Принять приглашение' },
  'Choose a new password': { uz: 'Yangi parol órnating', ru: 'Задайте новый пароль' },
  'The two passwords were not the same. Type them again.': {
    uz: 'Parollar bir-biriga mos kelmadi. Ularni qaytadan kiriting.',
    ru: 'Пароли не совпадают. Введите их ещё раз.',
  },
  'Use a password of at least 12 characters, and no more than 128.': {
    uz: 'Parol 12 tadan 128 tagaça belgidan iborat bólişi kerak.',
    ru: 'Пароль должен содержать от 12 до 128 символов.',
  },
  'Once it’s saved, you’re signed out everywhere else, and you sign in again with the new password.':
    {
      uz: 'Parol saqlangaç, boşqa barça qurilmalarda hisobingizdan çiqiladi va yangi parol bilan qayta kirişingiz kerak bóladi.',
      ru: 'После сохранения сеансы на всех остальных устройствах завершатся, и нужно будет войти заново с новым паролем.',
    },
  'That did not work. Try again.': {
    uz: 'Amalga oşmadi. Qayta urining.',
    ru: 'Не получилось. Попробуйте ещё раз.',
  },
  'New password': { uz: 'Yangi parol', ru: 'Новый пароль' },
  'Type it again': { uz: 'Parolni takrorlang', ru: 'Повторите пароль' },
  'Save new password': { uz: 'Yangi parolni saqlaş', ru: 'Сохранить новый пароль' },
  'Need a new link? {link}': {
    uz: 'Yangi havola kerakmi? {link}',
    ru: 'Нужна новая ссылка? {link}',
  },
  'Ask for another': { uz: 'Yana sóraş', ru: 'Запросить ещё одну' },
  'Company sign-in': { uz: 'Korporativ kiriş', ru: 'Корпоративный вход' },
  'Enter your work email. We take you to your company’s own sign-in page, then bring you back here.':
    {
      uz: 'Iş elektron poçtangizni kiriting. Kompaniyangizning kiriş sahifasi oçiladi, keyin yana şu yerga qaytasiz.',
      ru: 'Введите рабочую почту. Откроется страница входа вашей компании, а после входа вы вернётесь сюда.',
    },
  'We could not connect company sign-in to this account. Check your password, or sign in again, then try once more. If it still does not work, ask your company administrator to check your access.':
    {
      uz: 'Bu hisobga korporativ kirişni ulab bólmadi. Parolni tekşiring yoki hisobga qaytadan kirib, yana urinib kóring. Baribir bólmasa, kompaniya administratoridan ruxsatlaringizni tekşirib berişni sórang.',
      ru: 'Не удалось подключить корпоративный вход к этому аккаунту. Проверьте пароль или войдите заново и попробуйте ещё раз. Если не получится, попросите администратора компании проверить ваш доступ.',
    },
  'Company sign-in could not be completed. Check your work email, or ask your company administrator for help.':
    {
      uz: 'Korporativ hisob orqali kirib bólmadi. Iş elektron poçtangizni tekşiring yoki kompaniya administratoriga murojaat qiling.',
      ru: 'Не удалось войти через корпоративный аккаунт. Проверьте рабочую почту или обратитесь к администратору компании.',
    },
  'Work email': { uz: 'Iş elektron poçtasi', ru: 'Рабочая почта' },
  'Continue with company sign-in': { uz: 'Davom etiş', ru: 'Продолжить' },
  'Connect company sign-in to this account': {
    uz: 'Bu hisobga korporativ kirişni ulaş',
    ru: 'Подключение корпоративного входа к этому аккаунту',
  },
  'Want to use company sign-in for the account you are signed in to now? Confirm below, and your company will sign you in as {email} from now on. Your name and email stay the same.':
    {
      uz: 'Hozir oçiq turgan hisobingizga korporativ kiriş orqali kirmoqçimisiz? Quyida tasdiqlang, şunda keyingi safar kompaniya tizimi sizni şu hisobga kiritadi: {email}. Ismingiz va elektron poçtangiz ózgarmaydi.',
      ru: 'Хотите входить в текущий аккаунт через корпоративный вход? Подтвердите это ниже, и дальше система вашей компании будет открывать вам этот аккаунт: {email}. Имя и почта не изменятся.',
    },
  'Password for this Ensemus account': {
    uz: 'Bu Ensemus hisobining paroli',
    ru: 'Пароль от этого аккаунта Ensemus',
  },
  'Enter your password if this account has one. If you sign in another way, sign in that way again first. It counts for five minutes.':
    {
      uz: 'Hisobning paroli bólsa, uni kiriting. Boşqa usulda kirsangiz, avval óşa usulda qaytadan kiring. Bu tasdiq beş daqiqa amal qiladi.',
      ru: 'Введите пароль, если он есть у аккаунта. Если вы входите другим способом, сначала войдите им заново. Такое подтверждение действует пять минут.',
    },
  'I want to connect company sign-in to this Ensemus account.': {
    uz: 'Bu Ensemus hisobiga korporativ kirişni ulamoqçiman.',
    ru: 'Хочу подключить корпоративный вход к этому аккаунту Ensemus.',
  },
  Connecting: { uz: 'Ulanmoqda', ru: 'Подключается' },
  'Connect company sign-in': { uz: 'Korporativ kirişni ulaş', ru: 'Подключить корпоративный вход' },
  'Sign in with a password instead': { uz: 'Parol bilan kiriş', ru: 'Войти по паролю' },
  'Want company sign-in on an account you already have? {link} first, then come back to this page.':
    {
      uz: 'Mavjud hisobingizga korporativ kirişni ulamoqçimisiz? Avval {link}, keyin şu sahifaga qayting.',
      ru: 'Хотите подключить корпоративный вход к аккаунту, который у вас уже есть? Сначала {link}, затем вернитесь на эту страницу.',
    },
  'Sign in with a password': { uz: 'parol bilan kiring', ru: 'войдите по паролю' },
  'Confirm sign-in': { uz: 'Kirişni tasdiqlaş', ru: 'Подтвердить вход' },
  'Confirm your sign-in': { uz: 'Kirişingizni tasdiqlang', ru: 'Подтвердите вход' },
  'One more step. Enter the code your authenticator app shows now, or one of the recovery codes you saved.':
    {
      uz: 'Yana bir qadam qoldi. Autentifikator ilovasi hozir kórsatayotgan kodni yoki saqlab qóygan tiklaş kodlaringizdan birini kiriting.',
      ru: 'Остался ещё один шаг. Введите код, который сейчас показывает приложение-аутентификатор, или один из сохранённых кодов восстановления.',
    },
  'Start again with your email and password': {
    uz: 'Elektron poçta va parolni qaytadan kiritiş',
    ru: 'Ввести почту и пароль заново',
  },
  'Lost your phone and your recovery codes? Ask whoever runs Ensemus for your company to reset your two-step sign-in.':
    {
      uz: 'Telefoningizni ham, tiklaş kodlarini ham yóqotdingizmi? Kompaniyangizda Ensemus’ni boşqaradigan mutaxassisdan ikki bosqiçli kirişni bekor qilib berişni sórang.',
      ru: 'Потеряли и телефон, и коды восстановления? Попросите специалиста, который обслуживает Ensemus в вашей компании, сбросить двухэтапный вход.',
    },
  'Ask to join your company': {
    uz: 'Taşkilotga qóşiliş uçun taklif sórang',
    ru: 'Попросите приглашение в организацию',
  },
  'Company sign-in needs attention': {
    uz: 'Korporativ hisob orqali kirib bólmadi',
    ru: 'Не удалось войти через корпоративный аккаунт',
  },
  'Your company confirmed who you are, but you are not a member of its organization in Ensemus yet. Ask your company administrator to invite you, then sign in again.':
    {
      uz: 'Kompaniyangiz şaxsingizni tasdiqladi, lekin siz hali uning Ensemus’dagi taşkilotiga qóşilmagansiz. Kompaniya administratoridan taklif yuborişni sórang, keyin qayta kiring.',
      ru: 'Компания подтвердила вашу личность, но вас ещё нет в её организации в Ensemus. Попросите администратора компании отправить вам приглашение, затем войдите снова.',
    },
  'Something about your company access or its sign-in settings has changed, so we could not sign you in. Ask your company administrator to check it, then try again.':
    {
      uz: 'Kompaniyadagi ruxsatlaringiz yoki kiriş sozlamalari ózgargan, şu sababli hisobga kirib bólmadi. Kompaniya administratoridan buni tekşirib berişni sórang, keyin qayta urining.',
      ru: 'Ваш доступ или настройки входа компании изменились, поэтому войти не удалось. Попросите администратора компании это проверить и попробуйте ещё раз.',
    },
  'Go to your organizations': { uz: 'Taşkilotlaringizga ótiş', ru: 'Перейти к своим организациям' },
  'Confirm your email address': {
    uz: 'Elektron poçta manzilingizni tasdiqlang',
    ru: 'Подтвердите адрес почты',
  },
  'Approve the new email address': {
    uz: 'Yangi elektron poçta manzilini tasdiqlang',
    ru: 'Подтвердите новый адрес почты',
  },
  'Use this email address': {
    uz: 'Yangi manzilga ótişni tasdiqlang',
    ru: 'Подтвердите переход на новый адрес',
  },
  'Someone asked to move the Ensemus account that signs in as {account} to {strong}. If that was you, approve it here, and we’ll send one last link to the new address.':
    {
      uz: 'Ensemus hisobining elektron poçta manzilini almaştiriş sóraldi. Hozirgi manzil: {account}, yangisi: {strong}. Buni siz sóragan bólsangiz, şu yerda tasdiqlang. Keyin yangi manzilga oxirgi havolani yuboramiz.',
      ru: 'Поступил запрос на смену адреса почты в аккаунте Ensemus. Сейчас: {account}, новый адрес: {strong}. Если это были вы, подтвердите смену здесь, и мы отправим последнюю ссылку на новый адрес.',
    },
  'This moves the Ensemus account that signs in as {account} to {strong}. You sign in with the new address from then on.':
    {
      uz: 'Ensemus hisobining elektron poçta manzili almaştiriladi. Hozirgi manzil: {account}, yangisi: {strong}. Şundan keyin hisobga yangi manzil bilan kirasiz.',
      ru: 'Адрес почты в аккаунте Ensemus изменится. Сейчас: {account}, новый адрес: {strong}. После этого входить нужно будет с новым адресом.',
    },
  'This is for the Ensemus account that signs in as {account}. You’re not signed in to it here, so choose a password for it. Then the address is confirmed, the account is yours alone, and anyone else who was using it is signed out.':
    {
      uz: 'Ensemus hisobi: {account}. Siz bu brauzerda unga kirmagansiz, şuning uçun yangi parol órnating. Şundan keyin manzil tasdiqlanadi, hisob faqat sizniki bóladi, undan foydalangan boşqa har kim hisobdan çiqariladi.',
      ru: 'Аккаунт Ensemus: {account}. В этом браузере вы в него не вошли, поэтому задайте для него пароль. После этого адрес будет подтверждён, аккаунт станет только вашим, а все остальные, кто им пользовался, потеряют доступ.',
    },
  'This is for the Ensemus account that signs in as {account}. Confirm that the address is yours, and we can tell you when something needs you, and help you back in if you forget your password.':
    {
      uz: 'Ensemus hisobi: {account}. Manzil sizniki ekanini tasdiqlang. Şunda iştirokingiz kerak bólganda xabar beramiz, parolni unutsangiz, hisobga qayta kirişga yordam beramiz.',
      ru: 'Аккаунт Ensemus: {account}. Подтвердите, что это ваш адрес. Тогда мы сможем писать вам, когда потребуется ваше участие, и поможем войти, если вы забудете пароль.',
    },
  'Confirm my email address': { uz: 'Manzilimni tasdiqlaş', ru: 'Подтвердить адрес' },
  'Approve the change': { uz: 'Ózgarişni tasdiqlaş', ru: 'Подтвердить смену адреса' },
  'Use this address': { uz: 'Yangi manzilga ótiş', ru: 'Перейти на новый адрес' },
  'Save password and confirm': {
    uz: 'Parolni saqlaş va tasdiqlaş',
    ru: 'Сохранить пароль и подтвердить',
  },
  '{link}, then open the link in your email again.': {
    uz: '{link}, keyin xatdagi havolani qayta oçing.',
    ru: '{link}, затем снова откройте ссылку из письма.',
  },
  'Sign in as {email}': { uz: '{email} hisobiga kiring', ru: 'Войдите как {email}' },
  'Other choices': { uz: 'Boşqa variantlar', ru: 'Другие варианты' },
  'Made this account yourself, and want to keep its password? {link}, then open the link in your email again.':
    {
      uz: 'Bu hisobni ózingiz yaratganmisiz va parolini saqlab qolmoqçimisiz? Avval hisobga kiring: {link}. Keyin xatdagi havolani qayta oçing.',
      ru: 'Вы сами создали этот аккаунт и хотите оставить прежний пароль? Сначала войдите в него: {link}. Затем снова откройте ссылку из письма.',
    },
  'Didn’t ask for this? Close this page, and change your password to be safe.': {
    uz: 'Buni siz sóramaganmisiz? Sahifani yoping va ehtiyot şart parolingizni almaştiring.',
    ru: 'Вы этого не запрашивали? Закройте страницу и на всякий случай смените пароль.',
  },
  'Not your account? Close this page. Nothing changes, and you don’t need to do anything else.': {
    uz: 'Bu sizning hisobingiz emasmi? Sahifani yoping. Heç narsa ózgarmaydi, boşqa heç narsa qilişingiz şart emas.',
    ru: 'Это не ваш аккаунт? Закройте страницу. Ничего не изменится, больше ничего делать не нужно.',
  },
  'Ensemus with your own models': {
    uz: 'Óz AI modellaringiz bilan Ensemus',
    ru: 'Ensemus с вашими моделями ИИ',
  },
  'person:Name': { uz: 'Ism', ru: 'Имя' },
  'Continue with your company account': {
    uz: 'Korporativ hisob bilan davom etiş',
    ru: 'Продолжить с корпоративным аккаунтом',
  },
  'sign-in:your company account': { uz: 'korporativ hisob', ru: 'корпоративный аккаунт' },
};
