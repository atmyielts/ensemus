// Billing, invoices, credits, support, leaving, retention and the copy of a company’s data.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const COMPANY_ACCOUNT: Phrases = {
  'Your plan, what it includes, and the details your bills are addressed to.': {
    uz: 'Tarifingiz, unga nimalar kirişi va hisob-fakturalar kimning nomiga yozilişi.',
    ru: 'Ваш тариф, что в него входит и на кого выставляются счета.',
  },
  'Your plan change is scheduled for the end of this period. Your existing access stays until then. No data is removed.':
    {
      uz: 'Tarif joriy davr oxirida almaşadi. Ungaça hozirgi imkoniyatlaringiz saqlanadi. Heç qanday ma’lumot óçirilmaydi.',
      ru: 'Тариф сменится в конце текущего периода. До этого всё остаётся как есть. Данные не удаляются.',
    },
  'Your plan change is active. Your current billing period keeps its recorded terms.': {
    uz: 'Yangi tarif kuçga kirdi. Joriy hisob-kitob davri uçun avvalgi şartlar saqlanadi.',
    ru: 'Новый тариф действует. Для текущего расчётного периода сохраняются прежние условия.',
  },
  'Buying a plan online isn’t available for your company, so there is nothing to buy on this page. Your current plan and billing details are still here.':
    {
      uz: 'Kompaniyangiz uçun tarifni onlayn sotib oliş imkoni yóq, şuning uçun bu sahifada xarid qilib bólmaydi. Joriy tarif va tólov ma’lumotlarini esa şu yerda kórasiz.',
      ru: 'Для вашей компании покупка тарифа онлайн недоступна, поэтому купить что-либо на этой странице нельзя. Текущий тариф и платёжные данные по-прежнему здесь.',
    },
  'Credits and top-ups': { uz: 'AI kreditlari va ularni tóldiriş', ru: 'Кредиты ИИ и пополнение' },
  Subscription: { uz: 'Obuna', ru: 'Подписка' },
  'Current period': { uz: 'Joriy davr', ru: 'Текущий период' },
  'Keep subscription': { uz: 'Obunani qoldiriş', ru: 'Не отменять подписку' },
  'Cancel subscription': { uz: 'Obunani bekor qiliş', ru: 'Отменить подписку' },
  'I understand service continues until the current period ends and cancellation does not erase data.':
    {
      uz: 'Tuşunaman: xizmat joriy davr oxirigaça davom etadi, obuna bekor qilingani bilan ma’lumotlar óçirilmaydi.',
      ru: 'Я понимаю, что обслуживание продолжится до конца текущего периода, а отмена не удаляет данные.',
    },
  'Schedule cancellation': { uz: 'Davr oxirida bekor qiliş', ru: 'Отменить с конца периода' },
  'No plan yet': { uz: 'Hali tarif yóq', ru: 'Тарифа пока нет' },
  'No subscription has been started. Once your company is on a plan, its status and current billing period show here.':
    {
      uz: 'Obuna hali rasmiylaştirilmagan. Kompaniyangiz tarif tanlagaç, uning holati va joriy hisob-kitob davri şu yerda kórinadi.',
      ru: 'Подписка ещё не оформлена. Когда у компании появится тариф, здесь будут его статус и текущий расчётный период.',
    },
  'Available plans': { uz: 'Mavjud tariflar', ru: 'Доступные тарифы' },
  'No plans to choose from yet': {
    uz: 'Hozirça tanlaş uçun tariflar yóq',
    ru: 'Пока нет тарифов на выбор',
  },
  'No plans are available to your company yet. Ask Support about the plans and terms that fit you.':
    {
      uz: 'Kompaniyangiz uçun hozirça tariflar yóq. Sizga mos tarif va şartlar haqida yordam xizmatidan sórang.',
      ru: 'Для вашей компании пока нет доступных тарифов. Спросите поддержку, какие тарифы и условия вам подойдут.',
    },
  'Current plan': { uz: 'Joriy tarif', ru: 'Текущий тариф' },
  'Moving to a smaller plan happens at the end of your current billing period. Anything over the new plan’s limits becomes read-only, and your data stays.':
    {
      uz: 'Kiçikroq tarifga joriy hisob-kitob davri oxirida ótiladi. Yangi tarif çegarasidan ortiǵini faqat kóriş mumkin bóladi, ma’lumotlaringiz saqlanib qoladi.',
      ru: 'Переход на меньший тариф происходит в конце текущего расчётного периода. Всё, что выходит за его лимиты, станет доступно только для просмотра, данные сохранятся.',
    },
  'Billing details': { uz: 'Tólov ma’lumotlari', ru: 'Платёжные данные' },
  'The name and address your billing is under.': {
    uz: 'Hisob-fakturalar şu nom va manzilga yoziladi.',
    ru: 'На это название и адрес выставляются счета.',
  },
  'Ask an account administrator to update billing details.': {
    uz: 'Tólov ma’lumotlarini yangilaşni administratordan sórang.',
    ru: 'Попросите администратора обновить платёжные данные.',
  },
  'A plan change is scheduled for {date}.': {
    uz: 'Tarif almaşadigan sana: {date}.',
    ru: 'Дата смены тарифа: {date}.',
  },
  'Usage above the new limits becomes read-only; your data stays.': {
    uz: 'Yangi çegaradan ortiǵini faqat kóriş mumkin bóladi, ma’lumotlaringiz saqlanib qoladi.',
    ru: 'То, что выходит за новые лимиты, станет доступно только для просмотра, данные сохранятся.',
  },
  'Payment past due': { uz: 'Tólov muddati ótgan', ru: 'Оплата просрочена' },
  Canceled: { uz: 'Bekor qilingan', ru: 'Отменено' },
  'Cancellation is scheduled for {date}. Your data is kept.': {
    uz: 'Obuna tugaydigan sana: {date}. Ma’lumotlaringiz saqlanib qoladi.',
    ru: 'Дата отмены подписки: {date}. Ваши данные сохранятся.',
  },
  '{price} per month': { uz: 'Oyiga {price}', ru: '{price} в месяц' },
  '{price} per year': { uz: 'Yiliga {price}', ru: '{price} в год' },
  'Change to {plan}': { uz: 'Tarifga ótiş: {plan}', ru: 'Перейти на тариф: {plan}' },
  'Start {plan}': { uz: 'Obuna bóliş: {plan}', ru: 'Оформить подписку: {plan}' },
  'Change plan': { uz: 'Tarifni almaştiriş', ru: 'Сменить тариф' },
  'Start subscription': { uz: 'Obuna bóliş', ru: 'Оформить подписку' },
  'Payment terms: {count} days.': {
    uz: 'Tólov muddati: {count} kun.',
    ru: {
      one: 'Срок оплаты: {count} день.',
      few: 'Срок оплаты: {count} дня.',
      many: 'Срок оплаты: {count} дней.',
    },
  },
  'No published member cap.': {
    uz: 'Xodimlar soni çeklanmagan.',
    ru: 'Число сотрудников не ограничено.',
  },
  'Up to {count} active members.': {
    uz: 'Faol xodimlar soni {count} tagaça.',
    ru: {
      one: 'До {count} активного сотрудника.',
      few: 'До {count} активных сотрудников.',
      many: 'До {count} активных сотрудников.',
    },
  },
  'You pay your own AI model company for model use.': {
    uz: 'AI modelidan foydalaniş haqini bevosita uni taqdim etuvçi kompaniyaga tólaysiz.',
    ru: 'За использование модели ИИ вы платите напрямую её поставщику.',
  },
  'Includes {credits} each period.': {
    uz: 'Har bir davrga kiradi: {credits}.',
    ru: 'На каждый период включено: {credits}.',
  },
  'You can order a top-up if you need more.': {
    uz: 'Yetmasa, qóşimça kredit buyurtma qilişingiz mumkin.',
    ru: 'Если не хватит, можно заказать пополнение.',
  },
  'AI model use pauses when they run out.': {
    uz: 'Kreditlar tugasa, AI modelidan foydalaniş tóxtab turadi.',
    ru: 'Когда кредиты закончатся, использование модели ИИ приостановится.',
  },
  'Included features: {features}.': {
    uz: 'Tarifga kiradi: {features}.',
    ru: 'В тариф входит: {features}.',
  },
  'A file': { uz: 'Fayl', ru: 'Файл' },
  'A client': { uz: 'Mijoz', ru: 'Клиент' },
  'A project': { uz: 'Loyiha', ru: 'Проект' },
  'An item': { uz: 'Yozuv', ru: 'Запись' },
  'Waiting for an answer': { uz: 'Javob kutilmoqda', ru: 'Ожидает ответа' },
  'Agreement recorded': { uz: 'Rozilik qayd etilgan', ru: 'Согласие зафиксировано' },
  Refused: { uz: 'Rad etilgan', ru: 'Отклонено' },
  'Being worked out': { uz: 'Aniqlanmoqda', ru: 'Уточняется' },
  'Support access requests': {
    uz: 'Yordam xizmatining favqulodda kiriş sórovlari',
    ru: 'Запросы поддержки на экстренный доступ',
  },
  'Support can ask an owner to agree to it looking at one named item for a set time.': {
    uz: 'Yordam xizmati taşkilot egasidan bitta aniq yozuvni belgilangan vaqt davomida kórişga rozilik sóraşi mumkin.',
    ru: 'Поддержка может попросить у владельца организации согласие на просмотр одной конкретной записи в течение заданного времени.',
  },
  'Agreeing here does not let support see anything.': {
    uz: 'Bu yerda rozilik bersangiz ham, yordam xizmati heç narsani kóra olmaydi.',
    ru: 'Ваше согласие здесь не даёт поддержке ничего увидеть.',
  },
  'Ensemus has no way for support to open your work, so this only keeps a record that you agreed. You never need to agree to get help: write what support needs to know in your ticket.':
    {
      uz: 'Ensemus’da yordam xizmati sizning vazifalaringizni oça olmaydi, bu yerda faqat rozi bólganingiz qayd etiladi. Yordam oliş uçun rozilik beriş şart emas: yordam xizmati nimani bilişi kerak bólsa, murojaatingizda yozing.',
      ru: 'В Ensemus поддержка не может открыть ваши задачи: здесь лишь сохраняется запись о том, что вы согласились. Чтобы получить помощь, соглашаться не обязательно: напишите всё, что нужно знать поддержке, в обращении.',
    },
  'Support access requests are turned off here, so nobody can agree to a new one. You can still refuse a request that is waiting, or withdraw one you agreed to before.':
    {
      uz: 'Favqulodda kiriş sórovlari óçirib qóyilgan, şuning uçun yangi sórovga heç kim rozilik bera olmaydi. Kutayotgan sórovni rad etişingiz yoki avval bergan roziligingizni qaytarib olişingiz mumkin.',
      ru: 'Запросы на экстренный доступ отключены, поэтому согласиться на новый запрос нельзя. Вы по-прежнему можете отклонить ожидающий запрос или отозвать данное раньше согласие.',
    },
  'No requests': { uz: 'Sórovlar yóq', ru: 'Запросов нет' },
  'Back to support': { uz: 'Yordam xizmatiga qaytiş', ru: 'Вернуться к поддержке' },
  'Support has not asked to look at anything.': {
    uz: 'Yordam xizmati heç narsani kórişni sóramagan.',
    ru: 'Поддержка ничего не просила посмотреть.',
  },
  'Record no longer available': { uz: 'Yozuv endi mavjud emas', ru: 'Запись больше недоступна' },
  'Related ticket': { uz: 'Tegişli murojaat', ru: 'Связанное обращение' },
  'Why they asked': { uz: 'Sórov sababi', ru: 'Причина запроса' },
  'See the related ticket': {
    uz: 'Tegişli murojaatda yozilgan',
    ru: 'Указана в связанном обращении',
  },
  'For how long': { uz: 'Qança vaqtga', ru: 'На какое время' },
  'Support’s own approval': {
    uz: 'Yordam xizmatining óz tasdiǵi',
    ru: 'Согласование внутри поддержки',
  },
  'Your agreement': { uz: 'Sizning roziligingiz', ru: 'Ваше согласие' },
  Recorded: { uz: 'Qayd etilgan', ru: 'Зафиксировано' },
  'Not yet': { uz: 'Hali yóq', ru: 'Пока нет' },
  'Starts only after both sides agree': {
    uz: 'Ikkala tomon rozi bólgandan keyingina boşlanadi',
    ru: 'Начнётся только после согласия обеих сторон',
  },
  'Record that you agree': { uz: 'Rozilikni qayd etiş', ru: 'Зафиксировать согласие' },
  'I agree to this item and length of time. I understand this is only a record, and support still cannot see the item.':
    {
      uz: 'Şu yozuv va muddatga roziman. Bu faqat qayd ekanini, yordam xizmati yozuvni baribir kóra olmasligini tuşunaman.',
      ru: 'Я соглашаюсь на просмотр этой записи в течение указанного времени. Я понимаю, что это лишь отметка о согласии и поддержка всё равно не увидит запись.',
    },
  'Record my agreement': { uz: 'Roziligimni qayd etiş', ru: 'Зафиксировать моё согласие' },
  'Withdraw agreement': { uz: 'Rozilikni qaytarib oliş', ru: 'Отозвать согласие' },
  'Refuse request': { uz: 'Sórovni rad etiş', ru: 'Отклонить запрос' },
  'Withdraw my agreement now.': {
    uz: 'Roziligimni hozir qaytarib olaman.',
    ru: 'Отозвать моё согласие сейчас.',
  },
  'Refuse this request. Support would have to ask again.': {
    uz: 'Sórovni rad etaman. Kerak bólsa, yordam xizmati qaytadan sóraşi lozim.',
    ru: 'Отклонить этот запрос. При необходимости поддержке придётся отправить новый.',
  },
  'Confirm your identity to continue with your account request, including while service is paused.':
    {
      uz: 'Hisobga oid sórovni davom ettiriş uçun şaxsingizni tasdiqlang. Xizmat tóxtatib turilganda ham işlaydi.',
      ru: 'Подтвердите личность, чтобы продолжить работу с запросом по аккаунту. Это доступно, даже когда обслуживание приостановлено.',
    },
  'If you opened this page from a form, leave that tab open. Enter the code your authenticator app shows now, then go back to that tab and send your request again.':
    {
      uz: 'Bu sahifaga biror şakldan ótgan bólsangiz, óşa oynani yopmang. Autentifikator ilovasi hozir kórsatayotgan kodni kiriting, keyin óşa oynaga qaytib, sórovni qayta yuboring.',
      ru: 'Если вы перешли сюда из формы, не закрывайте ту вкладку. Введите код, который сейчас показывает приложение-аутентификатор, затем вернитесь на ту вкладку и отправьте запрос ещё раз.',
    },
  'Add an authenticator app before making this change. You can set one up even while service is paused.':
    {
      uz: 'Bu ózgarişdan oldin autentifikator ilovasini qóşing. Uni xizmat tóxtatib turilganda ham sozlaş mumkin.',
      ru: 'Прежде чем вносить это изменение, добавьте приложение-аутентификатор. Его можно настроить, даже когда обслуживание приостановлено.',
    },
  'Back to your account request': {
    uz: 'Hisobga oid sórovga qaytiş',
    ru: 'Вернуться к запросу по аккаунту',
  },
  'Protect your account and continue your request while service is paused.': {
    uz: 'Hisobingizni himoyalang va sórovni davom ettiring. Xizmat tóxtatib turilganda ham işlaydi.',
    ru: 'Защитите аккаунт и продолжите работу с запросом. Это доступно, даже когда обслуживание приостановлено.',
  },
  'Keep your original request open in its tab. Setting up your app does not send that request or change your organization’s service standing.':
    {
      uz: 'Sórov oçilgan oynani yopmang. Ilovani sozlaş sórovni yubormaydi va taşkilotingizga xizmat kórsatiş holatini ózgartirmaydi.',
      ru: 'Не закрывайте вкладку с запросом. Настройка приложения не отправляет запрос и не меняет статус обслуживания вашей организации.',
    },
  'Your authenticator app is already set up.': {
    uz: 'Autentifikator ilovangiz allaqaçon sozlangan.',
    ru: 'Приложение-аутентификатор уже настроено.',
  },
  'Confirm your identity': { uz: 'Şaxsingizni tasdiqlaş', ru: 'Подтвердить личность' },
  'Enter its current code to finish. An existing setup is never replaced. If the key is lost, ask whoever set up Ensemus for your company to check it’s you and reset it.':
    {
      uz: 'Yakunlaş uçun ilovadagi joriy kodni kiriting. Avval boşlangan sozlama heç qaçon almaştirilmaydi. Kalit yóqolgan bólsa, kompaniyangizda Ensemus’ni sozlagan mutaxassisdan şaxsingizni tekşirib, uni bekor qilib berişni sórang.',
      ru: 'Чтобы закончить, введите текущий код из приложения. Уже начатая настройка никогда не заменяется. Если ключ потерян, попросите специалиста, который настраивал Ensemus в вашей компании, удостовериться, что это вы, и сбросить его.',
    },
  Credits: { uz: 'AI kreditlari', ru: 'Кредиты ИИ' },
  '{credits} credits': {
    uz: '{credits} kredit',
    ru: { one: '{credits} кредит', few: '{credits} кредита', many: '{credits} кредитов' },
  },
  'How much AI model use your plan has left, and top-ups you can order when you need more.': {
    uz: 'Tarifingiz bóyiça AI modelidan yana qança foydalaniş mumkinligi va yetmaganda buyurtma qilsa bóladigan qóşimça kreditlar.',
    ru: 'Сколько использования модели ИИ осталось по тарифу и какие пополнения можно заказать, если не хватает.',
  },
  'Your company has no Ensemus credit balance. You bring your own AI model, so its company bills you for model use directly.':
    {
      uz: 'Kompaniyangizda Ensemus kreditlari hisobi yuritilmaydi. Siz óz AI modelingizdan foydalanasiz, uning haqini taqdim etuvçi kompaniya bevosita sizdan oladi.',
      ru: 'У вашей компании нет баланса кредитов Ensemus. Вы используете собственную модель ИИ, и счета за неё выставляет напрямую её поставщик.',
    },
  'Credits left': { uz: 'Qolgan kreditlar', ru: 'Осталось кредитов' },
  'Included each period': { uz: 'Har bir davrga kiradi', ru: 'Включено на каждый период' },
  'No allowance published': { uz: 'Miqdori belgilanmagan', ru: 'Объём не указан' },
  'AI model use is paused because your credits have run out. No top-up is ever bought automatically.':
    {
      uz: 'Kreditlaringiz tugagani uçun AI modelidan foydalaniş tóxtatib turilgan. Qóşimça kredit heç qaçon avtomatik sotib olinmaydi.',
      ru: 'Кредиты закончились, поэтому использование модели ИИ приостановлено. Пополнение никогда не покупается автоматически.',
    },
  'Review an available top-up below.': {
    uz: 'Quyida mavjud tóldiriş variantini kórib çiqing.',
    ru: 'Посмотрите доступные пополнения ниже.',
  },
  'Ask Support about changing your plan.': {
    uz: 'Tarifni almaştiriş haqida yordam xizmatidan sórang.',
    ru: 'Спросите поддержку о смене тарифа.',
  },
  'Available top-ups': { uz: 'Tóldiriş variantlari', ru: 'Доступные пополнения' },
  'Buying top-ups online isn’t available for your company.': {
    uz: 'Kompaniyangiz uçun kreditlarni onlayn tóldiriş imkoni yóq.',
    ru: 'Для вашей компании покупка пополнений онлайн недоступна.',
  },
  'No top-ups available': { uz: 'Tóldiriş variantlari yóq', ru: 'Нет доступных пополнений' },
  'No top-up is available for your current plan and account standing.': {
    uz: 'Joriy tarifingiz va hisobingiz holatida kreditlarni tóldirib bólmaydi.',
    ru: 'При вашем текущем тарифе и статусе аккаунта пополнение недоступно.',
  },
  '{price} before applicable tax and currency rounding. Review the invoice before payment.': {
    uz: 'Narxi: {price}, soliq va yaxlitlaşsiz. Tólovdan oldin hisob-fakturani tekşiring.',
    ru: 'Цена: {price} без учёта налога и округления. Проверьте счёт перед оплатой.',
  },
  'Review top-up': { uz: 'Tóldirişni kórib çiqiş', ru: 'Посмотреть пополнение' },
  'I request this top-up at the price shown. Credits arrive only after its invoice is paid.': {
    uz: 'Kreditlarni kórsatilgan narxda tóldirişni sórayman. Kreditlar faqat hisob-faktura tólangandan keyin qóşiladi.',
    ru: 'Я заказываю это пополнение по указанной цене. Кредиты поступят только после оплаты счёта.',
  },
  'Create top-up invoice': { uz: 'Hisob-faktura yaratiş', ru: 'Выставить счёт на пополнение' },
  'Top-up orders': { uz: 'Tóldiriş buyurtmalari', ru: 'Заказы на пополнение' },
  'No orders yet': { uz: 'Hali buyurtmalar yóq', ru: 'Заказов пока нет' },
  'No top-ups have been requested. Orders you place show here with their status.': {
    uz: 'Kredit tóldiriş hali sóralmagan. Buyurtmalaringiz va ularning holati şu yerda kórinadi.',
    ru: 'Пополнений ещё не заказывали. Здесь появятся ваши заказы и их статус.',
  },
  'Invoice being prepared': { uz: 'Hisob-faktura tayyorlanmoqda', ru: 'Готовится счёт' },
  'Waiting for payment': { uz: 'Tólov kutilmoqda', ru: 'Ожидает оплаты' },
  'Paid, credits on their way': {
    uz: 'Tólangan, kreditlar qóşilmoqda',
    ru: 'Оплачено, кредиты зачисляются',
  },
  'Credits added': { uz: 'Kreditlar qóşildi', ru: 'Кредиты зачислены' },
  'Not completed': { uz: 'Amalga oşmadi', ru: 'Не завершено' },
  'Recent credit activity': {
    uz: 'Kreditlar bóyiça sónggi amallar',
    ru: 'Последние операции с кредитами',
  },
  'No activity yet': { uz: 'Hali amallar yóq', ru: 'Операций пока нет' },
  'No credit activity yet. Credits used and added show here, newest first.': {
    uz: 'Kreditlar hali sarflanmagan va qóşilmagan. Bu yerda sarflangan va qóşilgan kreditlar kórinadi, yangilari birinçi turadi.',
    ru: 'Операций с кредитами пока не было. Здесь появятся списания и зачисления, сначала новые.',
  },
  'Credits used and added, most recent first': {
    uz: 'Sarflangan va qóşilgan kreditlar, yangilari birinçi',
    ru: 'Списания и зачисления кредитов, сначала новые',
  },
  'credits:Activity': { uz: 'Amal', ru: 'Операция' },
  'Included with your plan': { uz: 'Tarif bóyiça berilgan', ru: 'Включено в тариф' },
  'Top-up': { uz: 'Tóldiriş', ru: 'Пополнение' },
  'AI model use': { uz: 'AI modelidan foydalaniş', ru: 'Использование модели ИИ' },
  Correction: { uz: 'Tuzatiş', ru: 'Корректировка' },
  'Other change': { uz: 'Boşqa ózgariş', ru: 'Другое изменение' },
  'Prepare an encrypted copy of this organization, including while service is paused.': {
    uz: 'Taşkilot ma’lumotlarining şifrlangan nusxasini tayyorlang. Xizmat tóxtatib turilganda ham işlaydi.',
    ru: 'Подготовьте зашифрованную копию данных организации. Это доступно, даже когда обслуживание приостановлено.',
  },
  'Prepare an export': { uz: 'Eksport tayyorlaş', ru: 'Подготовить экспорт' },
  'Only an organization owner can request or download an export. It is encrypted to a public key you supply; the matching private key stays with you.':
    {
      uz: 'Eksportni faqat taşkilot egasi sóraşi va yuklab olişi mumkin. U siz bergan oçiq kalit bilan şifrlanadi, unga mos yopiq kalit ózingizda qoladi.',
      ru: 'Запросить или скачать экспорт может только владелец организации. Он шифруется вашим открытым ключом, а парный закрытый ключ остаётся у вас.',
    },
  'Restricted records are left out. The archive records what was included and omitted. Preparing an export does not restore service, import data or begin deletion.':
    {
      uz: 'Qat’iy maxfiy yozuvlar kiritilmaydi. Nimalar kiritilgani va nimalar qoldirilgani arxivda qayd etiladi. Eksport tayyorlaş xizmatni tiklamaydi, ma’lumotlarni import qilmaydi va óçirişni boşlamaydi.',
      ru: 'Строго конфиденциальные записи не включаются. В архиве указано, что в него вошло, а что нет. Подготовка экспорта не возобновляет обслуживание, не импортирует данные и не запускает удаление.',
    },
  'Your exports': { uz: 'Eksportlaringiz', ru: 'Ваши экспорты' },
  'Refresh this page to see progress. A download appears after the background export finishes its checks.':
    {
      uz: 'Jarayonni kóriş uçun sahifani yangilang. Eksport tayyor bólib, tekşiruvdan ótgaç, yuklab oliş tugmasi paydo bóladi.',
      ru: 'Обновите страницу, чтобы увидеть ход подготовки. Кнопка скачивания появится, когда экспорт будет готов и проверен.',
    },
  'Refresh exports': { uz: 'Róyxatni yangilaş', ru: 'Обновить список' },
  'File storage could not be reached. Ask for a new export once it is back.': {
    uz: 'Fayllar saqlanadigan joyga ulanib bólmadi. Aloqa tiklangaç, yangi eksport sórang.',
    ru: 'Не удалось подключиться к хранилищу файлов. Запросите новый экспорт, когда оно снова заработает.',
  },
  'A file this export needed was missing from storage.': {
    uz: 'Eksport uçun kerakli fayl saqlanadigan joyida topilmadi.',
    ru: 'В хранилище не нашлось файла, нужного для экспорта.',
  },
  'A file in storage no longer matched what was recorded for it, so the export stopped rather than copying it. Ask whoever runs Ensemus for you to look at this.':
    {
      uz: 'Saqlangan fayllardan biri u haqidagi qaydlarga mos kelmay qoldi, şuning uçun eksport uni nusxalamasdan tóxtadi. Ensemus’ni boşqaradigan mutaxassisdan buni tekşirişni sórang.',
      ru: 'Один из сохранённых файлов перестал соответствовать записи о нём, поэтому экспорт остановился и не стал его копировать. Попросите специалиста, который обслуживает Ensemus, это проверить.',
    },
  'A record did not pass the checks an archive holds to, so the export stopped rather than writing it.':
    {
      uz: 'Yozuvlardan biri arxiv uçun tekşiruvdan ótmadi, şuning uçun eksport uni yozmasdan tóxtadi.',
      ru: 'Одна из записей не прошла проверку для архива, поэтому экспорт остановился и не стал её записывать.',
    },
  'This organization has more than one archive can hold.': {
    uz: 'Taşkilot ma’lumotlari bitta arxivga siǵmaydi.',
    ru: 'Данные организации не помещаются в один архив.',
  },
  'One part of the organization could not be read, so the export stopped.': {
    uz: 'Taşkilot ma’lumotlarining bir qismini óqib bólmadi, şuning uçun eksport tóxtadi.',
    ru: 'Часть данных организации не удалось прочитать, поэтому экспорт остановился.',
  },
  'The download appears here when it is ready.': {
    uz: 'Tayyor bólgaç, yuklab oliş tugmasi şu yerda paydo bóladi.',
    ru: 'Когда экспорт будет готов, здесь появится кнопка скачивания.',
  },
  'This export did not finish.': {
    uz: 'Bu eksport oxiriga yetmadi.',
    ru: 'Этот экспорт не завершился.',
  },
  'The archive was removed from storage because it expired or data or access changed. This record stays. Ask for a new export if you need one.':
    {
      uz: 'Arxiv óçirildi: saqlaş muddati tugagan yoki ma’lumotlar va ruxsatlar ózgargan. U haqidagi qayd saqlanadi. Kerak bólsa, yangi eksport sórang.',
      ru: 'Архив удалён: истёк срок его хранения либо изменились данные или права доступа. Эта запись о нём остаётся. Если нужно, запросите новый экспорт.',
    },
  'Data or access changed after this export started, so this copy can no longer be downloaded. Ask for a new export.':
    {
      uz: 'Eksport boşlangandan keyin ma’lumotlar yoki ruxsatlar ózgargan, şuning uçun bu nusxani endi yuklab bólmaydi. Yangi eksport sórang.',
      ru: 'После начала экспорта изменились данные или права доступа, поэтому скачать эту копию уже нельзя. Запросите новый экспорт.',
    },
  'No restricted work, files or clients were recorded in these counts. Other section omissions are recorded in the archive.':
    {
      uz: 'Qat’iy maxfiy vazifalar, fayllar yoki mijozlar qayd etilmagan. Boşqa bólimlarda nimalar qoldirilgani arxivda yozilgan.',
      ru: 'Строго конфиденциальных задач, файлов и клиентов не отмечено. Что не вошло из других разделов, указано в архиве.',
    },
  '{count} pieces of restricted work': {
    uz: '{count} ta qat’iy maxfiy vazifa',
    ru: {
      one: '{count} строго конфиденциальная задача',
      few: '{count} строго конфиденциальные задачи',
      many: '{count} строго конфиденциальных задач',
    },
  },
  '{count} restricted files': {
    uz: '{count} ta qat’iy maxfiy fayl',
    ru: {
      one: '{count} строго конфиденциальный файл',
      few: '{count} строго конфиденциальных файла',
      many: '{count} строго конфиденциальных файлов',
    },
  },
  '{count} restricted clients': {
    uz: '{count} ta qat’iy maxfiy mijoz',
    ru: {
      one: '{count} строго конфиденциальный клиент',
      few: '{count} строго конфиденциальных клиента',
      many: '{count} строго конфиденциальных клиентов',
    },
  },
  'Other section omissions are recorded in the archive.': {
    uz: 'Boşqa bólimlarda nimalar qoldirilgani arxivda yozilgan.',
    ru: 'Что не вошло из других разделов, указано в архиве.',
  },
  'No exports yet. Your first one will appear here.': {
    uz: 'Hali eksportlar yóq. Birinçisi şu yerda paydo bóladi.',
    ru: 'Экспортов пока нет. Первый появится здесь.',
  },
  'Asked for {when}': { uz: 'Sóralgan: {when}', ru: 'Запрошен: {when}' },
  'export:Ready': { uz: 'Tayyor', ru: 'Готово' },
  'process:In progress': { uz: 'Bajarilmoqda', ru: 'Выполняется' },
  'Sealed to key': { uz: 'Şifrlaş kaliti', ru: 'Ключ шифрования' },
  Holds: { uz: 'Tarkibi', ru: 'Состав' },
  '{records} in {parts}, {size}': {
    uz: '{records}, {parts}, {size}',
    ru: '{records}, {parts}, {size}',
  },
  '{count} records': {
    uz: '{count} ta yozuv',
    ru: { one: '{count} запись', few: '{count} записи', many: '{count} записей' },
  },
  '{count} parts': {
    uz: '{count} qism',
    ru: { one: '{count} часть', few: '{count} части', many: '{count} частей' },
  },
  'Stays in storage until': { uz: 'Qaçongaça saqlanadi', ru: 'Хранится до' },
  'Download archive': { uz: 'Arxivni yuklab oliş', ru: 'Скачать архив' },
  'That looks like a private key, so it was not used or kept. Paste the public key. The private key stays with you, and if it has been anywhere else, make a new pair.':
    {
      uz: 'Bu yopiq kalitga óxşaydi, şuning uçun u işlatilmadi va saqlanmadi. Oçiq kalitni kiriting. Yopiq kalit faqat ózingizda turişi kerak. U boşqa joyga tuşgan bólsa, yangi kalitlar juftini yarating.',
      ru: 'Похоже, это закрытый ключ, поэтому он не использован и не сохранён. Вставьте открытый ключ. Закрытый ключ должен оставаться только у вас. Если он побывал где-то ещё, создайте новую пару ключей.',
    },
  'Your export has been asked for. It runs in the background, and this page shows how it stands. You will get a notification when it is ready.':
    {
      uz: 'Eksport sóraldi. Siz işlayverişingiz mumkin, uning holati şu sahifada kórinadi. Tayyor bólgaç, sizga bildirişnoma keladi.',
      ru: 'Экспорт запрошен. Вы можете продолжать работу, его статус виден на этой странице. Когда он будет готов, вам придёт уведомление.',
    },
  'Make a key pair on your own machine with the recipient-key tool, and paste its public key here. The matching private key stays with you, and only that key can open the archive.':
    {
      uz: 'Óz kompyuteringizda recipient-key dasturi yordamida kalitlar juftini yarating va oçiq kalitni şu yerga kiriting. Unga mos yopiq kalit ózingizda qoladi, arxivni faqat óşa kalit bilan oçiş mumkin.',
      ru: 'Создайте пару ключей на своём компьютере с помощью программы recipient-key и вставьте сюда открытый ключ. Парный закрытый ключ остаётся у вас, и открыть архив можно только им.',
    },
  'Ask for an export': { uz: 'Eksport sóraş', ru: 'Запросить экспорт' },
  'Asking for an export': { uz: 'Sórov yuborilmoqda', ru: 'Запрос отправляется' },
  'Payment status': { uz: 'Tólov holati', ru: 'Статус платежа' },
  'Card, through Paddle': { uz: 'Karta, Paddle orqali', ru: 'Карта, через Paddle' },
  'Getting your payment page ready': {
    uz: 'Tólov sahifasi tayyorlanmoqda',
    ru: 'Готовим страницу оплаты',
  },
  'This usually takes a few seconds. Check again in a moment to continue.': {
    uz: 'Odatda bu bir neça soniya oladi. Davom etiş uçun birozdan keyin qayta tekşiring.',
    ru: 'Обычно это занимает несколько секунд. Чтобы продолжить, проверьте ещё раз чуть позже.',
  },
  'Waiting for your payment': { uz: 'Tólovingiz kutilmoqda', ru: 'Ожидаем вашу оплату' },
  'Nothing has been taken yet. Finish on the payment page, and this page shows the result once the payment company confirms it.':
    {
      uz: 'Hali pul yeçilmagan. Tólovni tólov sahifasida yakunlang. Tólov tizimi tasdiqlagaç, natija şu yerda kórinadi.',
      ru: 'Деньги ещё не списаны. Завершите оплату на странице платёжной системы, и после её подтверждения здесь появится результат.',
    },
  'Your payment is being processed': {
    uz: 'Tólovingiz amalga oşirilmoqda',
    ru: 'Ваш платёж обрабатывается',
  },
  'The payment company has started your payment. Please don’t pay again: this page updates as soon as it’s confirmed.':
    {
      uz: 'Tólov tizimi tólovingizni qabul qilib, amalga oşirmoqda. Iltimos, qayta tólamang: tólov tasdiqlanişi bilan sahifa yangilanadi.',
      ru: 'Платёжная система начала обработку платежа. Пожалуйста, не платите повторно: страница обновится, как только платёж подтвердится.',
    },
  'Payment received': { uz: 'Tólov qabul qilindi', ru: 'Оплата получена' },
  'Thank you. The payment company confirmed your payment, and the invoice is paid.': {
    uz: 'Rahmat. Tólov tizimi tólovingizni tasdiqladi, hisob-faktura tólandi.',
    ru: 'Спасибо. Платёжная система подтвердила платёж, счёт оплачен.',
  },
  'This payment didn’t go through': { uz: 'Tólov ótmadi', ru: 'Платёж не прошёл' },
  'No money was taken for it. You can choose a way to pay again.': {
    uz: 'Pul yeçilmadi. Tólov usulini qaytadan tanlaşingiz mumkin.',
    ru: 'Деньги не списаны. Вы можете снова выбрать способ оплаты.',
  },
  'This payment was refunded': { uz: 'Tólov qaytarildi', ru: 'Платёж возвращён' },
  'The payment company returned this payment. We’ve let your account owners know, and support can help with what happens next.':
    {
      uz: 'Tólov tizimi bu tólovni qaytardi. Taşkilotingiz egalariga xabar berdik. Keyin nima qiliş kerakligini yordam xizmati tuşuntiradi.',
      ru: 'Платёжная система вернула этот платёж. Мы сообщили владельцам вашей организации, а поддержка подскажет, что делать дальше.',
    },
  'Invoice details': { uz: 'Hisob-faktura', ru: 'Счёт' },
  Payment: { uz: 'Tólov', ru: 'Оплата' },
  Amount: { uz: 'Summa', ru: 'Сумма' },
  'Paying with': { uz: 'Tólov usuli', ru: 'Способ оплаты' },
  'Last update': { uz: 'Oxirgi yangilaniş', ru: 'Последнее обновление' },
  'Go to the payment page': { uz: 'Tólov sahifasiga ótiş', ru: 'Перейти к оплате' },
  'Back to the invoice': { uz: 'Hisob-fakturaga qaytiş', ru: 'Вернуться к счёту' },
  'Choose a way to pay': { uz: 'Tólov usulini tanlaş', ru: 'Выбрать способ оплаты' },
  'Pay another way instead': { uz: 'Boşqa usulda tólaş', ru: 'Оплатить другим способом' },
  'I haven’t paid on this payment page, and I want to choose another way to pay.': {
    uz: 'Bu tólov sahifasida pul tólamadim va boşqa tólov usulini tanlamoqçiman.',
    ru: 'На этой странице оплата не производилась, я хочу выбрать другой способ.',
  },
  'Close this payment page': { uz: 'Bu tólov sahifasini yopiş', ru: 'Закрыть эту страницу оплаты' },
  'Pay invoice': { uz: 'Hisob-fakturani tólaş', ru: 'Оплата счёта' },
  'Pay this invoice': { uz: 'Hisob-fakturani tólaş', ru: 'Оплатить счёт' },
  'Choose how you’d like to pay. You finish on the payment company’s own secure page, then come back here to see the result.':
    {
      uz: 'Tólov usulini tanlang. Tólovni tólov tizimining himoyalangan sahifasida yakunlaysiz, keyin natijani kóriş uçun şu yerga qaytasiz.',
      ru: 'Выберите способ оплаты. Вы завершите её на защищённой странице платёжной системы, а потом вернётесь сюда и увидите результат.',
    },
  "Pay in so'm on Payme's secure page with your card.": {
    uz: 'Payme’ning himoyalangan sahifasida karta bilan sómda tólang.',
    ru: 'Оплата в сумах картой на защищённой странице Payme.',
  },
  "Pay in so'm on Click's secure page with your card.": {
    uz: 'Click’ning himoyalangan sahifasida karta bilan sómda tólang.',
    ru: 'Оплата в сумах картой на защищённой странице Click.',
  },
  'Visa or Mastercard': { uz: 'Visa yoki Mastercard', ru: 'Visa или Mastercard' },
  'Pay by card on Paddle’s secure page. Paddle processes card payments for us.': {
    uz: 'Paddle’ning himoyalangan sahifasida karta bilan tólang. Karta tólovlarini biz uçun Paddle qabul qiladi.',
    ru: 'Оплата картой на защищённой странице Paddle. Платежи по картам для нас проводит Paddle.',
  },
  'Amount due': { uz: 'Tólanadigan summa', ru: 'Сумма к оплате' },
  'This invoice is paid': { uz: 'Hisob-faktura tólangan', ru: 'Счёт оплачен' },
  'There’s nothing more to pay. You can find the receipt details on the invoice.': {
    uz: 'Boşqa tólov talab qilinmaydi. Tólov ma’lumotlari hisob-fakturada kórsatilgan.',
    ru: 'Больше ничего платить не нужно. Данные об оплате указаны в счёте.',
  },
  'A payment is already under way': { uz: 'Tólov allaqaçon boşlangan', ru: 'Оплата уже начата' },
  'See payment progress': { uz: 'Tólov holatini kóriş', ru: 'Посмотреть статус платежа' },
  'You started paying this invoice with {provider}. See how it’s going before you try another way, so you’re never charged twice.':
    {
      uz: 'Bu hisob-fakturani tólaş boşlangan, usuli: {provider}. Pul ikki marta yeçilmasligi uçun boşqa usulni tanlaşdan oldin şu tólov holatini kóring.',
      ru: 'Вы уже начали оплату этого счёта, способ: {provider}. Чтобы деньги не списались дважды, сначала посмотрите статус этого платежа, а потом пробуйте другой способ.',
    },
  'This invoice can’t be paid online': {
    uz: 'Bu hisob-fakturani onlayn tólab bólmaydi',
    ru: 'Этот счёт нельзя оплатить онлайн',
  },
  'Contact support': { uz: 'Yordam xizmatiga yoziş', ru: 'Написать в поддержку' },
  'It isn’t awaiting payment right now. Support can tell you what’s needed.': {
    uz: 'Hozir u bóyiça tólov kutilmayapti. Nima qiliş kerakligini yordam xizmati aytadi.',
    ru: 'Сейчас он не ожидает оплаты. Поддержка подскажет, что нужно сделать.',
  },
  'Online payment isn’t available for this invoice': {
    uz: 'Bu hisob-faktura uçun onlayn tólov imkoni yóq',
    ru: 'Для этого счёта онлайн-оплата недоступна',
  },
  'Support can tell you how to pay it.': {
    uz: 'Uni qanday tólaşni yordam xizmati aytadi.',
    ru: 'Поддержка подскажет, как его оплатить.',
  },
  'An owner or administrator can pay this invoice.': {
    uz: 'Bu hisob-fakturani taşkilot egasi yoki administrator tólaşi mumkin.',
    ru: 'Оплатить этот счёт может владелец организации или администратор.',
  },
  'How would you like to pay?': { uz: 'Qaysi usulda tólaysiz?', ru: 'Как вы хотите оплатить?' },
  'Language on Payme’s page': { uz: 'Payme sahifasining tili', ru: 'Язык страницы Payme' },
  'Only Payme asks for this. Click and Paddle choose for you.': {
    uz: 'Buni faqat Payme sóraydi. Click va Paddle tilni ózi tanlaydi.',
    ru: 'Это нужно только для Payme. Click и Paddle выбирают язык сами.',
  },
  'You’ll pay exactly {amount}. Nothing is charged until you confirm on the payment page.': {
    uz: 'Tólanadigan summa: {amount}. Tólov sahifasida tasdiqlamaguningizça pul yeçilmaydi.',
    ru: 'Сумма к оплате: {amount}. Деньги не спишутся, пока вы не подтвердите платёж на странице оплаты.',
  },
  'Continue to payment': { uz: 'Tólovga ótiş', ru: 'Перейти к оплате' },
  'All invoices': { uz: 'Barça hisob-fakturalar', ru: 'Все счета' },
  'Draft invoice': { uz: 'Hisob-faktura qoralamasi', ru: 'Черновик счёта' },
  'Invoice {number}': { uz: 'Hisob-faktura № {number}', ru: 'Счёт № {number}' },
  'A top-up of AI model use that you ordered.': {
    uz: 'Siz buyurtma qilgan AI kreditlari uçun.',
    ru: 'За пополнение кредитов ИИ, которое вы заказали.',
  },
  'Your plan’s terms and what was used in this period.': {
    uz: 'Tarif şartlari va şu davrda nimalardan foydalanilgani.',
    ru: 'Условия тарифа и использование за этот период.',
  },
  'This invoice is a draft. Tax and its final payable total are still being checked. Nothing has been charged.':
    {
      uz: 'Bu hisob-faktura qoralamasi. Soliq va tólanadigan yakuniy summa hali tekşirilmoqda. Pul yeçilmagan.',
      ru: 'Это черновик счёта. Налог и окончательная сумма к оплате ещё проверяются. Деньги не списаны.',
    },
  'Status: {status}.': { uz: 'Holati: {status}.', ru: 'Статус: {status}.' },
  'Paid {when}.': { uz: 'Tólangan vaqti: {when}.', ru: 'Дата оплаты: {when}.' },
  'Awaiting payment': { uz: 'Tólov kutilmoqda', ru: 'Ожидает оплаты' },
  Void: { uz: 'Bekor qilingan', ru: 'Аннулировано' },
  Paid: { uz: 'Tólangan', ru: 'Оплачено' },
  Uncollectible: { uz: 'Undiriş tóxtatilgan', ru: 'Взыскание прекращено' },
  Issued: { uz: 'Yozilgan sana', ru: 'Дата выставления' },
  'invoice:Due': { uz: 'Tólov muddati', ru: 'Оплатить до' },
  'Not issued': { uz: 'Hali yozilmagan', ru: 'Ещё не выставлен' },
  'Service period': { uz: 'Xizmat davri', ru: 'Период обслуживания' },
  'Every invoice line in {currency}': {
    uz: 'Hisob-fakturaning barça qatorlari, valyuta: {currency}',
    ru: 'Все строки счёта, валюта: {currency}',
  },
  'invoice:Description': { uz: 'Nomi', ru: 'Наименование' },
  'Platform subscription': { uz: 'Platformaga obuna', ru: 'Подписка на платформу' },
  'Prepaid usage statement': {
    uz: 'Oldindan tólangan foydalaniş hisoboti',
    ru: 'Отчёт о предоплаченном использовании',
  },
  'Approved top-up': { uz: 'Tasdiqlangan tóldiriş', ru: 'Подтверждённое пополнение' },
  Tax: { uz: 'Soliq', ru: 'Налог' },
  'Currency rounding': { uz: 'Summani yaxlitlaş', ru: 'Округление суммы' },
  'Other charge': { uz: 'Boşqa tólov', ru: 'Другое начисление' },
  model_input_tokens: { uz: 'AI modeliga yuborilgan matn', ru: 'Текст, отправленный модели ИИ' },
  model_output_tokens: { uz: 'AI modeli yozgan javob', ru: 'Ответ модели ИИ' },
  '{quantity} token': {
    uz: '{quantity} ta token',
    ru: {
      one: '{quantity} токен',
      few: '{quantity} токена',
      many: '{quantity} токенов',
    },
  },
  'Subtotal including rounding': {
    uz: 'Soliqsiz summa, yaxlitlaş bilan',
    ru: 'Сумма без налога, с округлением',
  },
  'Draft total': { uz: 'Dastlabki jami summa', ru: 'Предварительный итог' },
  Total: { uz: 'Jami', ru: 'Итого' },
  'Prepaid usage is informational and is not charged again here. This statement reflects entries recorded when the invoice was drafted. Late entries and corrections appear in {link}.':
    {
      uz: 'Oldindan tólangan foydalaniş faqat ma’lumot uçun kórsatilgan, uning uçun qayta haq olinmaydi. Hisobotda hisob-faktura tuzilgan paytgaça qayd etilgan yozuvlar aks etadi. Keçikkan yozuvlar va tuzatişlar bu yerda kórinadi: {link}.',
      ru: 'Предоплаченное использование указано для сведения и повторно не оплачивается. В отчёт вошли записи, внесённые к моменту составления счёта. Более поздние записи и корректировки смотрите здесь: {link}.',
    },
  'credit activity': { uz: 'kreditlar bóyiça amallar', ru: 'операции с кредитами' },
  'Pricing record': { uz: 'Narx nimaga asoslangan', ru: 'На чём основана цена' },
  'Plan version': { uz: 'Tarif versiyasi', ru: 'Версия тарифа' },
  'Not applicable': { uz: 'Taalluqli emas', ru: 'Не применяется' },
  'Rate card': { uz: 'Narxlar jadvali', ru: 'Прейскурант' },
  'No inference billed by Ensemus': {
    uz: 'Ensemus AI modeli uçun haq olmaydi',
    ru: 'Ensemus не взимает плату за модель ИИ',
  },
  'Billing period': { uz: 'Hisob-kitob davri', ru: 'Расчётный период' },
  'Explicit top-up order': {
    uz: 'Alohida tóldiriş buyurtmasi',
    ru: 'Отдельный заказ на пополнение',
  },
  'Latest invoices': { uz: 'Sónggi hisob-fakturalar', ru: 'Последние счета' },
  'Bills for your plan and for any top-ups you ordered.': {
    uz: 'Tarif va siz buyurtma qilgan kreditlar uçun hisob-fakturalar.',
    ru: 'Счета за тариф и заказанные пополнения.',
  },
  'No invoices yet': { uz: 'Hali hisob-fakturalar yóq', ru: 'Счетов пока нет' },
  'No invoices have been created. Bills for your plan and top-ups appear here.': {
    uz: 'Hisob-faktura hali yaratilmagan. Tarif va kredit tóldiriş uçun hisob-fakturalar şu yerda kórinadi.',
    ru: 'Счета ещё не создавались. Здесь появятся счета за тариф и пополнения.',
  },
  'Invoices, most recent first': {
    uz: 'Hisob-fakturalar, yangilari birinçi',
    ru: 'Счета, сначала новые',
  },
  'Before final tax': { uz: 'Yakuniy soliq hisoblanmagan', ru: 'Без окончательного налога' },
  'Older invoices': { uz: 'Oldingi hisob-fakturalar', ru: 'Более ранние счета' },
  'Being checked with the payment company': {
    uz: 'Tólov tizimida tekşirilmoqda',
    ru: 'Проверяется у платёжной системы',
  },
  'Didn’t go through': { uz: 'Ótmadi', ru: 'Не прошло' },
  'Result not known yet': { uz: 'Natijasi hali noma’lum', ru: 'Результат пока неизвестен' },
  'Finish or close that payment before you try another way, so you’re never charged twice.': {
    uz: 'Pul ikki marta yeçilmasligi uçun boşqa usulni tanlaşdan oldin óşa tólovni yakunlang yoki yoping.',
    ru: 'Чтобы деньги не списались дважды, завершите или закройте этот платёж, прежде чем пробовать другой способ.',
  },
  'We couldn’t confirm whether the last payment went through, so nothing more will be charged. Check your bank or card statement, then contact support or confirm below that you were not charged.':
    {
      uz: 'Oxirgi tólov ótgan-ótmaganini aniqlay olmadik, şuning uçun boşqa pul yeçilmaydi. Bank yoki karta kóçirmasini tekşiring, keyin yordam xizmatiga yozing yoki quyida pul yeçilmaganini tasdiqlang.',
      ru: 'Нам не удалось узнать, прошёл ли последний платёж, поэтому больше ничего списываться не будет. Проверьте выписку по счёту или карте, затем напишите в поддержку или подтвердите ниже, что деньги не списаны.',
    },
  'A payment for this invoice is being processed. Please don’t pay again. This page shows the result once it’s confirmed.':
    {
      uz: 'Bu hisob-faktura bóyiça tólov amalga oşirilmoqda. Iltimos, qayta tólamang. Tasdiqlangaç, natija şu sahifada kórinadi.',
      ru: 'Платёж по этому счёту обрабатывается. Пожалуйста, не платите повторно. Когда он подтвердится, результат появится на этой странице.',
    },
  'An owner or administrator of your organization can pay this online.': {
    uz: 'Buni taşkilotingiz egasi yoki administratori onlayn tólaşi mumkin.',
    ru: 'Оплатить онлайн может владелец или администратор вашей организации.',
  },
  'Ask support how to pay': {
    uz: 'Qanday tólaşni yordam xizmatidan sóraş',
    ru: 'Спросить поддержку, как оплатить',
  },
  'No card or online payment is available for an invoice in {currency} here, and nothing is charged automatically. Support can tell you how to pay it. Once your payment is recorded, this invoice shows as paid.':
    {
      uz: 'Valyutasi {currency} bólgan hisob-fakturani bu yerda karta bilan yoki onlayn tólab bólmaydi, pul avtomatik yeçilmaydi. Qanday tólaşni yordam xizmati aytadi. Tólov qayd etilgaç, hisob-faktura tólangan deb kórsatiladi.',
      ru: 'Счёт в валюте {currency} здесь нельзя оплатить картой или онлайн, автоматически ничего не списывается. Поддержка подскажет, как его оплатить. Когда платёж будет учтён, счёт отобразится как оплаченный.',
    },
  'This invoice is no longer being collected. Contact support if you want to pay it.': {
    uz: 'Bu hisob-faktura bóyiça tólov endi talab qilinmaydi. Tólamoqçi bólsangiz, yordam xizmatiga yozing.',
    ru: 'Оплата по этому счёту больше не взыскивается. Если хотите его оплатить, напишите в поддержку.',
  },
  'Payments tried for this invoice': {
    uz: 'Bu hisob-faktura bóyiça tólovlar',
    ru: 'Платежи по этому счёту',
  },
  'Confirm you were not charged': {
    uz: 'Pul yeçilmaganini tasdiqlaş',
    ru: 'Подтвердить, что деньги не списаны',
  },
  'I have checked with the payment company or our bank, and this payment did not take any money. This closes it, so the invoice can be paid another way.':
    {
      uz: 'Tólov tizimi yoki bankimizdan aniqladim: bu tólov bóyiça pul yeçilmagan. Tólov yopiladi va hisob-fakturani boşqa usulda tólaş mumkin bóladi.',
      ru: 'Платёжная система или наш банк подтвердили, что по этому платежу деньги не списаны. Он будет закрыт, и счёт можно будет оплатить другим способом.',
    },
  'Confirm no charge': { uz: 'Pul yeçilmagan, tasdiqlayman', ru: 'Подтвердить: деньги не списаны' },
  'Export your data, complete the agreed transition, and receive a report of verified erasure and retained records.':
    {
      uz: 'Ma’lumotlaringizni eksport qiling, kelişilgan ótiş davrini yakunlang va nimalar óçirilgani hamda nimalar saqlanib qolgani haqida hisobot oling.',
      ru: 'Экспортируйте данные, завершите согласованный переходный период и получите отчёт о том, что удалено, а что сохранено.',
    },
  'Leaving stops new work. Billing, support, exports and this page stay available during the transition. Erasure happens only once every check below is met, and this page cannot start it.':
    {
      uz: 'Ensemus’dan foydalaniş tóxtatilsa, yangi iş boşlab bólmaydi. Ótiş davrida tólovlar, yordam xizmati, eksport va şu sahifa oçiq qoladi. Ma’lumotlar faqat quyidagi barça şartlar bajarilgaç óçiriladi, óçirişni bu sahifadan boşlab bólmaydi.',
      ru: 'Прекращение работы с Ensemus останавливает новые задачи. В переходный период остаются доступны оплата, поддержка, экспорт и эта страница. Данные удаляются только после того, как выполнены все условия ниже, и запустить удаление с этой страницы нельзя.',
    },
  'Prepare your data export': {
    uz: 'Ma’lumotlar eksportini tayyorlaş',
    ru: 'Подготовить экспорт данных',
  },
  'Leaving can’t be requested from this page for your company. Contact support to arrange the next steps.':
    {
      uz: 'Kompaniyangiz uçun bu sórovni şu sahifadan yuborib bólmaydi. Keyingi qadamlarni kelişiş uçun yordam xizmatiga yozing.',
      ru: 'Ваша компания не может подать такой запрос с этой страницы. Напишите в поддержку, чтобы договориться о дальнейших шагах.',
    },
  'Request recorded': { uz: 'Sórov qabul qilindi', ru: 'Запрос принят' },
  'Export offered': { uz: 'Eksport taklif qilindi', ru: 'Экспорт предложен' },
  'Contractual transition': {
    uz: 'Şartnoma bóyiça ótiş davri',
    ru: 'Переходный период по договору',
  },
  'Ending work and connections': {
    uz: 'Işlar va ulanişlar yakunlanmoqda',
    ru: 'Завершаются работа и подключения',
  },
  'Waiting for the data to be erased': {
    uz: 'Ma’lumotlar óçirilişi kutilmoqda',
    ru: 'Ожидается удаление данных',
  },
  'Erasure in progress': { uz: 'Ma’lumotlar óçirilmoqda', ru: 'Данные удаляются' },
  'Deletion verified': { uz: 'Óçirilgani tekşirildi', ru: 'Удаление проверено' },
  'Report recorded': { uz: 'Hisobot tayyor', ru: 'Отчёт сохранён' },
  Pending: { uz: 'Kutilmoqda', ru: 'Ожидается' },
  'Transition ends': { uz: 'Ótiş davri tugaydi', ru: 'Окончание переходного периода' },
  'Not yet recorded from your agreement': {
    uz: 'Şartnomangizdagi sana hali kiritilmagan',
    ru: 'Дата из вашего договора ещё не внесена',
  },
  'Active legal holds': {
    uz: 'Óçirişga qóyilgan amaldagi taqiqlar',
    ru: 'Действующие запреты на удаление',
  },
  'Unsettled external actions or payments': {
    uz: 'Natijasi aniqlanmagan taşqi amallar yoki tólovlar',
    ru: 'Внешние действия и платежи с невыясненным результатом',
  },
  'Active legal holds prevent erasure. An organization owner can review them under {link}.': {
    uz: 'Amaldagi taqiqlar tufayli ma’lumotlarni óçirib bólmaydi. Taşkilot egasi ularni şu bólimda kórişi mumkin: {link}.',
    ru: 'Данные нельзя удалить, пока действуют запреты. Владелец организации может посмотреть их в разделе: {link}.',
  },
  'legal holds': { uz: 'óçirişga taqiqlar', ru: 'запреты на удаление' },
  'Some actions may have reached an external service. Their outcomes must be settled before erasure can proceed.':
    {
      uz: 'Ba’zi amallar taşqi xizmatga yetib borgan bólişi mumkin. Óçirişni davom ettirişdan oldin ularning natijasini aniqlaş kerak.',
      ru: 'Некоторые действия могли дойти до внешнего сервиса. Прежде чем продолжить удаление, нужно выяснить их результат.',
    },
  'Recorded erasure report': { uz: 'Óçiriş haqidagi hisobot', ru: 'Отчёт об удалении' },
  '{records} records and {files} files were erased. {kinds} kinds of record were checked and are now empty.':
    {
      uz: 'Óçirilgan yozuvlar: {records}, fayllar: {files}. Tekşirilgan yozuv turlari: {kinds}, ularda heç narsa qolmagan.',
      ru: 'Удалено записей: {records}, файлов: {files}. Проверено видов записей: {kinds}, в них ничего не осталось.',
    },
  '{records} records are still here. Whoever runs Ensemus for you can see which, and has to finish removing them.':
    {
      uz: 'Hali óçirilmagan yozuvlar: {records}. Qaysilari ekanini Ensemus’ni boşqaradigan mutaxassis kóradi, u óçirişni oxiriga yetkazişi kerak.',
      ru: 'Ещё не удалено записей: {records}. Какие именно, видит специалист, который обслуживает Ensemus, и он должен завершить их удаление.',
    },
  'Billing records, audit, deletion evidence, account identities and backups retained under their published rules are listed as exceptions in the erasure report.':
    {
      uz: 'Belgilangan qoidalar bóyiça saqlanadigan tólov yozuvlari, amallar tarixi, óçirilganini tasdiqlovçi ma’lumotlar, foydalanuvçi hisoblari va zaxira nusxalar hisobotda istisno sifatida kórsatilgan.',
      ru: 'Платёжные записи, история действий, подтверждения удаления, данные аккаунтов и резервные копии, которые хранятся по установленным правилам, указаны в отчёте как исключения.',
    },
  'Cancel offboarding': {
    uz: 'Bekor qiliş va Ensemus’da qoliş',
    ru: 'Отменить и остаться в Ensemus',
  },
  'I want this organization to stay. Its previous service standing will be restored, while any other existing restrictions remain.':
    {
      uz: 'Taşkilot Ensemus’da qolişini xohlayman. Xizmat avvalgi holatiga qaytadi, boşqa amaldagi çeklovlar esa saqlanadi.',
      ru: 'Я хочу, чтобы организация осталась в Ensemus. Прежний статус обслуживания восстановится, а другие действующие ограничения сохранятся.',
    },
  'Request offboarding': {
    uz: 'Foydalanişni tóxtatişni sóraş',
    ru: 'Запросить прекращение работы',
  },
  'Requesting offboarding': { uz: 'Sórov yuborilmoqda', ru: 'Запрос отправляется' },
  'Your offboarding request is recorded. Review its current status above.': {
    uz: 'Sórovingiz qabul qilindi. Uning joriy holati yuqorida kórsatilgan.',
    ru: 'Ваш запрос принят. Его текущий статус показан выше.',
  },
  'Type {name} exactly to confirm.': {
    uz: 'Tasdiqlaş uçun nomni aynan şunday yozing: {name}',
    ru: 'Для подтверждения введите название точно так: {name}',
  },
  'I understand that new work will stop and offboarding will begin. This request does not erase data automatically.':
    {
      uz: 'Yangi işlar tóxtaşini va Ensemus’dan foydalanişni yakunlaş jarayoni boşlanişini tuşunaman. Bu sórov ma’lumotlarni avtomatik óçirmaydi.',
      ru: 'Я понимаю, что новые задачи остановятся и начнётся прекращение работы с Ensemus. Этот запрос не удаляет данные автоматически.',
    },
  'Reason for cancelling': { uz: 'Bekor qiliş sababi', ru: 'Причина отмены' },
  'Our organization has decided to stay': {
    uz: 'Taşkilotimiz qolişga qaror qildi',
    ru: 'Наша организация решила остаться',
  },
  'Choose a reason': { uz: 'Sababni tanlang', ru: 'Выберите причину' },
  'Reason for releasing this hold': {
    uz: 'Taqiqni bekor qiliş sababi',
    ru: 'Причина снятия запрета',
  },
  'Our organization requests release of this hold': {
    uz: 'Taşkilotimiz bu taqiqni bekor qilişni sóraydi',
    ru: 'Наша организация просит снять этот запрет',
  },
  client: { uz: 'Mijoz', ru: 'Клиент' },
  project: { uz: 'Loyiha', ru: 'Проект' },
  'work unit': { uz: 'Vazifa', ru: 'Задача' },
  artifact: { uz: 'Fayl', ru: 'Файл' },
  'Preserve records while a matter remains open. Only an organization owner can manage holds.': {
    uz: 'Huquqiy iş yopilmaguniça yozuvlarni óçirişni taqiqlang. Taqiqlarni faqat taşkilot egasi boşqaradi.',
    ru: 'Запретите удалять записи, пока идёт судебное или другое юридическое дело. Управлять запретами может только владелец организации.',
  },
  'No legal holds': { uz: 'Taqiqlar yóq', ru: 'Запретов нет' },
  'No legal holds have been recorded. Place one below to keep records from being removed while a legal matter is open.':
    {
      uz: 'Óçirişga taqiq hali qóyilmagan. Huquqiy iş davom etayotganda yozuvlar óçirilmasligi uçun quyida taqiq qóying.',
      ru: 'Запреты на удаление ещё не вводились. Чтобы записи не удалили, пока идёт юридическое дело, введите запрет ниже.',
    },
  'Active · records preserved': {
    uz: 'Amalda · yozuvlar saqlanmoqda',
    ru: 'Действует · записи сохраняются',
  },
  Released: { uz: 'Bekor qilingan', ru: 'Снято' },
  'Placed {date}': { uz: 'Qóyilgan: {date}', ru: 'Введён: {date}' },
  'Released {date}': { uz: 'Bekor qilingan: {date}', ru: 'Снят: {date}' },
  'Entire organization': { uz: 'Butun taşkilot', ru: 'Вся организация' },
  'Recorded scope': { uz: 'Qayd etilgan yozuv', ru: 'Указанная запись' },
  'Release this hold': { uz: 'Bu taqiqni bekor qiliş', ru: 'Снять этот запрет' },
  'I confirm that this hold can be released. Applicable retention and deletion requests may then remove these records.':
    {
      uz: 'Bu taqiqni bekor qiliş mumkinligini tasdiqlayman. Şundan keyin yozuvlar saqlaş muddati qoidalari yoki óçiriş sórovlari bóyiça óçirilişi mumkin.',
      ru: 'Я подтверждаю, что этот запрет можно снять. После этого записи могут быть удалены по правилам хранения или по запросам на удаление.',
    },
  'Release hold': { uz: 'Taqiqni bekor qiliş', ru: 'Снять запрет' },
  'Place a hold': { uz: 'Taqiq qóyiş', ru: 'Ввести запрет' },
  'Legal hold placed. Records within its scope must be preserved until it is released.': {
    uz: 'Óçiriş taqiqlandi. Taqiq bekor qilinmaguniça tanlangan yozuvlar saqlanişi şart.',
    ru: 'Запрет на удаление введён. Пока он не снят, выбранные записи должны сохраняться.',
  },
  'Matter reference': { uz: 'Huquqiy iş raqami', ru: 'Номер дела' },
  'Use a reference only. Do not enter details of the matter.': {
    uz: 'Faqat raqam yoki belgini yozing. Iş tafsilotlarini kiritmang.',
    ru: 'Укажите только номер или обозначение. Не описывайте суть дела.',
  },
  'Records to preserve': { uz: 'Saqlanadigan yozuvlar', ru: 'Какие записи сохранить' },
  'Select one or more records. A client or project also preserves its related files. This list shows up to 100 records per category; the entire-organization option covers all records.':
    {
      uz: 'Bir yoki bir neça yozuvni tanlang. Mijoz yoki loyiha tanlansa, unga tegişli fayllar ham saqlanadi. Róyxatda har bir turdan kópi bilan 100 ta yozuv kórinadi, “Butun taşkilot” varianti esa barça yozuvlarni qamrab oladi.',
      ru: 'Выберите одну или несколько записей. Вместе с клиентом или проектом сохраняются и связанные файлы. В списке не больше 100 записей каждого вида, а вариант «Вся организация» охватывает все записи.',
    },
  'Place legal hold': { uz: 'Óçirişni taqiqlaş', ru: 'Запретить удаление' },
  'Placing hold': { uz: 'Taqiq qóyilmoqda', ru: 'Запрет вводится' },
  Retention: { uz: 'Saqlaş muddati', ru: 'Сроки хранения' },
  'Retention periods come from your approved policies. With no matching rule, records are kept.': {
    uz: 'Saqlaş muddatlari kompaniyangizda tasdiqlangan qoidalarga asoslanadi. Mos qoida bólmasa, yozuvlar saqlanaveradi.',
    ru: 'Сроки хранения берутся из правил, утверждённых в вашей компании. Если подходящего правила нет, записи сохраняются.',
  },
  'Current rules': { uz: 'Amaldagi qoidalar', ru: 'Действующие правила' },
  'No retention rules have been set. Nothing is automatically deleted by a retention sweep.': {
    uz: 'Saqlaş qoidalari hali belgilanmagan. Muddat bóyiça heç narsa avtomatik óçirilmaydi.',
    ru: 'Правила хранения ещё не заданы. По сроку ничего автоматически не удаляется.',
  },
  'Approved retention rules': {
    uz: 'Tasdiqlangan saqlaş qoidalari',
    ru: 'Утверждённые правила хранения',
  },
  'Data category': { uz: 'Ma’lumot turi', ru: 'Вид данных' },
  Classification: { uz: 'Maxfiylik darajasi', ru: 'Уровень конфиденциальности' },
  'Keep for': { uz: 'Saqlaş muddati', ru: 'Срок хранения' },
  'Sign-off': { uz: 'Asos', ru: 'Основание' },
  'Other classifications': { uz: 'Boşqa darajalar', ru: 'Остальные уровни' },
  Indefinitely: { uz: 'Muddatsiz', ru: 'Бессрочно' },
  'Set a rule': { uz: 'Qoida belgilaş', ru: 'Задать правило' },
  'Recent sweeps': {
    uz: 'Muddati ótgan ma’lumotlarni sónggi tozalaşlar',
    ru: 'Последние очистки данных с истёкшим сроком',
  },
  'No retention sweep has been recorded.': {
    uz: 'Bunday tozalaş hali bólmagan.',
    ru: 'Таких очисток ещё не было.',
  },
  '{removed} records removed, {held} held.': {
    uz: 'Óçirilgan yozuvlar: {removed}, taqiq tufayli saqlangan: {held}.',
    ru: 'Удалено записей: {removed}, сохранено из-за запрета: {held}.',
  },
  'Not finished': { uz: 'Tugallanmagan', ru: 'Не завершено' },
  'Record removal blocks access and queues stored bytes for the normal verified purge process. A sweep does not override legal holds.':
    {
      uz: 'Yozuv óçirilişi bilan u yopiladi, fayllari esa odatdagi tartibda, tekşiruv bilan butunlay óçirilişini kutadi. Tozalaş óçirişga qóyilgan taqiqlarni çetlab ótmaydi.',
      ru: 'При удалении записи доступ к ней закрывается, а её файлы ставятся в очередь на окончательное удаление с проверкой. Очистка не отменяет запретов на удаление.',
    },
  'Page completed': { uz: 'Navbatdagi qism kórib çiqildi', ru: 'Очередная часть обработана' },
  'Held records preserved': {
    uz: 'Óçiriş taqiqlangan yozuvlar saqlab qolindi',
    ru: 'Записи под запретом на удаление сохранены',
  },
  'Retained by another mechanism': {
    uz: 'Boşqa qoidalar bóyiça saqlanadi',
    ru: 'Хранится по другим правилам',
  },
  'Retained indefinitely': { uz: 'Muddatsiz saqlanadi', ru: 'Хранится бессрочно' },
  'Source is not connected': {
    uz: 'Ma’lumotlar manbasi ulanmagan',
    ru: 'Источник данных не подключён',
  },
  'Source needs safe paging': {
    uz: 'Bu ma’lumotlarni hozirça qismlarga bólib xavfsiz óçirib bólmaydi',
    ru: 'Эти данные пока нельзя безопасно удалять по частям',
  },
  'Sweep needs attention': {
    uz: 'Tozalaş tugamadi, tekşiriş kerak',
    ru: 'Очистка не завершилась, нужна проверка',
  },
  'transaction records': { uz: 'Operatsiyalar yozuvlari', ru: 'Записи об операциях' },
  'work unit history': { uz: 'Vazifalar tarixi', ru: 'История задач' },
  'raw files': { uz: 'Vazifalardagi fayllar va izohlar', ru: 'Файлы и комментарии в задачах' },
  'files and comments on work': {
    uz: 'Vazifalardagi fayllar va izohlar',
    ru: 'Файлы и комментарии в задачах',
  },
  'search indexes': { uz: 'Qidiruv ma’lumotlari', ru: 'Данные для поиска' },
  'derived embeddings': {
    uz: 'Ma’no bóyiça qidiruv ma’lumotlari',
    ru: 'Данные для поиска по смыслу',
  },
  'model outputs': { uz: 'AI modeli javoblari', ru: 'Ответы модели ИИ' },
  'operational traces': {
    uz: 'Tizim işlaşi haqidagi texnik yozuvlar',
    ru: 'Технические записи о работе системы',
  },
  'audit logs': { uz: 'Amallar tarixi', ru: 'История действий' },
  'temporary debug captures': {
    uz: 'Nosozliklarni aniqlaş uçun vaqtinçalik yozuvlar',
    ru: 'Временные записи для поиска неисправностей',
  },
  public: { uz: 'Oçiq', ru: 'Открыто' },
  internal: { uz: 'Içki', ru: 'Для сотрудников' },
  confidential: { uz: 'Maxfiy', ru: 'Конфиденциально' },
  restricted: { uz: 'Qat’iy maxfiy', ru: 'Строго конфиденциально' },
  'Retention rule saved. It replaces the previous rule for this category and classification.': {
    uz: 'Saqlaş qoidasi saqlandi. U şu ma’lumot turi va maxfiylik darajasi uçun avvalgi qoidaning órnini egalladi.',
    ru: 'Правило хранения сохранено. Оно заменило прежнее правило для этого вида данных и уровня конфиденциальности.',
  },
  'All classifications without their own rule': {
    uz: 'Alohida qoidasi yóq barça darajalar',
    ru: 'Все уровни без отдельного правила',
  },
  'Retention period in days': { uz: 'Saqlaş muddati, kun', ru: 'Срок хранения в днях' },
  Optional: { uz: 'Ixtiyoriy', ru: 'Необязательно' },
  'Leave empty to retain indefinitely. Enter only a period approved for this data. Audit logs and transaction records are retained by their own mechanism.':
    {
      uz: 'Muddatsiz saqlaş uçun bóş qoldiring. Faqat şu ma’lumotlar uçun tasdiqlangan muddatni kiriting. Amallar tarixi va operatsiyalar yozuvlari alohida qoidalar bóyiça saqlanadi.',
      ru: 'Чтобы хранить бессрочно, оставьте поле пустым. Указывайте только срок, утверждённый для этих данных. История действий и записи об операциях хранятся по отдельным правилам.',
    },
  'Sign-off reference': { uz: 'Asos hujjat raqami', ru: 'Номер документа-основания' },
  'Reference the approved policy or agreement. Do not paste its contents.': {
    uz: 'Tasdiqlangan tartib yoki kelişuvni kórsating. Uning matnini kiritmang.',
    ru: 'Укажите утверждённый порядок или соглашение. Не вставляйте сам текст документа.',
  },
  'Saving rule': { uz: 'Qoida saqlanmoqda', ru: 'Правило сохраняется' },
  'Save retention rule': { uz: 'Saqlaş qoidasini saqlaş', ru: 'Сохранить правило хранения' },
  account: { uz: 'Hisob', ru: 'Аккаунт' },
  billing: { uz: 'Tólovlar', ru: 'Оплата' },
  incident: { uz: 'Nosozlik', ru: 'Сбой' },
  security: { uz: 'Xavfsizlik', ru: 'Безопасность' },
  other: { uz: 'Boşqa', ru: 'Другое' },
  open: { uz: 'Oçiq', ru: 'Открыто' },
  'ticket:Open': { uz: 'Oçiq', ru: 'Открыто' },
  'waiting on customer': { uz: 'Javobingiz kutilmoqda', ru: 'Ожидается ваш ответ' },
  'waiting on support': { uz: 'Yordam xizmati javobi kutilmoqda', ru: 'Ожидается ответ поддержки' },
  resolved: { uz: 'Hal qilingan', ru: 'Решено' },
  closed: { uz: 'Yopilgan', ru: 'Закрыто' },
  'Waiting for your reply': { uz: 'Javobingiz kutilmoqda', ru: 'Ожидается ваш ответ' },
  'Waiting for support': {
    uz: 'Yordam xizmati javobi kutilmoqda',
    ru: 'Ожидается ответ поддержки',
  },
  Resolved: { uz: 'Hal qilingan', ru: 'Решено' },
  'Updated {date}': { uz: 'Yangilangan: {date}', ru: 'Обновлено: {date}' },
  'Support ticket': { uz: 'Yordam xizmatiga murojaat', ru: 'Обращение в поддержку' },
  'All tickets': { uz: 'Barça murojaatlar', ru: 'Все обращения' },
  "This conversation is visible to support and your organization's administrators. Keep secrets and credentials out of messages.":
    {
      uz: 'Bu yozişmani yordam xizmati va taşkilotingiz administratorlari kóradi. Xabarlarda maxfiy ma’lumotlar va parollarni yozmang.',
      ru: 'Эту переписку видят поддержка и администраторы вашей организации. Не указывайте в сообщениях секретные данные и пароли.',
    },
  'Your organization': { uz: 'Taşkilotingiz', ru: 'Ваша организация' },
  'Erasure has started. This conversation is read-only.': {
    uz: 'Ma’lumotlarni óçiriş boşlangan. Bu yozişmani endi faqat óqiş mumkin.',
    ru: 'Началось удаление данных. Эту переписку теперь можно только читать.',
  },
  'This ticket is closed. You can open a new ticket for another issue.': {
    uz: 'Bu murojaat yopilgan. Boşqa masala bóyiça yangi murojaat yuborişingiz mumkin.',
    ru: 'Это обращение закрыто. По другому вопросу можно создать новое.',
  },
  Reply: { uz: 'Javob', ru: 'Ответ' },
  'Close this ticket': { uz: 'Murojaatni yopiş', ru: 'Закрыть обращение' },
  'This conversation is finished. Any new issue will need a new ticket.': {
    uz: 'Yozişma yakunlandi. Yangi masala uçun yangi murojaat kerak bóladi.',
    ru: 'Переписка завершена. Для нового вопроса понадобится новое обращение.',
  },
  'Close ticket': { uz: 'Yopiş', ru: 'Закрыть' },
  'Ask for help with your account, billing, an incident or security.': {
    uz: 'Hisob, tólov, nosozlik yoki xavfsizlik bóyiça yordam sórang.',
    ru: 'Обратитесь за помощью по аккаунту, оплате, сбою или безопасности.',
  },
  "Support sees what you write in your tickets. It has no default access to your organization's work or other records.":
    {
      uz: 'Yordam xizmati faqat murojaatlaringizda yozganlaringizni kóradi. Taşkilotingiz vazifalari va boşqa yozuvlari unga odatda oçiq emas.',
      ru: 'Поддержка видит то, что вы пишете в обращениях. Доступа к задачам и другим записям вашей организации у неё по умолчанию нет.',
    },
  'When support is available': {
    uz: 'Yordam xizmatining iş vaqti',
    ru: 'Когда работает поддержка',
  },
  'Within published coverage. Times below use {zone}.': {
    uz: 'Yordam xizmati hozir işlayapti. Quyidagi vaqtlarning mintaqasi: {zone}.',
    ru: 'Поддержка сейчас работает. Часовой пояс расписания: {zone}.',
  },
  'Outside published coverage. Times below use {zone}.': {
    uz: 'Yordam xizmati hozir işlamayapti. Quyidagi vaqtlarning mintaqasi: {zone}.',
    ru: 'Поддержка сейчас не работает. Часовой пояс расписания: {zone}.',
  },
  'No support coverage hours have been published.': {
    uz: 'Yordam xizmatining iş vaqti kórsatilmagan.',
    ru: 'Часы работы поддержки не указаны.',
  },
  'Your tickets': { uz: 'Murojaatlaringiz', ru: 'Ваши обращения' },
  'No tickets yet': { uz: 'Hali murojaatlar yóq', ru: 'Обращений пока нет' },
  'No support tickets are visible to you yet. Open one below and replies show here.': {
    uz: 'Sizga kórinadigan murojaatlar hali yóq. Quyida murojaat yuboring, javoblar şu yerda kórinadi.',
    ru: 'Доступных вам обращений пока нет. Создайте обращение ниже, и ответы появятся здесь.',
  },
  'Open a ticket': { uz: 'Yangi murojaat', ru: 'Новое обращение' },
  'Say what happened and what you need. Support replies here.': {
    uz: 'Nima bólganini va nima kerakligini yozing. Yordam xizmati şu yerda javob beradi.',
    ru: 'Опишите, что случилось и что вам нужно. Поддержка ответит здесь.',
  },
  'Erasure has started. Existing tickets are read-only.': {
    uz: 'Ma’lumotlarni óçiriş boşlangan. Mavjud murojaatlarni endi faqat óqiş mumkin.',
    ru: 'Началось удаление данных. Существующие обращения теперь можно только читать.',
  },
  'Review support access requests': {
    uz: 'Favqulodda kiriş sórovlarini kóriş',
    ru: 'Посмотреть запросы на экстренный доступ',
  },
  'Reply added.': { uz: 'Javob qóşildi.', ru: 'Ответ добавлен.' },
  Category: { uz: 'Turi', ru: 'Категория' },
  'Your reply': { uz: 'Javobingiz', ru: 'Ваш ответ' },
  'Do not paste secrets, credentials or unnecessary personal information.': {
    uz: 'Maxfiy ma’lumotlar, parollar va ortiqça şaxsiy ma’lumotlarni yozmang.',
    ru: 'Не указывайте секретные данные, пароли и лишние личные сведения.',
  },
  'Add reply': { uz: 'Javob yuboriş', ru: 'Отправить ответ' },
  'Adding reply': { uz: 'Javob yuborilmoqda', ru: 'Ответ отправляется' },
  'Open support ticket': { uz: 'Murojaatni yuboriş', ru: 'Отправить обращение' },
  'Opening ticket': { uz: 'Murojaat yuborilmoqda', ru: 'Обращение отправляется' },
  'Your entered details are still here and have not been saved. Trying again uses the same original version.':
    {
      uz: 'Kiritgan ma’lumotlaringiz şu yerda turibdi, lekin saqlanmagan. Qayta urinilganda ham óşa avvalgi versiya asos qilib olinadi.',
      ru: 'Введённые вами данные остались здесь, но не сохранены. При повторной попытке за основу берётся та же исходная версия.',
    },
  'To use the latest saved details, reload and discard this draft. Copy anything you want to keep before choosing to reload.':
    {
      uz: 'Oxirgi saqlangan ma’lumotlarni oliş uçun sahifani yangilang. Bunda qoralamangiz óçib ketadi, şuning uçun kerakli joylarini oldindan nusxalab oling.',
      ru: 'Чтобы получить последние сохранённые данные, обновите страницу. Черновик при этом удалится, поэтому заранее скопируйте всё, что хотите оставить.',
    },
  'Reload and discard my draft': {
    uz: 'Yangilaş va qoralamani óçiriş',
    ru: 'Обновить и удалить черновик',
  },
  'Confirm your identity in another tab': {
    uz: 'Şaxsingizni boşqa oynada tasdiqlaş',
    ru: 'Подтвердить личность в другой вкладке',
  },
  'After confirming, return to this tab and submit the form again. Your entered details and the version you were editing stay here.':
    {
      uz: 'Tasdiqlagaç, şu oynaga qaytib, şaklni qayta yuboring. Kiritgan ma’lumotlaringiz va tahrirlayotgan versiyangiz şu yerda saqlanib turadi.',
      ru: 'После подтверждения вернитесь на эту вкладку и отправьте форму ещё раз. Введённые данные и версия, которую вы меняли, останутся здесь.',
    },
  'Billing details saved.': {
    uz: 'Tólov ma’lumotlari saqlandi.',
    ru: 'Платёжные данные сохранены.',
  },
  'Billing name': { uz: 'Tólovçi nomi', ru: 'Название плательщика' },
  'Billing email': { uz: 'Hisob-fakturalar uçun email', ru: 'Эл. почта для счетов' },
  Country: { uz: 'Davlat', ru: 'Страна' },
  'Its two-letter code in capitals, such as GB, US or DE.': {
    uz: 'Ikki harfli kod, boş harflarda. Masalan: UZ, US yoki DE.',
    ru: 'Двухбуквенный код заглавными буквами, например UZ, US или DE.',
  },
  'Region code': { uz: 'Hudud kodi', ru: 'Код региона' },
  'Optional. A state or province, as a short code such as CA.': {
    uz: 'Ixtiyoriy. Viloyat yoki ştatning qisqa kodi, masalan CA.',
    ru: 'Необязательно. Короткий код области или штата, например CA.',
  },
  'Postal code': { uz: 'Poçta indeksi', ru: 'Почтовый индекс' },
  'Tax identification': { uz: 'Soliq tólovçi raqami (STIR)', ru: 'Номер налогоплательщика (ИНН)' },
  'Optional. For example, your VAT number.': {
    uz: 'Ixtiyoriy. QQS tólovçisi raqami ham bólişi mumkin.',
    ru: 'Необязательно. Подойдёт и номер плательщика НДС.',
  },
  'Save billing details': { uz: 'Tólov ma’lumotlarini saqlaş', ru: 'Сохранить платёжные данные' },
  'Saving billing details': {
    uz: 'Tólov ma’lumotlari saqlanmoqda',
    ru: 'Платёжные данные сохраняются',
  },
  'payment:Check again': { uz: 'Qayta tekşiriş', ru: 'Проверить ещё раз' },
  'export:Left out': { uz: 'Kiritilmagan', ru: 'Не вошло' },
};
