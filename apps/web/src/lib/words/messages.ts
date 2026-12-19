// Every sentence of lib/messages.ts: what went wrong and what to do next.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const MESSAGES: Phrases = {
  'This AI model is turned off, so it cannot be used. An administrator can turn it on in the AI model settings.':
    {
      uz: 'Bu AI model óçirilgan, şuning uçun undan foydalanib bólmaydi. Administrator uni AI model sozlamalarida yoqişi mumkin.',
      ru: 'Эта модель ИИ выключена, поэтому использовать её нельзя. Администратор может включить её в настройках моделей ИИ.',
    },
  'This AI model has to pass a quick connection test before anyone can use it. Run the test from its settings page.':
    {
      uz: 'Bu AI modeldan foydalanişdan oldin u qisqa ulaniş sinovidan ótişi kerak. Sinovni uning sozlamalar sahifasida boşlang.',
      ru: 'Прежде чем этой моделью ИИ можно будет пользоваться, она должна пройти короткую проверку соединения. Запустите её на странице настроек модели.',
    },
  'That address cannot be used for a model here. Use an address that whoever runs Ensemus for you has allowed.':
    {
      uz: 'Bu yerda model uçun bu manzildan foydalanib bólmaydi. Ensemus’ni siz uçun yuritadigan odam ruxsat bergan manzildan foydalaning.',
      ru: 'Этот адрес нельзя использовать для модели здесь. Укажите адрес, который разрешил тот, кто управляет Ensemus для вас.',
    },
  'Your own keys for hosted AI models cannot be used here yet. Whoever runs Ensemus for you can turn this on.':
    {
      uz: 'Bulutdagi AI modellar uçun óz kalitlaringizdan bu yerda hali foydalanib bólmaydi. Buni Ensemus’ni siz uçun yuritadigan odam yoqişi mumkin.',
      ru: 'Свои ключи для облачных моделей ИИ здесь пока использовать нельзя. Включить это может тот, кто управляет Ensemus для вас.',
    },
  'The approved AI model is not available right now, so nothing was sent. Your work is unchanged. Try again later.':
    {
      uz: 'Tasdiqlangan AI model hozir mavjud emas, şuning uçun heç narsa yuborilmadi. Işingiz ózgarmagan. Keyinroq qayta urining.',
      ru: 'Одобренная модель ИИ сейчас недоступна, поэтому ничего не отправлено. Ваша работа не изменилась. Попробуйте позже.',
    },
  'This AI model has no prices set, so its cost cannot be tracked. Add its prices in the AI model settings first.':
    {
      uz: 'Bu AI model uçun narxlar belgilanmagan, şuning uçun uning xarajatini kuzatib bólmaydi. Avval AI model sozlamalarida narxlarini qóşing.',
      ru: 'Для этой модели ИИ не заданы цены, поэтому её стоимость нельзя отследить. Сначала добавьте цены в настройках моделей ИИ.',
    },
  'No spending limit is set yet, so assistants cannot start. An administrator can set one in the budget settings.':
    {
      uz: 'Xarajat çegarasi hali belgilanmagan, şuning uçun yordamçilar boşlay olmaydi. Administrator uni byudjet sozlamalarida belgilaşi mumkin.',
      ru: 'Лимит расходов ещё не задан, поэтому ассистенты не могут начать. Администратор может задать его в настройках бюджета.',
    },
  'The spending limit for this has been reached, so nothing more will run. An administrator can raise it.':
    {
      uz: 'Bu uçun xarajat çegarasiga yetildi, şuning uçun boşqa heç narsa işlamaydi. Administrator uni oşirişi mumkin.',
      ru: 'Лимит расходов на это исчерпан, поэтому больше ничего не запустится. Администратор может его увеличить.',
    },
  'Your plan does not include this. An owner of your organization can tell you about changing it.':
    {
      uz: 'Tarifingizga bu kirmaydi. Uni ózgartiriş haqida taşkilotingiz egasi ayta oladi.',
      ru: 'Ваш тариф этого не включает. О его смене расскажет владелец вашей организации.',
    },
  'Your organization’s rules do not allow this. Ask an administrator if you think they should.': {
    uz: 'Taşkilotingiz qoidalari bunga ruxsat bermaydi. Ruxsat berilişi kerak deb óylasangiz, administratordan sórang.',
    ru: 'Правила вашей организации этого не разрешают. Если считаете, что должны, обратитесь к администратору.',
  },
  'This agent definition is not valid.': {
    uz: 'Bu agent tavsifi yaroqsiz.',
    ru: 'Это описание агента недействительно.',
  },
  'This assistant has to pass its checks before it can be published. Run the checks on its review page, then publish again.':
    {
      uz: 'Naşr qilişdan oldin bu yordamçi tekşiruvlardan ótişi kerak. Tekşiruvlarni uning kórib çiqiş sahifasida boşlang, keyin qayta naşr qiling.',
      ru: 'Прежде чем опубликовать этого ассистента, он должен пройти проверки. Запустите их на его странице проверки и опубликуйте снова.',
    },
  'That result could not be confirmed as genuine, so nothing was published. Run the checks again on the review page.':
    {
      uz: 'Bu natijaning haqiqiyligini tasdiqlab bólmadi, şuning uçun heç narsa naşr qilinmadi. Kórib çiqiş sahifasida tekşiruvlarni qayta boşlang.',
      ru: 'Подлинность этого результата не подтвердилась, поэтому ничего не опубликовано. Запустите проверки снова на странице проверки.',
    },
  'Those checks are too old to publish on. Run them again, then publish.': {
    uz: 'Bu tekşiruvlar naşr uçun juda eski. Ularni qayta boşlang, keyin naşr qiling.',
    ru: 'Эти проверки слишком старые для публикации. Запустите их снова, затем опубликуйте.',
  },
  'The checks were answered by a practice model, so this cannot be published for real use. Turn on a real AI model and run the checks again.':
    {
      uz: 'Tekşiruvlarga maşq modeli javob bergan, şuning uçun buni haqiqiy foydalaniş uçun naşr qilib bólmaydi. Haqiqiy AI modelni yoqing va tekşiruvlarni qayta boşlang.',
      ru: 'На проверки отвечала учебная модель, поэтому опубликовать это для реальной работы нельзя. Включите настоящую модель ИИ и запустите проверки снова.',
    },
  'The AI model has changed since this assistant was checked. Run the checks again, then publish.':
    {
      uz: 'Bu yordamçi tekşirilganidan beri AI model ózgargan. Tekşiruvlarni qayta boşlang, keyin naşr qiling.',
      ru: 'После проверки этого ассистента модель ИИ изменилась. Запустите проверки снова, затем опубликуйте.',
    },
  'An assistant is already working on this. Wait for it to finish, or stop it first.': {
    uz: 'Bu ustida yordamçi allaqaçon işlamoqda. Tugaşini kuting yoki avval uni tóxtating.',
    ru: 'Над этим уже работает ассистент. Дождитесь, пока он закончит, или сначала остановите его.',
  },
  'This assistant has already finished, so it can no longer be paused or stopped.': {
    uz: 'Bu yordamçi işini tugatgan, şuning uçun uni endi pauza qilib yoki tóxtatib bólmaydi.',
    ru: 'Этот ассистент уже закончил, поэтому приостановить или остановить его нельзя.',
  },
  'Assistants are paused for everyone right now, so nothing new can start. Try again once they are back on.':
    {
      uz: 'Hozir yordamçilar hamma uçun pauzada, şuning uçun yangi narsa boşlab bólmaydi. Ular qayta yoqilgaç, yana urining.',
      ru: 'Сейчас ассистенты приостановлены для всех, поэтому начать новое нельзя. Попробуйте, когда их снова включат.',
    },
  'Assistants were paused by whoever runs Ensemus for you, so only they can turn them back on.': {
    uz: 'Yordamçilarni Ensemus’ni siz uçun yuritadigan odam pauzaga qóygan, şuning uçun faqat u qayta yoqa oladi.',
    ru: 'Ассистентов приостановил тот, кто управляет Ensemus для вас, поэтому включить их может только он.',
  },
  'This assistant is not allowed to do that, so it was not done.': {
    uz: 'Bu yordamçiga bunday qiliş mumkin emas, şuning uçun bu bajarilmadi.',
    ru: 'Этому ассистенту такое не разрешено, поэтому это не сделано.',
  },
  'Nobody else can approve this, so it was not sent. Ask an administrator to add someone who can.':
    {
      uz: 'Buni boşqa heç kim tasdiqlay olmaydi, şuning uçun u yuborilmadi. Administratordan tasdiqlay oladigan odamni qóşişni sórang.',
      ru: 'Согласовать это больше некому, поэтому оно не отправлено. Попросите администратора добавить того, кто может.',
    },
  'An assistant cannot hand another assistant more access than it has itself.': {
    uz: 'Yordamçi boşqa yordamçiga ózida boridan kóproq huquq bera olmaydi.',
    ru: 'Ассистент не может дать другому ассистенту больше доступа, чем есть у него самого.',
  },
  'This was already sent once with different details. Reload the page before you try again.': {
    uz: 'Bu boşqa tafsilotlar bilan allaqaçon bir marta yuborilgan. Qayta urinişdan oldin sahifani yangilang.',
    ru: 'Это уже отправляли с другими данными. Обновите страницу, прежде чем пробовать снова.',
  },
  'We could not find that. It may have been removed, or it is not shared with you.': {
    uz: 'Buni topa olmadik. U olib taşlangan yoki sizga oçilmagan bólişi mumkin.',
    ru: 'Найти это не удалось. Возможно, оно удалено или вам не открыто.',
  },
  'You do not have permission to do that.': {
    uz: 'Buni qilişga huquqingiz yóq.',
    ru: 'У вас нет прав на это действие.',
  },
  'You have as much repeating work as one person can have. End some you no longer need.': {
    uz: 'Sizda bir odam uçun mumkin bólgan eng kóp takrorlanadigan iş bor. Keraksizlarini tugating.',
    ru: 'У вас уже максимум повторяющейся работы на одного человека. Завершите ту, что больше не нужна.',
  },
  'You already have as many alert channels as one person can. Remove one you no longer use.': {
    uz: 'Sizda bir odam uçun mumkin bólgan eng kóp ogohlantiriş kanali bor. Işlatmayotganingizni olib taşlang.',
    ru: 'У вас уже максимум каналов оповещений на одного человека. Уберите тот, которым не пользуетесь.',
  },
  'This step has to be decided in Ensemus itself.': {
    uz: 'Bu qadam Ensemus’ning ózida hal qilinişi kerak.',
    ru: 'Этот шаг нужно решить в самом Ensemus.',
  },
  'That range holds too many entries for one file. Choose fewer days.': {
    uz: 'Bu oraliqda bitta fayl uçun yozuvlar juda kóp. Kamroq kun tanlang.',
    ru: 'В этом диапазоне слишком много записей для одного файла. Выберите меньше дней.',
  },
  'Your company asks a second person to agree to this step first. Ask someone to co-sign it.': {
    uz: 'Kompaniyangiz bu qadamga avval ikkinçi odam rozi bólişini talab qiladi. Kimdandir uni birga imzolaşni sórang.',
    ru: 'В вашей компании на этот шаг сначала должен согласиться второй человек. Попросите кого-нибудь подписать вместе с вами.',
  },
  'This has already been asked for, and is waiting.': {
    uz: 'Bu allaqaçon sóralgan va kutilmoqda.',
    ru: 'Это уже запрошено и ждёт.',
  },
  'Your company already has as many API keys as it can. Revoke one first.': {
    uz: 'Kompaniyangizda mumkin bólgan eng kóp API kalit bor. Avval birini bekor qiling.',
    ru: 'У вашей компании уже максимум ключей API. Сначала отзовите один.',
  },
  'Your company already has as many webhooks as it can. Remove one first.': {
    uz: 'Kompaniyangizda mumkin bólgan eng kóp vebhuk bor. Avval birini olib taşlang.',
    ru: 'У вашей компании уже максимум вебхуков. Сначала уберите один.',
  },
  'This assistant already has as many examples as it can. Remove one first.': {
    uz: 'Bu yordamçida mumkin bólgan eng kóp namuna bor. Avval birini olib taşlang.',
    ru: 'У этого ассистента уже максимум примеров. Сначала уберите один.',
  },
  'This is already installed. Remove it first to install it again.': {
    uz: 'Bu allaqaçon órnatilgan. Qayta órnatiş uçun avval uni olib taşlang.',
    ru: 'Это уже установлено. Чтобы установить снова, сначала удалите.',
  },
  'Your company already has as many shared inboxes as it can. Remove one it no longer uses.': {
    uz: 'Kompaniyangizda mumkin bólgan eng kóp umumiy poçta qutisi bor. Işlatilmayotganini olib taşlang.',
    ru: 'У вашей компании уже максимум общих ящиков. Уберите тот, которым она не пользуется.',
  },
  'Your company already has as many rules as it can. Remove one it no longer uses.': {
    uz: 'Kompaniyangizda mumkin bólgan eng kóp qoida bor. Işlatilmayotganini olib taşlang.',
    ru: 'У вашей компании уже максимум правил. Уберите то, которым она не пользуется.',
  },
  'This chat already takes commands for another company. Turn that off there first.': {
    uz: 'Bu suhbat allaqaçon boşqa kompaniya uçun buyruq qabul qilmoqda. Avval buni óşa yerda óçiring.',
    ru: 'Этот чат уже принимает команды для другой компании. Сначала выключите это там.',
  },
  'You already have as many saved filters as one person can. Remove one you no longer use.': {
    uz: 'Sizda bir odam uçun mumkin bólgan eng kóp saqlangan filtr bor. Işlatmayotganingizni olib taşlang.',
    ru: 'У вас уже максимум сохранённых фильтров на одного человека. Уберите тот, которым не пользуетесь.',
  },
  'This example company is already in your organization. Remove it first to add it again.': {
    uz: 'Bu namuna kompaniya taşkilotingizda allaqaçon bor. Qayta qóşiş uçun avval uni olib taşlang.',
    ru: 'Этот пример компании уже есть в вашей организации. Чтобы добавить его снова, сначала удалите.',
  },
  'Someone you mentioned cannot see this work, so nothing was posted. Take their name out, or ask for them to be added to the work first.':
    {
      uz: 'Siz eslab ótgan kimdir bu işni kóra olmaydi, şuning uçun heç narsa joylanmadi. Uning ismini olib taşlang yoki avval uni işga qóşişlarini sórang.',
      ru: 'Кому-то из упомянутых эта работа не видна, поэтому ничего не опубликовано. Уберите имя или сначала попросите добавить человека в работу.',
    },
  'Someone else changed this first. Check the latest version and try again.': {
    uz: 'Buni avval boşqa odam ózgartirdi. Eng songgi versiyani kórib, qayta urining.',
    ru: 'Кто-то изменил это раньше вас. Посмотрите последнюю версию и попробуйте снова.',
  },
  'That status change is not allowed from where this work is now. Reload to see its current status.':
    {
      uz: 'Işning hozirgi holatidan bunday ótiş mumkin emas. Joriy holatni kóriş uçun sahifani yangilang.',
      ru: 'Из нынешнего статуса работы такой переход невозможен. Обновите страницу, чтобы увидеть текущий.',
    },
  'This work waits for other work that is not done yet. Finish that first, then try again.': {
    uz: 'Bu iş hali bajarilmagan boşqa işni kutmoqda. Avval uni tugating, keyin qayta urining.',
    ru: 'Эта работа ждёт другую, ещё не выполненную. Сначала закончите ту, затем попробуйте снова.',
  },
  'This work cannot be marked done yet. Add what “Done when” asks for, then try again.': {
    uz: 'Bu işni hali bajarilgan deb belgilab bólmaydi. “Qaçon bajarilgan hisoblanadi” bólimida sóralgan narsani qóşing, keyin qayta urining.',
    ru: 'Эту работу пока нельзя отметить выполненной. Добавьте то, что требуется в разделе «Готово, когда», и попробуйте снова.',
  },
  'This work is set to “Owner confirms”, so only its owner can say it is done.': {
    uz: 'Bu işda “Ega tasdiqlaydi” tanlangan, şuning uçun bajarilganini faqat egasi ayta oladi.',
    ru: 'Для этой работы выбрано «Подтверждает владелец», поэтому сказать, что она выполнена, может только владелец.',
  },
  'Someone already asked for this plan to run. That request still stands, so there is nothing more to do.':
    {
      uz: 'Bu rejani bajariş allaqaçon sóralgan. Óşa sórov hali kuçda, boşqa heç narsa qiliş şart emas.',
      ru: 'Этот план уже просили запустить. Тот запрос действует, больше ничего делать не нужно.',
    },
  'Please give a reason, so others know why.': {
    uz: 'Sababini yozing, şunda boşqalar nega ekanini biladi.',
    ru: 'Укажите причину, чтобы другие понимали почему.',
  },
  'That would make these pieces of work wait for each other forever, so it was not added.': {
    uz: 'Bunda bu işlar bir-birini abadiy kutib qolardi, şuning uçun bu qóşilmadi.',
    ru: 'Тогда эти работы вечно ждали бы друг друга, поэтому это не добавлено.',
  },
  'A team cannot sit inside itself or inside one of its own teams. Choose a different parent.': {
    uz: 'Jamoa ózining yoki óz içidagi jamoaning içida bóla olmaydi. Boşqa yuqori jamoani tanlang.',
    ru: 'Команда не может входить в саму себя или в одну из своих команд. Выберите другую вышестоящую.',
  },
  'That cannot be done while the work has this status. Reload to see where it stands.': {
    uz: 'Iş şu holatda turganda buni qilib bólmaydi. Holatini kóriş uçun sahifani yangilang.',
    ru: 'Пока у работы такой статус, это невозможно. Обновите страницу, чтобы увидеть, что с ней.',
  },
  'Please check the details and try again.': {
    uz: 'Tafsilotlarni tekşirib, qayta urining.',
    ru: 'Проверьте данные и попробуйте снова.',
  },
  'That file is larger than 25 MB, so it was not added. Attach a smaller one.': {
    uz: 'Bu fayl 25 MB dan katta, şuning uçun u qóşilmadi. Kiçikroǵini biriktiring.',
    ru: 'Этот файл больше 25 МБ, поэтому он не добавлен. Приложите файл поменьше.',
  },
  'This approval has already been decided or closed, so there is nothing left to do.': {
    uz: 'Bu tasdiqlaş bóyiça allaqaçon qaror qilingan yoki u yopilgan, şuning uçun qiladigan iş qolmagan.',
    ru: 'Это согласование уже решено или закрыто, поэтому делать больше нечего.',
  },
  'The time to decide this approval has passed. Ask for a new one if it is still needed.': {
    uz: 'Bu tasdiqlaş bóyiça qaror qiliş vaqti ótib ketdi. Hali ham kerak bólsa, yangisini sórang.',
    ru: 'Время на решение по этому согласованию вышло. Если оно ещё нужно, запросите новое.',
  },
  'This approval is waiting for someone else to decide.': {
    uz: 'Bu tasdiqlaş boşqa odamning qarorini kutmoqda.',
    ru: 'Это согласование ждёт решения другого человека.',
  },
  'The action changed after you reviewed it. Please review it again before you decide.': {
    uz: 'Siz kórib çiqqaningizdan keyin amal ózgardi. Qaror qilişdan oldin uni yana kórib çiqing.',
    ru: 'После вашей проверки действие изменилось. Просмотрите его снова, прежде чем решать.',
  },
  'You cannot approve your own request. Someone else needs to decide it.': {
    uz: 'Óz sórovingizni tasdiqlay olmaysiz. Buni boşqa odam hal qilişi kerak.',
    ru: 'Нельзя согласовать собственный запрос. Решить должен кто-то другой.',
  },
  'This work changed after the review was requested. Ask for a new review.': {
    uz: 'Kórib çiqiş sóralganidan keyin bu iş ózgardi. Yangi kórib çiqiş sórang.',
    ru: 'После запроса проверки эта работа изменилась. Запросите новую проверку.',
  },
  'A review of this work is already waiting. It needs a decision before you ask for another.': {
    uz: 'Bu işni kórib çiqiş allaqaçon kutilmoqda. Boşqasini sóraşdan oldin u bóyiça qaror kerak.',
    ru: 'Проверка этой работы уже ждёт. Прежде чем просить другую, нужно решение по ней.',
  },
  'This invitation is not valid. It may have been used already, run out, or been sent to a different email address. Ask the person who invited you for a new one.':
    {
      uz: 'Bu taklif yaroqsiz. U allaqaçon işlatilgan, muddati tugagan yoki boşqa elektron poçta manziliga yuborilgan bólişi mumkin. Sizni taklif qilgan odamdan yangisini sórang.',
      ru: 'Это приглашение недействительно. Возможно, его уже использовали, срок вышел или оно отправлено на другой адрес. Попросите новое у того, кто вас пригласил.',
    },
  'An organization must keep at least one owner. Make someone else an owner first.': {
    uz: 'Taşkilotda kamida bitta ega qolişi kerak. Avval boşqa odamni ega qiling.',
    ru: 'В организации должен остаться хотя бы один владелец. Сначала сделайте владельцем кого-то другого.',
  },
  'This organization is being restored from a backup. Try again in a little while.': {
    uz: 'Bu taşkilot zaxira nusxadan tiklanmoqda. Birozdan keyin qayta urining.',
    ru: 'Эта организация восстанавливается из резервной копии. Попробуйте немного позже.',
  },
  'This organization is busy with another change right now, so nothing was changed. Try again in a moment.':
    {
      uz: 'Taşkilot hozir boşqa ózgariş bilan band, şuning uçun heç narsa ózgartirilmadi. Birozdan keyin qayta urining.',
      ru: 'Организация сейчас занята другим изменением, поэтому ничего не изменено. Попробуйте через минуту.',
    },
  'This can no longer be changed, because Ensemus has already tried to send it.': {
    uz: 'Buni endi ózgartirib bólmaydi, çunki Ensemus uni yuborişga urinib kórgan.',
    ru: 'Это уже нельзя изменить: Ensemus пытался это отправить.',
  },
  'Only an action in an unknown state can be resolved.': {
    uz: 'Faqat holati noma’lum amalni hal qiliş mumkin.',
    ru: 'Уточнить можно только действие с неизвестным исходом.',
  },
  'Only something that was not sent can be tried again.': {
    uz: 'Faqat yuborilmagan narsani qayta yuboriş mumkin.',
    ru: 'Повторить можно только то, что не отправилось.',
  },
  'This connection is not working right now. Reconnect it, then try again.': {
    uz: 'Bu ulaniş hozir işlamayapti. Uni qayta ulab, yana urining.',
    ru: 'Это подключение сейчас не работает. Подключите его заново и попробуйте снова.',
  },
  'That service cannot be connected here. Ask whoever runs Ensemus for you to turn it on.': {
    uz: 'Bu xizmatni bu yerda ulab bólmaydi. Ensemus’ni siz uçun yuritadigan odamdan uni yoqişni sórang.',
    ru: 'Эту службу здесь подключить нельзя. Попросите того, кто управляет Ensemus для вас, включить её.',
  },
  'Restricted work cannot be sent outside Ensemus, so nothing was sent.': {
    uz: 'Çeklangan işni Ensemus’dan taşqariga yuborib bólmaydi, şuning uçun heç narsa yuborilmadi.',
    ru: 'Ограниченную работу нельзя отправлять за пределы Ensemus, поэтому ничего не отправлено.',
  },
  'This source has been removed, so it cannot be used again.': {
    uz: 'Bu manba olib taşlangan, şuning uçun undan qayta foydalanib bólmaydi.',
    ru: 'Этот источник удалён, поэтому использовать его снова нельзя.',
  },
  'The virus check found something unsafe in this file, so it cannot be downloaded.': {
    uz: 'Virus tekşiruvi bu faylda xavfli narsa topdi, şuning uçun uni yuklab bólmaydi.',
    ru: 'Проверка на вирусы нашла в этом файле опасное, поэтому скачать его нельзя.',
  },
  'That kind of file cannot be added to company knowledge. Choose a PDF, Word, PowerPoint, Excel, text, Markdown, CSV, HTML or JSON file.':
    {
      uz: 'Bunday faylni kompaniya bilimlariga qóşib bólmaydi. PDF, Word, PowerPoint, Excel, matn, Markdown, CSV, HTML yoki JSON faylini tanlang.',
      ru: 'Такой файл нельзя добавить в знания компании. Выберите файл PDF, Word, PowerPoint, Excel, текстовый, Markdown, CSV, HTML или JSON.',
    },
  'This source is too sensitive to share that widely. Choose fewer people.': {
    uz: 'Bu manba bunça kóp odamga oçiş uçun juda maxfiy. Kamroq odam tanlang.',
    ru: 'Этот источник слишком конфиденциален для такого круга. Выберите меньше людей.',
  },
  'Who can see this comes from where it is stored. Change it there.': {
    uz: 'Buni kim kórişi u saqlanadigan joyda belgilanadi. Uni óşa yerda ózgartiring.',
    ru: 'Кто это видит, определяется там, где оно хранится. Измените это там.',
  },
  'No AI model is approved to answer a question this private, so it was not saved or sent. If nothing in it is that private, choose a lower level. Otherwise, ask an owner or admin to approve a model for answers.':
    {
      uz: 'Bu darajada maxfiy savolga javob beriş uçun heç qaysi AI model tasdiqlanmagan, şuning uçun savol saqlanmadi va yuborilmadi. Unda bunça maxfiy narsa bólmasa, pastroq darajani tanlang. Aks holda ega yoki administratordan javoblar uçun model tasdiqlaşni sórang.',
      ru: 'Для ответа на столь конфиденциальный вопрос не одобрена ни одна модель ИИ, поэтому он не сохранён и не отправлен. Если в нём нет ничего настолько конфиденциального, выберите уровень ниже. Иначе попросите владельца или администратора одобрить модель для ответов.',
    },
  'Choose an AI model that is approved for a question this private, then ask again. If you see no models to choose from, reload the page first.':
    {
      uz: 'Bu darajada maxfiy savol uçun tasdiqlangan AI modelni tanlang, keyin qayta sórang. Tanlaş uçun model kórinmasa, avval sahifani yangilang.',
      ru: 'Выберите модель ИИ, одобренную для столь конфиденциального вопроса, и спросите снова. Если моделей для выбора не видно, сначала обновите страницу.',
    },
  'A fact needs a supporting passage from a source that is still available.': {
    uz: 'Faktga hali mavjud bólgan manbadan tasdiqlovçi parça kerak.',
    ru: 'Факту нужен подтверждающий отрывок из источника, который ещё доступен.',
  },
  'Someone other than the person who suggested this fact has to verify it, signed in as themselves.':
    {
      uz: 'Bu faktni taklif qilgan odamdan boşqa kimdir óz hisobi bilan kirib, uni tekşirişi kerak.',
      ru: 'Проверить этот факт должен не тот, кто его предложил, а другой человек, вошедший под своим именем.',
    },
  'This cannot be accepted yet, because its sources have not all been checked.': {
    uz: 'Buni hali qabul qilib bólmaydi, çunki manbalarining hammasi tekşirilmagan.',
    ru: 'Это пока нельзя принять: проверены не все источники.',
  },
  'An administrator has not approved this tool yet.': {
    uz: 'Administrator bu vositani hali tasdiqlamagan.',
    ru: 'Администратор ещё не одобрил этот инструмент.',
  },
  'This deal already has an onboarding. Open that one instead.': {
    uz: 'Bu bitim uçun yangi mijozni ulaş allaqaçon boşlangan. Óşani oçing.',
    ru: 'По этой сделке подключение клиента уже есть. Откройте его.',
  },
  'This is not available here yet.': {
    uz: 'Bu yerda bu hali mavjud emas.',
    ru: 'Здесь это пока недоступно.',
  },
  'Confirm it is you with your authenticator app, then try again.': {
    uz: 'Autentifikator ilovangiz bilan bu siz ekaningizni tasdiqlang, keyin qayta urining.',
    ru: 'Подтвердите, что это вы, в приложении-аутентификаторе и попробуйте снова.',
  },
  'This organization asks you to sign in with your company account. On the sign-in page, choose “Sign in through your company”.':
    {
      uz: 'Bu taşkilot kompaniya hisobingiz bilan kirişni talab qiladi. Kiriş sahifasida “Kompaniyangiz orqali kiriş”ni tanlang.',
      ru: 'Эта организация просит входить с аккаунтом компании. На странице входа выберите «Войти через свою компанию».',
    },
  'Company sign-in is not ready for this email address yet. Whoever runs Ensemus for you needs to confirm the domain first.':
    {
      uz: 'Bu elektron poçta manzili uçun kompaniya orqali kiriş hali tayyor emas. Avval Ensemus’ni siz uçun yuritadigan odam domenni tasdiqlaşi kerak.',
      ru: 'Вход через компанию для этого адреса ещё не готов. Сначала тот, кто управляет Ensemus для вас, должен подтвердить домен.',
    },
  'Run a simulation first. Nothing is published without one.': {
    uz: 'Avval simulyatsiya ótkazing. Usiz heç narsa naşr qilinmaydi.',
    ru: 'Сначала запустите симуляцию. Без неё ничего не публикуется.',
  },
  'This changed after it was simulated. Run the simulation again.': {
    uz: 'Bu simulyatsiyadan keyin ózgargan. Simulyatsiyani qayta ótkazing.',
    ru: 'После симуляции это изменилось. Запустите её снова.',
  },
  'This can do something risky, so someone other than you has to review it.': {
    uz: 'Bu xavfli narsa qila oladi, şuning uçun uni sizdan boşqa odam kórib çiqişi kerak.',
    ru: 'Это может сделать что-то рискованное, поэтому проверить должен кто-то, кроме вас.',
  },
  'This has not been approved for publishing yet.': {
    uz: 'Buni naşr qiliş hali tasdiqlanmagan.',
    ru: 'Публикация этого ещё не согласована.',
  },
  'This workflow cannot be run as drawn. Fix what is marked and try again.': {
    uz: 'Bu jarayonni çizilganiday işga tuşirib bólmaydi. Belgilangan joylarni tuzatib, qayta urining.',
    ru: 'Этот процесс нельзя запустить в таком виде. Исправьте отмеченное и попробуйте снова.',
  },
  'This agent cannot be published as set up. Fix what is marked and try again.': {
    uz: 'Bu agentni hozirgi sozlamalar bilan naşr qilib bólmaydi. Belgilangan joylarni tuzatib, qayta urining.',
    ru: 'Этого агента нельзя опубликовать с такими настройками. Исправьте отмеченное и попробуйте снова.',
  },
  'That set of fields is not allowed. Fix what is marked and try again.': {
    uz: 'Bunday maydonlar tóplamiga ruxsat yóq. Belgilangan joylarni tuzatib, qayta urining.',
    ru: 'Такой набор полей не разрешён. Исправьте отмеченное и попробуйте снова.',
  },
  'That does not fit this kind of record. Fix what is marked and try again.': {
    uz: 'Bu yozuvning bu turiga mos kelmaydi. Belgilangan joylarni tuzatib, qayta urining.',
    ru: 'Это не подходит к такому виду записи. Исправьте отмеченное и попробуйте снова.',
  },
  'This pack cannot be installed, so nothing was changed.': {
    uz: 'Bu tóplamni órnatib bólmaydi, şuning uçun heç narsa ózgarmadi.',
    ru: 'Этот пакет нельзя установить, поэтому ничего не изменено.',
  },
  'Decide on everything this pack asks for first, then install it.': {
    uz: 'Avval bu tóplam sóragan hamma narsa bóyiça qaror qiling, keyin uni órnating.',
    ru: 'Сначала решите по всему, что запрашивает этот пакет, затем установите его.',
  },
  'There is no earlier version of this pack to go back to.': {
    uz: 'Bu tóplamning qaytadigan oldingi versiyasi yóq.',
    ru: 'У этого пакета нет прежней версии, к которой можно вернуться.',
  },
  'This preview changed after you read it. Read it again.': {
    uz: 'Siz óqiganingizdan keyin bu oldindan kóriniş ózgardi. Uni yana óqing.',
    ru: 'После того как вы это прочитали, предпросмотр изменился. Прочитайте его снова.',
  },
  'That file could not be verified, so nothing was changed. Everything already installed stays as it was.':
    {
      uz: 'Bu faylni tekşirib bólmadi, şuning uçun heç narsa ózgarmadi. Oldin órnatilganlar óz holiça qoldi.',
      ru: 'Подлинность файла не подтвердилась, поэтому ничего не изменено. Всё уже установленное осталось как было.',
    },
  'An export of this organization is already running. Wait for it to finish.': {
    uz: 'Bu taşkilotning eksporti allaqaçon boşlangan. Tugaşini kuting.',
    ru: 'Экспорт этой организации уже идёт. Дождитесь его окончания.',
  },
  'This export is not ready to download yet. Check back shortly.': {
    uz: 'Bu eksport hali yuklab olişga tayyor emas. Birozdan keyin qarang.',
    ru: 'Этот экспорт ещё не готов к скачиванию. Загляните чуть позже.',
  },
  'Data or access changed after this export started, so this copy can no longer be downloaded. Make a new export.':
    {
      uz: 'Bu eksport boşlanganidan keyin ma’lumotlar yoki kiriş huquqlari ózgargan, şuning uçun bu nusxani endi yuklab bólmaydi. Yangi eksport qiling.',
      ru: 'После начала этого экспорта изменились данные или доступ, поэтому скачать эту копию уже нельзя. Сделайте новый экспорт.',
    },
  'An archive can only be imported into a new, empty organization.': {
    uz: 'Arxivni faqat yangi, bóş taşkilotga import qiliş mumkin.',
    ru: 'Архив можно импортировать только в новую, пустую организацию.',
  },
  'This organization has already taken an archive.': {
    uz: 'Bu taşkilot allaqaçon arxiv qabul qilgan.',
    ru: 'Эта организация уже приняла архив.',
  },
  'This person has already been linked to a member.': {
    uz: 'Bu odam allaqaçon a’zo bilan boǵlangan.',
    ru: 'Этот человек уже связан с участником.',
  },
  'Billing is not available here.': {
    uz: 'Bu yerda tólovlar bólimi mavjud emas.',
    ru: 'Оплата здесь недоступна.',
  },
  'Nothing can be billed until approved prices are in place.': {
    uz: 'Tasdiqlangan narxlar kiritilmaguniça heç narsa uçun hisob çiqarib bólmaydi.',
    ru: 'Пока нет утверждённых цен, выставлять счета нельзя.',
  },
  'That plan is not available. Choose another one.': {
    uz: 'Bu tarif mavjud emas. Boşqasini tanlang.',
    ru: 'Этот тариф недоступен. Выберите другой.',
  },
  'This organization already has a subscription.': {
    uz: 'Bu taşkilotda obuna allaqaçon bor.',
    ru: 'У этой организации уже есть подписка.',
  },
  'This organization has no subscription yet.': {
    uz: 'Bu taşkilotda hali obuna yóq.',
    ru: 'У этой организации пока нет подписки.',
  },
  'The price changed after you saw it, so nothing was bought. Check it and try again.': {
    uz: 'Siz kórganingizdan keyin narx ózgardi, şuning uçun heç narsa sotib olinmadi. Uni tekşirib, qayta urining.',
    ru: 'После того как вы увидели цену, она изменилась, поэтому ничего не куплено. Проверьте её и попробуйте снова.',
  },
  'This plan does not allow buying extra usage.': {
    uz: 'Bu tarifda qóşimça foydalanişni sotib olib bólmaydi.',
    ru: 'Этот тариф не позволяет покупать дополнительное использование.',
  },
  'Tax for this place has not been set up, so no invoice can be issued yet.': {
    uz: 'Bu joy uçun soliq sozlanmagan, şuning uçun hali hisob-faktura çiqarib bólmaydi.',
    ru: 'Налог для этого места не настроен, поэтому выставить счёт пока нельзя.',
  },
  'Tax could not be worked out just now, so nothing was charged. Try again in a moment.': {
    uz: 'Hozir soliqni hisoblab bólmadi, şuning uçun heç narsa yeçilmadi. Birozdan keyin qayta urining.',
    ru: 'Сейчас не удалось рассчитать налог, поэтому ничего не списано. Попробуйте через минуту.',
  },
  'This invoice cannot be paid as it stands. It may already be paid or closed.': {
    uz: 'Bu hisob-fakturani hozirgi holida tólab bólmaydi. U allaqaçon tólangan yoki yopilgan bólişi mumkin.',
    ru: 'Этот счёт нельзя оплатить в нынешнем виде. Возможно, он уже оплачен или закрыт.',
  },
  'Only a payment whose result is unknown can be settled here.': {
    uz: 'Bu yerda faqat natijasi noma’lum tólovni hal qiliş mumkin.',
    ru: 'Здесь можно уточнить только платёж с неизвестным исходом.',
  },
  'The amount or the currency is not what this invoice asks for.': {
    uz: 'Summa yoki valyuta bu hisob-fakturada sóralganiga mos emas.',
    ru: 'Сумма или валюта не та, что указана в этом счёте.',
  },
  'This payment reference has already settled an invoice.': {
    uz: 'Bu tólov raqami bilan hisob-faktura allaqaçon yopilgan.',
    ru: 'По этому номеру платежа уже закрыт счёт.',
  },
  'A payment for this invoice is under way. Wait until it ends.': {
    uz: 'Bu hisob-faktura uçun tólov ketmoqda. U tugaguniça kuting.',
    ru: 'Платёж по этому счёту уже идёт. Дождитесь, пока он закончится.',
  },
  'Payments are not set up here yet.': {
    uz: 'Bu yerda tólovlar hali sozlanmagan.',
    ru: 'Платежи здесь пока не настроены.',
  },
  'This organization is read-only, so nothing can be changed. Billing and support still work.': {
    uz: 'Bu taşkilot faqat óqiş rejimida, şuning uçun heç narsani ózgartirib bólmaydi. Tólovlar va yordam işlayveradi.',
    ru: 'Эта организация доступна только для чтения, поэтому ничего нельзя изменить. Оплата и поддержка работают.',
  },
  'This organization is suspended. Its data is kept, and billing, export and support still work.': {
    uz: 'Bu taşkilot tóxtatib qóyilgan. Ma’lumotlari saqlanadi, tólovlar, eksport va yordam işlayveradi.',
    ru: 'Эта организация приостановлена. Её данные сохранены, а оплата, экспорт и поддержка работают.',
  },
  'This is under a legal hold, so it cannot be deleted.': {
    uz: 'Bu huquqiy saqlaş ostida, şuning uçun uni óçirib bólmaydi.',
    ru: 'На это действует юридический запрет на удаление, поэтому удалить его нельзя.',
  },
  'A retention period needs to say who approved it.': {
    uz: 'Saqlaş muddatini kim tasdiqlagani kórsatilişi kerak.',
    ru: 'Для срока хранения нужно указать, кто его утвердил.',
  },
  'This organization is already being closed down.': {
    uz: 'Bu taşkilot allaqaçon yopilmoqda.',
    ru: 'Эта организация уже закрывается.',
  },
  'Erasing the data has started, so closing down can no longer be cancelled.': {
    uz: 'Ma’lumotlarni óçiriş boşlangan, şuning uçun yopişni endi bekor qilib bólmaydi.',
    ru: 'Удаление данных началось, поэтому отменить закрытие уже нельзя.',
  },
  'That does not match this organization’s name. Type the name exactly as shown.': {
    uz: 'Bu taşkilot nomiga mos kelmadi. Nomini aynan kórsatilganiday yozing.',
    ru: 'Это не совпадает с названием организации. Введите название ровно так, как показано.',
  },
  'Support access to your content is turned off here.': {
    uz: 'Bu yerda yordam xizmatining mazmuningizga kirişi óçirilgan.',
    ru: 'Доступ поддержки к вашему содержимому здесь выключен.',
  },
  'This request can no longer be decided.': {
    uz: 'Bu sórov bóyiça endi qaror qilib bólmaydi.',
    ru: 'Решить по этому запросу уже нельзя.',
  },
  'This sign-in link is not valid or has already been used. Start connecting again from the connections page.':
    {
      uz: 'Bu kiriş havolasi yaroqsiz yoki allaqaçon işlatilgan. Ulanişlar sahifasidan qaytadan boşlang.',
      ru: 'Эта ссылка для входа недействительна или уже использована. Начните подключение снова на странице подключений.',
    },
  'Access was not granted, so nothing was connected.': {
    uz: 'Ruxsat berilmadi, şuning uçun heç narsa ulanmadi.',
    ru: 'Доступ не выдан, поэтому ничего не подключено.',
  },
  'That account needs an administrator to agree first, so nothing was connected. Ask one of its administrators to connect it.':
    {
      uz: 'Bu hisob uçun avval administrator roziligi kerak, şuning uçun heç narsa ulanmadi. Uning administratorlaridan biridan ulaşni sórang.',
      ru: 'Для этого аккаунта сначала нужно согласие администратора, поэтому ничего не подключено. Попросите одного из его администраторов подключить.',
    },
  'The service would not grant the access you chose, so nothing was connected. Choose less access, or ask an administrator of that account to allow it.':
    {
      uz: 'Xizmat siz tanlagan ruxsatni bermadi, şuning uçun heç narsa ulanmadi. Kamroq ruxsat tanlang yoki óşa hisob administratoridan ruxsat berişni sórang.',
      ru: 'Служба не выдала выбранный доступ, поэтому ничего не подключено. Выберите меньше прав или попросите администратора того аккаунта их разрешить.',
    },
  'The service did not accept the app you connected through, so nothing was connected. If it is your own app, check its client ID, secret and redirect address.':
    {
      uz: 'Xizmat siz ulaşda foydalangan ilovani qabul qilmadi, şuning uçun heç narsa ulanmadi. Bu óz ilovangiz bólsa, uning mijoz IDsi, maxfiy kaliti va qaytiş manzilini tekşiring.',
      ru: 'Служба не приняла приложение, через которое вы подключались, поэтому ничего не подключено. Если это ваше приложение, проверьте его идентификатор клиента, секрет и адрес возврата.',
    },
  'The service stopped the sign-in with an error, so nothing was connected. Start again.': {
    uz: 'Xizmat kirişni xato bilan tóxtatdi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang.',
    ru: 'Служба прервала вход с ошибкой, поэтому ничего не подключено. Начните снова.',
  },
  'The service did not say which account was connected, so nothing was connected. Start again, signed in with a work account. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.':
    {
      uz: 'Xizmat qaysi hisob ulanganini aytmadi, şuning uçun heç narsa ulanmadi. Iş hisobingiz bilan kirib, qaytadan boşlang. Bu Microsoft 365 bólsa, óşa katalog administratori ilovaga berilgan rozilikni Microsoft Entra’dagi Enterprise applications bólimida olib taşlaşi mumkin.',
      ru: 'Служба не сообщила, какой аккаунт подключён, поэтому ничего не подключено. Начните снова, войдя с рабочим аккаунтом. Если это был Microsoft 365, администратор того каталога может удалить согласие для приложения в разделе Enterprise applications в Microsoft Entra.',
    },
  'This took longer than ten minutes, so nothing was connected. Start again.': {
    uz: 'Bu ón daqiqadan kóp davom etdi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang.',
    ru: 'Прошло больше десяти минут, поэтому ничего не подключено. Начните снова.',
  },
  'The provider did not finish connecting, so nothing was connected. Start again. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.':
    {
      uz: 'Provayder ulaşni tugatmadi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang. Bu Microsoft 365 bólsa, óşa katalog administratori ilovaga berilgan rozilikni Microsoft Entra’dagi Enterprise applications bólimida olib taşlaşi mumkin.',
      ru: 'Поставщик не завершил подключение, поэтому ничего не подключено. Начните снова. Если это был Microsoft 365, администратор того каталога может удалить согласие для приложения в разделе Enterprise applications в Microsoft Entra.',
    },
  'Some of the access you chose was not granted, so nothing was connected. Start again and allow all of it. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.':
    {
      uz: 'Siz tanlagan ruxsatlarning bir qismi berilmadi, şuning uçun heç narsa ulanmadi. Qaytadan boşlang va hammasiga ruxsat bering. Bu Microsoft 365 bólsa, óşa katalog administratori ilovaga berilgan rozilikni Microsoft Entra’dagi Enterprise applications bólimida olib taşlaşi mumkin.',
      ru: 'Часть выбранного доступа не выдана, поэтому ничего не подключено. Начните снова и разрешите всё. Если это был Microsoft 365, администратор того каталога может удалить согласие для приложения в разделе Enterprise applications в Microsoft Entra.',
    },
  'The app chosen to connect through is not set up here, so nothing was connected. Start again with your own app’s details, or ask whoever runs Ensemus for you to set up its app.':
    {
      uz: 'Ulaş uçun tanlangan ilova bu yerda sozlanmagan, şuning uçun heç narsa ulanmadi. Óz ilovangiz ma’lumotlari bilan qaytadan boşlang yoki Ensemus’ni siz uçun yuritadigan odamdan uning ilovasini sozlaşni sórang.',
      ru: 'Выбранное для подключения приложение здесь не настроено, поэтому ничего не подключено. Начните снова с данными своего приложения или попросите того, кто управляет Ensemus для вас, настроить его приложение.',
    },
  'That kind of access cannot be connected yet.': {
    uz: 'Bunday ruxsatni hali ulab bólmaydi.',
    ru: 'Такой доступ пока нельзя подключить.',
  },
  'Your organization does not let members connect that kind of access, so nothing was connected. Ask an administrator to allow it.':
    {
      uz: 'Taşkilotingiz a’zolarga bunday ruxsatni ulaşga yól qóymaydi, şuning uçun heç narsa ulanmadi. Administratordan bunga ruxsat berişni sórang.',
      ru: 'Ваша организация не разрешает участникам подключать такой доступ, поэтому ничего не подключено. Попросите администратора разрешить.',
    },
  'This team comes from your directory, so it changes only there. Change the group at the provider.':
    {
      uz: 'Bu jamoa katalogingizdan keladi, şuning uçun u faqat óşa yerda ózgaradi. Guruhni provayderda ózgartiring.',
      ru: 'Эта команда приходит из вашего каталога, поэтому меняется только там. Измените группу у поставщика.',
    },
  'The source did not provide a record version, so changes cannot be safely proposed here. Make the change in the source system.':
    {
      uz: 'Manba yozuv versiyasini bermadi, şuning uçun bu yerda ózgarişlarni xavfsiz taklif qilib bólmaydi. Ózgarişni manba tizimida qiling.',
      ru: 'Источник не передал версию записи, поэтому безопасно предложить изменение здесь нельзя. Измените запись в исходной системе.',
    },
  'This record changed at its source. Check the latest version first.': {
    uz: 'Bu yozuv manbasida ózgargan. Avval eng songgi versiyani tekşiring.',
    ru: 'Эта запись изменилась в источнике. Сначала посмотрите последнюю версию.',
  },
  'This connection was not given permission to change records.': {
    uz: 'Bu ulanişga yozuvlarni ózgartiriş huquqi berilmagan.',
    ru: 'Этому подключению не разрешено менять записи.',
  },
  'Meetings are not turned on for this organization.': {
    uz: 'Bu taşkilotda uçraşuvlar yoqilmagan.',
    ru: 'Встречи в этой организации не включены.',
  },
  'Everyone listed has to agree before this can go ahead.': {
    uz: 'Bu davom etişi uçun róyxatdagi hamma rozi bólişi kerak.',
    ru: 'Чтобы продолжить, должны согласиться все из списка.',
  },
  'Only that person can record this, or the organizer for someone outside.': {
    uz: 'Buni faqat óşa odam yozib qóya oladi, taşqaridagi odam uçun esa taşkilotçi.',
    ru: 'Записать это может только сам человек, а за внешнего участника — организатор.',
  },
  'The notice changed. Read the current one and answer again.': {
    uz: 'Xabarnoma ózgardi. Hozirgisini óqib, qayta javob bering.',
    ru: 'Уведомление изменилось. Прочитайте текущее и ответьте снова.',
  },
  'An administrator has not approved this provider for this use.': {
    uz: 'Administrator bu provayderni bu maqsad uçun tasdiqlamagan.',
    ru: 'Администратор не одобрил этого поставщика для такой цели.',
  },
  'This meeting was removed when someone withdrew their consent.': {
    uz: 'Kimdir roziligini qaytarib olgaç, bu uçraşuv olib taşlandi.',
    ru: 'Эта встреча удалена: кто-то отозвал своё согласие.',
  },
  'Notes exist, so who was there can no longer change.': {
    uz: 'Qaydlar mavjud, şuning uçun kim qatnaşganini endi ózgartirib bólmaydi.',
    ru: 'Заметки уже есть, поэтому изменить список присутствовавших нельзя.',
  },
  'Someone has already decided this.': {
    uz: 'Bu bóyiça kimdir allaqaçon qaror qilgan.',
    ru: 'Это уже кто-то решил.',
  },
  'This is not turned on here. Whoever runs Ensemus for you can turn it on.': {
    uz: 'Bu yerda bu yoqilmagan. Uni Ensemus’ni siz uçun yuritadigan odam yoqişi mumkin.',
    ru: 'Здесь это не включено. Включить может тот, кто управляет Ensemus для вас.',
  },
  'A skill with that name already exists here. Choose another.': {
    uz: 'Bu yerda bunday nomli kónikma allaqaçon bor. Boşqa nom tanlang.',
    ru: 'Навык с таким названием здесь уже есть. Выберите другое.',
  },
  'That is not a valid Ed25519 public key.': {
    uz: 'Bu yaroqli Ed25519 oçiq kaliti emas.',
    ru: 'Это недействительный открытый ключ Ed25519.',
  },
  'That key is already on file. A key that was revoked cannot be trusted again.': {
    uz: 'Bu kalit allaqaçon róyxatda bor. Bekor qilingan kalitga qayta işonç berib bólmaydi.',
    ru: 'Этот ключ уже есть в списке. Отозванному ключу нельзя доверять снова.',
  },
  'That bundle is larger than 8 MiB, so it was not stored.': {
    uz: 'Bu tóplam 8 MiB dan katta, şuning uçun u saqlanmadi.',
    ru: 'Этот набор больше 8 МиБ, поэтому он не сохранён.',
  },
  'This upload is still being checked. Wait a moment, then select the same file and retry.': {
    uz: 'Bu yuklama hali tekşirilmoqda. Biroz kuting, keyin óşa faylni tanlab, qayta urining.',
    ru: 'Эта загрузка ещё проверяется. Немного подождите, затем выберите тот же файл и повторите.',
  },
  'This version cannot be published. It has to be verified, and its signer still trusted.': {
    uz: 'Bu versiyani naşr qilib bólmaydi. U tekşirilgan va uni imzolaganga işonç saqlangan bólişi kerak.',
    ru: 'Эту версию нельзя опубликовать. Она должна быть проверена, а её подписавшему по-прежнему должны доверять.',
  },
  'Someone other than whoever uploaded this version has to publish it.': {
    uz: 'Bu versiyani uni yuklagan odamdan boşqa kimdir naşr qilişi kerak.',
    ru: 'Опубликовать эту версию должен не тот, кто её загрузил.',
  },
  'This skill version cannot be used right now.': {
    uz: 'Bu kónikma versiyasidan hozir foydalanib bólmaydi.',
    ru: 'Эту версию навыка сейчас использовать нельзя.',
  },
  'That input is larger than 1 MiB, so it was not accepted.': {
    uz: 'Bu kirituv 1 MiB dan katta, şuning uçun u qabul qilinmadi.',
    ru: 'Эти входные данные больше 1 МиБ, поэтому они не приняты.',
  },
  'This skill cannot be given data of that classification.': {
    uz: 'Bu kónikmaga bunday maxfiylik darajasidagi ma’lumotni berib bólmaydi.',
    ru: 'Этому навыку нельзя передавать данные такого уровня.',
  },
  'This run has already finished.': {
    uz: 'Bu işga tuşiş allaqaçon tugagan.',
    ru: 'Этот запуск уже завершён.',
  },
  'This organization has to become a publisher first.': {
    uz: 'Bu taşkilot avval naşr qiluvçi bólişi kerak.',
    ru: 'Сначала эта организация должна стать издателем.',
  },
  'This organization is already a publisher.': {
    uz: 'Bu taşkilot allaqaçon naşr qiluvçi.',
    ru: 'Эта организация уже издатель.',
  },
  'Only a package marked public can be submitted, because other organizations would see it.': {
    uz: 'Faqat ommaviy deb belgilangan paketni topşiriş mumkin, çunki uni boşqa taşkilotlar kóradi.',
    ru: 'Отправить можно только пакет с пометкой «общедоступный», потому что его увидят другие организации.',
  },
  'Only a verified version of your own package, signed by a key you still trust, can be submitted.':
    {
      uz: 'Faqat óz paketingizning tekşirilgan, siz hali işonadigan kalit bilan imzolangan versiyasini topşiriş mumkin.',
      ru: 'Отправить можно только проверенную версию своего пакета, подписанную ключом, которому вы ещё доверяете.',
    },
  'This can no longer be withdrawn. If it is listed, ask for it to be delisted.': {
    uz: 'Buni endi qaytarib olib bólmaydi. U katalogda bólsa, undan olib taşlaşni sórang.',
    ru: 'Это уже нельзя отозвать. Если оно есть в каталоге, попросите убрать его оттуда.',
  },
  'That listing is not available.': {
    uz: 'Katalogdagi bu yozuv mavjud emas.',
    ru: 'Эта позиция каталога недоступна.',
  },
  'This organization already has this listing.': {
    uz: 'Bu taşkilotda katalogdagi bu narsa allaqaçon bor.',
    ru: 'У этой организации уже есть эта позиция каталога.',
  },
  'Working with other organizations is not available here.': {
    uz: 'Bu yerda boşqa taşkilotlar bilan işlaş mavjud emas.',
    ru: 'Работа с другими организациями здесь недоступна.',
  },
  'Your organization has not turned on working with other organizations.': {
    uz: 'Taşkilotingiz boşqa taşkilotlar bilan işlaşni yoqmagan.',
    ru: 'Ваша организация не включила работу с другими организациями.',
  },
  'End what is shared with other organizations before turning this off.': {
    uz: 'Buni óçirişdan oldin boşqa taşkilotlar bilan ulaşilgan narsalarni tugating.',
    ru: 'Прежде чем выключить это, прекратите обмен с другими организациями.',
  },
  'This invitation is not valid. Ask for a new one.': {
    uz: 'Bu taklif yaroqsiz. Yangisini sórang.',
    ru: 'Это приглашение недействительно. Запросите новое.',
  },
  'What was shared for review changed. Read it again before agreeing.': {
    uz: 'Kórib çiqiş uçun ulaşilgan narsa ózgardi. Rozi bólişdan oldin uni yana óqing.',
    ru: 'То, чем поделились для проверки, изменилось. Прочитайте это снова, прежде чем соглашаться.',
  },
  'This arrangement with the other organization is not open.': {
    uz: 'Boşqa taşkilot bilan bu kelişuv oçiq emas.',
    ru: 'Эта договорённость с другой организацией не действует.',
  },
  'This arrangement does not cover sending that.': {
    uz: 'Bu kelişuv buni yuborişni qamrab olmaydi.',
    ru: 'Эта договорённость не позволяет это отправить.',
  },
  'This is more sensitive than this arrangement allows, so it was not sent.': {
    uz: 'Bu kelişuvda ruxsat etilganidan kóra maxfiyroq, şuning uçun u yuborilmadi.',
    ru: 'Это конфиденциальнее, чем допускает договорённость, поэтому не отправлено.',
  },
  'This can no longer be withdrawn.': {
    uz: 'Buni endi qaytarib olib bólmaydi.',
    ru: 'Это уже нельзя отозвать.',
  },
  'Ensemus does not run in that region here, so it was not saved.': {
    uz: 'Bu yerda Ensemus bu mintaqada işlamaydi, şuning uçun bu saqlanmadi.',
    ru: 'Здесь Ensemus не работает в этом регионе, поэтому это не сохранено.',
  },
  'Your organization requires its data to stay in a region this would leave.': {
    uz: 'Taşkilotingiz ma’lumotlari ma’lum mintaqada qolişini talab qiladi, bu esa ularni undan taşqariga çiqargan bólardi.',
    ru: 'Ваша организация требует хранить данные в определённом регионе, а это вывело бы их за его пределы.',
  },
  'Some of this client’s work is still open, so it was not archived. Finish or stop the work listed here, then try again.':
    {
      uz: 'Bu mijozning ba’zi işlari hali oçiq, şuning uçun u arxivlanmadi. Bu yerda kórsatilgan işlarni tugating yoki tóxtating, keyin qayta urining.',
      ru: 'Часть работы этого клиента ещё открыта, поэтому он не перенесён в архив. Завершите или остановите перечисленную здесь работу и попробуйте снова.',
    },
  'Some of this project’s work is still open, so it was not archived. Finish or stop the work listed here, then try again.':
    {
      uz: 'Bu loyihaning ba’zi işlari hali oçiq, şuning uçun u arxivlanmadi. Bu yerda kórsatilgan işlarni tugating yoki tóxtating, keyin qayta urining.',
      ru: 'Часть работы этого проекта ещё открыта, поэтому он не перенесён в архив. Завершите или остановите перечисленную здесь работу и попробуйте снова.',
    },
  'That client is archived, so nothing was changed. Bring the client back first.': {
    uz: 'Bu mijoz arxivda, şuning uçun heç narsa ózgarmadi. Avval mijozni qaytaring.',
    ru: 'Этот клиент в архиве, поэтому ничего не изменено. Сначала верните клиента.',
  },
  'That project is archived, so nothing was changed. Bring the project back first, or choose another.':
    {
      uz: 'Bu loyiha arxivda, şuning uçun heç narsa ózgarmadi. Avval loyihani qaytaring yoki boşqasini tanlang.',
      ru: 'Этот проект в архиве, поэтому ничего не изменено. Сначала верните проект или выберите другой.',
    },
  'That would change who can see this, so nothing was changed. Check who gains or loses sight of it, then confirm.':
    {
      uz: 'Bu kim kóra olişini ózgartirardi, şuning uçun heç narsa ózgarmadi. Kim kóra boşlaşi va kim kóra olmay qolişini tekşiring, keyin tasdiqlang.',
      ru: 'Это изменило бы круг тех, кто это видит, поэтому ничего не изменено. Проверьте, кто начнёт это видеть, а кто перестанет, и подтвердите.',
    },
  'Someone cannot report to themselves, or to anyone who reports to them. Choose a different manager.':
    {
      uz: 'Odam óziga yoki óziga bóysunadigan kişiga bóysuna olmaydi. Boşqa rahbarni tanlang.',
      ru: 'Человек не может подчиняться самому себе или тому, кто подчиняется ему. Выберите другого руководителя.',
    },
  'Your company directory turned this person’s access off, so nothing was changed here. Turn them on again in the directory.':
    {
      uz: 'Kompaniyangiz katalogi bu odamning kiriş huquqini óçirgan, şuning uçun bu yerda heç narsa ózgarmadi. Uni katalogda qayta yoqing.',
      ru: 'Каталог вашей компании отключил доступ этого человека, поэтому здесь ничего не изменено. Включите его снова в каталоге.',
    },
  'Your plan has no room for another active person, so nobody was brought back. Disable someone else first, or ask an owner about a larger plan.':
    {
      uz: 'Tarifingizda yana bir faol odam uçun órin yóq, şuning uçun heç kim qaytarilmadi. Avval boşqa birovni óçiring yoki egadan kattaroq tarif haqida sórang.',
      ru: 'В вашем тарифе нет места для ещё одного активного человека, поэтому никто не возвращён. Сначала отключите кого-то другого или спросите владельца о тарифе побольше.',
    },
  'This Ensemus is set aside for one organization, so another cannot be added.': {
    uz: 'Bu Ensemus bitta taşkilot uçun ajratilgan, şuning uçun boşqasini qóşib bólmaydi.',
    ru: 'Этот Ensemus выделен для одной организации, поэтому добавить другую нельзя.',
  },
  'That is not a date and time. Check it and try again.': {
    uz: 'Bu sana va vaqt emas. Tekşirib, qayta urining.',
    ru: 'Это не дата и время. Проверьте и попробуйте снова.',
  },
  'Choose the time zone that time is in, then try again.': {
    uz: 'Bu vaqt qaysi vaqt mintaqasida ekanini tanlang, keyin qayta urining.',
    ru: 'Выберите часовой пояс для этого времени и попробуйте снова.',
  },
  'The clocks go forward that day, so that time never happens in the time zone you chose. Choose an earlier or later time.':
    {
      uz: 'Óşa kuni soatlar oldinga suriladi, şuning uçun siz tanlagan vaqt mintaqasida bunday vaqt bólmaydi. Ertaroq yoki keçroq vaqtni tanlang.',
      ru: 'В тот день часы переводят вперёд, поэтому в выбранном часовом поясе такого времени не будет. Выберите время раньше или позже.',
    },
  'The clocks go back that day, so that time happens twice. Choose which one you mean below.': {
    uz: 'Óşa kuni soatlar orqaga suriladi, şuning uçun bu vaqt ikki marta keladi. Quyida qaysi birini nazarda tutganingizni tanlang.',
    ru: 'В тот день часы переводят назад, поэтому это время наступит дважды. Выберите ниже, какое вы имеете в виду.',
  },
  'Something went wrong on our side. Please try again.': {
    uz: 'Nosozlik biz tomonda yuz berdi. Qayta urining.',
    ru: 'Что-то пошло не так у нас. Попробуйте снова.',
  },
  'Something went wrong. Please try again.': {
    uz: 'Nimadir notóǵri ketdi. Qayta urining.',
    ru: 'Что-то пошло не так. Попробуйте снова.',
  },
};
