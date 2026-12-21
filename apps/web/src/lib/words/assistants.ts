// Assistants at work, skills, packs, trials and the marketplace.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const ASSISTANTS: Phrases = {
  'Model replies in one run': {
    uz: 'AI modeli javoblari (har bir işga tuşirişda)',
    ru: 'Ответов модели ИИ за один запуск',
  },
  'How many times it may ask the AI model.': {
    uz: 'Yordamçi AI modeliga neça marta murojaat qila oladi.',
    ru: 'Сколько раз ассистент может обратиться к модели ИИ.',
  },
  'At most {count} model replies': { uz: 'Kópi bilan {count} ta', ru: 'Не более {count}' },
  'Ability uses in one run': {
    uz: 'Imkoniyatlardan foydalaniş (har bir işga tuşirişda)',
    ru: 'Использований возможностей за один запуск',
  },
  'How many times it may use an ability, such as reading a file. 0 means none.': {
    uz: 'Yordamçi óz imkoniyatlaridan, masalan, fayl óqişdan neça marta foydalana oladi. 0 — umuman foydalana olmaydi.',
    ru: 'Сколько раз ассистент может воспользоваться своими возможностями, например прочитать файл. 0 — ни разу.',
  },
  'At most {count} ability uses': { uz: 'Kópi bilan {count} marta', ru: 'Не более {count}' },
  'Tokens in one run': {
    uz: 'Matn hajmi, tokenlarda (har bir işga tuşirişda)',
    ru: 'Объём текста за один запуск, в токенах',
  },
  'A token is a piece of a word. This counts all the text it sends and receives.': {
    uz: 'Token — sózning bir bólagi. Yordamçi yuborgan va olgan barça matn hisobga olinadi.',
    ru: 'Токен — это часть слова. Считается весь текст, который ассистент отправляет и получает.',
  },
  'At most {count} tokens': { uz: 'Kópi bilan {count} token', ru: 'Не более {count}' },
  'Working time in one run, in seconds': {
    uz: 'Iş vaqti, soniyalarda (har bir işga tuşirişda)',
    ru: 'Время работы за один запуск, в секундах',
  },
  'Waiting for a person does not count.': {
    uz: 'Xodim javobini kutiş vaqti hisobga olinmaydi.',
    ru: 'Ожидание ответа сотрудника не учитывается.',
  },
  'At most {count} seconds of working time': {
    uz: 'Kópi bilan {count} soniya',
    ru: 'Не более {count} с',
  },
  'Not allowed': { uz: 'Ruxsat berilmagan', ru: 'Не разрешено' },
  '{count} levels': {
    uz: '{count} bosqiç',
    ru: { one: '{count} уровень', few: '{count} уровня', many: '{count} уровней' },
  },
  'Handing work to another assistant': {
    uz: 'Işni boşqa yordamçiga topşiriş',
    ru: 'Передача работы другому ассистенту',
  },
  'No company limit': {
    uz: 'Kompaniya çegarasi belgilanmagan',
    ru: 'Ограничение компании не задано',
  },
  'Spending in one run': {
    uz: 'Xarajat (har bir işga tuşirişda)',
    ru: 'Расходы на один запуск',
  },
  'At most USD {amount}': {
    uz: 'Kópi bilan {amount} AQŞ dollari',
    ru: 'Не более {amount} долл. США',
  },
  '{what} isn’t turned on here. Whoever runs Ensemus for you can turn it on.': {
    uz: '{what} hozirça yoqilmagan. Uni Ensemus’ni boşqaradigan mutaxassis yoqib berişi mumkin.',
    ru: '{what} — сейчас эта возможность отключена. Включить её может специалист, который обслуживает Ensemus.',
  },
  '{what} isn’t part of your company’s plan. An owner can change the plan under Account and support.':
    {
      uz: '{what} kompaniyangiz tarifiga kirmaydi. Tarifni taşkilot egasi “Hisob va yordam” bólimida ózgartirişi mumkin.',
      ru: '{what} — этой возможности нет в тарифе вашей компании. Изменить тариф может владелец организации в разделе «Аккаунт и поддержка».',
    },
  'On hold': { uz: 'Tóxtatib turilgan', ru: 'Приостановлено' },
  'Waiting on another assistant': {
    uz: 'Boşqa yordamçini kutmoqda',
    ru: 'Ожидает другого ассистента',
  },
  'Did not finish': { uz: 'Oxiriga yetmagan', ru: 'Не завершено' },
  'Out of budget': { uz: 'Byudjet tugagan', ru: 'Бюджет исчерпан' },
  'Not confirmed': { uz: 'Tasdiqlanmagan', ru: 'Не подтверждено' },
  'Working out what to do next': {
    uz: 'Keyingi qadam belgilanmoqda',
    ru: 'Определяет следующий шаг',
  },
  'Using an available tool': {
    uz: 'Vosita işlatilmoqda',
    ru: 'Использует доступный инструмент',
  },
  'Reading the work': { uz: 'Vazifa óqilmoqda', ru: 'Читает задачу' },
  'Reading a file': { uz: 'Fayl óqilmoqda', ru: 'Читает файл' },
  'Writing a draft': { uz: 'Qoralama yozilmoqda', ru: 'Пишет черновик' },
  'Proposing an email for someone to approve': {
    uz: 'Xat tasdiqlaşga yuborilmoqda',
    ru: 'Предлагает письмо на согласование',
  },
  'Sending an approved email': {
    uz: 'Tasdiqlangan xat yuborilmoqda',
    ru: 'Отправляет согласованное письмо',
  },
  'Handing part of this to another assistant': {
    uz: 'Işning bir qismi boşqa yordamçiga topşirilmoqda',
    ru: 'Передаёт часть работы другому ассистенту',
  },
  'Waiting for another assistant to finish': {
    uz: 'Boşqa yordamçi işini tugatişi kutilmoqda',
    ru: 'Ждёт, когда закончит другой ассистент',
  },
  'Winding down': { uz: 'Iş yakunlanmoqda', ru: 'Завершает работу' },
  'Proposing a change for someone to approve': {
    uz: 'Ózgariş tasdiqlaşga yuborilmoqda',
    ru: 'Предлагает изменение на согласование',
  },
  'Under way': { uz: 'Bajarilmoqda', ru: 'Выполняется' },
  'Did not work': { uz: 'Amalga oşmadi', ru: 'Не получилось' },
  'Called off': { uz: 'Bekor qilindi', ru: 'Отменено' },
  'A step Ensemus has no plain words for': {
    uz: 'Ensemus tuşuntirib bera olmaydigan qadam',
    ru: 'Шаг, для которого у Ensemus нет описания',
  },
  'State not known': { uz: 'Holati noma’lum', ru: 'Состояние неизвестно' },
  '{amount} (estimate)': { uz: '{amount} (taxminan)', ru: '{amount} (приблизительно)' },
  'It is waiting to start.': {
    uz: 'Yordamçi iş boşlaşni kutmoqda.',
    ru: 'Ассистент ждёт своей очереди.',
  },
  'It is getting ready to start.': {
    uz: 'Yordamçi işga tayyorlanmoqda.',
    ru: 'Ассистент готовится к работе.',
  },
  'It is working on this now.': {
    uz: 'Yordamçi hozir şu vazifa ustida işlamoqda.',
    ru: 'Ассистент сейчас работает над задачей.',
  },
  'It is on hold, and will do nothing more until someone resumes it.': {
    uz: 'Yordamçi işi tóxtatib turilgan. Kimdir davom ettirmaguniça, u heç narsa qilmaydi.',
    ru: 'Работа ассистента приостановлена. Он ничего не будет делать, пока её не возобновят.',
  },
  'It is waiting for a person to approve something before it goes on.': {
    uz: 'Yordamçi davom etişdan oldin xodim tasdiǵini kutmoqda.',
    ru: 'Чтобы продолжить, ассистент ждёт согласования от сотрудника.',
  },
  'It is waiting for another assistant it handed part of this to.': {
    uz: 'Yordamçi işning bir qismini boşqa yordamçiga topşirgan va natijani kutmoqda.',
    ru: 'Ассистент передал часть работы другому ассистенту и ждёт результата.',
  },
  'It has done its part, and the result is being checked.': {
    uz: 'Yordamçi óz işini tugatdi, natija tekşirilmoqda.',
    ru: 'Ассистент сделал свою часть, результат проверяется.',
  },
  'It finished, and the result was checked.': {
    uz: 'Yordamçi işni tugatdi, natija tekşirildi.',
    ru: 'Ассистент закончил работу, результат проверен.',
  },
  'It did not finish, because something went wrong.': {
    uz: 'Xatolik yuz bergani uçun yordamçi işni oxiriga yetkazmadi.',
    ru: 'Ассистент не закончил работу из-за ошибки.',
  },
  'It was stopped before it finished.': {
    uz: 'Yordamçi işni tugatmasdan tóxtatildi.',
    ru: 'Ассистент остановлен до завершения работы.',
  },
  'It was stopped before it finished, because the money for it ran out.': {
    uz: 'Ajratilgan mablaǵ tugagani uçun yordamçi işni tugatmasdan tóxtatildi.',
    ru: 'Ассистент остановлен до завершения работы: закончились выделенные средства.',
  },
  'It was stopped before it finished, because your organization’s rules do not allow what it needed to do.':
    {
      uz: 'Taşkilotingiz qoidalari kerakli amalga ruxsat bermagani uçun yordamçi işni tugatmasdan tóxtatildi.',
      ru: 'Ассистент остановлен до завершения работы: правила вашей организации не разрешают нужное ему действие.',
    },
  'It was stopped before it finished, because it ran out of time.': {
    uz: 'Ajratilgan vaqt tugagani uçun yordamçi işni tugatmasdan tóxtatildi.',
    ru: 'Ассистент остановлен до завершения работы: истекло отведённое время.',
  },
  'It ended, but Ensemus could not confirm the result. Check it before relying on it.': {
    uz: 'Iş yakunlandi, lekin Ensemus natijani tasdiqlay olmadi. Undan foydalanişdan oldin tekşiring.',
    ru: 'Работа завершена, но Ensemus не смог подтвердить результат. Проверьте его, прежде чем использовать.',
  },
  'It reached its limit on rounds of work.': {
    uz: 'Iş bosqiçlari soni çegaraga yetdi.',
    ru: 'Достигнут лимит этапов работы.',
  },
  'It reached its limit on actions.': {
    uz: 'Amallar soni çegaraga yetdi.',
    ru: 'Достигнут лимит действий.',
  },
  'It reached its limit on how much text it may process.': {
    uz: 'Yordamçi óqiydigan va yozadigan matn hajmi çegaraga yetdi.',
    ru: 'Достигнут лимит на объём обрабатываемого текста.',
  },
  'It reached the spending limit set for it.': {
    uz: 'Xarajat yordamçi uçun belgilangan çegaraga yetdi.',
    ru: 'Достигнут лимит расходов, установленный для ассистента.',
  },
  'It reached the time limit set for it.': {
    uz: 'Yordamçiga ajratilgan vaqt tugadi.',
    ru: 'Истекло время, установленное для ассистента.',
  },
  'Your organization’s budget for assistants has run out.': {
    uz: 'Taşkilotingizning yordamçilar uçun byudjeti tugagan.',
    ru: 'Бюджет организации на ассистентов исчерпан.',
  },
  'No budget is set for assistants yet.': {
    uz: 'Yordamçilar uçun byudjet hali belgilanmagan.',
    ru: 'Бюджет на ассистентов ещё не задан.',
  },
  'Ensemus has no price on record for the model it uses.': {
    uz: 'Yordamçi foydalanadigan AI modeli uçun narx kiritilmagan.',
    ru: 'Для модели ИИ, которую использует ассистент, не указана цена.',
  },
  'Your organization’s rules refused something it asked to do.': {
    uz: 'Yordamçi sóragan amalni taşkilotingiz qoidalari rad etdi.',
    ru: 'Правила вашей организации отклонили действие, которое запросил ассистент.',
  },
  'The model settings it relies on changed while it was working.': {
    uz: 'Iş davomida AI modeli sozlamalari ózgardi.',
    ru: 'Во время работы изменились настройки модели ИИ.',
  },
  'The model it uses could not be reached.': {
    uz: 'AI modeliga ulanib bólmadi.',
    ru: 'Не удалось связаться с моделью ИИ.',
  },
  'The access details for the model it uses were not available.': {
    uz: 'AI modeliga kiriş ma’lumotlarini olib bólmadi.',
    ru: 'Данные для доступа к модели ИИ были недоступны.',
  },
  'The model gave back something Ensemus could not use.': {
    uz: 'Ensemus AI modelining javobidan foydalana olmadi.',
    ru: 'Ensemus не смог использовать ответ модели ИИ.',
  },
  'What it had to read did not fit the model, even after its oldest steps were left out.': {
    uz: 'Óqiladigan ma’lumot juda kóp. Eng eski qadamlar olib taşlanganda ham u AI modeliga siǵmadi.',
    ru: 'Материал для чтения не уместился в модель ИИ, даже когда самые старые шаги убрали.',
  },
  'Assistants were switched off here by someone responsible for them.': {
    uz: 'Yordamçilarni ularga mas’ul xodim óçirib qóygan.',
    ru: 'Ассистентов отключил ответственный за них сотрудник.',
  },
  'Someone asked it to stop.': {
    uz: 'Xodim yordamçini tóxtatişni sóragan.',
    ru: 'Остановку запросил сотрудник.',
  },
  'The work it was helping with was stopped.': {
    uz: 'Yordamçi işlayotgan vazifa tóxtatilgan.',
    ru: 'Задачу, над которой работал ассистент, остановили.',
  },
  'It tried to do something outside Ensemus, and nobody can tell yet whether that happened. A person needs to check.':
    {
      uz: 'Yordamçi Ensemus’dan taşqarida amal bajarmoqçi bóldi. Bu amal bajarilgan-bajarilmagani hozirça noma’lum. Buni xodim tekşirişi kerak.',
      ru: 'Ассистент пытался выполнить действие вне Ensemus, и пока неизвестно, выполнено ли оно. Это должен проверить сотрудник.',
    },
  'Someone declined an approval it needed.': {
    uz: 'Kerakli tasdiq sórovi rad etilgan.',
    ru: 'Нужное согласование отклонили.',
  },
  'An approval it needed was not given in time.': {
    uz: 'Kerakli tasdiq óz vaqtida berilmadi.',
    ru: 'Нужное согласование не получено вовремя.',
  },
  'It was not allowed to hand part of this to another assistant.': {
    uz: 'Yordamçiga işning bir qismini boşqa yordamçiga topşirişga ruxsat berilmagan.',
    ru: 'Ассистенту не разрешено передавать часть работы другому ассистенту.',
  },
  'Another assistant it handed part of this to did not finish.': {
    uz: 'Yordamçi işning bir qismini boşqa yordamçiga topşirgan edi, u işni oxiriga yetkazmadi.',
    ru: 'Другой ассистент, которому передали часть работы, не закончил её.',
  },
  'The part of Ensemus that runs assistants was not available.': {
    uz: 'Ensemus’da yordamçilarni işga tuşiradigan xizmat işlamayotgan edi.',
    ru: 'Служба Ensemus, которая запускает ассистентов, была недоступна.',
  },
  'The part of Ensemus running it was lost, so it was closed and will not carry on.': {
    uz: 'Ensemus’da yordamçini işlatib turgan xizmat uzilib qoldi. Şuning uçun iş yopildi va davom etmaydi.',
    ru: 'Служба Ensemus, в которой работал ассистент, отключилась. Запуск закрыт и продолжаться не будет.',
  },
  'Ensemus cannot put where this has got to into plain words. Open the work it belongs to, and check before relying on it.':
    {
      uz: 'Ensemus iş qaysi bosqiçda ekanini aniq ayta olmaydi. Vazifani oçing va natijadan foydalanişdan oldin uni tekşiring.',
      ru: 'Ensemus не может точно сказать, на каком этапе работа. Откройте задачу и проверьте результат, прежде чем его использовать.',
    },
  'Ensemus has no plain description of why.': {
    uz: 'Ensemus buning sababini tuşuntirib bera olmaydi.',
    ru: 'Описания причины в Ensemus нет.',
  },
  'The box asking you to confirm was not ticked.': {
    uz: 'Tasdiqlaş katagiga belgi qóyilmagan.',
    ru: 'Не отмечен флажок подтверждения.',
  },
  'You do not have permission to stop this one.': {
    uz: 'Bu yordamçini tóxtatişga ruxsatingiz yóq.',
    ru: 'У вас нет права остановить этого ассистента.',
  },
  'Ensemus could not find it for you.': {
    uz: 'Ensemus bu işga tuşirişni topa olmadi.',
    ru: 'Ensemus не нашёл этот запуск.',
  },
  'It cannot be stopped from where it is now.': {
    uz: 'Uni hozirgi holatida tóxtatib bólmaydi.',
    ru: 'В текущем состоянии его нельзя остановить.',
  },
  'It changed just as you asked. Look at where it is now, and try again.': {
    uz: 'Siz sórov yuborgan paytda holat ózgarib qoldi. Hozirgi holatni kóring va qayta urinib kóring.',
    ru: 'Состояние изменилось как раз в момент запроса. Посмотрите, что происходит сейчас, и попробуйте ещё раз.',
  },
  'The part of Ensemus that stops assistants is not available here.': {
    uz: 'Yordamçilarni tóxtatadigan xizmat bu yerda yóq.',
    ru: 'Служба Ensemus, которая останавливает ассистентов, здесь недоступна.',
  },
  'This has ended. The line below says how.': {
    uz: 'Iş yakunlangan. Qanday yakunlangani quyida yozilgan.',
    ru: 'Работа завершена. Чем она закончилась, указано ниже.',
  },
  'You asked it to stop, and it has not stopped yet. An assistant finishes the step it is on first, so check again in a moment.':
    {
      uz: 'Tóxtatiş sórovi yuborildi, lekin yordamçi hali tóxtamadi. U avval boşlagan qadamini tugatadi. Birozdan keyin yana tekşiring.',
      ru: 'Запрос на остановку отправлен, но ассистент ещё не остановился. Сначала он закончит текущий шаг. Проверьте ещё раз чуть позже.',
    },
  'Your request to stop did not go through, but this has ended anyway. The line below says how.': {
    uz: 'Tóxtatiş sórovi yetib bormadi, lekin iş baribir yakunlandi. Qanday yakunlangani quyida yozilgan.',
    ru: 'Запрос на остановку не прошёл, но работа всё равно завершилась. Чем она закончилась, указано ниже.',
  },
  'It did not stop.': { uz: 'Yordamçi tóxtamadi.', ru: 'Ассистент не остановлен.' },
  '{count} rounds of work': {
    uz: '{count} ta iş bosqiçi',
    ru: { one: '{count} этап работы', few: '{count} этапа работы', many: '{count} этапов работы' },
  },
  '{count} actions': {
    uz: '{count} ta amal',
    ru: { one: '{count} действие', few: '{count} действия', many: '{count} действий' },
  },
  'Assistants are not available here yet': {
    uz: 'Bu yerda yordamçilar hali yóq',
    ru: 'Ассистенты здесь пока недоступны',
  },
  'Ensemus cannot read what assistants are doing here, so this page cannot say whether anything has been handed to one. That is different from nothing running.':
    {
      uz: 'Ensemus hozir yordamçilar nima qilayotganini kóra olmaydi. Şuning uçun ularga iş topşirilgan-topşirilmaganini bu sahifada aytib bólmaydi. Bu heç narsa bajarilmayapti, degani emas.',
      ru: 'Ensemus не видит, что сейчас делают ассистенты, поэтому эта страница не может показать, передана ли им работа. Это не значит, что ничего не выполняется.',
    },
  'Ensemus cannot read this from here, or ask it to stop. That is different from it having stopped.':
    {
      uz: 'Ensemus bu işni bu yerdan kóra olmaydi va tóxtata olmaydi. Lekin bu iş tóxtagan, degani emas.',
      ru: 'Ensemus не видит этот запуск и не может его остановить. Это не значит, что ассистент остановился.',
    },
  'Your work, approvals and everything else carry on as usual.': {
    uz: 'Vazifalar, tasdiqlar va boşqa hamma narsa odatdagidek işlayveradi.',
    ru: 'Задачи, согласования и всё остальное работают как обычно.',
  },
  'Ended {date}. Cost {cost}': {
    uz: 'Yakunlandi: {date}. Xarajat: {cost}',
    ru: 'Завершено: {date}. Стоимость: {cost}',
  },
  'Started {date}. Cost {cost}': {
    uz: 'Boşlandi: {date}. Xarajat: {cost}',
    ru: 'Начало: {date}. Стоимость: {cost}',
  },
  'Ended {date}': { uz: 'Yakunlandi: {date}', ru: 'Завершено: {date}' },
  'Started {date}': { uz: 'Boşlandi: {date}', ru: 'Начало: {date}' },
  'Review and stop the assistant on {title}': {
    uz: 'Yordamçini kóriş va tóxtatiş. Vazifa: {title}',
    ru: 'Посмотреть и остановить ассистента. Задача: {title}',
  },
  'Review and stop': { uz: 'Kóriş va tóxtatiş', ru: 'Посмотреть и остановить' },
  'Where it has got to': { uz: 'Joriy holat', ru: 'Текущее состояние' },
  Started: { uz: 'Boşlangan', ru: 'Начало' },
  'Work it has done': { uz: 'Bajarilgan iş hajmi', ru: 'Объём работы' },
  'Open the work': { uz: 'Vazifani oçiş', ru: 'Открыть задачу' },
  'Stop it': { uz: 'Tóxtatiş', ru: 'Остановка' },
  'It finishes the step it is on, then does nothing more. Whatever it has already done stays done.':
    {
      uz: 'Yordamçi boşlagan qadamini tugatadi va şu bilan tóxtaydi. Qilib bólgan işlari saqlanib qoladi.',
      ru: 'Ассистент закончит текущий шаг и больше ничего не будет делать. Всё, что уже сделано, останется.',
    },
  'Stop this assistant': { uz: 'Yordamçini tóxtatiş', ru: 'Остановить ассистента' },
  'Stop the assistant on {title}': {
    uz: 'Yordamçini tóxtatiş. Vazifa: {title}',
    ru: 'Остановить ассистента. Задача: {title}',
  },
  'Yes, ask it to stop. Whatever it has already done stays done.': {
    uz: 'Ha, yordamçi tóxtatilsin. Qilib bólgan işlari saqlanib qoladi.',
    ru: 'Да, остановить ассистента. Всё, что уже сделано, останется.',
  },
  'Ask it to stop': { uz: 'Tóxtatişni sóraş', ru: 'Запросить остановку' },
  'Ask the assistant on {title} to stop': {
    uz: 'Yordamçini tóxtatişni sóraş. Vazifa: {title}',
    ru: 'Запросить остановку ассистента. Задача: {title}',
  },
  'This one cannot be stopped by you from here.': {
    uz: 'Siz bu yordamçini bu yerdan tóxtata olmaysiz.',
    ru: 'Вы не можете остановить этого ассистента отсюда.',
  },
  'What it has done': { uz: 'Bajarilgan qadamlar', ru: 'Выполненные шаги' },
  'Each step says the kind of thing it did, and never what it wrote. The newest is last.': {
    uz: 'Har bir qadamda yordamçi qanday iş qilgani kórsatiladi, nima yozgani esa kórsatilmaydi. Eng yangi qadam oxirida turadi.',
    ru: 'Для каждого шага указано, что делал ассистент, но не показано, что он написал. Самый новый шаг — последний.',
  },
  'No steps are recorded yet.': { uz: 'Hozirça qadamlar yóq.', ru: 'Шагов пока нет.' },
  'Rounds of work': { uz: 'Iş bosqiçlari', ru: 'Этапы работы' },
  'Actions taken': { uz: 'Bajarilgan amallar', ru: 'Выполненные действия' },
  'Run reference': { uz: 'Işga tuşiriş kodi', ru: 'Код запуска' },
  'Work reference': { uz: 'Vazifa kodi', ru: 'Код задачи' },
  'People turned down {count} of its {total} requests.': {
    uz: 'Xodimlar yordamçining {total} ta sórovidan {count} tasini rad etgan.',
    ru: 'Сотрудники отклонили запросы ассистента: {count} из {total}.',
  },
  'A person stopped {count} of its runs.': {
    uz: 'Xodimlar tóxtatgan işga tuşirişlar: {count}.',
    ru: 'Запуски, которые остановили сотрудники: {count}.',
  },
  '{count} of the {total} ended runs needed before there is a record.': {
    uz: 'Baho çiqariş uçun {total} ta yakunlangan işga tuşiriş kerak, hozirça {count} ta bor.',
    ru: 'Для оценки нужно завершённых запусков: {total}. Сейчас их {count}.',
  },
  '{count} of {total} ended runs finished with an answer that passed its checks, and nobody turned down a request or stopped a run.':
    {
      uz: 'Yakunlangan {total} ta işga tuşirişdan {count} tasida javob tekşiruvdan ótgan. Heç kim sórovni rad etmagan va yordamçini tóxtatmagan.',
      ru: 'Завершённых запусков: {total}, ответ прошёл проверку: {count}. Никто не отклонял запросы и не останавливал ассистента.',
    },
  '{count} of {total} ended runs finished with an answer that passed its checks.': {
    uz: 'Yakunlangan {total} ta işga tuşirişdan {count} tasida javob tekşiruvdan ótgan.',
    ru: 'Завершённых запусков: {total}, ответ прошёл проверку: {count}.',
  },
  '{count} ended runs are needed before it can be steady.': {
    uz: '“Barqaror” bahosi uçun {count} ta yakunlangan işga tuşiriş kerak.',
    ru: 'Для оценки «Стабильно» нужно завершённых запусков: {count}.',
  },
  'At least {count}% need to finish that way before it can be steady.': {
    uz: '“Barqaror” bahosi uçun kamida {count}% javob tekşiruvdan ótişi kerak.',
    ru: 'Для оценки «Стабильно» проверку должны пройти не менее {count}% ответов.',
  },
  'An assistant can read your work and write drafts for you. Anything that would send, share or change something outside Ensemus waits for a person to approve it, and you can ask an assistant to stop while it works.':
    {
      uz: 'Yordamçi vazifalaringizni óqiydi va siz uçun qoralama yozadi. Ensemus’dan taşqariga biror narsa yuboriş, ulaşiş yoki u yerda nimanidir ózgartiriş uçun xodim tasdiǵi kerak. Yordamçini iş paytida tóxtatişni sóraşingiz mumkin.',
      ru: 'Ассистент читает ваши задачи и готовит для вас черновики. Всё, что отправляется, передаётся или меняется вне Ensemus, сначала согласует сотрудник. Ассистента можно остановить во время работы.',
    },
  'That is everything': { uz: 'Hammasi şu', ru: 'Это всё' },
  'Back to the start': { uz: 'Boşiga qaytiş', ru: 'Вернуться в начало' },
  'There is nothing more to show.': {
    uz: 'Boşqa işga tuşirişlar yóq.',
    ru: 'Других запусков нет.',
  },
  'No assistant work yet': {
    uz: 'Yordamçilarga hali iş topşirilmagan',
    ru: 'Ассистентам пока ничего не поручено',
  },
  'Not finished yet': { uz: 'Hali tugamagan', ru: 'Ещё в работе' },
  'Show more': { uz: 'Yana kórsatiş', ru: 'Показать ещё' },
  'What assistants did this month': {
    uz: 'Yordamçilar bu oyda nimalar qildi',
    ru: 'Что ассистенты сделали за этот месяц',
  },
  'What assistants did': { uz: 'Yordamçilar nimalar qildi', ru: 'Что сделали ассистенты' },
  'Back to assistants': { uz: 'Yordamçilarga qaytiş', ru: 'Вернуться к ассистентам' },
  'Runs started in {month} (UTC), on work you can see. Facts from the records: how each run ended, what it cost and what people turned down. It does not score anyone or say why.':
    {
      uz: 'Davr: {month} (UTC). Siz kóra oladigan vazifalarda yordamçilar işga tuşirilgan holatlar. Bu yerda faqat faktlar: iş qanday yakunlangani, qança turgani va xodimlar nimani rad etgani. Heç kimga baho berilmaydi, sabablar izohlanmaydi.',
      ru: 'Период: {month} (UTC). Запуски по задачам, которые вам видны. Только факты: чем закончился каждый запуск, сколько он стоил и что отклонили сотрудники. Никто не оценивается, причины не объясняются.',
    },
  'Month before': { uz: 'Oldingi oy', ru: 'Предыдущий месяц' },
  'Month after': { uz: 'Keyingi oy', ru: 'Следующий месяц' },
  'No runs this month': {
    uz: 'Bu oyda işga tuşirişlar yóq',
    ru: 'В этом месяце запусков не было',
  },
  'No assistant started a run on work you can see in {month}.': {
    uz: 'Bu davrda ({month}) siz kóra oladigan vazifalarda yordamçilar işga tuşirilmagan.',
    ru: 'За этот период ({month}) ассистентов не запускали по задачам, которые вам видны.',
  },
  'In total': { uz: 'Jami', ru: 'Всего' },
  Runs: { uz: 'Işga tuşirişlar', ru: 'Запуски' },
  'Finished with an answer that passed its checks': {
    uz: 'Javobi tekşiruvdan ótgan',
    ru: 'С ответом, который прошёл проверку',
  },
  'Recorded cost': { uz: 'Hisobga olingan xarajat', ru: 'Учтённые расходы' },
  'Requests people turned down': {
    uz: 'Xodimlar rad etgan sórovlar',
    ru: 'Запросы, отклонённые сотрудниками',
  },
  'A recorded cost can be an estimate, not a bill. Your model provider’s own figure may differ.': {
    uz: 'Bu xarajat taxminiy bólişi mumkin, u hisob-faktura emas. AI provayderingizning hisobi boşqaça çiqişi mumkin.',
    ru: 'Эта сумма может быть приблизительной, это не счёт. Данные поставщика модели ИИ могут отличаться.',
  },
  'Each assistant': { uz: 'Yordamçilar bóyiça', ru: 'По ассистентам' },
  'Runs started in {month}, busiest first': {
    uz: 'Davr: {month}. Eng kóp işga tuşirilganlari birinçi',
    ru: 'Период: {month}. Сначала те, кого запускали чаще',
  },
  'Stopped by a person': { uz: 'Xodim tóxtatgan', ru: 'Остановлено сотрудником' },
  'Ended otherwise': { uz: 'Boşqaça yakunlangan', ru: 'Завершилось иначе' },
  'Still going': { uz: 'Davom etmoqda', ru: 'Ещё выполняется' },
  'Approvals asked': { uz: 'Sóralgan tasdiqlar', ru: 'Запрошено согласований' },
  'Work since completed': {
    uz: 'Keyinçalik bajarilgan vazifalar',
    ru: 'Задачи, выполненные позже',
  },
  '“Not confirmed” means the run ended with an answer its checks could not confirm. “Ended otherwise” covers failures, running out of budget or time, and refusals by a rule. “Work since completed” counts runs whose piece of work a person has since marked complete; it does not mean the assistant did all of it. Open an assistant to see its track record over the last 90 days.':
    {
      uz: '“Tasdiqlanmagan” — iş yakunlangan, lekin tekşiruv javobni tasdiqlay olmagan. “Boşqaça yakunlangan” — xatolik bólgan, byudjet yoki vaqt tugagan yoki qoida ruxsat bermagan. “Keyinçalik bajarilgan vazifalar” — xodim keyinroq vazifani bajarildi deb belgilagan işga tuşirişlar soni. Bu hamma işni yordamçi qilgan, degani emas. Oxirgi 90 kunlik natijalarni kóriş uçun yordamçini oçing.',
      ru: '«Не подтверждено» — запуск завершён, но проверка не смогла подтвердить ответ. «Завершилось иначе» — ошибки, нехватка бюджета или времени и отказы по правилам. «Задачи, выполненные позже» — запуски по задачам, которые сотрудник потом отметил выполненными; это не значит, что всё сделал ассистент. Откройте ассистента, чтобы увидеть его результаты за последние 90 дней.',
    },
  'Handed to {name}': { uz: 'Topşirilgan yordamçi: {name}', ru: 'Ассистент: {name}' },
  'Assistant track record': { uz: 'Yordamçi natijalari', ru: 'Результаты ассистента' },
  'Too few runs to say anything yet. Keep checking its work closely.': {
    uz: 'Xulosa çiqarişga hali erta: işga tuşirişlar kam. Yordamçi işini diqqat bilan tekşirib boring.',
    ru: 'Запусков пока слишком мало для выводов. Внимательно проверяйте работу ассистента.',
  },
  'Building a record': { uz: 'Natijalar tóplanmoqda', ru: 'Накапливает результаты' },
  'It is mostly doing well. Keep checking its answers until it has a longer record.': {
    uz: 'Yordamçi asosan yaxşi işlayapti. Natijalar kópayguniça javoblarini tekşirib turing.',
    ru: 'В основном ассистент справляется хорошо. Проверяйте его ответы, пока не накопится больше результатов.',
  },
  Steady: { uz: 'Barqaror', ru: 'Стабильно' },
  'Its record is good. You could let more people use it, or give it more of the same kind of work.':
    {
      uz: 'Natijalari yaxşi. Undan kóproq xodim foydalanişiga ruxsat berişingiz yoki şunga óxşaş vazifalarni kóproq topşirişingiz mumkin.',
      ru: 'Результаты хорошие. Можно открыть ассистента большему числу сотрудников или поручать ему больше похожих задач.',
    },
  'Someone said no to it. Look at those runs before giving it more work, and consider a new version.':
    {
      uz: 'Xodim uning sórovini rad etgan yoki işini tóxtatgan. Yangi iş topşirişdan oldin óşa holatlarni kórib çiqing. Balki yangi versiya kerakdir.',
      ru: 'Сотрудник отклонил запрос ассистента или остановил его. Прежде чем поручать ему новую работу, посмотрите эти запуски и подумайте о новой версии.',
    },
  '{name}: track record': { uz: '{name}: natijalar', ru: '{name}: результаты' },
  'What each published version did in the last {days} days, on work you can see. A new version starts its own record, because it can behave differently.':
    {
      uz: 'Har bir e’lon qilingan versiyaning oxirgi {days} kundagi natijalari, siz kóra oladigan vazifalar bóyiça. Yangi versiya boşqaça işlaşi mumkin, şuning uçun uning natijalari noldan boşlanadi.',
      ru: 'Результаты каждой опубликованной версии за последние {days} дней по задачам, которые вам видны. Новая версия может работать иначе, поэтому её результаты считаются отдельно.',
    },
  'This is advice, from the records. It never changes what the assistant may do on its own: anything it sends outside Ensemus still needs someone’s approval, whatever its record.':
    {
      uz: 'Bu natijalarga qarab berilgan maslahat. U yordamçiga berilgan ruxsatlarni ózgartirmaydi. Natijalari qanday bólmasin, Ensemus’dan taşqariga yuboriladigan hamma narsani xodim tasdiqlaşi kerak.',
      ru: 'Это рекомендация на основе результатов. Она не меняет того, что ассистент может делать сам: всё, что он отправляет за пределы Ensemus, по-прежнему согласует сотрудник, какими бы ни были результаты.',
    },
  'Not published yet': { uz: 'Hali e’lon qilinmagan', ru: 'Ещё не опубликовано' },
  'This assistant has no published version.': {
    uz: 'Bu yordamçining e’lon qilingan versiyasi yóq.',
    ru: 'У этого ассистента нет опубликованной версии.',
  },
  'Requests turned down': { uz: 'Rad etilgan sórovlar', ru: 'Отклонённые запросы' },
  '{count} of {total}': { uz: '{total} tadan {count} tasi', ru: '{count} из {total}' },
  'How the stage is decided': { uz: 'Baho qanday qóyiladi', ru: 'Как определяется оценка' },
  '{stage}: fewer than {count} runs have ended.': {
    uz: '{stage}: {count} tadan kam işga tuşiriş yakunlangan.',
    ru: '{stage}: завершено меньше {count} запусков.',
  },
  '{stage}: at least {count} runs have ended, and someone turned down one of its requests or stopped one of its runs.':
    {
      uz: '{stage}: kamida {count} ta işga tuşiriş yakunlangan, xodim esa yordamçi sórovini rad etgan yoki işini tóxtatgan.',
      ru: '{stage}: завершено не менее {count} запусков, и сотрудник отклонил запрос ассистента или остановил его.',
    },
  '{stage}: at least {count} runs have ended, at least {share}% of them finished with an answer that passed its checks, and nobody said no.':
    {
      uz: '{stage}: kamida {count} ta işga tuşiriş yakunlangan, ularning kamida {share}% javobi tekşiruvdan ótgan va heç kim rad etmagan yoki tóxtatmagan.',
      ru: '{stage}: завершено не менее {count} запусков, не менее {share}% из них — с ответом, который прошёл проверку, и никто ничего не отклонял и не останавливал.',
    },
  '{stage}: anything in between.': {
    uz: '{stage}: qolgan barça hollar.',
    ru: '{stage}: все остальные случаи.',
  },
  'A request': { uz: 'Sórov', ru: 'Запрос' },
  'New in this version': { uz: 'Bu versiyada yangi', ru: 'Новое в этой версии' },
  'Needs extra care': { uz: 'Alohida e’tibor kerak', ru: 'Требует особого внимания' },
  'What it can read': { uz: 'Nimalarni óqiy oladi', ru: 'Что может читать' },
  'What it can change': { uz: 'Nimalarni ózgartira oladi', ru: 'Что может менять' },
  'In your organization': { uz: 'Taşkilotingizda', ru: 'В вашей организации' },
  'Left out if you decline': {
    uz: 'Rad etsangiz, qóşilmaydi',
    ru: 'Не добавится, если отклонить',
  },
  'Exact name: {name}': { uz: 'Aniq nomi: {name}', ru: 'Точное имя: {name}' },
  'Accept {subject}': { uz: 'Qabul qiliş: {subject}', ru: 'Принять: {subject}' },
  Accept: { uz: 'Qabul qiliş', ru: 'Принять' },
  'Decline {subject}': { uz: 'Rad etiş: {subject}', ru: 'Отклонить: {subject}' },
  Decline: { uz: 'Rad etiş', ru: 'Отклонить' },
  'Being reviewed': { uz: 'Kórib çiqilmoqda', ru: 'На рассмотрении' },
  'Replaced by a newer version': {
    uz: 'Yangi versiya bilan almaştirilgan',
    ru: 'Заменено новой версией',
  },
  'Rolled back': { uz: 'Oldingi versiyaga qaytarilgan', ru: 'Возвращена прежняя версия' },
  'Review cancelled': { uz: 'Kórib çiqiş bekor qilingan', ru: 'Рассмотрение отменено' },
  Accepted: { uz: 'Qabul qilingan', ru: 'Принято' },
  Declined: { uz: 'Rad etilgan', ru: 'Отклонено' },
  'Not decided': { uz: 'Hal qilinmagan', ru: 'Не решено' },
  'A new type of record': { uz: 'Yangi reyestr', ru: 'Новый реестр' },
  'A tool an assistant would use': {
    uz: 'Yordamçi foydalanadigan vosita',
    ru: 'Инструмент для ассистента',
  },
  'A level of data': {
    uz: 'Ma’lumotlarning maxfiylik darajasi',
    ru: 'Уровень конфиденциальности данных',
  },
  'A knowledge source': { uz: 'Bilimlar bazasi manbasi', ru: 'Источник базы знаний' },
  'An action outside your organization': {
    uz: 'Taşkilotingizdan taşqaridagi amal',
    ru: 'Действие за пределами вашей организации',
  },
  'Here, this tool only reads.': {
    uz: 'Sizda bu vosita faqat óqiydi.',
    ru: 'У вас этот инструмент только читает.',
  },
  'Here, this tool only writes drafts.': {
    uz: 'Sizda bu vosita faqat qoralama yozadi.',
    ru: 'У вас этот инструмент только пишет черновики.',
  },
  'Here, this tool reaches outside your organization.': {
    uz: 'Sizda bu vosita taşkilotdan taşqaridagi tizimlarga murojaat qiladi.',
    ru: 'У вас этот инструмент обращается к системам за пределами организации.',
  },
  'Here, this tool hands work to another assistant.': {
    uz: 'Sizda bu vosita işni boşqa yordamçiga topşiradi.',
    ru: 'У вас этот инструмент передаёт работу другому ассистенту.',
  },
  'The list of tools cannot be read here yet, so anything that needs this tool is left out for now.':
    {
      uz: 'Vositalar róyxatini hozirça olib bólmayapti, şuning uçun bu vosita kerak bólgan qismlar vaqtinça qóşilmaydi.',
      ru: 'Список инструментов пока недоступен, поэтому всё, чему нужен этот инструмент, временно не добавляется.',
    },
  'This tool is not available here, so anything that needs it is left out.': {
    uz: 'Sizda bu vosita yóq, şuning uçun u kerak bólgan qismlar qóşilmaydi.',
    ru: 'У вас этого инструмента нет, поэтому всё, чему он нужен, не добавляется.',
  },
  'This tool is available here.': {
    uz: 'Bu vosita sizda bor.',
    ru: 'У вас этот инструмент доступен.',
  },
  'A person approves each use.': {
    uz: 'Har safar foydalanişni xodim tasdiqlaydi.',
    ru: 'Каждое использование согласует сотрудник.',
  },
  'You declined something it needs.': {
    uz: 'Buning uçun kerak bólgan sórovni rad etgansiz.',
    ru: 'Вы отклонили то, что для этого нужно.',
  },
  'Something it needs is not decided yet.': {
    uz: 'Buning uçun kerak bólgan sórov hali hal qilinmagan.',
    ru: 'То, что для этого нужно, ещё не решено.',
  },
  'A tool it needs is not available here': {
    uz: 'Kerakli vosita sizda yóq',
    ru: 'Нужный инструмент у вас недоступен',
  },
  'The list of tools cannot be read here yet.': {
    uz: 'Vositalar róyxatini hozirça olib bólmayapti.',
    ru: 'Список инструментов пока недоступен.',
  },
  'It would need to ask a person first, and it is not set up to.': {
    uz: 'Avval xodimdan ruxsat sóraşi kerak, lekin bunday sozlanmagan.',
    ru: 'Сначала нужно согласование сотрудника, но оно не настроено.',
  },
  'A tool it needs does not ask a person first here': {
    uz: 'Sizda kerakli vosita xodim tasdiǵisiz işlaydi',
    ru: 'У вас нужный инструмент работает без согласования с сотрудником',
  },
  'A tool it needs does more here than the pack said': {
    uz: 'Sizda kerakli vosita tayyor yeçimda aytilganidan kóproq iş qiladi',
    ru: 'У вас нужный инструмент делает больше, чем указано в готовом решении',
  },
  'Your organization already has a record type with this name, and a pack never takes one over.': {
    uz: 'Taşkilotingizda bunday nomli reyestr bor, tayyor yeçim esa uni almaştirmaydi.',
    ru: 'В вашей организации уже есть реестр с таким названием, а готовое решение не заменяет существующие реестры.',
  },
  'Record type': { uz: 'Reyestr', ru: 'Реестр' },
  'Assistant draft': { uz: 'Yordamçi qoralamasi', ru: 'Черновик ассистента' },
  'Workflow draft': { uz: 'Jarayon qoralamasi', ru: 'Черновик процесса' },
  'Published workflow': { uz: 'E’lon qilingan jarayon', ru: 'Опубликованный процесс' },
  'Continue the review': { uz: 'Kórib çiqişni davom ettiriş', ru: 'Продолжить рассмотрение' },
  'Finish the review that is open first.': {
    uz: 'Avval boşlangan kórib çiqişni tugating.',
    ru: 'Сначала завершите начатое рассмотрение.',
  },
  'See what it made': { uz: 'Nimalar yaratilganini kóriş', ru: 'Посмотреть, что создано' },
  'This version cannot replace the one installed.': {
    uz: 'Bu versiya órnatilgan versiya órnini bosa olmaydi.',
    ru: 'Эта версия не может заменить установленную.',
  },
  'Review {name} {version}': {
    uz: 'Kórib çiqiş: {name} {version}',
    ru: 'Рассмотреть: {name} {version}',
  },
  'Review what it asks for': {
    uz: 'Nimalar sóralişini kóriş',
    ru: 'Посмотреть, что требуется',
  },
  'A pack is a ready-made starting point for a department: record types, assistant drafts and workflows. Packs come with this release; nothing is downloaded.':
    {
      uz: 'Tayyor yeçim — bólim işini tez boşlaş uçun tóplam: reyestrlar, yordamçi qoralamalari va jarayonlar. Tayyor yeçimlar Ensemus’ning şu versiyasiga kiritilgan, heç narsa yuklab olinmaydi.',
      ru: 'Готовое решение помогает отделу быстро начать: в нём есть реестры, черновики ассистентов и процессы. Готовые решения входят в эту версию Ensemus, ничего скачивать не нужно.',
    },
  'Installing a pack gives nobody new permissions. You decide on each thing it asks for. Record types can be used manually. Assistants and workflows stay inactive until they have been rehearsed, reviewed and published.':
    {
      uz: 'Tayyor yeçimni órnatiş heç kimga yangi huquq bermaydi. U sóragan har bir narsa bóyiça ózingiz qaror qilasiz. Reyestrlarni qólda yuritiş mumkin. Yordamçilar va jarayonlar esa sinovdan ótib, tekşirilib, e’lon qilinmaguniça işlamaydi.',
      ru: 'Установка готового решения никому не даёт новых прав. По каждому запросу вы решаете отдельно. Реестры можно вести вручную. Ассистенты и процессы не работают, пока не пройдут пробный запуск, проверку и публикацию.',
    },
  'Available in this release': { uz: 'Bu versiyada mavjud', ru: 'Доступно в этой версии' },
  'No packs in this release': {
    uz: 'Bu versiyada tayyor yeçimlar yóq',
    ru: 'В этой версии нет готовых решений',
  },
  'You can still build assistants and workflows of your own in Automation Studio.': {
    uz: 'Avtomatlaştiriş studiyasida óz yordamçilaringiz va jarayonlaringizni yaratişingiz mumkin.',
    ru: 'Вы можете создать собственных ассистентов и процессы в Студии автоматизации.',
  },
  'Version {number}': { uz: '{number}-versiya', ru: 'Версия {number}' },
  'Asks for something new': { uz: 'Yangi sórovlar bor', ru: 'Есть новые запросы' },
  'No packs yet': { uz: 'Hali tayyor yeçimlar yóq', ru: 'Готовых решений пока нет' },
  'Choose “Review what it asks for” on a pack above. You see everything it needs before anything is made.':
    {
      uz: 'Yuqoridagi tayyor yeçimlardan birida “Nimalar sóralişini kóriş” tugmasini bosing. Biror narsa yaratilişidan oldin unga nimalar kerakligini tóliq kórasiz.',
      ru: 'Выберите готовое решение выше и нажмите «Посмотреть, что требуется». Вы увидите всё, что ему нужно, прежде чем что-либо будет создано.',
    },
  'Installed {date}': { uz: 'Órnatilgan: {date}', ru: 'Установлено: {date}' },
  'Review started {date}': {
    uz: 'Kórib çiqiş boşlangan: {date}',
    ru: 'Рассмотрение начато: {date}',
  },
  'Review a pack': { uz: 'Tayyor yeçimni kórib çiqiş', ru: 'Рассмотрение готового решения' },
  'Accepting something records your decision; it gives nobody new permissions or a new role. Nothing runs because of it: each assistant and workflow starts as a draft and has to be rehearsed and reviewed like any other.':
    {
      uz: 'Qabul qilsangiz, faqat qaroringiz yozib qóyiladi. Heç kimga yangi huquq yoki rol berilmaydi. Heç narsa óz-ózidan işga tuşmaydi: har bir yordamçi va jarayon avval qoralama bóladi, keyin boşqalar kabi sinov va tekşiruvdan ótadi.',
      ru: 'Когда вы принимаете запрос, сохраняется ваше решение, но никто не получает новых прав или роли. Само ничего не запустится: каждый ассистент и процесс сначала остаётся черновиком и, как и все остальные, проходит пробный запуск и проверку.',
    },
  'The list of tools cannot be read here yet. You can still decide, and anything that needs a tool is left out for now.':
    {
      uz: 'Vositalar róyxatini hozirça olib bólmayapti. Baribir qaror qilişingiz mumkin. Vosita kerak bólgan qismlar vaqtinça qóşilmaydi.',
      ru: 'Список инструментов пока недоступен. Решения принимать можно, но всё, чему нужны инструменты, временно не добавляется.',
    },
  'What this pack asks for': {
    uz: 'Bu tayyor yeçimga nimalar kerak',
    ru: 'Что нужно этому готовому решению',
  },
  'Nothing to decide': { uz: 'Qaror qiladigan narsa yóq', ru: 'Решений не требуется' },
  'This version asks for nothing, so you can go straight to installing it.': {
    uz: 'Bu versiya heç narsa sóramaydi, uni darrov órnatişingiz mumkin.',
    ru: 'Этой версии ничего не нужно, её можно сразу установить.',
  },
  'What it would make': { uz: 'Nimalar yaratiladi', ru: 'Что будет создано' },
  'What it made': { uz: 'Nimalar yaratilgan', ru: 'Что создано' },
  'Nothing yet': { uz: 'Hozirça heç narsa', ru: 'Пока ничего' },
  'Nothing was made': { uz: 'Heç narsa yaratilmagan', ru: 'Ничего не создано' },
  'With the decisions so far, it would make nothing. Accept what it asks for to see what it would make.':
    {
      uz: 'Hozirgi qarorlaringiz bilan heç narsa yaratilmaydi. Nimalar yaratilişini kóriş uçun sórovlarni qabul qiling.',
      ru: 'При текущих решениях ничего не будет создано. Примите запросы, чтобы увидеть, что появится.',
    },
  'This version made nothing.': {
    uz: 'Bu versiya heç narsa yaratmagan.',
    ru: 'Эта версия ничего не создала.',
  },
  Item: { uz: 'Element', ru: 'Элемент' },
  'Left out': { uz: 'Qóşilmaydiganlar', ru: 'Не добавляется' },
  'It cannot be made here.': {
    uz: 'Buni bu yerda yaratib bólmaydi.',
    ru: 'Здесь это создать нельзя.',
  },
  'Install it': { uz: 'Órnatiş', ru: 'Установка' },
  'Install this version': { uz: 'Bu versiyani órnatiş', ru: 'Установить эту версию' },
  'Create the listed record types and inactive drafts. I understand assistants and workflows need their own rehearsal, review and publication before running.':
    {
      uz: 'Róyxatdagi reyestrlar va qoralamalar yaratilsin, qoralamalar hozirça işlamaydi. Yordamçilar va jarayonlarni işga tuşirişdan oldin alohida sinaş, tekşiriş va e’lon qiliş kerakligini tuşunaman.',
      ru: 'Создать реестры из списка и неактивные черновики. Мне понятно, что ассистенты и процессы заработают только после пробного запуска, проверки и публикации.',
    },
  Install: { uz: 'Órnatiş', ru: 'Установить' },
  'Install {name} {version}': {
    uz: 'Órnatiş: {name} {version}',
    ru: 'Установить: {name} {version}',
  },
  'Decide the {count} things still open above, then you can install it.': {
    uz: 'Yuqorida hal qilinmagan sórovlar bor: {count}. Qaror qilgandan keyin órnatişingiz mumkin.',
    ru: {
      one: 'Выше остался {count} нерешённый запрос. Примите решение, и можно будет устанавливать.',
      few: 'Выше осталось {count} нерешённых запроса. Примите решения, и можно будет устанавливать.',
      many: 'Выше осталось {count} нерешённых запросов. Примите решения, и можно будет устанавливать.',
    },
  },
  'Go back to the earlier version': {
    uz: 'Oldingi versiyaga qaytiş',
    ru: 'Возврат к прежней версии',
  },
  'Drafts only this version made are archived, unless they have been published. Record types stay, with every record in them.':
    {
      uz: 'Faqat şu versiya yaratgan va hali e’lon qilinmagan qoralamalar arxivga ótadi. Reyestrlar barça yozuvlari bilan saqlanib qoladi.',
      ru: 'Черновики, которые создала только эта версия, уйдут в архив, кроме опубликованных. Реестры останутся вместе со всеми записями.',
    },
  'Roll back this version': { uz: 'Oldingi versiyani qaytariş', ru: 'Вернуть прежнюю версию' },
  'Archive the unpublished drafts this version made, and make the earlier version active again.': {
    uz: 'Bu versiya yaratgan, lekin e’lon qilinmagan qoralamalar arxivga ótkazilsin va oldingi versiya yana faol bólsin.',
    ru: 'Отправить в архив неопубликованные черновики этой версии и снова сделать активной прежнюю версию.',
  },
  'Roll back': { uz: 'Qaytariş', ru: 'Вернуть' },
  'Roll back {name} {version}': {
    uz: 'Oldingi versiyani qaytariş. Hozirgisi: {name} {version}',
    ru: 'Вернуть прежнюю версию. Текущая: {name} {version}',
  },
  'After the rollback': {
    uz: 'Oldingi versiya qaytarilgandan keyin',
    ru: 'После возврата прежней версии',
  },
  'Published, and yours to decide on': {
    uz: 'E’lon qilingan, ózingiz hal qilasiz',
    ru: 'Опубликовано, решать вам',
  },
  'These went through their own review, so a rollback left them as they are.': {
    uz: 'Bular alohida tekşiruvdan ótgan, şuning uçun oldingi versiya qaytarilganda ham ózgarmadi.',
    ru: 'Они прошли отдельную проверку, поэтому при возврате не изменились.',
  },
  'Nothing this version made had been published.': {
    uz: 'Bu versiya yaratgan narsalardan heç biri e’lon qilinmagan edi.',
    ru: 'Ничего из созданного этой версией не было опубликовано.',
  },
  'Kept, with their records': {
    uz: 'Yozuvlari bilan saqlangan',
    ru: 'Сохранено вместе с записями',
  },
  'Every published version of every assistant. A version never changes once published: new work uses the one marked here, and work already under way keeps the version it started with.':
    {
      uz: 'Barça yordamçilarning e’lon qilingan versiyalari. E’lon qilingan versiya ózgarmaydi: yangi işlar bu yerda belgilangan versiyada boşlanadi, boşlanganlari esa óz versiyasida davom etadi.',
      ru: 'Все опубликованные версии всех ассистентов. После публикации версия не меняется: новая работа идёт на отмеченной здесь версии, а начатая продолжается на той, с которой началась.',
    },
  'Only owners and administrators can see this': {
    uz: 'Bu sahifa faqat taşkilot egalari va administratorlar uçun',
    ru: 'Страница доступна только владельцам и администраторам',
  },
  'Owners and administrators manage assistant versions here. Ask one of them if you need a change.':
    {
      uz: 'Yordamçi versiyalarini taşkilot egalari va administratorlar boşqaradi. Ózgartiriş kerak bólsa, ularga murojaat qiling.',
      ru: 'Версиями ассистентов управляют владельцы и администраторы организации. Если нужно что-то изменить, обратитесь к ним.',
    },
  'Published versions': { uz: 'E’lon qilingan versiyalar', ru: 'Опубликованные версии' },
  'No assistant has been published yet': {
    uz: 'Hali birorta yordamçi e’lon qilinmagan',
    ru: 'Ни один ассистент ещё не опубликован',
  },
  'Create an assistant': { uz: 'Yordamçi yaratiş', ru: 'Создать ассистента' },
  'Build one in Automation Studio. Once it has been reviewed and published, each version appears here.':
    {
      uz: 'Yordamçini Avtomatlaştiriş studiyasida yarating. Tekşirilib, e’lon qilingandan keyin uning har bir versiyasi şu yerda kórinadi.',
      ru: 'Создайте ассистента в Студии автоматизации. После проверки и публикации каждая его версия появится здесь.',
    },
  '{name}, version {number}': { uz: '{name}, {number}-versiya', ru: '{name}, версия {number}' },
  'Used for new runs': { uz: 'Yangi işga tuşirişlar uçun', ru: 'Для новых запусков' },
  'Published {date}': { uz: 'E’lon qilingan: {date}', ru: 'Опубликовано: {date}' },
  'SHA-256: {value}': { uz: 'Nazorat kodi: {value}', ru: 'Контрольный код: {value}' },
  'Policy version: {version}': {
    uz: 'Qoidalar versiyasi: {version}',
    ru: 'Версия правил: {version}',
  },
  'Company limits': { uz: 'Kompaniya çegaralari', ru: 'Ограничения компании' },
  'The most any assistant published in your company may be given.': {
    uz: 'Kompaniyangizda e’lon qilinadigan yordamçilarning çegaralari bundan oşmaydi.',
    ru: 'Максимум, который можно дать любому ассистенту вашей компании.',
  },
  'See and set company limits': {
    uz: 'Çegaralarni kóriş va belgilaş',
    ru: 'Посмотреть и задать ограничения',
  },
  'Publish from a manifest (advanced)': {
    uz: 'Tavsif fayli orqali e’lon qiliş (mutaxassislar uçun)',
    ru: 'Публикация из файла описания (для специалистов)',
  },
  'Most assistants are built and published in Automation Studio. This is for an assistant defined as a JSON manifest, with a passing evaluation report for that exact manifest under policy version {version}, the one in force now.':
    {
      uz: 'Odatda yordamçilar Avtomatlaştiriş studiyasida yaratiladi va e’lon qilinadi. Bu bólim JSON formatida tavsiflangan yordamçi uçun. Aynan şu tavsifning muvaffaqiyatli tekşiruv hisoboti ham kerak. Tekşiruv hozir amaldagi qoidalar versiyasi ({version}) bóyiça ótgan bólişi şart.',
      ru: 'Обычно ассистентов создают и публикуют в Студии автоматизации. Этот раздел — для ассистента, описанного в формате JSON. Понадобится и отчёт об успешной проверке именно этого описания по действующей версии правил ({version}).',
    },
  'It allows a tool that does not exist.': {
    uz: 'Tavsifda mavjud bólmagan vositaga ruxsat berilgan.',
    ru: 'В описании разрешён инструмент, которого не существует.',
  },
  'It allows a tool no agent may have, such as one that reads secrets or changes a model, budget, policy or grant.':
    {
      uz: 'Tavsifda heç bir yordamçiga berib bólmaydigan vosita bor. Masalan, maxfiy kalitlarni óqiydigan yoki AI modelini, byudjetni, qoidalarni yoki huquqlarni ózgartiradigan vosita.',
      ru: 'В описании разрешён инструмент, который нельзя давать ассистентам. Например, тот, что читает секретные ключи или меняет модель ИИ, бюджет, правила либо права доступа.',
    },
  'It both allows and denies the same tool.': {
    uz: 'Tavsifda bir vositaga ham ruxsat berilgan, ham taqiq qóyilgan.',
    ru: 'В описании один и тот же инструмент и разрешён, и запрещён.',
  },
  'A limit is higher than this organization allows. Without a policy that says otherwise, an agent cannot delegate.':
    {
      uz: 'Çegaralardan biri taşkilot ruxsat berganidan yuqori. Alohida qoida bólmasa, yordamçi işni boşqasiga topşira olmaydi.',
      ru: 'Одно из ограничений выше, чем разрешает организация. Без отдельного правила ассистент не может передавать работу другому.',
    },
  'Its skills must be up to five published skill version IDs, each named once.': {
    uz: 'E’lon qilingan kónikma versiyalarining kodlarini kiriting: kópi bilan beşta, har birini bir martadan.',
    ru: 'Укажите в навыках коды не более пяти опубликованных версий, каждый — один раз.',
  },
  'Part of it could not be read.': {
    uz: 'Tavsifning bir qismini óqib bólmadi.',
    ru: 'Часть описания не удалось прочитать.',
  },
  'Check these fields: {fields}.': {
    uz: 'Quyidagi maydonlarni tekşiring: {fields}.',
    ru: 'Проверьте эти поля: {fields}.',
  },
  'Version {number} is published, and new runs will use it. Runs already going keep the version they started on.':
    {
      uz: '{number}-versiya e’lon qilindi, yangi işlar şu versiyada boşlanadi. Boşlanganlari óz versiyasida davom etadi.',
      ru: 'Версия {number} опубликована, новые запуски пойдут на ней. Уже начатые продолжатся на прежней версии.',
    },
  'Agent manifest': { uz: 'Yordamçi tavsifi', ru: 'Описание ассистента' },
  "The assistant's definition, as JSON. A published version cannot be changed.": {
    uz: 'Yordamçining JSON formatidagi tavsifi. E’lon qilingan versiyani ózgartirib bólmaydi.',
    ru: 'Описание ассистента в формате JSON. Опубликованную версию изменить нельзя.',
  },
  'Evaluation report': { uz: 'Tekşiruv hisoboti', ru: 'Отчёт о проверке' },
  'The passing report for exactly this manifest, as JSON. Changing the manifest needs a new report.':
    {
      uz: 'Aynan şu tavsifning muvaffaqiyatli tekşiruv hisoboti, JSON formatida. Tavsif ózgarsa, yangi hisobot kerak bóladi.',
      ru: 'Отчёт об успешной проверке именно этого описания в формате JSON. Если описание изменится, понадобится новый отчёт.',
    },
  'Checking and publishing': {
    uz: 'Tekşirilmoqda va e’lon qilinmoqda',
    ru: 'Проверка и публикация',
  },
  'Publish this version': { uz: 'Bu versiyani e’lon qiliş', ru: 'Опубликовать эту версию' },
  'Company limits for assistants': {
    uz: 'Yordamçilar uçun kompaniya çegaralari',
    ru: 'Ограничения компании для ассистентов',
  },
  'The new limits are in force.': {
    uz: 'Yangi çegaralar kuçga kirdi.',
    ru: 'Новые ограничения действуют.',
  },
  'These limits were already in force, so nothing changed.': {
    uz: 'Bu çegaralar avvaldan amalda edi, heç narsa ózgarmadi.',
    ru: 'Эти ограничения уже действовали, ничего не изменилось.',
  },
  'The most any assistant published in your company may be given. Each assistant still has limits of its own inside these, and your monthly budget applies as well.':
    {
      uz: 'Kompaniyangizda e’lon qilinadigan yordamçilarning çegaralari bundan oşmaydi. Har bir yordamçining şu doirada óz çegaralari bor. Bundan taşqari, oylik byudjet ham amal qiladi.',
      ru: 'Максимум, который можно дать любому ассистенту вашей компании. В этих пределах у каждого ассистента есть свои ограничения. Кроме того, действует месячный бюджет.',
    },
  'Only owners can see this': {
    uz: 'Bu sahifa faqat taşkilot egalari uçun',
    ru: 'Страница доступна только владельцам организации',
  },
  'An owner sets the limits for every assistant here. Ask one of them if you need a change.': {
    uz: 'Barça yordamçilar uçun çegaralarni taşkilot egasi belgilaydi. Ózgartiriş kerak bólsa, unga murojaat qiling.',
    ru: 'Ограничения для всех ассистентов задаёт владелец организации. Если нужно что-то изменить, обратитесь к нему.',
  },
  'Limits in force': { uz: 'Amaldagi çegaralar', ru: 'Действующие ограничения' },
  'Nobody has set any yet, so only the limits of Ensemus itself apply.': {
    uz: 'Çegaralar hali belgilanmagan, faqat Ensemus’ning óz çegaralari amal qiladi.',
    ru: 'Ограничения ещё не заданы, действуют только пределы самого Ensemus.',
  },
  'Version {number}.': { uz: '{number}-versiya.', ru: 'Версия {number}.' },
  'The limits in force cannot be read, so no assistant can be published. Set them again below.': {
    uz: 'Amaldagi çegaralarni óqib bólmayapti, şuning uçun yordamçilarni e’lon qilib bólmaydi. Çegaralarni quyida qaytadan belgilang.',
    ru: 'Действующие ограничения не удаётся прочитать, поэтому публиковать ассистентов нельзя. Задайте их заново ниже.',
  },
  'Set new limits': { uz: 'Yangi çegaralarni belgilaş', ru: 'Новые ограничения' },
  'They apply to every assistant published from now on.': {
    uz: 'Ular şundan keyin e’lon qilinadigan barça yordamçilarga tegişli.',
    ru: 'Они действуют для всех ассистентов, которых опубликуют с этого момента.',
  },
  'An assistant already published, and a run already going, keeps the limits it has. Raising a limit here never gives either of them more.':
    {
      uz: 'E’lon qilingan yordamçilar va boşlangan işlar avvalgi çegaralarida qoladi. Bu yerda çegarani oşirsangiz ham, ularniki ózgarmaydi.',
      ru: 'Уже опубликованный ассистент и уже начатый запуск сохраняют прежние ограничения. Если увеличить предел здесь, для них ничего не изменится.',
    },
  'Lowering how far work may be handed on applies at once. For any other limit, publish the assistant again to bring it under the new one.':
    {
      uz: 'Işni topşiriş bosqiçlarini kamaytirsangiz, bu darhol kuçga kiradi. Boşqa çegaralar e’lon qilingan yordamçiga ham tegişli bólişi uçun uni qaytadan e’lon qiling.',
      ru: 'Если уменьшить число уровней передачи работы, это подействует сразу. Чтобы ассистент подчинялся другим новым ограничениям, опубликуйте его заново.',
    },
  'An assistant waiting to be published needs its checks on the real model run again.': {
    uz: 'E’lon qilinişini kutayotgan yordamçini haqiqiy AI modelida qaytadan tekşiriş kerak bóladi.',
    ru: 'Ассистента, который ждёт публикации, нужно будет заново проверить на настоящей модели ИИ.',
  },
  'An older version of an assistant can no longer be put back in use.': {
    uz: 'Yordamçining eski versiyasini endi qayta işlatib bólmaydi.',
    ru: 'Вернуть в работу старую версию ассистента будет нельзя.',
  },
  'With 1 level, an assistant may ask another one, which may not ask a third. Choosing a level lets such an assistant be published. It does not turn handing on itself on: that is off in every installation of Ensemus until whoever runs it has had it reviewed, and until then the run stops instead. It has not been tested with a real AI model.':
    {
      uz: '“1 bosqiç” tanlansa, yordamçi boşqa yordamçiga murojaat qila oladi, u esa uçinçisiga murojaat qila olmaydi. Bosqiç tanlangaç, şunday yordamçini e’lon qiliş mumkin bóladi. Lekin işni topşiriş imkoniyatining ózi şu bilan yoqilmaydi. Ensemus’ni boşqaradigan mutaxassis uni tekşiruvdan ótkazmaguniça, u hamma joyda óçirilgan turadi. Ungaça yordamçi iş topşirmoqçi bólsa, işi tóxtaydi. Bu imkoniyat haqiqiy AI modelida sinab kórilmagan.',
      ru: 'Если выбран «1 уровень», ассистент может обратиться к другому, а тот к третьему — уже нет. Выбор уровня позволяет опубликовать такого ассистента, но саму передачу не включает. Она отключена везде, пока специалист, который обслуживает Ensemus, не проведёт её проверку, а до тех пор при попытке передачи запуск останавливается. С настоящей моделью ИИ эта возможность не испытывалась.',
    },
  'Leave it empty for no company limit.': {
    uz: 'Çegara kerak bólmasa, bóş qoldiring.',
    ru: 'Если ограничение не нужно, оставьте поле пустым.',
  },
  'Ensemus never allows more than {count}.': {
    uz: 'Ensemus’da eng kópi: {count}.',
    ru: 'Предел в Ensemus: {count}.',
  },
  'Spending in one run, in US dollars': {
    uz: 'Xarajat, AQŞ dollarida (har bir işga tuşirişda)',
    ru: 'Расходы на один запуск, в долларах США',
  },
  'A ceiling and not a charge. Leave it empty for no company limit.': {
    uz: 'Bu tólov emas, yuqori çegara. Çegara kerak bólmasa, bóş qoldiring.',
    ru: 'Это верхний предел, а не списание. Если ограничение не нужно, оставьте поле пустым.',
  },
  'Set these limits': { uz: 'Çegaralarni saqlaş', ru: 'Сохранить ограничения' },
  'Earlier versions': { uz: 'Versiyalar tarixi', ru: 'История версий' },
  'No versions yet': { uz: 'Hali versiyalar yóq', ru: 'Версий пока нет' },
  'Each time an owner sets limits, the version, the person and the time appear here.': {
    uz: 'Taşkilot egasi çegaralarni har safar belgilaganda, versiya, xodim va vaqt şu yerda kórinadi.',
    ru: 'Каждый раз, когда владелец задаёт ограничения, здесь появляются версия, имя и время.',
  },
  'In force': { uz: 'Amalda', ru: 'Действует' },
  'Set by {name}, {date}': {
    uz: 'Belgilagan: {name}, {date}',
    ru: 'Автор изменения: {name}, {date}',
  },
  'Set by someone who has left, {date}': {
    uz: 'Belgilagan xodim taşkilotdan ketgan, {date}',
    ru: 'Автор изменения здесь больше не работает, {date}',
  },
  'What it allowed': { uz: 'Belgilangan çegaralar', ru: 'Заданные ограничения' },
  'This version cannot be read.': {
    uz: 'Bu versiyani óqib bólmayapti.',
    ru: 'Эту версию не удаётся прочитать.',
  },
  'The stored bundle could not be read.': {
    uz: 'Saqlangan kónikma faylini óqib bólmadi.',
    ru: 'Не удалось прочитать сохранённый файл навыка.',
  },
  'The stored bytes do not match the upload.': {
    uz: 'Saqlangan fayl yuklangan faylga mos kelmadi.',
    ru: 'Сохранённый файл не совпадает с загруженным.',
  },
  'The publisher key is untrusted.': {
    uz: 'Kónikma yetkazib beruvçisi işonçlilar róyxatida yóq.',
    ru: 'Поставщика навыка нет в списке доверенных.',
  },
  'The publisher key was revoked.': {
    uz: 'Kónikma yetkazib beruvçisiga işonç bekor qilingan.',
    ru: 'Доверие к поставщику навыка отозвано.',
  },
  'That version number is already in use.': {
    uz: 'Bunday raqamli versiya allaqaçon bor.',
    ru: 'Версия с таким номером уже есть.',
  },
  'The bundle did not pass its fixture checks.': {
    uz: 'Kónikma sinov misollaridan ótmadi.',
    ru: 'Навык не прошёл проверку на контрольных примерах.',
  },
  'The bundle’s code tests cannot be run here.': {
    uz: 'Kónikma kodini bu yerda sinab bólmaydi.',
    ru: 'Проверить код навыка здесь нельзя.',
  },
  'The bundle did not pass verification.': {
    uz: 'Kónikma tekşiruvdan ótmadi.',
    ru: 'Навык не прошёл проверку.',
  },
  'Verify your identity': { uz: 'Şaxsingizni tasdiqlang', ru: 'Подтвердите, что это вы' },
  'Reload this page': { uz: 'Sahifani qayta yuklaş', ru: 'Обновить страницу' },
  'Publisher name': { uz: 'Yetkazib beruvçi nomi', ru: 'Название поставщика' },
  'Registering publisher': { uz: 'Róyxatdan ótkazilmoqda', ru: 'Регистрация поставщика' },
  'Become a publisher': { uz: 'Yetkazib beruvçi bóliş', ru: 'Стать поставщиком' },
  Marketplace: { uz: 'Yeçimlar katalogi', ru: 'Каталог решений' },
  Browse: { uz: 'Barça kónikmalar', ru: 'Все навыки' },
  Installations: { uz: 'Órnatişlar', ru: 'Установки' },
  Publishing: { uz: 'E’lon qiliş', ru: 'Публикация' },
  'Skills Marketplace': { uz: 'Yeçimlar katalogi', ru: 'Каталог решений' },
  'No more listings': { uz: 'Boşqa kónikmalar yóq', ru: 'Больше навыков нет' },
  'No skills listed yet': {
    uz: 'Katalogda hali kónikmalar yóq',
    ru: 'В каталоге пока нет навыков',
  },
  'Back to listings': { uz: 'Katalogga qaytiş', ru: 'Вернуться в каталог' },
  'Listed skills will appear here.': {
    uz: 'Katalogga qóşilgan kónikmalar şu yerda kórinadi.',
    ru: 'Здесь появятся навыки, добавленные в каталог.',
  },
  'Skill listings': { uz: 'Katalogdagi kónikmalar', ru: 'Навыки в каталоге' },
  'By {name}': { uz: 'Yetkazib beruvçi: {name}', ru: 'Поставщик: {name}' },
  'The marketplace is off': {
    uz: 'Yeçimlar katalogi óçirilgan',
    ru: 'Каталог решений отключён',
  },
  'Back to the skill catalog': {
    uz: 'Kónikmalar katalogiga qaytiş',
    ru: 'Вернуться в каталог навыков',
  },
  'Here you could browse skills other organizations share.': {
    uz: 'Bu yerda boşqa taşkilotlar ulaşgan kónikmalarni kóriş mumkin.',
    ru: 'Здесь можно посмотреть навыки, которыми делятся другие организации.',
  },
  'The marketplace': { uz: 'Yeçimlar katalogi', ru: 'Каталог решений' },
  'Marketplace installations': { uz: 'Katalogdan órnatişlar', ru: 'Установки из каталога' },
  'The listing became unavailable.': {
    uz: 'Kónikma katalogdan olib taşlangan.',
    ru: 'Навык больше недоступен в каталоге.',
  },
  'The listing’s review could not be confirmed.': {
    uz: 'Kónikma tekşiruvdan ótganini tasdiqlab bólmadi.',
    ru: 'Не удалось подтвердить, что навык прошёл проверку.',
  },
  'The package signature could not be confirmed.': {
    uz: 'Kónikma imzosini tasdiqlab bólmadi.',
    ru: 'Не удалось подтвердить подпись навыка.',
  },
  'The copied package did not match the listing.': {
    uz: 'Nusxalangan kónikma katalogdagisiga mos kelmadi.',
    ru: 'Скопированный навык не совпал с тем, что в каталоге.',
  },
  'The package could not be downloaded.': {
    uz: 'Kónikmani yuklab olib bólmadi.',
    ru: 'Не удалось скачать навык.',
  },
  'A package already uses this name in your workspace.': {
    uz: 'Taşkilotingizda bunday nomli kónikma bor.',
    ru: 'В вашей организации уже есть навык с таким именем.',
  },
  'The package did not pass workspace verification.': {
    uz: 'Kónikma taşkilotingizdagi tekşiruvdan ótmadi.',
    ru: 'Навык не прошёл проверку в вашей организации.',
  },
  'Ensemus could not finish copying the package.': {
    uz: 'Ensemus kónikmani oxirigaça nusxalay olmadi.',
    ru: 'Ensemus не смог до конца скопировать навык.',
  },
  'No packages installed': { uz: 'Órnatilgan kónikmalar yóq', ru: 'Установленных навыков нет' },
  'Installation requests for this workspace will appear here.': {
    uz: 'Taşkilotingizning órnatiş sórovlari şu yerda kórinadi.',
    ru: 'Здесь появятся запросы вашей организации на установку.',
  },
  'Requested {date}': { uz: 'Sóralgan: {date}', ru: 'Запрошено: {date}' },
  'Open workspace version': {
    uz: 'Taşkilotdagi versiyani oçiş',
    ru: 'Открыть версию в организации',
  },
  'Disable this copy and withdraw its version from use in this workspace.': {
    uz: 'Bu nusxa óçirib qóyilsin, uning versiyasi taşkilotda boşqa işlatilmasin.',
    ru: 'Отключить эту копию и больше не использовать её версию в организации.',
  },
  'Remove installation': {
    uz: 'Órnatilgan kónikmani olib taşlaş',
    ru: 'Удалить установленный навык',
  },
  'Removing installation': { uz: 'Olib taşlanmoqda', ru: 'Удаление' },
  'Marketplace listing': { uz: 'Katalogdagi kónikma', ru: 'Навык в каталоге' },
  'Published by {name}': { uz: 'Yetkazib beruvçi: {name}', ru: 'Поставщик: {name}' },
  'Package details': { uz: 'Kónikma haqida', ru: 'О навыке' },
  'Package and version': { uz: 'Nomi va versiyasi', ru: 'Имя и версия' },
  License: { uz: 'Litsenziya', ru: 'Лицензия' },
  'Highest declared data classification': {
    uz: 'Ma’lumotlarning eng yuqori maxfiylik darajasi',
    ru: 'Максимальный уровень конфиденциальности данных',
  },
  'Execution type': { uz: 'Işlaş usuli', ru: 'Как работает' },
  Declarative: { uz: 'Faqat kórsatmalar, kodsiz', ru: 'Только инструкции, без кода' },
  'Code package': { uz: 'Dastur kodi bilan', ru: 'С программным кодом' },
  'Package fingerprint': { uz: 'Kónikmaning nazorat kodi', ru: 'Контрольный код навыка' },
  'Declared tools': { uz: 'Foydalanadigan vositalari', ru: 'Используемые инструменты' },
  'Reviewed by {name} on {date}': {
    uz: 'Tekşirgan: {name}, {date}',
    ru: 'Проверка: {name}, {date}',
  },
  'Workspace installation': { uz: 'Taşkilotga órnatiş', ru: 'Установка в организации' },
  'View installations': { uz: 'Órnatişlarni kóriş', ru: 'Посмотреть установки' },
  'This listing is no longer offered.': {
    uz: 'Bu kónikma endi katalogda taklif qilinmaydi.',
    ru: 'Этот навык больше не предлагается в каталоге.',
  },
  'This copies the package here and grants it nothing. Someone in your organization still has to publish it.':
    {
      uz: 'Kónikma taşkilotingizga nusxalanadi, lekin unga heç qanday huquq berilmaydi. Işlatişdan oldin uni taşkilotingiz xodimi e’lon qilişi kerak.',
      ru: 'Навык будет скопирован в вашу организацию, но никаких прав не получит. Чтобы им пользоваться, сотрудник организации должен его опубликовать.',
    },
  'Install package': { uz: 'Kónikmani órnatiş', ru: 'Установить навык' },
  'Requesting installation': {
    uz: 'Órnatiş sórovi yuborilmoqda',
    ru: 'Отправка запроса на установку',
  },
  'Ask a workspace administrator to install this package.': {
    uz: 'Bu kónikmani órnatişni taşkilotingiz administratoridan sórang.',
    ru: 'Попросите администратора организации установить этот навык.',
  },
  'Marketplace publishing': { uz: 'Katalogda e’lon qiliş', ru: 'Публикация в каталоге' },
  'Signature could not be accepted': { uz: 'Imzo qabul qilinmadi', ru: 'Подпись не принята' },
  'License problem': { uz: 'Litsenziyada muammo bor', ru: 'Проблема с лицензией' },
  'Dependency problem': {
    uz: 'Kónikma foydalanadigan qóşimça dasturlarda muammo bor',
    ru: 'Проблема со сторонними компонентами',
  },
  'More tools requested than needed': {
    uz: 'Keragidan kóp vosita sóralgan',
    ru: 'Запрошено больше инструментов, чем нужно',
  },
  'More data access requested than needed': {
    uz: 'Ma’lumotlarga keragidan kóp ruxsat sóralgan',
    ru: 'Запрошено больше доступа к данным, чем нужно',
  },
  'Harmful instructions': { uz: 'Zararli kórsatmalar', ru: 'Вредоносные инструкции' },
  'Harmful code': { uz: 'Zararli kod', ru: 'Вредоносный код' },
  'Insufficient tests': { uz: 'Sinovlar yetarli emas', ru: 'Недостаточно проверок' },
  'Misleading description': { uz: 'Çalǵituvçi tavsif', ru: 'Описание вводит в заблуждение' },
  'Publisher profile': { uz: 'Yetkazib beruvçi ma’lumotlari', ru: 'Профиль поставщика' },
  'This name appears on listings from your workspace.': {
    uz: 'Bu nom taşkilotingizning katalogdagi kónikmalarida kórinadi.',
    ru: 'Это название будет указано у навыков вашей организации в каталоге.',
  },
  '{link} to submit a version.': {
    uz: 'Versiyani yuboriş uçun {link}.',
    ru: 'Чтобы отправить версию, {link}.',
  },
  'Open the skill catalog': { uz: 'kónikmalar katalogini oçing', ru: 'откройте каталог навыков' },
  Submissions: { uz: 'Yuborilgan versiyalar', ru: 'Отправленные версии' },
  'No submissions yet': { uz: 'Hali versiya yuborilmagan', ru: 'Отправленных версий пока нет' },
  'Versions sent for review will appear here.': {
    uz: 'Tekşiruvga yuborilgan versiyalar şu yerda kórinadi.',
    ru: 'Здесь появятся версии, отправленные на проверку.',
  },
  'Submitted {date}': { uz: 'Yuborilgan: {date}', ru: 'Отправлено: {date}' },
  'Review findings': { uz: 'Tekşiruv natijalari', ru: 'Замечания проверяющего' },
  'Delisting requested {date}': {
    uz: 'Katalogdan olib taşlaş sóralgan: {date}',
    ru: 'Запрошено снятие с каталога: {date}',
  },
  'End review of this submission.': {
    uz: 'Bu versiyani tekşiriş tóxtatilsin.',
    ru: 'Прекратить проверку этой версии.',
  },
  'Withdraw submission': { uz: 'Yuborilgan versiyani qaytarib oliş', ru: 'Отозвать версию' },
  Withdrawing: { uz: 'Qaytarib olinmoqda', ru: 'Отзыв' },
  'Ask the reviewer to take this listing down.': {
    uz: 'Tekşiruvçidan kónikmani katalogdan olib taşlaş sóralsin.',
    ru: 'Попросить проверяющего убрать навык из каталога.',
  },
  'Request delisting': {
    uz: 'Katalogdan olib taşlaşni sóraş',
    ru: 'Запросить снятие с каталога',
  },
  'Requesting delisting': { uz: 'Sórov yuborilmoqda', ru: 'Отправка запроса' },
  'Input classification': {
    uz: 'Kiritiladigan ma’lumotlarning maxfiylik darajasi',
    ru: 'Уровень конфиденциальности входных данных',
  },
  'JSON input': { uz: 'Kiritiladigan ma’lumotlar (JSON)', ru: 'Входные данные (JSON)' },
  'Written as JSON, in the shape this version asks for. Up to 1 MiB.': {
    uz: 'JSON formatida, şu versiya talab qiladigan kórinişda yozing. Kópi bilan 1 MiB.',
    ru: 'В формате JSON и в том виде, который нужен этой версии. Не более 1 МиБ.',
  },
  'Use JSON that matches this version’s input schema. Maximum 1 MiB.': {
    uz: 'JSON formatida, şu versiya talab qiladigan tuzilişda yozing. Kópi bilan 1 MiB.',
    ru: 'Используйте JSON с той структурой, которая нужна этой версии. Не более 1 МиБ.',
  },
  'Enter valid JSON.': {
    uz: 'Ma’lumotlarni JSON formatida tóǵri kiriting.',
    ru: 'Введите данные в правильном формате JSON.',
  },
  'Run trial': { uz: 'Sinab kóriş', ru: 'Запустить пробно' },
  'Queuing trial': { uz: 'Navbatga qóyilmoqda', ru: 'Ставится в очередь' },
  'Sandbox trial': { uz: 'Kónikma sinovi', ru: 'Пробный запуск навыка' },
  Queued: { uz: 'Navbatda', ru: 'В очереди' },
  'moment:Queued': { uz: 'Navbatga qóyilgan', ru: 'Поставлено в очередь' },
  Completed: { uz: 'Yakunlangan', ru: 'Завершено' },
  'Timed out': { uz: 'Vaqti tugagan', ru: 'Время истекло' },
  'Memory limit reached': { uz: 'Xotira çegaraga yetgan', ru: 'Достигнут лимит памяти' },
  'Output limit reached': {
    uz: 'Natija hajmi çegaraga yetgan',
    ru: 'Достигнут лимит на объём результата',
  },
  Cancelled: { uz: 'Bekor qilingan', ru: 'Отменено' },
  'Runner unavailable': { uz: 'Sinov xizmati işlamayapti', ru: 'Служба запуска недоступна' },
  'Trial runs were disabled before this trial could start.': {
    uz: 'Bu sinov boşlanmasdan oldin sinovlar óçirib qóyilgan.',
    ru: 'Пробные запуски отключили раньше, чем начался этот.',
  },
  'This skill version could no longer be run.': {
    uz: 'Kónikmaning bu versiyasini endi işga tuşirib bólmaydi.',
    ru: 'Эту версию навыка больше нельзя запустить.',
  },
  'The stored bundle no longer matched the verified version.': {
    uz: 'Saqlangan fayl tekşirilgan versiyaga mos kelmay qoldi.',
    ru: 'Сохранённый файл больше не совпадает с проверенной версией.',
  },
  'The trial’s recorded limits no longer match the current policy.': {
    uz: 'Sinov uçun belgilangan çegaralar amaldagi qoidalarga mos kelmay qoldi.',
    ru: 'Ограничения этого запуска больше не соответствуют действующим правилам.',
  },
  'The version does not accept this input classification.': {
    uz: 'Bu versiya bunday maxfiylik darajasidagi ma’lumotlarni qabul qilmaydi.',
    ru: 'Эта версия не принимает данные такого уровня конфиденциальности.',
  },
  'The runner’s limits check failed or did not finish.': {
    uz: 'Sinov xizmatining çegaralari tekşiruvdan ótmadi yoki tekşiruv tugamadi.',
    ru: 'Проверка ограничений в службе запуска не пройдена или не завершилась.',
  },
  'A runner has not been configured.': {
    uz: 'Sinov xizmati sozlanmagan.',
    ru: 'Служба запуска не настроена.',
  },
  'The worker could not reach the runner.': {
    uz: 'Ensemus sinov xizmatiga ulana olmadi.',
    ru: 'Ensemus не смог связаться со службой запуска.',
  },
  'The workspace reached its concurrent run limit.': {
    uz: 'Taşkilotda bir vaqtda işlaydigan sinovlar soni çegaraga yetdi.',
    ru: 'Достигнут лимит одновременных запусков в организации.',
  },
  'The program exited with an error.': {
    uz: 'Dastur xato bilan tugadi.',
    ru: 'Программа завершилась с ошибкой.',
  },
  'The program’s answer was not in a form Ensemus can read.': {
    uz: 'Ensemus dastur javobini óqiy olmadi.',
    ru: 'Ensemus не смог прочитать ответ программы.',
  },
  'The program’s answer was not in the shape this version promises.': {
    uz: 'Dastur javobi bu versiya tavsifida kórsatilgan kórinişda emas.',
    ru: 'Ответ программы не такой, как указано в описании версии.',
  },
  'The trial reached its elapsed time limit.': {
    uz: 'Sinov uçun ajratilgan vaqt tugadi.',
    ru: 'Истекло время, отведённое на запуск.',
  },
  'The trial reached its CPU time limit.': {
    uz: 'Sinov uçun ajratilgan protsessor vaqti tugadi.',
    ru: 'Достигнут лимит процессорного времени.',
  },
  'The trial reached its memory limit.': {
    uz: 'Sinov uçun ajratilgan xotira tóldi.',
    ru: 'Достигнут лимит памяти.',
  },
  'The trial reached its output limit.': {
    uz: 'Sinov natijasining hajmi çegaraga yetdi.',
    ru: 'Достигнут лимит на объём результата.',
  },
  'The worker used all available attempts.': {
    uz: 'Barça urinişlar tugadi.',
    ru: 'Все попытки исчерпаны.',
  },
  '{count} ms': { uz: '{count} ms', ru: '{count} мс' },
  '{count} KiB': { uz: '{count} KiB', ru: '{count} КиБ' },
  '{count} MiB': { uz: '{count} MiB', ru: '{count} МиБ' },
  'Elapsed time': { uz: 'Sarflangan vaqt', ru: 'Общее время' },
  'CPU time': { uz: 'Protsessor vaqti', ru: 'Процессорное время' },
  'Peak memory': { uz: 'Xotiraning eng kóp sarfi', ru: 'Максимум памяти' },
  'Exit code': { uz: 'Yakunlaniş kodi', ru: 'Код завершения' },
  Memory: { uz: 'Xotira', ru: 'Память' },
  'Temporary storage': { uz: 'Vaqtinçalik joy', ru: 'Временное хранилище' },
  Output: { uz: 'Natija', ru: 'Результат' },
  Processes: { uz: 'Dastur jarayonlari', ru: 'Процессы программы' },
  'Skill version': { uz: 'Kónikma versiyasi', ru: 'Версия навыка' },
  'Recorded limits': { uz: 'Belgilangan çegaralar', ru: 'Заданные ограничения' },
  'The runner recorded a passing limits check for this trial.': {
    uz: 'Bu sinovda çegaralar muvaffaqiyatli tekşirilgan.',
    ru: 'Для этого запуска проверка ограничений пройдена.',
  },
  'A passing limits check has not been recorded for this trial.': {
    uz: 'Bu sinovda çegaralar hali muvaffaqiyatli tekşirilmagan.',
    ru: 'Для этого запуска проверка ограничений пока не пройдена.',
  },
  'Independent review is pending.': {
    uz: 'Mustaqil tekşiruv hali ótkazilmagan.',
    ru: 'Независимая проверка ещё не проведена.',
  },
  Usage: { uz: 'Sarf', ru: 'Использование' },
  'Cancellation requested.': { uz: 'Bekor qiliş sóraldi.', ru: 'Отмена запрошена.' },
  'Refresh status': { uz: 'Holatni yangilaş', ru: 'Обновить статус' },
  'Requesting cancellation': { uz: 'Sórov yuborilmoqda', ru: 'Отправка запроса' },
  'Cancel trial': { uz: 'Sinovni bekor qiliş', ru: 'Отменить запуск' },
  'Adding skill packages': { uz: 'Kónikma qóşiş', ru: 'Добавление навыков' },
  'New package': { uz: 'Yangi kónikma', ru: 'Новый навык' },
  'New skill package': { uz: 'Yangi kónikma', ru: 'Новый навык' },
  'No more packages': { uz: 'Boşqa kónikmalar yóq', ru: 'Больше навыков нет' },
  'No skill packages yet': { uz: 'Hali kónikmalar yóq', ru: 'Навыков пока нет' },
  'Back to the catalog': { uz: 'Katalogga qaytiş', ru: 'Вернуться в каталог' },
  'Create a package to give a skill a name in this workspace.': {
    uz: 'Boşlaş uçun taşkilotingizda kónikma yarating va unga nom bering.',
    ru: 'Создайте навык и дайте ему название в вашей организации.',
  },
  'Packages added by your workspace administrators will appear here.': {
    uz: 'Taşkilot administratorlari qóşgan kónikmalar şu yerda kórinadi.',
    ru: 'Здесь появятся навыки, которые добавят администраторы организации.',
  },
  'Skill packages': { uz: 'Kónikmalar', ru: 'Навыки' },
  'Skill package': { uz: 'Kónikma', ru: 'Навык' },
  'Signed skill bundle': { uz: 'Imzolangan kónikma fayli', ru: 'Подписанный файл навыка' },
  'Up to 8 MiB. Verification starts after upload.': {
    uz: 'Kópi bilan 8 MiB. Tekşiruv fayl yuklangandan keyin boşlanadi.',
    ru: 'Не более 8 МиБ. Проверка начнётся после загрузки.',
  },
  'Uploading bundle': { uz: 'Fayl yuklanmoqda', ru: 'Загрузка файла' },
  'Upload bundle': { uz: 'Faylni yuklaş', ru: 'Загрузить файл' },
  'Display name': { uz: 'Nomi', ru: 'Название' },
  'Package name': { uz: 'Tizimdagi qisqa nomi', ru: 'Короткое имя в системе' },
  'Use lowercase letters, numbers and hyphens. Start with a letter.': {
    uz: 'Kiçik lotin harflari, raqamlar va defisdan foydalaning. Birinçi belgi harf bólsin.',
    ru: 'Используйте строчные латинские буквы, цифры и дефисы. Начните с буквы.',
  },
  'Content classification': { uz: 'Maxfiylik darajasi', ru: 'Уровень конфиденциальности' },
  'Reload package': { uz: 'Sahifani yangilaş', ru: 'Обновить данные' },
  'Saving changes': { uz: 'Ózgarişlar saqlanmoqda', ru: 'Сохранение изменений' },
  'Creating package': { uz: 'Kónikma yaratilmoqda', ru: 'Создание навыка' },
  'Create package': { uz: 'Kónikma yaratiş', ru: 'Создать навык' },
  'Package status': { uz: 'Kónikma holati', ru: 'Статус навыка' },
  'From marketplace': { uz: 'Yeçimlar katalogidan', ru: 'Из каталога решений' },
  'Workspace package': { uz: 'Taşkilotning óz kónikmasi', ru: 'Собственный навык организации' },
  Versions: { uz: 'Versiyalar', ru: 'Версии' },
  'Uploaded bundle': { uz: 'Yuklangan fayl', ru: 'Загруженный файл' },
  '{passed} of {total} fixtures passed': {
    uz: 'Sinov misollari: {total} tadan {passed} tasi ótdi',
    ru: 'Пройдено контрольных примеров: {passed} из {total}',
  },
  'No versions have been recorded for this package.': {
    uz: 'Bu kónikmaning hali versiyalari yóq.',
    ru: 'У этого навыка пока нет версий.',
  },
  'Package settings': { uz: 'Kónikma sozlamalari', ru: 'Настройки навыка' },
  '{passed} of {total} contract fixtures passed.': {
    uz: 'Tavsifga moslik misollari: {total} tadan {passed} tasi ótdi.',
    ru: 'Примеры на соответствие описанию: пройдено {passed} из {total}.',
  },
  '{passed} of {total} sandbox fixtures passed.': {
    uz: 'Sinov misollari işga tuşirildi: {total} tadan {passed} tasi ótdi.',
    ru: 'Пробные запуски на примерах: пройдено {passed} из {total}.',
  },
  Verification: { uz: 'Tekşiruv', ru: 'Проверка' },
  'Uploaded {date}': { uz: 'Yuklangan: {date}', ru: 'Загружено: {date}' },
  'Signer fingerprint': { uz: 'Imzo egasining nazorat kodi', ru: 'Контрольный код подписавшего' },
  'A trial runs this skill on an example, on its own and away from your work.': {
    uz: 'Sinovda kónikma misol ustida alohida işga tuşiriladi va vazifalaringizga ta’sir qilmaydi.',
    ru: 'При пробном запуске навык работает на примере, отдельно от ваших задач.',
  },
  'Trying a skill out': { uz: 'Kónikmani sinab kóriş', ru: 'Пробный запуск навыка' },
  'Trials require an active package and a verified skill version.': {
    uz: 'Sinab kóriş uçun kónikma faol, versiyasi esa tekşirilgan bólişi kerak.',
    ru: 'Для пробного запуска навык должен быть активен, а его версия — проверена.',
  },
  'Limits on this server were last checked at {date}.': {
    uz: 'Serverdagi çegaralar oxirgi marta tekşirilgan: {date}.',
    ru: 'Последняя проверка ограничений на сервере: {date}.',
  },
  'No run has checked the limits on this server yet.': {
    uz: 'Serverdagi çegaralar hali tekşirilmagan.',
    ru: 'Ограничения на сервере ещё не проверялись.',
  },
  Release: { uz: 'E’lon qiliş', ru: 'Публикация' },
  'Publishing a skill': { uz: 'Kónikmani e’lon qiliş', ru: 'Публикация навыка' },
  'Ask another workspace admin to publish this version.': {
    uz: 'Bu versiyani e’lon qilişni taşkilotning boşqa administratoridan sórang.',
    ru: 'Попросите другого администратора организации опубликовать эту версию.',
  },
  'Enable the package before publishing this version.': {
    uz: 'Versiyani e’lon qilişdan oldin kónikmani yoqing.',
    ru: 'Прежде чем публиковать версию, включите навык.',
  },
  'View submissions': {
    uz: 'Yuborilgan versiyalarni kóriş',
    ru: 'Посмотреть отправленные версии',
  },
  'Other organizations using this Ensemus will be able to see this package if it is listed.': {
    uz: 'Kónikma katalogga qóşilsa, uni şu Ensemus’dan foydalanadigan boşqa taşkilotlar ham kóradi.',
    ru: 'Если навык попадёт в каталог, его увидят другие организации, которые работают в этом Ensemus.',
  },
  'Submit for review': { uz: 'Tekşiruvga yuboriş', ru: 'Отправить на проверку' },
  'Submitting for review': { uz: 'Tekşiruvga yuborilmoqda', ru: 'Отправка на проверку' },
  'View publisher status': {
    uz: 'Yetkazib beruvçi holatini kóriş',
    ru: 'Посмотреть статус поставщика',
  },
  'Set up your publisher profile': {
    uz: 'Yetkazib beruvçi ma’lumotlarini tóldiriş',
    ru: 'Заполнить профиль поставщика',
  },
  'The marketplace listing was revoked.': {
    uz: 'Kónikma yeçimlar katalogidan çiqarib taşlangan.',
    ru: 'Навык исключён из каталога решений.',
  },
  'Withdrawn because of a security issue.': {
    uz: 'Xavfsizlik muammosi tufayli foydalanişdan çiqarilgan.',
    ru: 'Отозвано из-за проблемы с безопасностью.',
  },
  'Withdrawn by the workspace.': {
    uz: 'Taşkilot foydalanişdan çiqargan.',
    ru: 'Отозвано организацией.',
  },
  'Withdrawn by the workspace': { uz: 'Taşkilot qarori', ru: 'Решение организации' },
  'Reload version': { uz: 'Sahifani yangilaş', ru: 'Обновить данные' },
  'Publishing version': { uz: 'Versiya e’lon qilinmoqda', ru: 'Публикация версии' },
  'Publish version': { uz: 'Versiyani e’lon qiliş', ru: 'Опубликовать версию' },
  'Withdraw version': { uz: 'Versiyani foydalanişdan çiqariş', ru: 'Отозвать версию' },
  Reason: { uz: 'Sababi', ru: 'Причина' },
  'Security issue': { uz: 'Xavfsizlik muammosi', ru: 'Проблема с безопасностью' },
  'This version can no longer be used after withdrawal.': {
    uz: 'Foydalanişdan çiqarilgan versiyani qayta işlatib bólmaydi.',
    ru: 'Отозванной версией больше нельзя будет пользоваться.',
  },
  'Withdrawing version': { uz: 'Versiya foydalanişdan çiqarilmoqda', ru: 'Отзыв версии' },
  'Confirm withdrawal': { uz: 'Tasdiqlaş', ru: 'Подтвердить отзыв' },
  'Publisher keys': { uz: 'Kónikma yetkazib beruvçilar', ru: 'Поставщики навыков' },
  Settings: { uz: 'Sozlamalar', ru: 'Настройки' },
  'Choose whose signed skill packages this company may verify. A key identifies a publisher; it grants no tools or access to company data.':
    {
      uz: 'Kompaniya kimlarning kónikmalarini qabul qilişini tanlang. Har bir yetkazib beruvçi óz kónikmalarini maxsus kalit bilan imzolaydi. Kalit kónikma kimdan kelganini tasdiqlaydi, lekin vositalarga yoki kompaniya ma’lumotlariga yól oçmaydi.',
      ru: 'Укажите, чьи навыки компания готова принимать. Каждый поставщик подписывает свои навыки особым ключом. Ключ подтверждает, от кого пришёл навык, но не открывает доступ к инструментам или данным компании.',
    },
  'Trusted publishers': { uz: 'Işonçli yetkazib beruvçilar', ru: 'Доверенные поставщики' },
  'No publisher keys yet': { uz: 'Hali yetkazib beruvçilar yóq', ru: 'Поставщиков пока нет' },
  'A package needs a trusted public key before it can pass verification.': {
    uz: 'Kónikma tekşiruvdan ótişi uçun uning yetkazib beruvçisi şu róyxatda bólişi kerak.',
    ru: 'Чтобы навык прошёл проверку, его поставщик должен быть в этом списке.',
  },
  Trusted: { uz: 'Işonçli', ru: 'Доверенный' },
  'Added {date}; revoked {revoked}.': {
    uz: 'Qóşilgan: {date}. Işonç bekor qilingan: {revoked}.',
    ru: 'Добавлено: {date}. Доверие отозвано: {revoked}.',
  },
  'Added {date}.': { uz: 'Qóşilgan: {date}.', ru: 'Добавлено: {date}.' },
  'Fingerprint: {value}': { uz: 'Nazorat kodi: {value}', ru: 'Контрольный код: {value}' },
  Revoke: { uz: 'Işonçni bekor qiliş', ru: 'Отозвать доверие' },
  'Revoke {name}': { uz: 'Işonçni bekor qiliş: {name}', ru: 'Отозвать доверие: {name}' },
  "Revoke this key for good and withdraw this company's verified or published packages signed with it. This key cannot be trusted again. Marketplace copies keep their marketplace trust.":
    {
      uz: 'Bu kalitga işonç butunlay bekor qilinsin. U bilan imzolangan, kompaniyada tekşirilgan yoki e’lon qilingan kónikmalar foydalanişdan çiqarilsin. Bu kalitni qayta işonçli qilib bólmaydi. Yeçimlar katalogidan olingan nusxalarga bu ta’sir qilmaydi.',
      ru: 'Навсегда отозвать доверие к этому ключу и изъять подписанные им навыки, которые компания проверила или опубликовала. Снова доверять этому ключу будет нельзя. Копии из каталога решений это не затронет.',
    },
  'Revoke for good': { uz: 'Butunlay bekor qiliş', ru: 'Отозвать навсегда' },
  'Revoke for good: {name}': {
    uz: 'Butunlay bekor qiliş: {name}',
    ru: 'Отозвать навсегда: {name}',
  },
  'Trust a publisher': { uz: 'Yetkazib beruvçini qóşiş', ru: 'Добавить поставщика' },
  'Adding publisher keys': { uz: 'Yetkazib beruvçi qóşiş', ru: 'Добавление поставщиков' },
  'You can still revoke an existing key.': {
    uz: 'Avval qóşilgan yetkazib beruvçiga işonçni bekor qilişingiz mumkin.',
    ru: 'Отозвать доверие к уже добавленному поставщику можно.',
  },
  '{name} is trusted. Compare this fingerprint with the publisher:': {
    uz: '{name} işonçlilar róyxatiga qóşildi. Bu nazorat kodini yetkazib beruvçining ózi bilan soliştiring:',
    ru: '{name} теперь в списке доверенных. Сверьте этот контрольный код с самим поставщиком:',
  },
  'A name your team will recognize.': {
    uz: 'Jamoangizga taniş nom.',
    ru: 'Название, знакомое вашей команде.',
  },
  'Public key': { uz: 'Oçiq kalit', ru: 'Открытый ключ' },
  "Paste the publisher's raw Ed25519 public key in base64. Keep the private signing key on the publisher's own machine.":
    {
      uz: 'Yetkazib beruvçi bergan oçiq kalitni qóying (Ed25519, base64 formatida). Imzolaş uçun işlatiladigan maxfiy kalit faqat yetkazib beruvçining óz kompyuterida qolişi kerak.',
      ru: 'Вставьте открытый ключ, который дал поставщик (Ed25519 в формате base64). Закрытый ключ для подписи должен оставаться только на компьютере поставщика.',
    },
  'Trusting a key allows its packages to be verified. A separate person still has to publish a verified version before it can be used.':
    {
      uz: 'Yetkazib beruvçi qóşilgaç, uning kónikmalarini tekşiriş mumkin bóladi. Tekşirilgan versiyani işlatişdan oldin uni boşqa xodim e’lon qilişi kerak.',
      ru: 'Когда поставщик добавлен, его навыки можно проверять. Чтобы проверенной версией можно было пользоваться, её должен опубликовать другой сотрудник.',
    },
  Adding: { uz: 'Qóşilmoqda', ru: 'Добавление' },
  'Trust this publisher': { uz: 'Yetkazib beruvçini qóşiş', ru: 'Добавить поставщика' },
  'There is no assistant to start yet.': {
    uz: 'Işga tuşiriş uçun hali yordamçi yóq.',
    ru: 'Пока нет ассистента, которого можно запустить.',
  },
  'Switch assistants on': { uz: 'Yordamçilarni yoqiş', ru: 'Включить ассистентов' },
  'Ask an owner or admin to switch them on.': {
    uz: 'Yoqib berişni taşkilot egasi yoki administratordan sórang.',
    ru: 'Попросите владельца или администратора включить их.',
  },
  'You have not handed anything to an assistant yet. Ask yours, or start one from a piece of work. You can then follow it step by step here, and stop it if you need to.':
    {
      uz: 'Siz hali yordamçiga iş topşirmagansiz. Óz yordamçingizga yozing yoki uni vazifa sahifasidan işga tuşiring. Keyin işini şu yerda qadam-baqadam kuzatasiz va kerak bólsa tóxtatasiz.',
      ru: 'Вы ещё ничего не поручали ассистенту. Напишите своему или запустите его из задачи. Потом здесь можно следить за его работой по шагам и при необходимости остановить.',
    },
};
