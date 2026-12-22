// Every sentence of lib/messages.ts: what went wrong and what to do next.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const MESSAGES: Phrases = {
  'This AI model is turned off, so it cannot be used. An administrator can turn it on in the AI model settings.':
    {
      uz: 'Bu AI modeli óçirilgan, undan foydalanib bólmaydi. Administrator uni AI modellari sozlamalarida yoqişi mumkin.',
      ru: 'Эта модель ИИ отключена, пользоваться ею нельзя. Администратор может включить её в настройках моделей ИИ.',
    },
  'This AI model has to pass a quick connection test before anyone can use it. Run the test from its settings page.':
    {
      uz: 'Bu AI modelidan foydalanişdan oldin ulanişni tekşiriş kerak. Bu qisqa tekşiruvni model sozlamalari sahifasida işga tuşiring.',
      ru: 'Прежде чем пользоваться этой моделью ИИ, нужно проверить подключение. Запустите короткую проверку на странице её настроек.',
    },
  'That address cannot be used for a model here. Use an address that whoever runs Ensemus for you has allowed.':
    {
      uz: 'Bu manzilni AI modeli uçun işlatib bólmaydi. Ensemus’ni boşqaradigan mutaxassis ruxsat bergan manzilni kiriting.',
      ru: 'Этот адрес нельзя использовать для модели ИИ. Укажите адрес, который разрешил специалист, обслуживающий Ensemus.',
    },
  'Your own keys for hosted AI models cannot be used here yet. Whoever runs Ensemus for you can turn this on.':
    {
      uz: 'Bulutdagi AI modellarini hozirça óz kalitingiz bilan ulab bólmaydi. Bu imkoniyatni Ensemus’ni boşqaradigan mutaxassis yoqişi mumkin.',
      ru: 'Подключать облачные модели ИИ со своими ключами пока нельзя. Эту возможность может включить специалист, который обслуживает Ensemus.',
    },
  'The approved AI model is not available right now, so nothing was sent. Your work is unchanged. Try again later.':
    {
      uz: 'Tasdiqlangan AI modeli hozir işlamayapti, şuning uçun heç narsa yuborilmadi. Işingiz ózgarmadi. Keyinroq qayta urinib kóring.',
      ru: 'Одобренная модель ИИ сейчас недоступна, поэтому ничего не отправлено. В вашей работе ничего не изменилось. Попробуйте позже.',
    },
  'This AI model has no prices set, so its cost cannot be tracked. Add its prices in the AI model settings first.':
    {
      uz: 'Bu AI modelining narxlari kiritilmagan, şuning uçun xarajatini hisoblab bólmaydi. Avval AI modellari sozlamalarida narxlarni kiriting.',
      ru: 'Для этой модели ИИ не указаны цены, поэтому учитывать расходы невозможно. Сначала добавьте цены в настройках моделей ИИ.',
    },
  'No spending limit is set yet, so assistants cannot start. An administrator can set one in the budget settings.':
    {
      uz: 'Xarajat çegarasi hali belgilanmagan, şuning uçun yordamçilar iş boşlay olmaydi. Administrator uni byudjet sozlamalarida belgilaşi mumkin.',
      ru: 'Лимит расходов ещё не задан, поэтому ассистенты не могут начать работу. Администратор может задать его в настройках бюджета.',
    },
  'The spending limit for this has been reached, so nothing more will run. An administrator can raise it.':
    {
      uz: 'Xarajat çegarasiga yetildi, şuning uçun yangi iş boşlanmaydi. Administrator çegarani oşirişi mumkin.',
      ru: 'Лимит расходов исчерпан, поэтому новые запуски невозможны. Администратор может увеличить лимит.',
    },
  'Your plan does not include this. An owner of your organization can tell you about changing it.':
    {
      uz: 'Bu imkoniyat tarifingizga kirmaydi. Tarifni ózgartiriş haqida taşkilot egasidan sórang.',
      ru: 'Эта возможность не входит в ваш тариф. О смене тарифа спросите владельца организации.',
    },
  'Your organization’s rules do not allow this. Ask an administrator if you think they should.': {
    uz: 'Taşkilotingiz qoidalari bunga ruxsat bermaydi. Ruxsat kerak bólsa, administratorga murojaat qiling.',
    ru: 'Правила вашей организации этого не разрешают. Если считаете, что разрешение нужно, обратитесь к администратору.',
  },
  'This agent definition is not valid.': {
    uz: 'Yordamçi sozlamalarida xato bor.',
    ru: 'В настройках ассистента есть ошибка.',
  },
  'This assistant has to pass its checks before it can be published. Run the checks on its review page, then publish again.':
    {
      uz: 'Yordamçi e’lon qilinişidan oldin tekşiruvdan ótişi kerak. Uning tekşiruv sahifasida tekşiruvni işga tuşiring, keyin qayta e’lon qiling.',
      ru: 'Перед публикацией ассистент должен пройти проверки. Запустите их на странице проверки ассистента и опубликуйте его ещё раз.',
    },
  'That result could not be confirmed as genuine, so nothing was published. Run the checks again on the review page.':
    {
      uz: 'Natijaning haqiqiyligini tasdiqlab bólmadi, şuning uçun heç narsa e’lon qilinmadi. Tekşiruv sahifasida tekşiruvni qayta işga tuşiring.',
      ru: 'Не удалось подтвердить подлинность результата, поэтому ничего не опубликовано. Запустите проверки ещё раз на странице проверки.',
    },
  'Those checks are too old to publish on. Run them again, then publish.': {
    uz: 'Tekşiruv natijalari eskirgan. Tekşiruvni qayta işga tuşiring, keyin e’lon qiling.',
    ru: 'Результаты проверок устарели. Запустите проверки ещё раз, а затем опубликуйте.',
  },
  'The checks were answered by a practice model, so this cannot be published for real use. Turn on a real AI model and run the checks again.':
    {
      uz: 'Tekşiruvga sinov modeli javob bergan, şuning uçun yordamçini amalda işlatiş uçun e’lon qilib bólmaydi. Haqiqiy AI modelini yoqing va tekşiruvni qayta işga tuşiring.',
      ru: 'Проверки выполнены на учебной модели, поэтому опубликовать ассистента для реальной работы нельзя. Включите настоящую модель ИИ и запустите проверки ещё раз.',
    },
  'The AI model has changed since this assistant was checked. Run the checks again, then publish.':
    {
      uz: 'Yordamçi tekşirilgandan keyin AI modeli ózgargan. Tekşiruvni qayta işga tuşiring, keyin e’lon qiling.',
      ru: 'После проверки ассистента модель ИИ изменилась. Запустите проверки ещё раз, а затем опубликуйте.',
    },
  'An assistant is already working on this. Wait for it to finish, or stop it first.': {
    uz: 'Bu vazifada hozir yordamçi işlayapti. U tugatişini kuting yoki avval uni tóxtating.',
    ru: 'Над этой задачей уже работает ассистент. Дождитесь, пока он закончит, или сначала остановите его.',
  },
  'This assistant has already finished, so it can no longer be paused or stopped.': {
    uz: 'Yordamçi işini tugatgan, uni endi tóxtatib bólmaydi.',
    ru: 'Ассистент уже закончил работу, приостановить или остановить его нельзя.',
  },
  'Assistants are paused for everyone right now, so nothing new can start. Try again once they are back on.':
    {
      uz: 'Hozir barça yordamçilar tóxtatib turilgan, yangi iş boşlab bólmaydi. Ular yoqilgaç, qayta urinib kóring.',
      ru: 'Сейчас работа ассистентов приостановлена для всех, поэтому начать новое нельзя. Попробуйте, когда их снова включат.',
    },
  'Assistants were paused by whoever runs Ensemus for you, so only they can turn them back on.': {
    uz: 'Yordamçilarni Ensemus’ni boşqaradigan mutaxassis tóxtatgan, ularni faqat u qayta yoqa oladi.',
    ru: 'Работу ассистентов приостановил специалист, который обслуживает Ensemus. Включить их снова может только он.',
  },
  'This assistant is not allowed to do that, so it was not done.': {
    uz: 'Yordamçiga bunga ruxsat berilmagan, şuning uçun amal bajarilmadi.',
    ru: 'Этому ассистенту такое действие не разрешено, поэтому оно не выполнено.',
  },
  'Nobody else can approve this, so it was not sent. Ask an administrator to add someone who can.':
    {
      uz: 'Buni tasdiqlay oladigan boşqa xodim yóq, şuning uçun sórov yuborilmadi. Administratordan tasdiqlovçi qóşişni sórang.',
      ru: 'Кроме вас, согласовать это некому, поэтому ничего не отправлено. Попросите администратора добавить согласующего.',
    },
  'An assistant cannot hand another assistant more access than it has itself.': {
    uz: 'Yordamçi boşqa yordamçiga ózidagidan kóproq huquq bera olmaydi.',
    ru: 'Ассистент не может передать другому ассистенту больше прав, чем есть у него самого.',
  },
  'This was already sent once with different details. Reload the page before you try again.': {
    uz: 'Bu sórov avval boşqa ma’lumotlar bilan yuborilgan. Sahifani yangilang va qayta urinib kóring.',
    ru: 'Этот запрос уже отправляли с другими данными. Обновите страницу и попробуйте ещё раз.',
  },
  'We could not find that. It may have been removed, or it is not shared with you.': {
    uz: 'Topilmadi. Óçirilgan yoki sizga oçilmagan bólişi mumkin.',
    ru: 'Не удалось ничего найти. Возможно, это удалили или вам не открыли доступ.',
  },
  'You have as much repeating work as one person can have. End some you no longer need.': {
    uz: 'Takrorlanuvçi vazifalaringiz soni çegaraga yetdi. Keraksizlarini yakunlang.',
    ru: 'У вас уже максимальное число регулярных задач. Завершите те, что больше не нужны.',
  },
  'You already have as many alert channels as one person can. Remove one you no longer use.': {
    uz: 'Bildirişnoma kanallaringiz soni çegaraga yetdi. Işlatmayotganingizni olib taşlang.',
    ru: 'У вас уже максимальное число каналов уведомлений. Удалите тот, которым не пользуетесь.',
  },
  'This step has to be decided in Ensemus itself.': {
    uz: 'Bu qadam bóyiça qaror faqat Ensemus’ning ózida qabul qilinadi.',
    ru: 'Решение по этому шагу можно принять только в самом Ensemus.',
  },
  'That range holds too many entries for one file. Choose fewer days.': {
    uz: 'Bu davrda yozuvlar juda kóp, bitta faylga siǵmaydi. Qisqaroq davrni tanlang.',
    ru: 'За этот период слишком много записей для одного файла. Выберите меньше дней.',
  },
  'Your company asks a second person to agree to this step first. Ask someone to co-sign it.': {
    uz: 'Kompaniyangiz qoidasi bóyiça bu qadamga avval yana bir xodim rozi bólişi kerak. Hamkasbingizdan rozilik sórang.',
    ru: 'По правилам вашей компании на этот шаг сначала должен дать согласие второй сотрудник. Попросите об этом коллегу.',
  },
  'This has already been asked for, and is waiting.': {
    uz: 'Bu avval sóralgan, javob kutilmoqda.',
    ru: 'Запрос уже отправлен и ожидает ответа.',
  },
  'Your company already has as many API keys as it can. Revoke one first.': {
    uz: 'Kompaniyangizdagi API kalitlari soni çegaraga yetdi. Avval birini bekor qiling.',
    ru: 'У вашей компании уже максимальное число ключей API. Сначала отзовите один из них.',
  },
  'Your company already has as many webhooks as it can. Remove one first.': {
    uz: 'Kompaniyangizdagi webhooklar soni çegaraga yetdi. Avval birini olib taşlang.',
    ru: 'У вашей компании уже максимальное число вебхуков. Сначала удалите один из них.',
  },
  'This assistant already has as many examples as it can. Remove one first.': {
    uz: 'Bu yordamçidagi namunalar soni çegaraga yetdi. Avval birini olib taşlang.',
    ru: 'У этого ассистента уже максимальное число примеров. Сначала удалите один из них.',
  },
  'This is already installed. Remove it first to install it again.': {
    uz: 'Bu allaqaçon órnatilgan. Qayta órnatiş uçun avval uni olib taşlang.',
    ru: 'Это уже установлено. Чтобы установить заново, сначала удалите прежнюю установку.',
  },
  'Your company already has as many shared inboxes as it can. Remove one it no longer uses.': {
    uz: 'Kompaniyangizdagi umumiy poçta qutilari soni çegaraga yetdi. Işlatilmayotganini olib taşlang.',
    ru: 'У вашей компании уже максимальное число общих почтовых ящиков. Удалите тот, которым не пользуются.',
  },
  'Your company already has as many rules as it can. Remove one it no longer uses.': {
    uz: 'Kompaniyangizdagi qoidalar soni çegaraga yetdi. Işlatilmayotganini olib taşlang.',
    ru: 'У вашей компании уже максимальное число правил. Удалите то, которое больше не нужно.',
  },
  'This chat already takes commands for another company. Turn that off there first.': {
    uz: 'Bu suhbat boşqa kompaniya uçun buyruq qabul qilyapti. Avval buni óşa kompaniyada óçiring.',
    ru: 'Этот чат уже принимает команды для другой компании. Сначала отключите это в той компании.',
  },
  'You already have as many saved filters as one person can. Remove one you no longer use.': {
    uz: 'Saqlangan filtrlaringiz soni çegaraga yetdi. Işlatmayotganingizni olib taşlang.',
    ru: 'У вас уже максимальное число сохранённых фильтров. Удалите тот, которым не пользуетесь.',
  },
  'This example company is already in your organization. Remove it first to add it again.': {
    uz: 'Bu namunaviy kompaniya taşkilotingizga avval qóşilgan. Qayta qóşiş uçun avval uni olib taşlang.',
    ru: 'Эта компания-пример уже есть в вашей организации. Чтобы добавить её заново, сначала удалите прежнюю.',
  },
  'Someone you mentioned cannot see this work, so nothing was posted. Take their name out, or ask for them to be added to the work first.':
    {
      uz: 'Izohda belgilangan xodimlardan biri bu vazifani kóra olmaydi, şuning uçun izoh qóşilmadi. Uning ismini olib taşlang yoki avval uni vazifaga qóşişni sórang.',
      ru: 'Кому-то из упомянутых эта задача недоступна, поэтому комментарий не опубликован. Уберите имя или сначала попросите добавить этого сотрудника в задачу.',
    },
  'Someone else changed this first. Check the latest version and try again.': {
    uz: 'Buni sizdan oldin boşqa xodim ózgartirdi. Eng yangi variantini kóring va qayta urinib kóring.',
    ru: 'Кто-то внёс изменения раньше вас. Посмотрите последнюю версию и попробуйте ещё раз.',
  },
  'That status change is not allowed from where this work is now. Reload to see its current status.':
    {
      uz: 'Vazifani hozirgi holatidan bu holatga ótkazib bólmaydi. Hozirgi holatini kóriş uçun sahifani yangilang.',
      ru: 'Из текущего статуса задачи такой переход невозможен. Обновите страницу, чтобы увидеть текущий статус.',
    },
  'This work waits for other work that is not done yet. Finish that first, then try again.': {
    uz: 'Avval boşqa vazifa bajarilişi kerak. Óşani yakunlang, keyin qayta urinib kóring.',
    ru: 'Сначала нужно завершить другую задачу. Завершите её и попробуйте ещё раз.',
  },
  'This work cannot be marked done yet. Add what “Done when” asks for, then try again.': {
    uz: 'Vazifani hali “Bajarildi” deb belgilab bólmaydi. “Qaçon bajarilgan hisoblanadi” bólimida sóralgan narsani qóşing, keyin qayta urinib kóring.',
    ru: 'Отметить задачу выполненной пока нельзя. Добавьте то, что требуется в разделе «Готово, когда», и попробуйте ещё раз.',
  },
  'This work is set to “Owner confirms”, so only its owner can say it is done.': {
    uz: 'Vazifada “Mas’ul tasdiqlaydi” tanlangan, şuning uçun bajarilganini faqat mas’ul xodim tasdiqlay oladi.',
    ru: 'Для этой задачи выбрано «Подтверждает ответственный», поэтому отметить выполнение может только ответственный.',
  },
  'Someone already asked for this plan to run. That request still stands, so there is nothing more to do.':
    {
      uz: 'Rejani işga tuşiriş avval sóralgan va sórov hali kuçda. Boşqa iş qiliş şart emas.',
      ru: 'Запустить этот план уже попросили, и запрос действует. Больше ничего делать не нужно.',
    },
  'Please give a reason, so others know why.': {
    uz: 'Sababini yozing, boşqalar ham bilsin.',
    ru: 'Укажите причину, чтобы она была понятна остальным.',
  },
  'That would make these pieces of work wait for each other forever, so it was not added.': {
    uz: 'Şunda vazifalar bir-birini kutib, heç biri tugamay qoladi. Şuning uçun qóşilmadi.',
    ru: 'Тогда задачи бесконечно ждали бы друг друга, поэтому связь не добавлена.',
  },
  'A team cannot sit inside itself or inside one of its own teams. Choose a different parent.': {
    uz: 'Jamoani ózining yoki óz içidagi jamoaning tarkibiga qóşib bólmaydi. Boşqa yuqori jamoani tanlang.',
    ru: 'Команда не может входить в саму себя или в одну из своих команд. Выберите другую вышестоящую команду.',
  },
  'That cannot be done while the work has this status. Reload to see where it stands.': {
    uz: 'Vazifaning hozirgi holatida buni qilib bólmaydi. Hozirgi holatini kóriş uçun sahifani yangilang.',
    ru: 'При текущем статусе задачи это действие недоступно. Обновите страницу, чтобы увидеть её статус.',
  },
  'Please check the details and try again.': {
    uz: 'Ma’lumotlarni tekşirib, qayta urinib kóring.',
    ru: 'Проверьте введённые данные и попробуйте ещё раз.',
  },
  'That file is larger than 25 MB, so it was not added. Attach a smaller one.': {
    uz: 'Fayl 25 MB dan katta, şuning uçun qóşilmadi. Kiçikroq fayl biriktiring.',
    ru: 'Файл больше 25 МБ, поэтому он не добавлен. Прикрепите файл поменьше.',
  },
  'This approval has already been decided or closed, so there is nothing left to do.': {
    uz: 'Bu sórov bóyiça qaror qilingan yoki sórov yopilgan. Boşqa iş qiliş şart emas.',
    ru: 'По этому запросу решение уже принято, или он закрыт. От вас больше ничего не требуется.',
  },
  'The time to decide this approval has passed. Ask for a new one if it is still needed.': {
    uz: 'Bu sórov bóyiça qaror qiliş muddati ótgan. Tasdiq hali ham kerak bólsa, yangi sórov yuboring.',
    ru: 'Срок для решения по этому запросу истёк. Если согласование ещё нужно, отправьте новый запрос.',
  },
  'This approval is waiting for someone else to decide.': {
    uz: 'Bu sórov bóyiça qarorni boşqa xodim qabul qiladi.',
    ru: 'Решение по этому запросу принимает другой сотрудник.',
  },
  'The action changed after you reviewed it. Please review it again before you decide.': {
    uz: 'Siz kórganingizdan keyin amal ózgardi. Qaror qilişdan oldin uni yana bir marta tekşiring.',
    ru: 'После вашей проверки действие изменилось. Прежде чем принять решение, проверьте его ещё раз.',
  },
  'You cannot approve your own request. Someone else needs to decide it.': {
    uz: 'Óz sórovingizni ózingiz tasdiqlay olmaysiz. Qarorni boşqa xodim qabul qilişi kerak.',
    ru: 'Нельзя согласовать собственный запрос. Решение должен принять другой сотрудник.',
  },
  'This work changed after the review was requested. Ask for a new review.': {
    uz: 'Tekşiruv sóralganidan keyin vazifa ózgargan. Yangi tekşiruv sórang.',
    ru: 'После запроса на проверку задача изменилась. Запросите новую проверку.',
  },
  'A review of this work is already waiting. It needs a decision before you ask for another.': {
    uz: 'Bu vazifa uçun tekşiruv avval sóralgan. Yangisini sóraşdan oldin óşa sórov bóyiça qaror qilinişi kerak.',
    ru: 'Проверка этой задачи уже запрошена. Новую можно запросить, когда по ней примут решение.',
  },
  'This invitation is not valid. It may have been used already, run out, or been sent to a different email address. Ask the person who invited you for a new one.':
    {
      uz: 'Taklif işlamaydi. U avval işlatilgan, muddati ótgan yoki boşqa elektron poçta manziliga yuborilgan bólişi mumkin. Sizni taklif qilgan xodimdan yangisini sórang.',
      ru: 'Приглашение не действует. Возможно, его уже использовали, срок истёк или его отправили на другой адрес электронной почты. Попросите новое у того, кто вас пригласил.',
    },
  'An organization must keep at least one owner. Make someone else an owner first.': {
    uz: 'Taşkilotning kamida bitta egasi bólişi kerak. Avval boşqa xodimga “Egasi” rolini bering.',
    ru: 'В организации должен оставаться хотя бы один владелец. Сначала назначьте владельцем другого сотрудника.',
  },
  'This organization is being restored from a backup. Try again in a little while.': {
    uz: 'Taşkilot ma’lumotlari zaxira nusxadan tiklanmoqda. Birozdan keyin qayta urinib kóring.',
    ru: 'Данные организации восстанавливаются из резервной копии. Попробуйте немного позже.',
  },
  'This organization is busy with another change right now, so nothing was changed. Try again in a moment.':
    {
      uz: 'Hozir taşkilotda boşqa ózgariş bajarilmoqda, şuning uçun heç narsa ózgarmadi. Birozdan keyin qayta urinib kóring.',
      ru: 'Сейчас в организации выполняется другое изменение, поэтому ваше не внесено. Попробуйте через минуту.',
    },
  'This can no longer be changed, because Ensemus has already tried to send it.': {
    uz: 'Buni endi ózgartirib bólmaydi: Ensemus uni yuborişga urinib bólgan.',
    ru: 'Изменить это уже нельзя: Ensemus уже пытался выполнить отправку.',
  },
  'Only an action in an unknown state can be resolved.': {
    uz: 'Natijani faqat holati noma’lum amal uçun belgilaş mumkin.',
    ru: 'Указать результат можно только для действия, исход которого неизвестен.',
  },
  'Only something that was not sent can be tried again.': {
    uz: 'Faqat yuborilmagan narsani qayta yuboriş mumkin.',
    ru: 'Повторить можно только то, что не отправилось.',
  },
  'This connection is not working right now. Reconnect it, then try again.': {
    uz: 'Bu ulaniş hozir işlamayapti. Uni qaytadan ulang va yana urinib kóring.',
    ru: 'Это подключение сейчас не работает. Подключитесь заново и попробуйте ещё раз.',
  },
  'That service cannot be connected here. Ask whoever runs Ensemus for you to turn it on.': {
    uz: 'Bu xizmatni ulaş imkoniyati yoqilmagan. Ensemus’ni boşqaradigan mutaxassisdan uni yoqişni sórang.',
    ru: 'Подключение этого сервиса не включено. Попросите специалиста, который обслуживает Ensemus, включить его.',
  },
  'Restricted work cannot be sent outside Ensemus, so nothing was sent.': {
    uz: '“Qat’iy maxfiy” vazifani Ensemus’dan taşqariga yuborib bólmaydi, şuning uçun heç narsa yuborilmadi.',
    ru: 'Задачи с уровнем «Строго конфиденциально» нельзя отправлять за пределы Ensemus, поэтому ничего не отправлено.',
  },
  'This source has been removed, so it cannot be used again.': {
    uz: 'Bu manba óçirilgan, undan endi foydalanib bólmaydi.',
    ru: 'Этот источник удалён, использовать его больше нельзя.',
  },
  'The virus check found something unsafe in this file, so it cannot be downloaded.': {
    uz: 'Virus tekşiruvi bu faylda xavf topdi, şuning uçun uni yuklab olib bólmaydi.',
    ru: 'Проверка на вирусы нашла в файле угрозу, поэтому скачать его нельзя.',
  },
  'That kind of file cannot be added to company knowledge. Choose a PDF, Word, PowerPoint, Excel, text, Markdown, CSV, HTML or JSON file.':
    {
      uz: 'Bu turdagi faylni bilimlar bazasiga qóşib bólmaydi. PDF, Word, PowerPoint, Excel, matn, Markdown, CSV, HTML yoki JSON faylini tanlang.',
      ru: 'Файл этого типа нельзя добавить в базу знаний. Выберите файл PDF, Word, PowerPoint, Excel, текстовый, Markdown, CSV, HTML или JSON.',
    },
  'This source is too sensitive to share that widely. Choose fewer people.': {
    uz: 'Bu manba juda maxfiy, uni bunça kóp xodimga oçib bólmaydi. Kamroq xodim tanlang.',
    ru: 'Уровень конфиденциальности источника не позволяет открыть его такому широкому кругу. Выберите меньше сотрудников.',
  },
  'Who can see this comes from where it is stored. Change it there.': {
    uz: 'Buni kim kóra olişi hujjat saqlanadigan joyda belgilanadi. Uni óşa yerda ózgartiring.',
    ru: 'Кому это видно, определяется в системе, где это хранится. Измените доступ там.',
  },
  'No AI model is approved to answer a question this private, so it was not saved or sent. If nothing in it is that private, choose a lower level. Otherwise, ask an owner or admin to approve a model for answers.':
    {
      uz: 'Bunçalik maxfiy savolga javob beriş uçun hali birorta AI modeli tasdiqlanmagan, şuning uçun savol saqlanmadi va yuborilmadi. Savolda bunday maxfiy narsa bólmasa, pastroq darajani tanlang. Aks holda taşkilot egasi yoki administratordan javoblar uçun model tasdiqlaşni sórang.',
      ru: 'Ни одна модель ИИ не одобрена для вопросов такого уровня конфиденциальности, поэтому вопрос не сохранён и не отправлен. Если в нём нет настолько конфиденциальных сведений, выберите уровень ниже. Если есть, попросите владельца или администратора одобрить модель для ответов.',
    },
  'Choose an AI model that is approved for a question this private, then ask again. If you see no models to choose from, reload the page first.':
    {
      uz: 'Şunday maxfiy savol uçun tasdiqlangan AI modelini tanlang va savolni qayta yuboring. Modellar kórinmasa, avval sahifani yangilang.',
      ru: 'Выберите модель ИИ, одобренную для такого уровня конфиденциальности, и задайте вопрос ещё раз. Если моделей для выбора нет, сначала обновите страницу.',
    },
  'A fact needs a supporting passage from a source that is still available.': {
    uz: 'Faktga uni tasdiqlaydigan parça kerak. Parçaning manbasi hali ham oçiq bólişi şart.',
    ru: 'Факт нужно подкрепить фрагментом из источника, который всё ещё доступен.',
  },
  'Someone other than the person who suggested this fact has to verify it, signed in as themselves.':
    {
      uz: 'Faktni uni taklif qilgan xodimning ózi tasdiqlay olmaydi. Buni boşqa xodim óz hisobiga kirib qilişi kerak.',
      ru: 'Подтвердить факт должен не тот, кто его предложил, а другой сотрудник, вошедший под своим именем.',
    },
  'This cannot be accepted yet, because its sources have not all been checked.': {
    uz: 'Buni hozirça qabul qilib bólmaydi, çunki hamma manbalar hali tekşirilmagan.',
    ru: 'Принять это пока нельзя: проверены ещё не все источники.',
  },
  'An administrator has not approved this tool yet.': {
    uz: 'Administrator bu vositani hali tasdiqlamagan.',
    ru: 'Администратор ещё не одобрил этот инструмент.',
  },
  'This deal already has an onboarding. Open that one instead.': {
    uz: 'Bu bitim bóyiça yangi mijoz bilan iş avval boşlangan. Óşani oçing.',
    ru: 'По этой сделке работа с новым клиентом уже начата. Откройте её.',
  },
  'This organization asks you to sign in with your company account. On the sign-in page, choose “Sign in through your company”.':
    {
      uz: 'Bu taşkilotga korporativ hisob orqali kiriladi. Kiriş sahifasida “Korporativ hisob orqali kiriş” havolasini bosing.',
      ru: 'В эту организацию нужно входить через корпоративный аккаунт. На странице входа выберите «Войти через корпоративный аккаунт».',
    },
  'Company sign-in is not ready for this email address yet. Whoever runs Ensemus for you needs to confirm the domain first.':
    {
      uz: 'Bu elektron poçta manzili uçun korporativ hisob orqali kiriş hali sozlanmagan. Avval Ensemus’ni boşqaradigan mutaxassis domenni tasdiqlaşi kerak.',
      ru: 'Вход через корпоративный аккаунт для этого адреса электронной почты ещё не настроен. Сначала специалист, который обслуживает Ensemus, должен подтвердить домен.',
    },
  'Run a simulation first. Nothing is published without one.': {
    uz: 'Avval sinab kóring. Sinovsiz heç narsa e’lon qilinmaydi.',
    ru: 'Сначала выполните пробный запуск. Без него публикация невозможна.',
  },
  'This changed after it was simulated. Run the simulation again.': {
    uz: 'Sinovdan keyin bu ózgargan. Yana bir marta sinab kóring.',
    ru: 'После пробного запуска были изменения. Выполните его ещё раз.',
  },
  'This has not been approved for publishing yet.': {
    uz: 'Buni e’lon qilişga hali ruxsat berilmagan.',
    ru: 'Публикация ещё не согласована.',
  },
  'This workflow cannot be run as drawn. Fix what is marked and try again.': {
    uz: 'Jarayonni şu holiça işga tuşirib bólmaydi. Belgilangan joylarni tuzatib, qayta urinib kóring.',
    ru: 'Процесс в таком виде запустить нельзя. Исправьте отмеченное и попробуйте ещё раз.',
  },
  'This agent cannot be published as set up. Fix what is marked and try again.': {
    uz: 'Yordamçini şu sozlamalar bilan e’lon qilib bólmaydi. Belgilangan joylarni tuzatib, qayta urinib kóring.',
    ru: 'Ассистента с такими настройками опубликовать нельзя. Исправьте отмеченное и попробуйте ещё раз.',
  },
  'That set of fields is not allowed. Fix what is marked and try again.': {
    uz: 'Maydonlar notóǵri tuzilgan. Belgilangan joylarni tuzatib, qayta urinib kóring.',
    ru: 'Такой набор полей не подходит. Исправьте отмеченное и попробуйте ещё раз.',
  },
  'That does not fit this kind of record. Fix what is marked and try again.': {
    uz: 'Bu ma’lumot reyestrga mos kelmaydi. Belgilangan joylarni tuzatib, qayta urinib kóring.',
    ru: 'Введённые данные не подходят для этого реестра. Исправьте отмеченное и попробуйте ещё раз.',
  },
  'This record type is archived. Restore it first, then try again.': {
    uz: 'Bu reyestr arxivda. Avval uni arxivdan qaytaring, keyin yana urinib kóring.',
    ru: 'Этот реестр в архиве. Сначала верните его, затем попробуйте ещё раз.',
  },
  'This pack cannot be installed, so nothing was changed.': {
    uz: 'Bu tayyor yeçimni órnatib bólmadi, heç narsa ózgarmadi.',
    ru: 'Не удалось установить это готовое решение, ничего не изменено.',
  },
  'Decide on everything this pack asks for first, then install it.': {
    uz: 'Avval tayyor yeçim sóragan barça ruxsatlar bóyiça qaror qiling, keyin uni órnating.',
    ru: 'Сначала примите решение по всем запросам этого готового решения, а затем установите его.',
  },
  'There is no earlier version of this pack to go back to.': {
    uz: 'Bu tayyor yeçimning qaytadigan oldingi versiyasi yóq.',
    ru: 'У этого готового решения нет предыдущей версии, к которой можно вернуться.',
  },
  'This preview changed after you read it. Read it again.': {
    uz: 'Siz óqiganingizdan keyin matn ózgardi. Uni yana bir marta óqing.',
    ru: 'После того как вы это прочитали, содержание изменилось. Прочитайте его ещё раз.',
  },
  'That file could not be verified, so nothing was changed. Everything already installed stays as it was.':
    {
      uz: 'Faylni tekşirib tasdiqlab bólmadi, şuning uçun heç narsa ózgarmadi. Avval órnatilganlari óz holiça qoldi.',
      ru: 'Не удалось подтвердить подлинность файла, поэтому ничего не изменено. Всё, что было установлено раньше, осталось как есть.',
    },
  'An export of this organization is already running. Wait for it to finish.': {
    uz: 'Taşkilot ma’lumotlari hozir eksport qilinmoqda. Tugaşini kuting.',
    ru: 'Экспорт данных организации уже идёт. Дождитесь его окончания.',
  },
  'This export is not ready to download yet. Check back shortly.': {
    uz: 'Eksport fayli hali tayyor emas. Birozdan keyin qaytib kóring.',
    ru: 'Файл экспорта ещё не готов. Зайдите чуть позже.',
  },
  'Data or access changed after this export started, so this copy can no longer be downloaded. Make a new export.':
    {
      uz: 'Eksport boşlanganidan keyin ma’lumotlar yoki ruxsatlar ózgargan, şuning uçun bu nusxani yuklab olib bólmaydi. Yangi eksport qiling.',
      ru: 'После начала экспорта изменились данные или права доступа, поэтому скачать эту копию уже нельзя. Сделайте новый экспорт.',
    },
  'An archive can only be imported into a new, empty organization.': {
    uz: 'Arxivni faqat yangi, bóş taşkilotga import qiliş mumkin.',
    ru: 'Архив можно импортировать только в новую, пустую организацию.',
  },
  'This organization has already taken an archive.': {
    uz: 'Bu taşkilotga arxiv avval import qilingan.',
    ru: 'В эту организацию уже импортировали архив.',
  },
  'This person has already been linked to a member.': {
    uz: 'Bu odam avval xodimga boǵlangan.',
    ru: 'Этот человек уже связан с сотрудником.',
  },
  'Billing is not available here.': {
    uz: 'Bu yerda tólovlar bólimi yóq.',
    ru: 'Раздел оплаты здесь недоступен.',
  },
  'Nothing can be billed until approved prices are in place.': {
    uz: 'Tasdiqlangan narxlar kiritilmagunça hisob-faktura çiqarib bólmaydi.',
    ru: 'Выставлять счета можно будет, когда появятся утверждённые цены.',
  },
  'That plan is not available. Choose another one.': {
    uz: 'Bu tarif hozir yóq. Boşqasini tanlang.',
    ru: 'Этот тариф недоступен. Выберите другой.',
  },
  'This organization already has a subscription.': {
    uz: 'Taşkilotda obuna allaqaçon bor.',
    ru: 'У организации уже есть подписка.',
  },
  'This organization has no subscription yet.': {
    uz: 'Taşkilotda hali obuna yóq.',
    ru: 'У организации пока нет подписки.',
  },
  'The price changed after you saw it, so nothing was bought. Check it and try again.': {
    uz: 'Siz kórganingizdan keyin narx ózgardi, şuning uçun heç narsa sotib olinmadi. Yangi narxni tekşiring va qayta urinib kóring.',
    ru: 'Пока вы смотрели, цена изменилась, поэтому покупка не совершена. Проверьте новую цену и попробуйте ещё раз.',
  },
  'This plan does not allow buying extra usage.': {
    uz: 'Bu tarifda qóşimça hajm sotib olib bólmaydi.',
    ru: 'На этом тарифе нельзя докупить дополнительный объём использования.',
  },
  'Tax for this place has not been set up, so no invoice can be issued yet.': {
    uz: 'Bu hudud uçun soliq sozlanmagan, şuning uçun hozirça hisob-faktura çiqarib bólmaydi.',
    ru: 'Налог для этого региона не настроен, поэтому выставить счёт пока нельзя.',
  },
  'Tax could not be worked out just now, so nothing was charged. Try again in a moment.': {
    uz: 'Soliqni hozir hisoblab bólmadi, şuning uçun pul yeçilmadi. Birozdan keyin qayta urinib kóring.',
    ru: 'Не удалось рассчитать налог, деньги не списаны. Попробуйте через минуту.',
  },
  'This invoice cannot be paid as it stands. It may already be paid or closed.': {
    uz: 'Bu hisob-fakturani tólab bólmaydi. U avval tólangan yoki yopilgan bólişi mumkin.',
    ru: 'Этот счёт нельзя оплатить. Возможно, он уже оплачен или закрыт.',
  },
  'Only a payment whose result is unknown can be settled here.': {
    uz: 'Bu yerda faqat natijasi noma’lum tólovni hal qiliş mumkin.',
    ru: 'Здесь можно уточнить только платёж, исход которого неизвестен.',
  },
  'The amount or the currency is not what this invoice asks for.': {
    uz: 'Summa yoki valyuta hisob-fakturadagiga mos kelmaydi.',
    ru: 'Сумма или валюта не совпадает с указанной в счёте.',
  },
  'This payment reference has already settled an invoice.': {
    uz: 'Şu raqamli tólov bilan hisob-faktura avval yopilgan.',
    ru: 'Платежом с этим номером уже закрыт счёт.',
  },
  'A payment for this invoice is under way. Wait until it ends.': {
    uz: 'Bu hisob-faktura bóyiça tólov bajarilmoqda. Tugaşini kuting.',
    ru: 'Платёж по этому счёту уже обрабатывается. Дождитесь его завершения.',
  },
  'Payments are not set up here yet.': {
    uz: 'Tólovlar hali sozlanmagan.',
    ru: 'Приём платежей ещё не настроен.',
  },
  'This organization is read-only, so nothing can be changed. Billing and support still work.': {
    uz: 'Taşkilotda hozir faqat kóriş mumkin, heç narsani ózgartirib bólmaydi. Tólovlar va yordam xizmati işlayapti.',
    ru: 'Данные организации сейчас можно только просматривать, вносить изменения нельзя. Оплата и поддержка работают.',
  },
  'This organization is suspended. Its data is kept, and billing, export and support still work.': {
    uz: 'Taşkilot vaqtinça tóxtatilgan. Ma’lumotlar saqlanib turibdi. Tólovlar, eksport va yordam xizmati işlayapti.',
    ru: 'Работа организации приостановлена. Данные сохранены, оплата, экспорт и поддержка работают.',
  },
  'This is under a legal hold, so it cannot be deleted.': {
    uz: 'Huquqiy taqiq qóyilgani uçun bu ma’lumotni óçirib bólmaydi.',
    ru: 'На эти данные действует юридический запрет на удаление, поэтому удалить их нельзя.',
  },
  'A retention period needs to say who approved it.': {
    uz: 'Saqlaş muddatini kim tasdiqlaganini kórsating.',
    ru: 'Укажите, кто утвердил этот срок хранения.',
  },
  'This organization is already being closed down.': {
    uz: 'Taşkilotni yopiş jarayoni allaqaçon boşlangan.',
    ru: 'Закрытие этой организации уже началось.',
  },
  'Erasing the data has started, so closing down can no longer be cancelled.': {
    uz: 'Ma’lumotlar óçirila boşladi, taşkilotni yopişni endi bekor qilib bólmaydi.',
    ru: 'Удаление данных уже началось, отменить закрытие организации нельзя.',
  },
  'That does not match this organization’s name. Type the name exactly as shown.': {
    uz: 'Kiritilgan nom taşkilot nomiga mos kelmadi. Uni aynan kórsatilganidek yozing.',
    ru: 'Введённое название не совпадает с названием организации. Введите его точно так, как показано.',
  },
  'Support access to your content is turned off here.': {
    uz: 'Bu yerda yordam xizmatiga ma’lumotlaringizni kóriş yopilgan.',
    ru: 'Доступ службы поддержки к вашим данным отключён.',
  },
  'This request can no longer be decided.': {
    uz: 'Bu sórov bóyiça endi qaror qilib bólmaydi.',
    ru: 'Принять решение по этому запросу уже нельзя.',
  },
  'This sign-in link is not valid or has already been used. Start connecting again from the connections page.':
    {
      uz: 'Kiriş havolasi işlamaydi yoki avval işlatilgan. Ulanişlar sahifasidan qaytadan boşlang.',
      ru: 'Ссылка для входа не действует или уже использована. Начните подключение заново на странице подключений.',
    },
  'Access was not granted, so nothing was connected.': {
    uz: 'Ruxsat berilmadi, şuning uçun heç narsa ulanmadi.',
    ru: 'Доступ не предоставлен, подключение не выполнено.',
  },
  'That account needs an administrator to agree first, so nothing was connected. Ask one of its administrators to connect it.':
    {
      uz: 'Bu hisob uçun avval uning administratori rozi bólişi kerak, şuning uçun heç narsa ulanmadi. Óşa administratordan hisobni ulaşni sórang.',
      ru: 'Для этого аккаунта нужно согласие администратора, поэтому подключение не выполнено. Попросите администратора этого аккаунта подключить его.',
    },
  'The service would not grant the access you chose, so nothing was connected. Choose less access, or ask an administrator of that account to allow it.':
    {
      uz: 'Xizmat siz tanlagan ruxsatni bermadi, şuning uçun heç narsa ulanmadi. Kamroq ruxsat tanlang yoki óşa hisob administratoridan ruxsat berişni sórang.',
      ru: 'Сервис не предоставил выбранный доступ, поэтому подключение не выполнено. Выберите меньше прав или попросите администратора этого аккаунта их разрешить.',
    },
  'The service did not accept the app you connected through, so nothing was connected. If it is your own app, check its client ID, secret and redirect address.':
    {
      uz: 'Xizmat siz ulanayotgan ilovani qabul qilmadi, şuning uçun heç narsa ulanmadi. Bu óz ilovangiz bólsa, uning identifikatori (client ID), maxfiy kaliti (client secret) va qaytiş manzilini (redirect URI) tekşiring.',
      ru: 'Сервис не принял приложение, через которое вы подключались, поэтому подключение не выполнено. Если это ваше приложение, проверьте его идентификатор (client ID), секретный ключ (client secret) и адрес возврата (redirect URI).',
    },
  'The service stopped the sign-in with an error, so nothing was connected. Start again.': {
    uz: 'Kiriş paytida xizmat xatolik berdi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang.',
    ru: 'При входе в сервис произошла ошибка, подключение не выполнено. Начните заново.',
  },
  'The service did not say which account was connected, so nothing was connected. Start again, signed in with a work account. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.':
    {
      uz: 'Xizmat qaysi hisob ulanganini aytmadi, şuning uçun heç narsa ulanmadi. Iş hisobingiz bilan kirib, qaytadan boşlang. Microsoft 365’ga ulanayotgan bólsangiz, uning administratori ilovaga berilgan ruxsatni Microsoft Entra’ning Enterprise applications bólimida bekor qilişi mumkin.',
      ru: 'Сервис не сообщил, какой аккаунт подключён, поэтому подключение не выполнено. Войдите с рабочим аккаунтом и начните заново. Если вы подключали Microsoft 365, его администратор может отозвать разрешение приложения в Microsoft Entra, в разделе «Корпоративные приложения» (Enterprise applications).',
    },
  'This took longer than ten minutes, so nothing was connected. Start again.': {
    uz: 'Bu ón daqiqadan kóproq davom etdi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang.',
    ru: 'Прошло больше десяти минут, поэтому подключение не выполнено. Начните заново.',
  },
  'The provider did not finish connecting, so nothing was connected. Start again. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.':
    {
      uz: 'Xizmat ulanişni oxiriga yetkazmadi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang. Microsoft 365’ga ulanayotgan bólsangiz, uning administratori ilovaga berilgan ruxsatni Microsoft Entra’ning Enterprise applications bólimida bekor qilişi mumkin.',
      ru: 'Сервис не завершил подключение, поэтому оно не выполнено. Начните заново. Если вы подключали Microsoft 365, его администратор может отозвать разрешение приложения в Microsoft Entra, в разделе «Корпоративные приложения» (Enterprise applications).',
    },
  'Some of the access you chose was not granted, so nothing was connected. Start again and allow all of it. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.':
    {
      uz: 'Siz tanlagan ruxsatlarning bir qismi berilmadi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang va hammasiga ruxsat bering. Microsoft 365’ga ulanayotgan bólsangiz, uning administratori ilovaga berilgan ruxsatni Microsoft Entra’ning Enterprise applications bólimida bekor qilişi mumkin.',
      ru: 'Часть выбранных прав не предоставлена, поэтому подключение не выполнено. Начните заново и разрешите все права. Если вы подключали Microsoft 365, его администратор может отозвать разрешение приложения в Microsoft Entra, в разделе «Корпоративные приложения» (Enterprise applications).',
    },
  'The app chosen to connect through is not set up here, so nothing was connected. Start again with your own app’s details, or ask whoever runs Ensemus for you to set up its app.':
    {
      uz: 'Ulaniş uçun tanlangan ilova bu yerda sozlanmagan, şuning uçun heç narsa ulanmadi. Óz ilovangiz ma’lumotlari bilan qaytadan boşlang yoki Ensemus’ni boşqaradigan mutaxassisdan Ensemus ilovasini sozlaşni sórang.',
      ru: 'Приложение, выбранное для подключения, не настроено, поэтому подключение не выполнено. Начните заново с данными своего приложения или попросите специалиста, который обслуживает Ensemus, настроить приложение Ensemus.',
    },
  'That kind of access cannot be connected yet.': {
    uz: 'Bunday ruxsatni hozirça ulab bólmaydi.',
    ru: 'Подключить такой вид доступа пока нельзя.',
  },
  'Your organization does not let members connect that kind of access, so nothing was connected. Ask an administrator to allow it.':
    {
      uz: 'Taşkilotingizda xodimlar bunday ruxsatni ulay olmaydi, şuning uçun heç narsa ulanmadi. Administratordan ruxsat sórang.',
      ru: 'В вашей организации сотрудникам не разрешено подключать такой вид доступа, поэтому подключение не выполнено. Попросите администратора разрешить его.',
    },
  'This team comes from your directory, so it changes only there. Change the group at the provider.':
    {
      uz: 'Bu jamoa kompaniyaning xodimlar katalogidan olingan va faqat óşa yerda ózgaradi. Guruhni katalogda ózgartiring.',
      ru: 'Эта команда загружена из корпоративного каталога сотрудников, изменить её можно только там. Измените соответствующую группу в каталоге.',
    },
  'The source did not provide a record version, so changes cannot be safely proposed here. Make the change in the source system.':
    {
      uz: 'Taşqi tizim yozuvning versiyasini bermadi, şuning uçun bu yerdan ózgariş taklif qiliş xavfli. Ózgarişni óşa tizimning ózida kiriting.',
      ru: 'Внешняя система не сообщила версию записи, поэтому безопасно предложить изменение отсюда нельзя. Внесите его в самой внешней системе.',
    },
  'This record changed at its source. Check the latest version first.': {
    uz: 'Yozuv taşqi tizimda ózgargan. Avval eng yangi versiyasini kóring.',
    ru: 'Запись изменилась во внешней системе. Сначала посмотрите последнюю версию.',
  },
  'This connection was not given permission to change records.': {
    uz: 'Bu ulanişga yozuvlarni ózgartiriş ruxsati berilmagan.',
    ru: 'Этому подключению не разрешено изменять записи.',
  },
  'Meetings are not turned on for this organization.': {
    uz: 'Taşkilotingizda “Uçraşuvlar” bólimi yoqilmagan.',
    ru: 'В вашей организации не включён раздел «Встречи».',
  },
  'Everyone listed has to agree before this can go ahead.': {
    uz: 'Davom etiş uçun róyxatdagi hamma rozilik berişi kerak.',
    ru: 'Чтобы продолжить, нужно согласие всех, кто указан в списке.',
  },
  'Only that person can record this, or the organizer for someone outside.': {
    uz: 'Buni faqat iştirokçining ózi belgilay oladi. Taşkilotdan taşqaridagi iştirokçi uçun buni uçraşuv taşkilotçisi qiladi.',
    ru: 'Отметить согласие может только сам участник встречи, а за внешнего участника — её организатор.',
  },
  'The notice changed. Read the current one and answer again.': {
    uz: 'Rozilik matni ózgargan. Yangi matnni óqing va qayta javob bering.',
    ru: 'Текст, на который вы даёте согласие, изменился. Прочитайте новый и ответьте ещё раз.',
  },
  'An administrator has not approved this provider for this use.': {
    uz: 'Administrator bu xizmatni şu maqsad uçun tasdiqlamagan.',
    ru: 'Администратор не одобрил этот сервис для такой цели.',
  },
  'This meeting was removed when someone withdrew their consent.': {
    uz: 'Iştirokçilardan biri roziligini qaytarib olgani uçun uçraşuv óçirilgan.',
    ru: 'Встреча удалена, потому что один из участников отозвал согласие.',
  },
  'Notes exist, so who was there can no longer change.': {
    uz: 'Uçraşuv qaydlari tayyor, şuning uçun iştirokçilar róyxatini endi ózgartirib bólmaydi.',
    ru: 'Заметки о встрече уже есть, поэтому изменить список участников нельзя.',
  },
  'Someone has already decided this.': {
    uz: 'Bu bóyiça qaror allaqaçon qilingan.',
    ru: 'Решение уже принято.',
  },
  'This is not turned on here. Whoever runs Ensemus for you can turn it on.': {
    uz: 'Bu imkoniyat yoqilmagan. Uni Ensemus’ni boşqaradigan mutaxassis yoqişi mumkin.',
    ru: 'Эта возможность не включена. Включить её может специалист, который обслуживает Ensemus.',
  },
  'A skill with that name already exists here. Choose another.': {
    uz: 'Bunday nomli kónikma allaqaçon bor. Boşqa nom tanlang.',
    ru: 'Навык с таким названием уже есть. Выберите другое название.',
  },
  'That is not a valid Ed25519 public key.': {
    uz: 'Bu kalit tóǵri kelmadi. Ed25519 oçiq kalitini kiriting.',
    ru: 'Этот ключ не подходит. Укажите открытый ключ Ed25519.',
  },
  'That key is already on file. A key that was revoked cannot be trusted again.': {
    uz: 'Bu kalit avval kiritilgan. Bekor qilingan kalitga qayta işonib bólmaydi.',
    ru: 'Этот ключ уже есть в списке. Отозванный ключ нельзя снова сделать доверенным.',
  },
  'That bundle is larger than 8 MiB, so it was not stored.': {
    uz: 'Kónikma fayli 8 MB dan katta, şuning uçun u saqlanmadi.',
    ru: 'Файл навыка больше 8 МБ, поэтому он не сохранён.',
  },
  'This upload is still being checked. Wait a moment, then select the same file and retry.': {
    uz: 'Yuklangan fayl hali tekşirilmoqda. Biroz kuting, keyin óşa faylni tanlab, qayta urinib kóring.',
    ru: 'Загруженный файл ещё проверяется. Подождите немного, выберите тот же файл и попробуйте ещё раз.',
  },
  'This version cannot be published. It has to be verified, and its signer still trusted.': {
    uz: 'Bu versiyani e’lon qilib bólmaydi. U tekşirilgan, imzo kaliti esa hali ham işonçli bólişi kerak.',
    ru: 'Эту версию нельзя опубликовать. Она должна пройти проверку, а ключ подписи — оставаться доверенным.',
  },
  'Someone other than whoever uploaded this version has to publish it.': {
    uz: 'Bu versiyani yuklagan xodimning ózi e’lon qila olmaydi. Buni boşqa xodim qilişi kerak.',
    ru: 'Опубликовать эту версию должен не тот, кто её загрузил, а другой сотрудник.',
  },
  'This skill version cannot be used right now.': {
    uz: 'Kónikmaning bu versiyasidan hozir foydalanib bólmaydi.',
    ru: 'Эту версию навыка сейчас использовать нельзя.',
  },
  'That input is larger than 1 MiB, so it was not accepted.': {
    uz: 'Kiritilgan ma’lumot 1 MB dan katta, şuning uçun qabul qilinmadi.',
    ru: 'Введённые данные больше 1 МБ, поэтому они не приняты.',
  },
  'This skill cannot be given data of that classification.': {
    uz: 'Bu kónikmaga bunday maxfiylik darajasidagi ma’lumotni berib bólmaydi.',
    ru: 'Этому навыку нельзя передавать данные такого уровня конфиденциальности.',
  },
  'This run has already finished.': {
    uz: 'Bu işga tuşiriş allaqaçon tugagan.',
    ru: 'Этот запуск уже завершён.',
  },
  'This organization has to become a publisher first.': {
    uz: 'Avval taşkilotingizni katalogda yeçim e’lon qiluvçi sifatida róyxatdan ótkazing.',
    ru: 'Сначала зарегистрируйте организацию как издателя в каталоге решений.',
  },
  'This organization is already a publisher.': {
    uz: 'Taşkilotingiz katalogda yeçim e’lon qiluvçi sifatida avval róyxatdan ótgan.',
    ru: 'Организация уже зарегистрирована как издатель.',
  },
  'Only a package marked public can be submitted, because other organizations would see it.': {
    uz: 'Katalogga faqat “Oçiq” deb belgilangan yeçimni yuboriş mumkin, çunki uni boşqa taşkilotlar ham kóradi.',
    ru: 'В каталог можно отправить только решение с отметкой «Открыто»: его увидят другие организации.',
  },
  'Only a verified version of your own package, signed by a key you still trust, can be submitted.':
    {
      uz: 'Katalogga faqat óz yeçimingizning tekşirilgan va işonçli kalit bilan imzolangan versiyasini yuboriş mumkin.',
      ru: 'В каталог можно отправить только проверенную версию собственного решения, подписанную доверенным ключом.',
    },
  'This can no longer be withdrawn. If it is listed, ask for it to be delisted.': {
    uz: 'Buni endi qaytarib olib bólmaydi. Yeçim katalogda bólsa, uni katalogdan olib taşlaşni sórang.',
    ru: 'Отозвать это уже нельзя. Если решение есть в каталоге, попросите убрать его оттуда.',
  },
  'That listing is not available.': {
    uz: 'Bu yeçim katalogda yóq.',
    ru: 'Это решение недоступно в каталоге.',
  },
  'This organization already has this listing.': {
    uz: 'Bu yeçim taşkilotingizda allaqaçon bor.',
    ru: 'Это решение уже есть в вашей организации.',
  },
  'Working with other organizations is not available here.': {
    uz: 'Bu yerda boşqa taşkilotlar bilan hamkorlik qilib bólmaydi.',
    ru: 'Совместная работа с другими организациями недоступна.',
  },
  'Your organization has not turned on working with other organizations.': {
    uz: 'Taşkilotingizda boşqa taşkilotlar bilan hamkorlik yoqilmagan.',
    ru: 'В вашей организации не включена совместная работа с другими организациями.',
  },
  'End what is shared with other organizations before turning this off.': {
    uz: 'Buni óçirişdan oldin boşqa taşkilotlar bilan ma’lumot almaşişni tugating.',
    ru: 'Прежде чем отключить это, прекратите обмен с другими организациями.',
  },
  'This invitation is not valid. Ask for a new one.': {
    uz: 'Taklif işlamaydi. Yangisini sórang.',
    ru: 'Приглашение не действует. Попросите новое.',
  },
  'What was shared for review changed. Read it again before agreeing.': {
    uz: 'Kórib çiqiş uçun yuborilgan narsa ózgargan. Rozi bólişdan oldin uni qayta óqing.',
    ru: 'Условия, присланные вам на рассмотрение, изменились. Прочитайте их ещё раз, прежде чем соглашаться.',
  },
  'This arrangement with the other organization is not open.': {
    uz: 'Boşqa taşkilot bilan bu kelişuv amal qilmayapti.',
    ru: 'Эта договорённость с другой организацией не действует.',
  },
  'This arrangement does not cover sending that.': {
    uz: 'Bu kelişuvga kóra bunday narsani yuborib bólmaydi.',
    ru: 'Договорённость не предусматривает такую отправку.',
  },
  'This is more sensitive than this arrangement allows, so it was not sent.': {
    uz: 'Bu ma’lumot kelişuvda ruxsat etilganidan maxfiyroq, şuning uçun yuborilmadi.',
    ru: 'Уровень конфиденциальности выше, чем допускает договорённость, поэтому ничего не отправлено.',
  },
  'This can no longer be withdrawn.': {
    uz: 'Buni endi qaytarib olib bólmaydi.',
    ru: 'Отозвать это уже нельзя.',
  },
  'Ensemus does not run in that region here, so it was not saved.': {
    uz: 'Ensemus bu hududda işlamaydi, şuning uçun tanlov saqlanmadi.',
    ru: 'Ensemus не работает в этом регионе, поэтому выбор не сохранён.',
  },
  'Your organization requires its data to stay in a region this would leave.': {
    uz: 'Taşkilotingiz qoidasi bóyiça ma’lumotlar belgilangan hududda qolişi kerak. Bu amal ularni boşqa hududga çiqaradi.',
    ru: 'По правилам вашей организации данные должны оставаться в определённом регионе, а это действие вывело бы их за его пределы.',
  },
  'Some of this client’s work is still open, so it was not archived. Finish or stop the work listed here, then try again.':
    {
      uz: 'Mijozning hali oçiq vazifalari bor, şuning uçun u arxivga ótkazilmadi. Quyidagi vazifalarni yakunlang yoki tóxtating, keyin qayta urinib kóring.',
      ru: 'У клиента есть незавершённые задачи, поэтому он не перенесён в архив. Завершите или остановите перечисленные задачи и попробуйте ещё раз.',
    },
  'Some of this project’s work is still open, so it was not archived. Finish or stop the work listed here, then try again.':
    {
      uz: 'Loyihaning hali oçiq vazifalari bor, şuning uçun u arxivga ótkazilmadi. Quyidagi vazifalarni yakunlang yoki tóxtating, keyin qayta urinib kóring.',
      ru: 'В проекте есть незавершённые задачи, поэтому он не перенесён в архив. Завершите или остановите перечисленные задачи и попробуйте ещё раз.',
    },
  'That client is archived, so nothing was changed. Bring the client back first.': {
    uz: 'Mijoz arxivda, şuning uçun heç narsa ózgarmadi. Avval mijozni arxivdan qaytaring.',
    ru: 'Клиент в архиве, поэтому ничего не изменено. Сначала верните клиента из архива.',
  },
  'That project is archived, so nothing was changed. Bring the project back first, or choose another.':
    {
      uz: 'Loyiha arxivda, şuning uçun heç narsa ózgarmadi. Avval loyihani arxivdan qaytaring yoki boşqasini tanlang.',
      ru: 'Проект в архиве, поэтому ничего не изменено. Сначала верните проект из архива или выберите другой.',
    },
  'That would change who can see this, so nothing was changed. Check who gains or loses sight of it, then confirm.':
    {
      uz: 'Bu amal kim kóra olişini ózgartiradi, şuning uçun hozirça heç narsa ózgarmadi. Endi kimlar kóra olişini va kimlar kóra olmay qolişini tekşiring, keyin tasdiqlang.',
      ru: 'Это изменит список тех, кому это видно, поэтому пока ничего не изменено. Проверьте, кто получит доступ, а кто его потеряет, и подтвердите.',
    },
  'Someone cannot report to themselves, or to anyone who reports to them. Choose a different manager.':
    {
      uz: 'Xodim óziga yoki óz qól ostidagi xodimga bóysuna olmaydi. Boşqa rahbarni tanlang.',
      ru: 'Сотрудник не может подчиняться самому себе или своему подчинённому. Выберите другого руководителя.',
    },
  'Your company directory turned this person’s access off, so nothing was changed here. Turn them on again in the directory.':
    {
      uz: 'Bu xodimning kirişi kompaniyaning xodimlar katalogida óçirilgan, şuning uçun bu yerda heç narsa ózgarmadi. Uni óşa katalogda qayta yoqing.',
      ru: 'Доступ этого сотрудника отключён в корпоративном каталоге, поэтому здесь ничего не изменено. Включите его снова в каталоге.',
    },
  'Your plan has no room for another active person, so nobody was brought back. Disable someone else first, or ask an owner about a larger plan.':
    {
      uz: 'Tarifingizdagi faol xodimlar soni çegaraga yetgan, şuning uçun xodimning kirişi tiklanmadi. Avval boşqa xodimning kirişini yoping yoki taşkilot egasidan kattaroq tarif haqida sórang.',
      ru: 'На вашем тарифе больше нет мест для активных сотрудников, поэтому доступ не восстановлен. Сначала закройте доступ другому сотруднику или спросите владельца организации о более крупном тарифе.',
    },
  'This Ensemus is set aside for one organization, so another cannot be added.': {
    uz: 'Bu Ensemus bitta taşkilot uçun ajratilgan, yana taşkilot qóşib bólmaydi.',
    ru: 'Этот Ensemus выделен для одной организации, добавить другую нельзя.',
  },
  'That is not a date and time. Check it and try again.': {
    uz: 'Sana yoki vaqt notóǵri. Tekşirib, qayta urinib kóring.',
    ru: 'Не удалось распознать дату и время. Проверьте их и попробуйте ещё раз.',
  },
  'Choose the time zone that time is in, then try again.': {
    uz: 'Bu vaqt qaysi vaqt mintaqasida ekanini tanlang, keyin qayta urinib kóring.',
    ru: 'Выберите часовой пояс для указанного времени и попробуйте ещё раз.',
  },
  'The clocks go forward that day, so that time never happens in the time zone you chose. Choose an earlier or later time.':
    {
      uz: 'Óşa kuni soatlar oldinga suriladi va tanlangan vaqt mintaqasida bunday vaqt bólmaydi. Ertaroq yoki keçroq vaqtni tanlang.',
      ru: 'В этот день часы переводят вперёд, и такого времени в выбранном часовом поясе не будет. Выберите время раньше или позже.',
    },
  'The clocks go back that day, so that time happens twice. Choose which one you mean below.': {
    uz: 'Óşa kuni soatlar orqaga suriladi va bu vaqt ikki marta keladi. Quyida ulardan birini tanlang.',
    ru: 'В этот день часы переводят назад, и это время наступит дважды. Выберите ниже, какое из них вы имеете в виду.',
  },
  'Something went wrong on our side. Please try again.': {
    uz: 'Xatolik biz tomonda yuz berdi. Qayta urinib kóring.',
    ru: 'Ошибка произошла на нашей стороне. Попробуйте ещё раз.',
  },
  'Something went wrong. Please try again.': {
    uz: 'Xatolik yuz berdi. Qayta urinib kóring.',
    ru: 'Произошла ошибка. Попробуйте ещё раз.',
  },
  'You do not have permission to do that. An owner or admin can change what you may do.': {
    uz: 'Bu amal uçun ruxsatingiz yóq. Ruxsatlaringizni taşkilot egasi yoki administrator ózgartira oladi.',
    ru: 'У вас нет прав на это действие. Изменить их может владелец или администратор.',
  },
  'This is not turned on here yet. Ask an owner or admin about it.': {
    uz: 'Bu imkoniyat bu yerda hali yoqilmagan. Taşkilot egasi yoki administratordan sórang.',
    ru: 'Эта возможность здесь ещё не включена. Спросите владельца или администратора.',
  },
  'Confirm it is you with your authenticator app, then try again. No app yet? Add one under Account security.':
    {
      uz: 'Autentifikator ilovasi orqali şaxsingizni tasdiqlang va qayta urinib kóring. Ilova hali yóqmi? Uni “Hisobingiz xavfsizligi” bólimida qóşing.',
      ru: 'Подтвердите личность в приложении-аутентификаторе и попробуйте снова. Приложения ещё нет? Добавьте его в разделе безопасности аккаунта.',
    },
  'Because of what this can do, a second person has to review it. Ask another owner or admin, or invite one from People.':
    {
      uz: 'Bu işning ta’siri katta bólişi mumkin, şuning uçun uni ikkinçi xodim tekşirişi kerak. Boşqa taşkilot egasi yoki administratordan sórang yoki “Xodimlar” bólimidan taklif qiling.',
      ru: 'Из-за возможных последствий это должен проверить второй человек. Попросите другого владельца или администратора или пригласите его в разделе сотрудников.',
    },
};
