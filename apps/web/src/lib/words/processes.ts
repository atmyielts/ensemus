// Workflows being built and run.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const PROCESSES: Phrases = {
  'Unnamed saved point': { uz: 'Nomsiz qadam', ru: 'Шаг без названия' },
  'Waiting for the next step': { uz: 'Keyingi qadam kutilmoqda', ru: 'Ожидает следующего шага' },
  'Work for a person': { uz: 'Xodim uçun vazifa', ru: 'Задача для сотрудника' },
  'Assistant task': { uz: 'Yordamçi uçun vazifa', ru: 'Задача для ассистента' },
  'A person decides': { uz: 'Xodim qaror qiladi', ru: 'Решение сотрудника' },
  'Evidence check': { uz: 'Tasdiqlovçi ma’lumotni tekşiriş', ru: 'Проверка подтверждения' },
  'A person requested a stop. The worker will stop further steps; an outside action already in progress may need reconciliation.':
    {
      uz: 'Jarayonni tóxtatiş sóralgan. Keyingi qadamlar boşlanmaydi. Taşqi tizimda amal boşlanib bólgan bólsa, uning natijasini tekşiriş kerak bólişi mumkin.',
      ru: 'Поступил запрос на остановку процесса. Следующие шаги не начнутся. Если действие во внешней системе уже началось, его результат, возможно, придётся проверить.',
    },
  'Every step is recorded as done. Open the workflow work and confirm its completion as the accountable owner.':
    {
      uz: 'Barça qadamlar bajarildi. Endi mas’ul xodim jarayonning asosiy vazifasini oçib, uning bajarilganini tasdiqlaşi kerak.',
      ru: 'Все шаги выполнены. Теперь ответственный должен открыть основную задачу процесса и подтвердить её выполнение.',
    },
  'The result is recorded, but the accountable owner still needs to confirm this task in Work.': {
    uz: 'Natija saqlandi, lekin mas’ul xodim “Vazifalar” bólimida bu vazifa bajarilganini hali tasdiqlamagan.',
    ru: 'Результат сохранён, но ответственный ещё должен подтвердить выполнение этой задачи в разделе «Задачи».',
  },
  'A person must write the proposed email. The saved reviewer rule selects a currently eligible independent approver.':
    {
      uz: 'Xat matnini xodim yozişi kerak. Tasdiqlovçi jarayonda belgilangan qoida bóyiça tanlanadi. U xatni yozgan xodimning ózi bólmaydi.',
      ru: 'Текст письма должен написать сотрудник. Согласующий выбирается по правилу, заданному в процессе, и это не может быть автор письма.',
    },
  'Name an eligible reviewer on the workflow work before this step can ask for a decision.': {
    uz: 'Jarayonning asosiy vazifasida tekşiruvçini belgilang. Usiz bu qadam qaror sóray olmaydi.',
    ru: 'Назначьте проверяющего в основной задаче процесса. Без него этот шаг не сможет запросить решение.',
  },
  'The person who started this has no manager set. Someone who manages members can choose one on that person’s page, and this step then asks them.':
    {
      uz: 'Jarayonni işga tuşirgan xodimning rahbari kórsatilmagan. Xodimlarni boşqaradigan kişi óşa xodimning sahifasida rahbarni tanlasa, sórov rahbarga yuboriladi.',
      ru: 'У сотрудника, который запустил процесс, не указан руководитель. Его может выбрать на странице сотрудника тот, кто управляет сотрудниками, и тогда запрос уйдёт этому руководителю.',
    },
  'The manager of the person who started this is no longer active here. Someone who manages members can choose a new one on that person’s page, and this step then asks them.':
    {
      uz: 'Jarayonni işga tuşirgan xodimning rahbari endi taşkilotda faol emas. Xodimlarni boşqaradigan kişi óşa xodimning sahifasida yangi rahbarni tanlasa, sórov unga yuboriladi.',
      ru: 'Руководитель сотрудника, который запустил процесс, больше не активен в организации. Нового может выбрать на странице сотрудника тот, кто управляет сотрудниками, и тогда запрос уйдёт новому руководителю.',
    },
  'The manager who was asked left before deciding, so the workflow stopped. Set a new manager for the person who started it, then start it again.':
    {
      uz: 'Qaror sóralgan rahbar javob bermasdan taşkilotdan ketgan, şuning uçun jarayon tóxtadi. Jarayonni işga tuşirgan xodimga yangi rahbar belgilang va jarayonni qaytadan işga tuşiring.',
      ru: 'Руководитель, у которого запросили решение, покинул организацию, не успев ответить, поэтому процесс остановился. Укажите нового руководителя для сотрудника, который запустил процесс, и запустите его заново.',
    },
  'No eligible independent approver is available for this step.': {
    uz: 'Bu qadamni tasdiqlay oladigan boşqa xodim topilmadi.',
    ru: 'Для этого шага нет другого сотрудника, который мог бы его согласовать.',
  },
  'The required file, decision or delivery receipt has not been verified.': {
    uz: 'Kerakli fayl, qaror yoki yetkazilganlik tasdiǵi hali tekşirilmagan.',
    ru: 'Нужный файл, решение или подтверждение доставки ещё не проверены.',
  },
  'The recorded approval cannot currently be verified for this exact step.': {
    uz: 'Saqlangan tasdiq aynan şu qadamniki ekanini hozir tekşirib bólmayapti.',
    ru: 'Сейчас не удаётся проверить, что сохранённое согласование относится именно к этому шагу.',
  },
  'A sent status alone does not establish delivery. The exact action receipt is still required.': {
    uz: '“Yuborilgan” holati xat yetib borganini bildirmaydi. Taşqi tizimning aynan şu amal bóyiça tasdiǵi kerak.',
    ru: 'Статус «Отправлено» ещё не означает, что письмо доставлено. Нужно подтверждение из внешней системы именно по этому действию.',
  },
  'Delivery is uncertain. Open the outside action for reconciliation; do not send it again.': {
    uz: 'Yetib borgani noma’lum. Taşqi tizimdagi amalni oçib, natijasini tekşiring. Qayta yubormang.',
    ru: 'Неизвестно, доставлено ли письмо. Откройте действие во внешней системе и проверьте результат. Не отправляйте письмо повторно.',
  },
  'Evidence or access for a completed step changed. The workflow stopped before relying on it for another effect.':
    {
      uz: 'Bajarilgan qadamning tasdiqlovçi ma’lumoti yoki unga ruxsat ózgargan. Eskirgan ma’lumot asosida yangi amal bajarilmasligi uçun jarayon tóxtadi.',
      ru: 'У выполненного шага изменились подтверждения или доступ. Процесс остановился, чтобы следующее действие не опиралось на устаревшие данные.',
    },
  'This outside tool has no active supported connection.': {
    uz: 'Bu taşqi tizim uçun faol va mos ulaniş yóq.',
    ru: 'Для этой внешней системы нет активного подходящего подключения.',
  },
  'The selected assistant has no current eligible publication.': {
    uz: 'Tanlangan yordamçining hozir işlatsa bóladigan e’lon qilingan versiyasi yóq.',
    ru: 'У выбранного ассистента нет опубликованной версии, которую можно использовать.',
  },
  'The person who started the workflow is no longer active here.': {
    uz: 'Jarayonni işga tuşirgan xodim endi taşkilotda faol emas.',
    ru: 'Сотрудник, который запустил процесс, больше не активен в организации.',
  },
  'The workflow work changed in a way this saved definition cannot use.': {
    uz: 'Jarayonning asosiy vazifasi ózgartirilgan va endi jarayonning saqlangan versiyasiga mos kelmaydi.',
    ru: 'Основную задачу процесса изменили, и теперь она не подходит к сохранённой версии процесса.',
  },
  'The workflow work was stopped.': {
    uz: 'Jarayonning asosiy vazifasi tóxtatilgan.',
    ru: 'Основная задача процесса остановлена.',
  },
  'The stored definition does not match its recorded snapshot.': {
    uz: 'Jarayonning saqlangan tavsifi işga tuşirilgan paytdagi nusxasiga mos kelmayapti.',
    ru: 'Сохранённое описание процесса не совпадает с тем, которое записано при запуске.',
  },
  'The worker could not continue. Check the underlying work and operational status before starting another workflow.':
    {
      uz: 'Jarayon davom eta olmadi. Yangisini işga tuşirişdan oldin asosiy vazifani va tizim holatini tekşiring.',
      ru: 'Процесс не смог продолжиться. Прежде чем запускать новый, проверьте основную задачу и состояние системы.',
    },
  'An active supported email connection is required.': {
    uz: 'Faol va mos poçta ulanişi kerak.',
    ru: 'Нужно активное подходящее подключение почты.',
  },
  'The accounting connector required by this workflow is not available here.': {
    uz: 'Bu jarayon uçun buxgalteriya tizimiga ulaniş kerak, lekin bu yerda bunday ulaniş yóq.',
    ru: 'Процессу нужно подключение к бухгалтерской системе, но здесь оно недоступно.',
  },
  'The meeting notes input required by this workflow is not available here.': {
    uz: 'Bu jarayon uçun uçraşuv qaydlari kerak, lekin bu yerda ular yóq.',
    ru: 'Процессу нужны заметки со встречи, но здесь они недоступны.',
  },
  'This step needs attention. Open its work for the current details.': {
    uz: 'Bu qadamga e’tibor bering. Tafsilotlarni biliş uçun uning vazifasini oçing.',
    ru: 'Этот шаг требует внимания. Откройте его задачу, чтобы узнать подробности.',
  },
  'Cost is not measured or is not available to you.': {
    uz: 'Xarajat hisoblanmagan yoki uni kórişga ruxsatingiz yóq.',
    ru: 'Расходы не подсчитаны или вам не видны.',
  },
  'Estimate from available recorded entries: USD {amount}. This covers the available work cost entries; it is not a price promise.':
    {
      uz: 'Yozuvlar bóyiça taxminiy hisob: {amount} AQŞ dollari. Bunga vazifalar bóyiça bizda bor xarajat yozuvlari kiradi. Bu yakuniy narx emas.',
      ru: 'Примерная сумма по имеющимся записям: {amount} долл. США. Учтены доступные записи о расходах по задачам, это не окончательная цена.',
    },
  'Recorded cost: USD {amount}. This covers the available work cost entries; it is not a price promise.':
    {
      uz: 'Hisobga olingan xarajat: {amount} AQŞ dollari. Bunga vazifalar bóyiça bizda bor xarajat yozuvlari kiradi. Bu yakuniy narx emas.',
      ru: 'Учтённые расходы: {amount} долл. США. Сюда вошли доступные записи о расходах по задачам, это не окончательная цена.',
    },
  'Ready for the worker': { uz: 'Işga tuşişga tayyor', ru: 'Готово к запуску' },
  'Not performed': { uz: 'Bajarilmagan', ru: 'Не выполнялось' },
  'First step': { uz: 'Birinçi qadam', ru: 'Первый шаг' },
  'a step that is no longer listed': {
    uz: 'róyxatda qolmagan qadam',
    ru: 'шаг, которого больше нет в списке',
  },
  'Waits for {steps}': {
    uz: 'Avval bajarilişi kerak: {steps}',
    ru: 'Сначала нужно завершить: {steps}',
  },
  'A client asks how things stand. Someone gathers the evidence, drafts the update, a second person reviews it, and it is sent only after its own approval.':
    {
      uz: 'Mijoz iş qanday ketayotganini sóraydi. Xodim ma’lumotlarni yiǵadi va xabar qoralamasini tayyorlaydi, boşqa xodim uni tekşiradi. Xabar faqat alohida tasdiqlangandan keyin yuboriladi.',
      ru: 'Клиент спрашивает, как идут дела. Сотрудник собирает данные и готовит черновик сообщения, другой сотрудник его проверяет. Сообщение отправляется только после отдельного согласования.',
    },
  'Gather the evidence': { uz: 'Ma’lumotlarni yiǵiş', ru: 'Собрать данные' },
  'Draft the update': { uz: 'Xabar qoralamasini tayyorlaş', ru: 'Подготовить черновик сообщения' },
  'Review the update': { uz: 'Xabarni tekşiriş', ru: 'Проверить сообщение' },
  'Send the update': { uz: 'Xabarni yuboriş', ru: 'Отправить сообщение' },
  'Confirm it was sent': { uz: 'Yuborilganini tasdiqlaş', ru: 'Подтвердить отправку' },
  'Turns a meeting summary into actions, each with an owner and a due date, and closes when a reviewer has checked they were done.':
    {
      uz: 'Uçraşuv xulosasidan vazifalar tuzadi. Har birining mas’uli va muddati bóladi. Tekşiruvçi ular bajarilganini tekşirgaç, jarayon yakunlanadi.',
      ru: 'Превращает итоги встречи в задачи, у каждой есть ответственный и срок. Процесс завершается, когда проверяющий убедится, что всё выполнено.',
    },
  'Bring in the meeting summary': {
    uz: 'Uçraşuv xulosasini qóşiş',
    ru: 'Добавить итоги встречи',
  },
  'List the actions': { uz: 'Vazifalar róyxatini tuziş', ru: 'Составить список задач' },
  'Give each action an owner': {
    uz: 'Har bir vazifaga mas’ul belgilaş',
    ru: 'Назначить ответственного за каждую задачу',
  },
  'Track the due dates': { uz: 'Muddatlarni nazorat qiliş', ru: 'Следить за сроками' },
  'Check the actions were done': {
    uz: 'Vazifalar bajarilganini tekşiriş',
    ru: 'Проверить выполнение задач',
  },
  'Confirm a reviewer checked': {
    uz: 'Tekşiruvçi tekşirganini tasdiqlaş',
    ru: 'Подтвердить, что проверка проведена',
  },
  'When a project finishes, its deliverables are reviewed and handed to finance, and an invoice draft is asked for in the accounting system. It is a draft, and nothing here finalizes an invoice.':
    {
      uz: 'Loyiha tugagaç, natijalari tekşiriladi va moliya bólimiga topşiriladi. Keyin buxgalteriya tizimida hisob-faktura qoralamasini yaratiş sóraladi. Bu faqat qoralama, jarayon hisob-fakturani ózi rasmiylaştirmaydi.',
      ru: 'Когда проект завершён, его результаты проверяют и передают финансистам, а в бухгалтерской системе запрашивают черновик счёта. Это только черновик: сам процесс окончательный счёт не выставляет.',
    },
  'Attach the deliverables': {
    uz: 'Loyiha natijalarini biriktiriş',
    ru: 'Прикрепить результаты проекта',
  },
  'Review the deliverables': {
    uz: 'Loyiha natijalarini tekşiriş',
    ru: 'Проверить результаты проекта',
  },
  'Hand over to finance': { uz: 'Moliya bólimiga topşiriş', ru: 'Передать финансистам' },
  'Approve asking for the invoice draft': {
    uz: 'Hisob-faktura qoralamasini sóraşni tasdiqlaş',
    ru: 'Согласовать запрос черновика счёта',
  },
  'Ask for an invoice draft in the accounting system': {
    uz: 'Buxgalteriya tizimida hisob-faktura qoralamasini sóraş',
    ru: 'Запросить черновик счёта в бухгалтерской системе',
  },
  'Shares the policy pack, sets first tasks, files an access request for someone to approve, and finishes with the checklist. No access is granted by this workflow.':
    {
      uz: 'Yangi xodim kompaniya qoidalari bilan tanişadi va birinçi vazifalarini oladi. Unga kerakli ruxsatlar uçun sórov tuzilib, tasdiqlaşga yuboriladi. Oxirida tekşiruv róyxati tóldiriladi. Jarayonning ózi heç qanday ruxsat bermaydi.',
      ru: 'Новый сотрудник знакомится с правилами компании и получает первые задачи, для него оформляют заявку на доступ и отправляют её на согласование. В конце заполняют чек-лист. Сам процесс никакого доступа не выдаёт.',
    },
  'Share the policy pack': {
    uz: 'Kompaniya qoidalari bilan taniştiriş',
    ru: 'Ознакомить с правилами компании',
  },
  'Set the first tasks': { uz: 'Birinçi vazifalarni beriş', ru: 'Поставить первые задачи' },
  'File the access request': { uz: 'Ruxsat sórovini tuziş', ru: 'Оформить заявку на доступ' },
  'Approve the access request': {
    uz: 'Ruxsat sórovini tasdiqlaş',
    ru: 'Согласовать заявку на доступ',
  },
  'Complete the onboarding checklist': {
    uz: 'Yangi xodim uçun tekşiruv róyxatini tóldiriş',
    ru: 'Заполнить чек-лист нового сотрудника',
  },
  'Attach the finished checklist': {
    uz: 'Tóldirilgan róyxatni biriktiriş',
    ru: 'Прикрепить заполненный список',
  },
  'Start of the workflow': { uz: 'Jarayon boşlanişi', ru: 'Начало процесса' },
  'A published assistant': { uz: 'Yordamçi uçun vazifa', ru: 'Задача для ассистента' },
  'Approval by a person': { uz: 'Xodim tasdiǵi', ru: 'Согласование сотрудником' },
  'Propose an outside action': { uz: 'Taşqi tizimdagi amal', ru: 'Действие во внешней системе' },
  'Check supporting evidence': { uz: 'Tasdiqlovçi ma’lumot', ru: 'Проверка подтверждения' },
  'Finish the workflow': { uz: 'Jarayon yakuni', ru: 'Завершение процесса' },
  'Add one starting point.': { uz: 'Boşlaniş qadamini qóşing.', ru: 'Добавьте начальный шаг.' },
  'Keep only one starting point.': {
    uz: 'Faqat bitta boşlaniş qadamini qoldiring.',
    ru: 'Оставьте только один начальный шаг.',
  },
  'Add one finishing point.': { uz: 'Yakuniy qadamni qóşing.', ru: 'Добавьте завершающий шаг.' },
  'These connections loop back. Remove the loop; workflows move forward only.': {
    uz: 'Bu ótişlar jarayonni orqaga qaytaradi. Orqaga qaytişni olib taşlang: jarayon faqat oldinga yuradi.',
    ru: 'Эти переходы возвращают процесс назад. Уберите возврат: процесс идёт только вперёд.',
  },
  'Connect this point to a path from Start to Finish.': {
    uz: 'Bu qadamni boşlaniş va yakun orasidagi yólga ulang.',
    ru: 'Свяжите этот шаг с путём от начала процесса до завершения.',
  },
  'A connection refers to a point that is missing. Explicitly remove or correct that connection.': {
    uz: 'Ótişlardan biri mavjud bólmagan qadamga boǵlangan. Uni olib taşlang yoki tóǵrilang.',
    ru: 'Один из переходов связан с шагом, которого нет. Удалите или исправьте этот переход.',
  },
  'Two saved points have the same identifier. Correct the duplicate before publication.': {
    uz: 'Ikki qadamning içki kodi bir xil. E’lon qilişdan oldin takroriy qadamni tuzating.',
    ru: 'У двух шагов одинаковый внутренний код. Исправьте дубликат до публикации.',
  },
  'Keep at most 64 points and 128 connections.': {
    uz: 'Kópi bilan 64 ta qadam va 128 ta ótiş qoldiring.',
    ru: 'Оставьте не больше 64 шагов и 128 переходов.',
  },
  'Shorten this point’s name to 120 characters.': {
    uz: 'Qadam nomini 120 ta belgigaça qisqartiring.',
    ru: 'Сократите название шага до 120 знаков.',
  },
  'Choose a supported type for this point.': {
    uz: 'Bu qadam uçun róyxatdagi turlardan birini tanlang.',
    ru: 'Выберите для шага один из доступных типов.',
  },
  'Choose an assistant currently offered by the published catalog.': {
    uz: 'Hozir foydalansa bóladigan e’lon qilingan yordamçini tanlang.',
    ru: 'Выберите одного из опубликованных ассистентов, доступных сейчас.',
  },
  'Choose an available outside-action tool.': {
    uz: 'Taşqi tizimdagi mavjud amallardan birini tanlang.',
    ru: 'Выберите доступное действие во внешней системе.',
  },
  'Every path to an outside action must pass an approval first.': {
    uz: 'Taşqi tizimdagi amalga olib boradigan har bir yólda avval tasdiqlaş qadami bólişi kerak.',
    ru: 'На каждом пути к действию во внешней системе сначала должно быть согласование.',
  },
  'Restricted workflows cannot use assistants or outside actions.': {
    uz: '“Qat’iy maxfiy” jarayonda yordamçilar va taşqi tizimdagi amallardan foydalanib bólmaydi.',
    ru: 'В процессе с пометкой «Строго конфиденциально» нельзя использовать ассистентов и действия во внешних системах.',
  },
  'Complete this point’s required options. A workflow needs at least one execution step.': {
    uz: 'Bu qadamning majburiy sozlamalarini tóldiring. Jarayonda kamida bitta bajariladigan qadam bólişi kerak.',
    ru: 'Заполните обязательные настройки шага. В процессе должен быть хотя бы один шаг, который нужно выполнить.',
  },
  'point:Start': { uz: 'Boşlaniş', ru: 'Начало' },
  'point:End': { uz: 'Yakun', ru: 'Завершение' },
  'Point {number}: {name}': { uz: '{number}-qadam: {name}', ru: 'Шаг {number}: {name}' },
  'A connection to a missing point': {
    uz: 'Mavjud bólmagan qadamga ótiş',
    ru: 'Переход к шагу, которого нет',
  },
  'This point itself (invalid connection; uncheck to remove)': {
    uz: 'Şu qadamning ózi (notóǵri ótiş, olib taşlaş uçun belgini oling)',
    ru: 'Этот же шаг (неверный переход, снимите отметку, чтобы удалить)',
  },
  'A saved connection to a missing point (uncheck to remove)': {
    uz: 'Mavjud bólmagan qadam bilan boǵlangan ótiş (olib taşlaş uçun belgini oling)',
    ru: 'Переход, связанный с шагом, которого нет (снимите отметку, чтобы удалить)',
  },
  'The workflow publisher or an eligible organization administrator': {
    uz: 'Jarayonni e’lon qilgan xodim yoki bunga ruxsati bor administrator',
    ru: 'Сотрудник, который опубликовал процесс, или администратор организации с нужными правами',
  },
  'Workflow publisher, or an eligible organization administrator': {
    uz: 'Jarayonni e’lon qilgan xodim yoki bunga ruxsati bor administrator',
    ru: 'Сотрудник, который опубликовал процесс, или администратор организации с нужными правами',
  },
  'An eligible person assigned as reviewer on the run’s main Work': {
    uz: 'Jarayonning asosiy vazifasida tekşiruvçi qilib belgilangan, ruxsati bor xodim',
    ru: 'Проверяющий с нужными правами, назначенный в основной задаче процесса',
  },
  'A person assigned as reviewer on the run’s main Work': {
    uz: 'Jarayonning asosiy vazifasida tekşiruvçi qilib belgilangan xodim',
    ru: 'Проверяющий, назначенный в основной задаче процесса',
  },
  'The manager of the person who starts the run': {
    uz: 'Jarayonni işga tuşirgan xodimning rahbari',
    ru: 'Руководитель сотрудника, который запустил процесс',
  },
  'A file is attached to the work': {
    uz: 'Vazifaga fayl biriktirilgan',
    ru: 'К задаче прикреплён файл',
  },
  'A verified outside-action receipt exists': {
    uz: 'Taşqi tizimdan tekşirilgan tasdiq bor',
    ru: 'Есть проверенное подтверждение из внешней системы',
  },
  'The current result has human approval': {
    uz: 'Hozirgi natijani xodim tasdiqlagan',
    ru: 'Текущий результат согласован сотрудником',
  },
  'A file attached to the work': {
    uz: 'Vazifaga biriktirilgan fayl',
    ru: 'Файл, прикреплённый к задаче',
  },
  'A verified outside-action receipt': {
    uz: 'Taşqi tizimdan tekşirilgan tasdiq',
    ru: 'Проверенное подтверждение из внешней системы',
  },
  'Propose this step email for approval': {
    uz: 'Şu qadam xatini tasdiqlaşga yuboriş',
    ru: 'Отправка письма этого шага на согласование',
  },
  Recipients: { uz: 'Qabul qiluvçilar', ru: 'Получатели' },
  'Enter up to 50 email addresses, separated by commas or new lines. These exact recipients are shown to the approver.':
    {
      uz: 'Kópi bilan 50 ta elektron manzil kiriting. Ularni vergul bilan yoki yangi qatordan ajrating. Tasdiqlovçi aynan şu qabul qiluvçilarni kóradi.',
      ru: 'Укажите до 50 адресов эл. почты через запятую или с новой строки. Согласующий увидит именно этих получателей.',
    },
  'Email subject': { uz: 'Xat mavzusi', ru: 'Тема письма' },
  'Email message': { uz: 'Xat matni', ru: 'Текст письма' },
  'This saves the exact email for someone else to approve. Nothing is sent yet. Afterwards, follow its approval and delivery from the step’s outside action.':
    {
      uz: 'Xat aynan şu kórinişda saqlanadi va boşqa xodimga tasdiqlaş uçun boradi. Hozirça heç kimga xat yuborilmaydi. Keyin u tasdiqlangani va yetib borganini şu qadamning taşqi tizimdagi amalida kuzatasiz.',
      ru: 'Письмо сохранится именно в таком виде, и его должен будет согласовать другой сотрудник. Пока ничего не отправляется. Потом следите за согласованием и доставкой в действии во внешней системе, связанном с этим шагом.',
    },
  'Saving the proposal': { uz: 'Xat saqlanmoqda', ru: 'Письмо сохраняется' },
  'Propose email for approval': {
    uz: 'Xatni tasdiqlaşga yuboriş',
    ru: 'Отправить письмо на согласование',
  },
  'Start an approved workflow': {
    uz: 'Tasdiqlangan jarayonni işga tuşiriş',
    ru: 'Запуск согласованного процесса',
  },
  'Choose a saved workflow': { uz: 'Jarayonni tanlang', ru: 'Выберите процесс' },
  'Previously selected workflow is not currently available': {
    uz: 'Avval tanlangan jarayon hozir mavjud emas',
    ru: 'Выбранный ранее процесс сейчас недоступен',
  },
  '{name} · Version {version} · {visibility}': {
    uz: '{name} · {version}-versiya · {visibility}',
    ru: '{name} · Версия {version} · {visibility}',
  },
  'The work keeps this version even if the workflow changes later. Access, connections and budget are checked again at each step.':
    {
      uz: 'Jarayon keyin ózgartirilsa ham, bu vazifa şu versiya bóyiça bajariladi. Ruxsatlar, ulanişlar va byudjet har bir qadamda qayta tekşiriladi.',
      ru: 'Задача будет идти по этой версии, даже если процесс потом изменят. Доступ, подключения и бюджет заново проверяются на каждом шаге.',
    },
  'Name this work': { uz: 'Vazifa nomi', ru: 'Название задачи' },
  'Starting creates real work for the people in this workflow. They still confirm their own steps, and any email waits for someone to approve the exact message before it is sent.':
    {
      uz: 'Jarayon boşlangaç, undagi xodimlarga haqiqiy vazifalar beriladi. Har kim óz qadamini ózi tasdiqlaydi. Xat esa kimdir uning aniq matnini tasdiqlagandan keyingina yuboriladi.',
      ru: 'После запуска участвующие в процессе сотрудники получат настоящие задачи. Выполнение своих шагов они подтверждают сами, а любое письмо уйдёт, только когда кто-то согласует его точный текст.',
    },
  'Requesting the workflow': { uz: 'Jarayon işga tuşirilmoqda', ru: 'Процесс запускается' },
  'Start this workflow': { uz: 'Jarayonni işga tuşiriş', ru: 'Запустить процесс' },
  'Workflow steps': { uz: 'Jarayon qadamlari', ru: 'Шаги процесса' },
  'This step did not happen because the workflow stopped.': {
    uz: 'Jarayon tóxtagani uçun bu qadam bajarilmagan.',
    ru: 'Шаг не выполнялся, потому что процесс остановился.',
  },
  'Open this step’s work': { uz: 'Qadam vazifasini oçiş', ru: 'Открыть задачу шага' },
  'Its work is created when the step starts.': {
    uz: 'Vazifa qadam boşlanganda yaratiladi.',
    ru: 'Задача появится, когда начнётся шаг.',
  },
  'No work was created for this step.': {
    uz: 'Bu qadam uçun vazifa yaratilmagan.',
    ru: 'Для этого шага задача не создавалась.',
  },
  'Open the exact approval': {
    uz: 'Tasdiq sórovini oçiş',
    ru: 'Открыть запрос на согласование',
  },
  'Open the outside action and its delivery': {
    uz: 'Taşqi tizimdagi amalni va yetkaziliş holatini oçiş',
    ru: 'Открыть действие во внешней системе и статус доставки',
  },
  'Open the assistant’s activity': {
    uz: 'Yordamçi nima qilganini kóriş',
    ru: 'Посмотреть, что сделал ассистент',
  },
  'Write the email for this step': {
    uz: 'Şu qadam uçun xat yoziş',
    ru: 'Написать письмо для этого шага',
  },
  'Step key: {key}': { uz: 'Qadam kodi: {key}', ru: 'Код шага: {key}' },
  'The connection removal was recorded.': { uz: 'Ótiş olib taşlandi.', ru: 'Переход удалён.' },
  'The definition changed again. Your other form entries keep their earlier version checks; review the latest saved workflow before continuing.':
    {
      uz: 'Şu orada jarayon yana ózgardi. Boşqa formalarga yozganlaringiz saqlanib turibdi, lekin ular oldingi versiyaga tegişli. Davom etişdan oldin jarayonning oxirgi saqlangan holatini kórib çiqing.',
      ru: 'За это время процесс снова изменили. То, что вы ввели в других формах, сохранилось, но относится к более ранней версии. Прежде чем продолжить, посмотрите последнюю сохранённую версию процесса.',
    },
  'Remove this orphan connection': {
    uz: 'Heç bir qadamga boǵlanmagan ótişni olib taşlaş',
    ru: 'Удаление перехода, не связанного ни с одним шагом',
  },
  'Neither endpoint is a saved point. You can remove just this connection; every point and other connection is kept.':
    {
      uz: 'Bu ótişning ikkala uçi ham mavjud qadamga boǵlanmagan. Faqat şu ótişni olib taşlaş mumkin, barça qadamlar va boşqa ótişlar qoladi.',
      ru: 'Этот переход с обоих концов не связан с существующими шагами. Можно удалить только его: все шаги и остальные переходы останутся.',
    },
  'Save edits in your other open forms first. Submitting without JavaScript reloads this saved editor.':
    {
      uz: 'Avval boşqa oçiq formalardagi ózgarişlarni saqlang: yuborgandan keyin sahifa qayta yuklanadi.',
      ru: 'Сначала сохраните изменения в других открытых формах: после отправки страница перезагрузится.',
    },
  'Remove only this connection to missing points.': {
    uz: 'Faqat mavjud bólmagan qadamlarga boǵlangan şu ótişni olib taşlaş.',
    ru: 'Удалить только этот переход между несуществующими шагами.',
  },
  'Removing the saved connection': { uz: 'Ótiş olib taşlanmoqda', ru: 'Переход удаляется' },
  'Remove this connection': { uz: 'Ótişni olib taşlaş', ru: 'Удалить переход' },
  'The connection was removed. Your other form entries are still here.': {
    uz: 'Ótiş olib taşlandi. Boşqa formalarga yozganlaringiz óz joyida.',
    ru: 'Переход удалён. То, что вы ввели в других формах, сохранилось.',
  },
  'Your form entries are kept from an earlier revision. Their original version checks still apply.':
    {
      uz: 'Formani jarayonning oldingi versiyasi bóyiça tóldirgansiz. Yozganlaringiz saqlanib turibdi. Yuborganingizda jarayon ózgargan-ózgarmagani baribir tekşiriladi.',
      ru: 'Вы заполняли форму по более ранней версии процесса. Введённое сохранилось, но при отправке система проверит, не изменился ли процесс.',
    },
  'Review the latest saved values': {
    uz: 'Oxirgi saqlangan ma’lumotlarni kóriş',
    ru: 'Посмотреть последние сохранённые данные',
  },
  'Reloading replaces the kept form entries in this tab with the saved workflow. Copy any text you still need first.':
    {
      uz: 'Sahifani qayta yuklasangiz, bu yerga yozganlaringiz órniga saqlangan jarayon ma’lumotlari çiqadi. Kerakli matnni avval nusxalab oling.',
      ru: 'После перезагрузки вместо введённых здесь данных появятся данные сохранённого процесса. Сначала скопируйте текст, который вам ещё нужен.',
    },
  'Discard kept entries and reload saved workflow': {
    uz: 'Yozganlarimdan voz keçib, saqlangan jarayonni yuklaş',
    ru: 'Отменить введённое и загрузить сохранённый процесс',
  },
  'Everyone in your organization, and safe to share outside it.': {
    uz: 'Taşkilotdagi barça xodimlar. Taşqariga ulaşiş ham mumkin.',
    ru: 'Все сотрудники организации. Можно показывать и за её пределами.',
  },
  'You, owners and administrators.': {
    uz: 'Siz, taşkilot egalari va administratorlar.',
    ru: 'Вы, владельцы и администраторы организации.',
  },
  'Only you. It cannot include assistant steps or actions outside Ensemus.': {
    uz: 'Faqat siz. Bunday jarayonda yordamçi qadamlari va Ensemus’dan taşqaridagi amallar bólmaydi.',
    ru: 'Только вы. В таком процессе не может быть шагов ассистента и действий за пределами Ensemus.',
  },
  'Workflow name': { uz: 'Jarayon nomi', ru: 'Название процесса' },
  'What the process is, such as “Approve a new supplier”.': {
    uz: 'Bu qanday jarayon ekani, masalan: “Yangi ta’minotçini tasdiqlaş”.',
    ru: 'Что это за процесс, например «Согласование нового поставщика».',
  },
  'This covers the workflow and the names of its steps.': {
    uz: 'Bu jarayonning óziga va qadamlari nomiga tegişli.',
    ru: 'Это относится к процессу и названиям его шагов.',
  },
  'Saving the definition': { uz: 'Jarayon saqlanmoqda', ru: 'Процесс сохраняется' },
  'Creating the draft': { uz: 'Qoralama yaratilmoqda', ru: 'Черновик создаётся' },
  'Save workflow details': {
    uz: 'Jarayon ma’lumotlarini saqlaş',
    ru: 'Сохранить данные процесса',
  },
  'Create workflow draft': { uz: 'Jarayon qoralamasini yaratiş', ru: 'Создать черновик процесса' },
  'Saving a change closes any open review. Published versions stay as they are.': {
    uz: 'Ózgariş saqlansa, oçiq tekşiruv yopiladi. E’lon qilingan versiyalar ózgarmaydi.',
    ru: 'При сохранении изменений открытая проверка закрывается. Опубликованные версии не меняются.',
  },
  'You become its responsible person. Start and Finish are added for you; you add the steps in between next. Nothing runs yet.':
    {
      uz: 'Siz jarayonning mas’uli bólasiz. Boşlaniş va yakun qadamlari ózi qóşiladi, oradagi qadamlarni keyin siz qóşasiz. Hozirça heç narsa işga tuşmaydi.',
      ru: 'Вы станете ответственным за процесс. Начало и завершение добавятся сами, а шаги между ними вы добавите дальше. Пока ничего не запускается.',
    },
  'Point name': { uz: 'Qadam nomi', ru: 'Название шага' },
  'What happens here?': { uz: 'Bu qadamda nima bóladi?', ru: 'Что происходит на этом шаге?' },
  'Saved point type is unavailable here — value retained': {
    uz: 'Saqlangan qadam turi bu yerda yóq, lekin ózgarişsiz qoldirildi',
    ru: 'Сохранённый тип шага здесь недоступен, он оставлен как есть',
  },
  'Start and Finish mark the beginning and the end. Every other point is work for a person, a task for an assistant, an approval, a proposed action or a check. You can save a draft that is not finished yet; only a complete one can be rehearsed.':
    {
      uz: 'Boşlaniş va yakun qadamlari jarayonning boşi va oxirini bildiradi. Qolgan har bir qadam — xodim yoki yordamçi uçun vazifa, tasdiqlaş, taşqi tizimdagi amal yoki tekşiruv. Tugallanmagan qoralamani ham saqlaş mumkin, lekin faqat tóliq tayyor jarayonni sinab kórsa bóladi.',
      ru: 'Начало и завершение процесса отмечаются отдельными шагами. Каждый другой шаг — это задача для сотрудника или ассистента, согласование, действие во внешней системе или проверка. Можно сохранить и незаконченный черновик, но пробный запуск доступен только для готового процесса.',
    },
  'Settings for this kind of point': {
    uz: 'Şu turdagi qadam sozlamalari',
    ru: 'Настройки для этого типа шага',
  },
  'Fill in the setting that matches the kind you chose above. The others are ignored.': {
    uz: 'Yuqorida tanlangan turga mos sozlamani tóldiring. Qolganlari hisobga olinmaydi.',
    ru: 'Заполните настройку для выбранного выше типа. Остальные не учитываются.',
  },
  'For an assistant point: published assistant': {
    uz: 'Yordamçi qadami uçun: qaysi yordamçi',
    ru: 'Для шага ассистента: какой ассистент',
  },
  'Choose a currently offered published assistant': {
    uz: 'E’lon qilingan yordamçini tanlang',
    ru: 'Выберите опубликованного ассистента',
  },
  'Saved assistant is not currently offered — choose another to change it': {
    uz: 'Saqlangan yordamçidan hozir foydalanib bólmaydi. Almaştiriş uçun boşqasini tanlang',
    ru: 'Сохранённый ассистент сейчас недоступен. Выберите другого, чтобы заменить его',
  },
  '{name} · Offered version {version}': {
    uz: '{name} · {version}-versiya',
    ru: '{name} · Версия {version}',
  },
  'The list of published assistants cannot be read right now. Try again later.': {
    uz: 'E’lon qilingan yordamçilar róyxatini hozir oçib bólmayapti. Keyinroq urinib kóring.',
    ru: 'Сейчас не удаётся открыть список опубликованных ассистентов. Попробуйте позже.',
  },
  'When this step starts, it uses the published version of the assistant at that moment. Editing starts nothing.':
    {
      uz: 'Qadam boşlanganda yordamçining óşa paytdagi e’lon qilingan versiyasi işlaydi. Tahrirlaş heç narsani işga tuşirmaydi.',
      ru: 'Когда шаг начнётся, сработает версия ассистента, опубликованная на тот момент. Редактирование ничего не запускает.',
    },
  'No published assistant is offered yet. Publish one first, or make this work for a person.': {
    uz: 'Hali e’lon qilingan yordamçi yóq. Avval yordamçini e’lon qiling yoki bu vazifani xodimga bering.',
    ru: 'Опубликованных ассистентов пока нет. Сначала опубликуйте ассистента или поручите этот шаг сотруднику.',
  },
  'For an outside-action point: action to propose': {
    uz: 'Taşqi tizimdagi amal uçun: qaysi amal taklif qilinadi',
    ru: 'Для действия во внешней системе: что предложить',
  },
  'Choose an available outside action': {
    uz: 'Taşqi tizimdagi amalni tanlang',
    ru: 'Выберите действие во внешней системе',
  },
  'Saved outside action is not available — choose another to change it': {
    uz: 'Saqlangan amaldan hozir foydalanib bólmaydi. Almaştiriş uçun boşqasini tanlang',
    ru: 'Сохранённое действие недоступно. Выберите другое, чтобы заменить его',
  },
  'The list of outside actions cannot be read right now.': {
    uz: 'Taşqi tizimlardagi amallar róyxatini hozir oçib bólmayapti.',
    ru: 'Сейчас не удаётся открыть список действий во внешних системах.',
  },
  'Every path to this point has to pass an approval first. When it runs, a person still approves the exact action, and it needs a working connection. Editing sends nothing.':
    {
      uz: 'Bu qadamga olib boradigan har bir yólda avval tasdiqlaş qadami bólişi kerak. Jarayon şu qadamga yetganda aynan şu amalni xodim alohida tasdiqlaydi. Işlab turgan ulaniş ham kerak. Tahrirlaş paytida heç narsa yuborilmaydi.',
      ru: 'На каждом пути к этому шагу сначала должно быть согласование. Когда дойдёт очередь, сотрудник отдельно согласует само действие, и для него нужно работающее подключение. При редактировании ничего не отправляется.',
    },
  'For an approval point: who may decide?': {
    uz: 'Tasdiqlaş qadami uçun: kim qaror qiladi?',
    ru: 'Для согласования: кто принимает решение?',
  },
  'Saved approval rule is unavailable here — value retained': {
    uz: 'Saqlangan tasdiqlaş qoidasi bu yerda yóq, lekin ózgarişsiz qoldirildi',
    ru: 'Сохранённое правило согласования здесь недоступно, оно оставлено как есть',
  },
  'Choose how an eligible person is found': {
    uz: 'Tasdiqlovçi qanday topilişini tanlang',
    ru: 'Выберите, как определяется согласующий',
  },
  'The approver has to be able to read the work and cannot be the person asking. This chooses how the approver is found; it does not assign anyone. A manager is set on each person’s page. If the person who starts the run has none, the step waits until one is set.':
    {
      uz: 'Tasdiqlovçi vazifani kóra olişi kerak va sórov yuborgan xodimning ózi bóla olmaydi. Bu yerda tasdiqlovçi qanday topilişi tanlanadi, aniq xodim tayinlanmaydi. Rahbar har bir xodimning sahifasida kórsatiladi. Jarayonni işga tuşirgan xodimning rahbari bólmasa, u belgilanmaguniça qadam kutib turadi.',
      ru: 'Согласующий должен иметь доступ к задаче и не может быть тем, кто отправил запрос. Здесь выбирается, как его определить, а не конкретный человек. Руководитель указывается на странице каждого сотрудника. Если у того, кто запустил процесс, руководителя нет, шаг будет ждать, пока его не укажут.',
    },
  'For an evidence point: what must exist?': {
    uz: 'Tekşiruv qadami uçun: nima bólişi şart?',
    ru: 'Для проверки: что должно быть в наличии?',
  },
  'Saved evidence rule is unavailable here — value retained': {
    uz: 'Saqlangan tekşiruv qoidasi bu yerda yóq, lekin ózgarişsiz qoldirildi',
    ru: 'Сохранённое правило проверки здесь недоступно, оно оставлено как есть',
  },
  'Choose required evidence': {
    uz: 'Kerakli tasdiqlovçi ma’lumotni tanlang',
    ru: 'Выберите нужное подтверждение',
  },
  'What comes before and after': {
    uz: 'Oldingi va keyingi qadamlar',
    ru: 'Предыдущие и следующие шаги',
  },
  'Every point ticked under “before” has to finish first. If you tick several points under “after”, they all carry on at the same time; there is no either-or routing. Save one point at a time.':
    {
      uz: '“Oldin” róyxatida belgilangan barça qadamlar avval tugaşi kerak. “Keyin” róyxatida bir neçta qadam belgilansa, ularning hammasi bir vaqtda boşlanadi: jarayon ulardan birini tanlamaydi. Qadamlarni bittadan saqlang.',
      ru: 'Все шаги, отмеченные в списке «До», должны завершиться раньше. Если в списке «После» отметить несколько шагов, они начнутся все одновременно: выбрать только один из них процесс не может. Сохраняйте по одному шагу.',
    },
  'Before this point (all must finish)': {
    uz: 'Oldin (hammasi tugaşi kerak)',
    ru: 'До этого шага (все должны завершиться)',
  },
  'There are no other points yet.': {
    uz: 'Hozirça boşqa qadam yóq.',
    ru: 'Других шагов пока нет.',
  },
  'After this point (each one carries on)': {
    uz: 'Keyin (har biri boşlanadi)',
    ru: 'После этого шага (начнётся каждый)',
  },
  'Put it in between: replace the direct links between those points. Untick to add it as an extra path alongside them.':
    {
      uz: 'Şu qadamlar orasiga qóyiş: ular orasidagi tóǵridan-tóǵri ótişlar órniga şu qadam turadi. Belgini olsangiz, qadam ularning yonida qóşimça yól bólib qóşiladi.',
      ru: 'Вставить между этими шагами вместо прямых переходов между ними. Снимите отметку, чтобы добавить шаг как ещё один, параллельный путь.',
    },
  'Saving this point': { uz: 'Qadam saqlanmoqda', ru: 'Шаг сохраняется' },
  'Adding this point': { uz: 'Qadam qóşilmoqda', ru: 'Шаг добавляется' },
  'Save this point': { uz: 'Qadamni saqlaş', ru: 'Сохранить шаг' },
  'Add this point': { uz: 'Qadamni qóşiş', ru: 'Добавить шаг' },
  'Unrecognized point type': { uz: 'Noma’lum qadam turi', ru: 'Неизвестный тип шага' },
  'An endpoint needs review': {
    uz: 'Qadam kórsatilmagan, tekşiring',
    ru: 'Шаг не указан, проверьте',
  },
  'A duplicated point identity': {
    uz: 'Içki kodi takrorlangan qadam',
    ru: 'Шаг с повторяющимся внутренним кодом',
  },
  'A missing point': { uz: 'Mavjud bólmagan qadam', ru: 'Шаг, которого нет' },
  'Review duplicated identity': {
    uz: 'Takroriy qadamni tekşiring',
    ru: 'Проверьте дубликат шага',
  },
  'Review looping connections': { uz: 'Orqaga ótişni tekşiring', ru: 'Проверьте переход назад' },
  'Review point type': { uz: 'Qadam turini tekşiring', ru: 'Проверьте тип шага' },
  'Review missing connections': {
    uz: 'Uzilgan ótişni tekşiring',
    ru: 'Проверьте неполный переход',
  },
  'Review saved settings': { uz: 'Sozlamalarni tekşiring', ru: 'Проверьте настройки' },
  'Waits for all earlier points': {
    uz: 'Oldingi qadamlarni kutadi',
    ru: 'Ждёт все предыдущие шаги',
  },
  'Continues along every path': {
    uz: 'Barça yóldan davom etadi',
    ru: 'Продолжается по всем путям',
  },
  'Go to its edit form': { uz: 'Qadamni tahrirlaş', ru: 'Изменить шаг' },
  'Workflow map': { uz: 'Jarayon sxemasi', ru: 'Схема процесса' },
  'Browse as a point list': { uz: 'Qadamlar róyxatini kóriş', ru: 'Смотреть списком' },
  'Version {version}. Arrows show the order. Where a path splits, every branch carries on; where paths meet, the next point waits for all of them.':
    {
      uz: '{version}-versiya. Tartib strelkalar bilan kórsatilgan. Yól ajralsa, iş barça tarmoqda davom etadi. Yóllar birlaşsa, keyingi qadam ularning hammasi tugaşini kutadi.',
      ru: 'Версия {version}. Порядок показан стрелками. Если путь разветвляется, работа идёт по всем веткам. Если пути сходятся, следующий шаг ждёт завершения каждого.',
    },
  'This archived workflow can only be read.': {
    uz: 'Jarayon arxivda, uni faqat kóriş mumkin.',
    ru: 'Процесс в архиве, его можно только смотреть.',
  },
  'Choose a point to edit it.': {
    uz: 'Tahrirlaş uçun qadamni tanlang.',
    ru: 'Выберите шаг, чтобы изменить его.',
  },
  'Some points or links need your attention. They stay visible here, marked with a dashed outline, until you correct them.':
    {
      uz: 'Ba’zi qadam yoki ótişlarni tekşiriş kerak. Tuzatmaguningizça, ular sxemada uzuq çiziq bilan ajratib kórsatiladi.',
      ru: 'Некоторые шаги или переходы требуют внимания. Пока вы их не исправите, они видны на схеме с пунктирной рамкой.',
    },
  'Scrollable workflow map': {
    uz: 'Jarayon sxemasi, surib kóriş mumkin',
    ru: 'Схема процесса, можно прокручивать',
  },
  'Saved workflow connections': {
    uz: 'Jarayon qadamlari va ular orasidagi ótişlar',
    ru: 'Шаги процесса и переходы между ними',
  },
  '{from} to {to} — loop needs review': {
    uz: '{from} → {to}. Orqaga qaytiş bor, tekşiring',
    ru: '{from} → {to}. Возврат назад, проверьте',
  },
  '{from} to {to}': { uz: '{from} → {to}', ru: '{from} → {to}' },
  'Saved point': { uz: 'Saqlangan qadam', ru: 'Сохранённый шаг' },
  'Point {number}': { uz: '{number}-qadam', ru: 'Шаг {number}' },
  'Edit {step}': { uz: 'Tahrirlaş: {step}', ru: 'Изменить: {step}' },
  'Connection legend': { uz: 'Şartli belgilar', ru: 'Условные обозначения' },
  'Saved direction →': { uz: 'Ótiş yónalişi →', ru: 'Направление перехода →' },
  'Loop to correct': {
    uz: 'Orqaga qaytiş, tuzatiş kerak',
    ru: 'Возврат назад, нужно исправить',
  },
  'This workflow is too large to draw. Every point and link is listed below.': {
    uz: 'Jarayon juda katta, uni sxemada kórsatib bólmaydi. Barça qadam va ótişlar quyida róyxat qilib berilgan.',
    ru: 'Процесс слишком большой для схемы. Все шаги и переходы перечислены ниже.',
  },
  'There is nothing to draw yet. Add points and they appear here.': {
    uz: 'Sxema hozirça bóş. Qadam qóşsangiz, şu yerda kórinadi.',
    ru: 'Схема пока пуста. Добавьте шаги, и они появятся здесь.',
  },
  'All points and connections ({points} points, {connections} connections)': {
    uz: 'Barça qadamlar va ótişlar ({points} ta qadam, {connections} ta ótiş)',
    ru: 'Все шаги и переходы (шагов: {points}, переходов: {connections})',
  },
  'Workflow map point list': { uz: 'Sxemadagi qadamlar róyxati', ru: 'Список шагов схемы' },
  'Before it (all must finish)': {
    uz: 'Oldin (hammasi tugaşi kerak)',
    ru: 'До него (все должны завершиться)',
  },
  'After it (each carries on)': {
    uz: 'Keyin (har biri boşlanadi)',
    ru: 'После него (начнётся каждый)',
  },
  'Review this saved point’s settings.': {
    uz: 'Bu qadam sozlamalarini tekşiring.',
    ru: 'Проверьте настройки этого шага.',
  },
  'Identity: {identity}': { uz: 'Içki kod: {identity}', ru: 'Внутренний код: {identity}' },
  'Not recorded': { uz: 'Kórsatilmagan', ru: 'Не указано' },
  'Type: {type}': { uz: 'Turi: {type}', ru: 'Тип: {type}' },
  'Every saved workflow connection': {
    uz: 'Jarayondagi barça ótişlar',
    ru: 'Все переходы процесса',
  },
  'Two points share an identity, so it is unclear which one this link means. Sort out that group first.':
    {
      uz: 'Ikki qadamning içki kodi bir xil, şuning uçun ótiş qaysi biriga tegişli ekani noma’lum. Avval şu qadamlarni tartibga keltiring.',
      ru: 'У двух шагов одинаковый внутренний код, поэтому непонятно, к какому из них относится переход. Сначала разберитесь с этими шагами.',
    },
  'One end of this link is missing. It has not been moved to another point.': {
    uz: 'Bu ótişning bir tomonidagi qadam yóq. Ótiş boşqa qadamga kóçirilmagan.',
    ru: 'С одной стороны этого перехода нет шага. К другому шагу переход не перенесён.',
  },
  'This link loops back. Remove the loop before rehearsing.': {
    uz: 'Bu ótiş jarayonni orqaga qaytaradi. Sinab kórişdan oldin uni olib taşlang.',
    ru: 'Этот переход возвращает процесс назад. Уберите возврат до пробного запуска.',
  },
  'This link is saved twice.': {
    uz: 'Bu ótiş ikki marta saqlangan.',
    ru: 'Этот переход сохранён дважды.',
  },
  'From: {step}': { uz: 'Qaysi qadamdan: {step}', ru: 'От шага: {step}' },
  'To: {step}': { uz: 'Qaysi qadamga: {step}', ru: 'К шагу: {step}' },
  'Save the workflow again before you rehearse it.': {
    uz: 'Sinab kórişdan oldin jarayonni qayta saqlang.',
    ru: 'Перед пробным запуском сохраните процесс ещё раз.',
  },
  'Fix these before you rehearse it:': {
    uz: 'Sinab kórişdan oldin quyidagilarni tuzating:',
    ru: 'Перед пробным запуском исправьте:',
  },
  'Workflow compilation issues': {
    uz: 'Jarayonda tuzatiş kerak bólgan joylar',
    ru: 'Что нужно исправить в процессе',
  },
  'The steps and their links pass every check. Rehearse it next, then ask for a review.': {
    uz: 'Qadamlar va ótişlar barça tekşiruvdan ótdi. Endi jarayonni sinab kóring, keyin tekşiruv sórang.',
    ru: 'Шаги и переходы прошли все проверки. Теперь сделайте пробный запуск, а затем запросите проверку у коллеги.',
  },
  'Saved workflow points': { uz: 'Jarayon qadamlari', ru: 'Шаги процесса' },
  'Then {steps}, at the same time': {
    uz: 'Keyin bir vaqtda boşlanadi: {steps}',
    ru: 'Затем одновременно: {steps}',
  },
  'Assistant: the chosen assistant is no longer offered. Choose a published one before moving on.':
    {
      uz: 'Yordamçi: tanlangan yordamçidan endi foydalanib bólmaydi. Davom etişdan oldin e’lon qilingan boşqa yordamçini tanlang.',
      ru: 'Ассистент: выбранный ассистент больше недоступен. Прежде чем продолжить, выберите опубликованного.',
    },
  'Assistant: {name}': { uz: 'Yordamçi: {name}', ru: 'Ассистент: {name}' },
  'Action: the chosen action is no longer available.': {
    uz: 'Amal: tanlangan amaldan endi foydalanib bólmaydi.',
    ru: 'Действие: выбранное действие больше недоступно.',
  },
  'Action: {name}': { uz: 'Amal: {name}', ru: 'Действие: {name}' },
  'When it runs, it needs a working connection and a person’s approval.': {
    uz: 'Uni bajariş uçun işlab turgan ulaniş va xodim tasdiǵi kerak bóladi.',
    ru: 'Для выполнения понадобятся работающее подключение и согласование сотрудника.',
  },
  'Who decides: {who}': { uz: 'Kim qaror qiladi: {who}', ru: 'Кто принимает решение: {who}' },
  'Who decides: not chosen yet': {
    uz: 'Kim qaror qiladi: hali tanlanmagan',
    ru: 'Кто принимает решение: ещё не выбрано',
  },
  'Done when: {check}': {
    uz: 'Qaçon bajarilgan hisoblanadi: {check}',
    ru: 'Условие выполнения: {check}',
  },
  'Done when: not chosen yet': {
    uz: 'Qaçon bajarilgan hisoblanadi: hali tanlanmagan',
    ru: 'Условие выполнения: ещё не выбрано',
  },
  'Choose a valid workflow filter': { uz: 'Boşqa filtr tanlang', ru: 'Выберите другой фильтр' },
  'This filter link does not work': {
    uz: 'Bu filtr havolasi işlamaydi',
    ru: 'Эта ссылка с фильтром не работает',
  },
  'Show all workflow runs': {
    uz: 'Işga tuşirilgan barça jarayonlarni kórsatiş',
    ru: 'Показать все запущенные процессы',
  },
  'The status or page in the link is not one we recognise, so nothing was filtered.': {
    uz: 'Havoladagi holat yoki sahifa notóǵri, şuning uçun filtr qóllanmadi.',
    ru: 'Статус или страница в ссылке указаны неверно, поэтому фильтр не применён.',
  },
  'Each run is a published workflow doing real work. Follow its steps, the people deciding and anything sent outside Ensemus. You see the runs you have access to.':
    {
      uz: 'Bu yerda e’lon qilingan jarayonlar amalda qanday ketayotgani kórinadi: qadamlar, qaror qiluvçi xodimlar va Ensemus’dan taşqariga yuborilgan narsalar. Siz faqat ózingizga oçiq jarayonlarni kórasiz.',
      ru: 'Здесь видно, как выполняются опубликованные процессы: шаги, сотрудники, которые принимают решения, и всё, что отправлено за пределы Ensemus. Вы видите только доступные вам процессы.',
    },
  'Start workflow': { uz: 'Jarayonni işga tuşiriş', ru: 'Запустить процесс' },
  'All runs': { uz: 'Barça jarayonlar', ru: 'Все процессы' },
  'Workflow history unavailable': {
    uz: 'Jarayon tarixini oçib bólmadi',
    ru: 'История процессов недоступна',
  },
  'Refresh workflow runs': { uz: 'Róyxatni yangilaş', ru: 'Обновить список' },
  'We could not check the saved history of these runs. Ask an administrator to look into it before you carry on.':
    {
      uz: 'Işga tuşirilgan jarayonlarning saqlangan tarixini tekşirib bólmadi. Davom etişdan oldin administratordan buni kórib çiqişni sórang.',
      ru: 'Не удалось проверить сохранённую историю запущенных процессов. Прежде чем продолжить, попросите администратора разобраться.',
    },
  'Readable workflow runs': {
    uz: 'Siz kóra oladigan işga tuşirilgan jarayonlar',
    ru: 'Доступные вам запущенные процессы',
  },
  '{name} · Started {date}': { uz: '{name} · Boşlangan: {date}', ru: '{name} · Начато: {date}' },
  'No runs with this status': {
    uz: 'Bunday holatdagi jarayon yóq',
    ru: 'Процессов с таким статусом нет',
  },
  'No workflow runs yet': {
    uz: 'Hali işga tuşirilgan jarayon yóq',
    ru: 'Запущенных процессов пока нет',
  },
  'Show all runs': { uz: 'Barça jarayonlarni kórsatiş', ru: 'Показать все процессы' },
  'Start a workflow': { uz: 'Jarayonni işga tuşiriş', ru: 'Запустить процесс' },
  'Start a published workflow, or install a ready-made one, and its progress appears here.': {
    uz: 'E’lon qilingan jarayonni işga tuşiring yoki tayyor jarayonni órnating. Uning qanday bajarilayotgani şu yerda kórinadi.',
    ru: 'Запустите опубликованный процесс или установите готовый, и ход его выполнения появится здесь.',
  },
  'When a workflow gives you a step to do, it appears here.': {
    uz: 'Jarayonda sizga qadam topşirilsa, u şu yerda kórinadi.',
    ru: 'Когда в процессе вам достанется шаг, он появится здесь.',
  },
  'Ready-made workflows': { uz: 'Tayyor jarayonlar', ru: 'Готовые процессы' },
  'Build your own workflow': { uz: 'Óz jarayoningizni yaratiş', ru: 'Создать свой процесс' },
  'A workflow is the steps a process goes through: work for people, help from assistants, approvals and the checks that say it is done.':
    {
      uz: 'Jarayon qadamlardan iborat: xodimlar vazifalari, yordamçilar kómagi, tasdiqlaşlar va iş bajarilganini kórsatadigan tekşiruvlar.',
      ru: 'Процесс состоит из шагов: задачи сотрудников, помощь ассистентов, согласования и проверки, которые показывают, что всё выполнено.',
    },
  'Create workflow': { uz: 'Jarayon yaratiş', ru: 'Создать процесс' },
  'Back to current drafts': {
    uz: 'Joriy qoralamalarga qaytiş',
    ru: 'Вернуться к текущим черновикам',
  },
  'Show archived': { uz: 'Arxivni kórsatiş', ru: 'Показать архив' },
  'Nothing archived': { uz: 'Arxiv bóş', ru: 'Архив пуст' },
  'See current drafts': { uz: 'Joriy qoralamalarni kóriş', ru: 'Посмотреть текущие черновики' },
  'A draft you archive is kept here, and you can bring it back at any time.': {
    uz: 'Arxivlangan qoralamalar şu yerda saqlanadi, ularni istalgan vaqtda qaytariş mumkin.',
    ru: 'Здесь хранятся черновики из архива, их можно вернуть в любое время.',
  },
  'Readable workflow drafts': {
    uz: 'Siz kóra oladigan jarayon qoralamalari',
    ru: 'Доступные вам черновики процессов',
  },
  'Version {version} · Updated {date}': {
    uz: '{version}-versiya · Yangilangan: {date}',
    ru: 'Версия {version} · Обновлено: {date}',
  },
  'The 200 most recent drafts you can read are shown. Open one to see whether it is ready to rehearse.':
    {
      uz: 'Siz kóra oladigan oxirgi 200 ta qoralama kórsatilgan. Sinab kórişga tayyorligini biliş uçun qoralamani oçing.',
      ru: 'Показаны последние 200 доступных вам черновиков. Откройте черновик, чтобы узнать, готов ли он к пробному запуску.',
    },
  'No workflow drafts yet': {
    uz: 'Hali jarayon qoralamalari yóq',
    ru: 'Черновиков процессов пока нет',
  },
  'Create your first workflow': { uz: 'Birinçi jarayonni yaratiş', ru: 'Создать первый процесс' },
  'Name the process and choose who can see it. Then add its steps one at a time. Nothing runs while you prepare it.':
    {
      uz: 'Jarayonga nom bering va uni kim kórişini tanlang. Keyin qadamlarni birma-bir qóşing. Tayyorlaş paytida heç narsa işga tuşmaydi.',
      ru: 'Назовите процесс и выберите, кому он виден. Затем добавьте шаги один за другим. Пока вы его готовите, ничего не запускается.',
    },
  'Describe a workflow in your own words': {
    uz: 'Jarayonni óz sózlaringiz bilan tasvirlaş',
    ru: 'Описать процесс своими словами',
  },
  'An email connection': { uz: 'Poçtaga ulaniş', ru: 'Подключение почты' },
  'An accounting connection': {
    uz: 'Buxgalteriya tizimiga ulaniş',
    ru: 'Подключение к бухгалтерской системе',
  },
  'Workflows that come with Ensemus. Read the steps and what each one needs, then install it to start real work with it.':
    {
      uz: 'Ensemus bilan birga keladigan jarayonlar. Qadamlari va nima kerakligi bilan tanişing, keyin amalda foydalaniş uçun órnating.',
      ru: 'Процессы, которые входят в Ensemus. Посмотрите, из каких шагов они состоят и что для них нужно, а затем установите подходящий, чтобы работать с ним.',
    },
  'Installing publishes the workflow for your organization, so it asks you to confirm with your second sign-in step if you have not done so recently. Starting one that is already installed does not.':
    {
      uz: 'Órnatilgan jarayon butun taşkilot uçun e’lon qilinadi. Şuning uçun kirişning ikkinçi bosqiçidan yaqinda ótmagan bólsangiz, undan yana ótiş sóraladi. Órnatib bólingan jarayonni işga tuşirişda bu kerak emas.',
      ru: 'При установке процесс публикуется для всей организации, поэтому нужно пройти второй этап входа, если вы давно этого не делали. Чтобы запустить уже установленный процесс, это не требуется.',
    },
  'No ready-made workflows in this release': {
    uz: 'Bu versiyada tayyor jarayonlar yóq',
    ru: 'В этой версии нет готовых процессов',
  },
  'You can still build a workflow of your own from scratch.': {
    uz: 'Óz jarayoningizni noldan yaratişingiz mumkin.',
    ru: 'Вы можете создать свой процесс с нуля.',
  },
  'Bundled workflow definitions': {
    uz: 'Tayyor jarayonlar róyxati',
    ru: 'Список готовых процессов',
  },
  'What it needs': { uz: 'Nima kerak', ru: 'Что нужно' },
  Available: { uz: 'Mavjud', ru: 'Доступно' },
  'Nothing beyond the people who do its steps.': {
    uz: 'Qadamlarni bajaradigan xodimlardan boşqa heç narsa kerak emas.',
    ru: 'Ничего, кроме сотрудников, которые выполняют шаги.',
  },
  'Each one is checked again when a step uses it.': {
    uz: 'Qadamga kerak bólganda ularning har biri qayta tekşiriladi.',
    ru: 'Каждый пункт проверяется ещё раз, когда он понадобится на одном из шагов.',
  },
  'Version {version} is installed.': {
    uz: '{version}-versiya órnatilgan.',
    ru: 'Установлена версия {version}.',
  },
  'Review {name} before starting': {
    uz: 'Işga tuşirişdan oldin kórib çiqiş: {name}',
    ru: 'Посмотреть перед запуском: {name}',
  },
  'Installing the definition': { uz: 'Jarayon órnatilmoqda', ru: 'Процесс устанавливается' },
  'Install {name}': { uz: 'Órnatiş: {name}', ru: 'Установить: {name}' },
  'Catalog name: {name}': { uz: 'Katalogdagi kodi: {name}', ru: 'Код в каталоге: {name}' },
  'Rehearsal example: {name}': {
    uz: 'Sinov namunasi: {name}',
    ru: 'Пример для пробного запуска: {name}',
  },
  'Need something different?': { uz: 'Boşqa jarayon kerakmi?', ru: 'Нужен другой процесс?' },
  'Choose a published workflow, read its steps and give the work a name. Starting it creates real work for the people involved.':
    {
      uz: 'E’lon qilingan jarayonni tanlang, qadamlari bilan tanişing va vazifaga nom bering. Işga tuşirgaç, jarayondagi xodimlarga haqiqiy vazifalar beriladi.',
      ru: 'Выберите опубликованный процесс, посмотрите его шаги и назовите задачу. После запуска сотрудники, которые заняты в процессе, получат настоящие задачи.',
    },
  'The workflow is installed. Read its steps below and name the work to start it.': {
    uz: 'Jarayon órnatildi. Quyida qadamlari bilan tanişing va işga tuşiriş uçun vazifaga nom bering.',
    ru: 'Процесс установлен. Посмотрите его шаги ниже и назовите задачу, чтобы его запустить.',
  },
  'That workflow is not available to you, so its details are hidden. Choose one of the workflows you can start.':
    {
      uz: 'Bu jarayon sizga oçiq emas, şuning uçun uning ma’lumotlari kórsatilmaydi. Ózingiz işga tuşira oladigan jarayonlardan birini tanlang.',
      ru: 'Этот процесс вам недоступен, поэтому данные о нём скрыты. Выберите один из процессов, которые вы можете запустить.',
    },
  'This version has no steps to run': {
    uz: 'Bu versiyada bajariladigan qadam yóq',
    ru: 'В этой версии нет шагов для выполнения',
  },
  'Go to workflow drafts': { uz: 'Jarayon qoralamalariga ótiş', ru: 'К черновикам процессов' },
  'Add steps to its draft, rehearse it and publish a new version first.': {
    uz: 'Avval qoralamaga qadam qóşing, uni sinab kóring va yangi versiyasini e’lon qiling.',
    ru: 'Сначала добавьте шаги в черновик, сделайте пробный запуск и опубликуйте новую версию.',
  },
  'Choose a definition to review': {
    uz: 'Kórib çiqiş uçun jarayonni tanlaş',
    ru: 'Выбор процесса для просмотра',
  },
  'You will see its steps before anything starts.': {
    uz: 'Işga tuşirişdan oldin uning qadamlarini kórasiz.',
    ru: 'Перед запуском вы увидите его шаги.',
  },
  'Choose a workflow': { uz: 'Jarayonni tanlang', ru: 'Выберите процесс' },
  '{name} · Version {version}': {
    uz: '{name} · {version}-versiya',
    ru: '{name} · Версия {version}',
  },
  'Show its steps': { uz: 'Qadamlarini kórsatiş', ru: 'Показать шаги' },
  'No published workflows yet': {
    uz: 'Hali e’lon qilingan jarayonlar yóq',
    ru: 'Опубликованных процессов пока нет',
  },
  'See ready-made workflows': {
    uz: 'Tayyor jarayonlarni kóriş',
    ru: 'Посмотреть готовые процессы',
  },
  'Install a ready-made workflow, or build, rehearse and publish one of your own.': {
    uz: 'Tayyor jarayonni órnating yoki ózingiznikini yaratib, sinab kóring va e’lon qiling.',
    ru: 'Установите готовый процесс или создайте свой, проверьте его пробным запуском и опубликуйте.',
  },
  'Its steps: {name}': { uz: 'Jarayon qadamlari: {name}', ru: 'Шаги процесса: {name}' },
  'Version {version}. Each step waits for the ones listed with it; steps that do not wait for each other can happen at the same time.':
    {
      uz: '{version}-versiya. Har bir qadam yonida kórsatilgan qadamlar tugaşini kutadi. Bir-birini kutmaydigan qadamlar bir vaqtda bajarilişi mumkin.',
      ru: 'Версия {version}. Каждый шаг ждёт завершения шагов, указанных рядом с ним. Шаги, которые друг друга не ждут, могут идти одновременно.',
    },
  'Definition fingerprint: {fingerprint}': {
    uz: 'Jarayonning nazorat kodi: {fingerprint}',
    ru: 'Контрольный код процесса: {fingerprint}',
  },
  'Definition identifier: {identifier}': {
    uz: 'Jarayon kodi: {identifier}',
    ru: 'Код процесса: {identifier}',
  },
  'Choose another workflow': { uz: 'Boşqa jarayonni tanlaş', ru: 'Выбрать другой процесс' },
  'Workflow progress': { uz: 'Jarayonning borişi', ru: 'Ход процесса' },
  'Refresh workflow status': { uz: 'Jarayon holatini yangilaş', ru: 'Обновить статус процесса' },
  'We could not verify this workflow’s saved history. Ask an administrator to review it before continuing.':
    {
      uz: 'Bu jarayonning saqlangan tarixini tekşirib bólmadi. Davom etişdan oldin administratordan uni kórib çiqişni sórang.',
      ru: 'Не удалось проверить сохранённую историю этого процесса. Прежде чем продолжить, попросите администратора разобраться.',
    },
  'Open workflow work': {
    uz: 'Jarayonning asosiy vazifasini oçiş',
    ru: 'Открыть основную задачу процесса',
  },
  'The email was saved and is waiting for approval. Open the step’s outside action to follow its approval and delivery.':
    {
      uz: 'Xat saqlandi va tasdiqlanişini kutmoqda. Tasdiqlangani va yetib borganini kuzatiş uçun şu qadamning taşqi tizimdagi amalini oçing.',
      ru: 'Письмо сохранено и ожидает согласования. Чтобы следить за согласованием и доставкой, откройте действие во внешней системе, связанное с этим шагом.',
    },
  'Your stop request is recorded. Refresh to see when the workflow has stopped; an action already under way outside Ensemus may still need checking.':
    {
      uz: 'Tóxtatiş sórovingiz qabul qilindi. Jarayon tóxtaganini biliş uçun sahifani yangilang. Ensemus’dan taşqarida boşlangan amal natijasini tekşiriş kerak bólişi mumkin.',
      ru: 'Запрос на остановку принят. Обновите страницу, чтобы узнать, остановился ли процесс. Если за пределами Ensemus действие уже началось, его результат, возможно, придётся проверить.',
    },
  'Stop further steps': { uz: 'Keyingi qadamlarni tóxtatiş', ru: 'Остановить следующие шаги' },
  'No new step will start. Something already under way outside Ensemus is not called back, and an unclear delivery is never marked as failed.':
    {
      uz: 'Yangi qadam boşlanmaydi. Ensemus’dan taşqarida boşlangan amal qaytarib olinmaydi. Yetib borgani noaniq xat “Bajarilmadi” deb belgilanmaydi.',
      ru: 'Новые шаги не начнутся. То, что уже началось за пределами Ensemus, не отзывается, а отправка с неизвестным результатом не отмечается как невыполненная.',
    },
  'I want to stop further steps and review any action already in progress.': {
    uz: 'Keyingi qadamlarni tóxtataman va boşlangan amallarni tekşiraman.',
    ru: 'Остановить следующие шаги. Действия, которые уже начались, я проверю.',
  },
  'Recording the stop request': { uz: 'Sórov yuborilmoqda', ru: 'Запрос отправляется' },
  'Request stop': { uz: 'Jarayonni tóxtatiş', ru: 'Остановить процесс' },
  'Run identifier: {identifier}': {
    uz: 'Işga tuşiriş kodi: {identifier}',
    ru: 'Код запуска: {identifier}',
  },
  'Workflow version identifier: {identifier}': {
    uz: 'Jarayon versiyasi kodi: {identifier}',
    ru: 'Код версии процесса: {identifier}',
  },
  'Record version: {version}': { uz: 'Yozuv versiyasi: {version}', ru: 'Версия записи: {version}' },
  'Describe a workflow': { uz: 'Jarayonni tasvirlaş', ru: 'Описание процесса' },
  'Say how the process goes in your own words. An assistant writes the steps as a draft file, and you choose whether to make it a workflow draft.':
    {
      uz: 'Jarayon qanday borişini óz sózlaringiz bilan yozing. Yordamçi qadamlarni qoralama faylga yozadi. Undan jarayon qoralamasi yaratiş yoki yaratmaslikni ózingiz hal qilasiz.',
      ru: 'Опишите своими словами, как проходит процесс. Ассистент запишет шаги в файл-черновик, а вы решите, делать ли из него черновик процесса.',
    },
  'The process': { uz: 'Jarayon', ru: 'Процесс' },
  'You can build workflows by hand, but you cannot start assistants, so this needs someone who can.':
    {
      uz: 'Siz jarayonni qólda yarata olasiz, lekin yordamçini işga tuşirişga ruxsatingiz yóq. Buni ruxsati bor xodimdan sórang.',
      ru: 'Вы можете создавать процессы вручную, но не можете запускать ассистентов. Попросите того, у кого есть такое право.',
    },
  'No assistant has been published yet. Someone who manages assistants has to publish one that can save draft files first.':
    {
      uz: 'Hali birorta yordamçi e’lon qilinmagan. Avval yordamçilarni boşqaradigan xodim qoralama fayl saqlay oladigan yordamçini e’lon qilişi kerak.',
      ru: 'Ни один ассистент пока не опубликован. Сначала тот, кто управляет ассистентами, должен опубликовать ассистента, который умеет сохранять файлы-черновики.',
    },
  'How the process goes': { uz: 'Jarayon qanday boradi', ru: 'Как проходит процесс' },
  'For example: a client sends a brief, we draft a quote, the account lead approves it, and the signed quote is attached before we start.':
    {
      uz: 'Masalan: mijoz buyurtma tavsifini yuboradi, biz narx taklifini tayyorlaymiz, mijoz uçun mas’ul menejer uni tasdiqlaydi, iş boşlanişidan oldin imzolangan taklif biriktiriladi.',
      ru: 'Например: клиент присылает описание заказа, мы готовим коммерческое предложение, его согласует менеджер клиента, а до начала работ прикрепляется подписанное предложение.',
    },
  '{name} (version {version})': {
    uz: '{name} ({version}-versiya)',
    ru: '{name} (версия {version})',
  },
  'This makes a piece of work holding your description and starts the assistant on it, with the same limits and approvals as any run. It drafts steps for people, approvals and checks only. Nothing becomes a workflow until you choose to use the draft, and it is then reviewed and published like any other.':
    {
      uz: 'Yozganlaringiz bilan vazifa oçiladi va yordamçi uning ustida iş boşlaydi. Odatdagi çegaralar va tasdiqlaş qoidalari amal qiladi. Yordamçi faqat xodimlar vazifalari, tasdiqlaşlar va tekşiruvlarni taklif qiladi. Siz qoralamadan foydalanişni tanlamaguningizça jarayon yaratilmaydi. Keyin u boşqalari kabi tekşiriladi va e’lon qilinadi.',
      ru: 'Будет создана задача с вашим описанием, и ассистент начнёт над ней работать с обычными ограничениями и согласованиями. Он предлагает только задачи для сотрудников, согласования и проверки. Процесс появится, только если вы решите использовать черновик, а затем его проверят и опубликуют как любой другой.',
    },
  'Ask for a draft': { uz: 'Qoralama sóraş', ru: 'Запросить черновик' },
  'Create a workflow': { uz: 'Yangi jarayon', ru: 'Новый процесс' },
  'Start with a name and who can see it. Next you add the steps: work for people, approvals and checks.':
    {
      uz: 'Avval jarayonga nom bering va uni kim kórişini tanlang. Keyin qadamlarni qóşasiz: xodimlar vazifalari, tasdiqlaşlar va tekşiruvlar.',
      ru: 'Сначала укажите название и выберите, кому виден процесс. Затем вы добавите шаги: задачи для сотрудников, согласования и проверки.',
    },
  'Workflow definition': { uz: 'Jarayon tavsifi', ru: 'Описание процесса' },
  'Check the steps, rehearse the workflow with made-up examples, then ask a colleague to review it. Nothing here starts real work.':
    {
      uz: 'Qadamlarni tekşiring, jarayonni óylab topilgan misollarda sinab kóring, keyin hamkasbingizdan tekşirib berişni sórang. Bu yerda heç qanday haqiqiy iş boşlanmaydi.',
      ru: 'Проверьте шаги, сделайте пробный запуск на вымышленных примерах, а затем попросите коллегу проверить процесс. Настоящая работа отсюда не начинается.',
    },
  Steps: { uz: 'Qadamlar', ru: 'Шаги' },
  'Something it relies on has changed since it was saved. Save it again before you rehearse it.': {
    uz: 'Jarayon saqlangandan keyin unda işlatiladigan narsalardan biri ózgargan. Sinab kórişdan oldin uni qayta saqlang.',
    ru: 'После сохранения изменилось что-то, от чего зависит этот процесс. Перед пробным запуском сохраните его ещё раз.',
  },
  'An assistant or outside action in this workflow is no longer offered. It stays selected so you can see it; choose one that is available before moving on.':
    {
      uz: 'Jarayondagi yordamçi yoki taşqi tizimdagi amaldan endi foydalanib bólmaydi. Nima tanlangani kórinib turişi uçun u óz holiça qoldirildi. Davom etişdan oldin boşqasini tanlang.',
      ru: 'Ассистент или действие во внешней системе, выбранные в процессе, больше недоступны. Они оставлены, чтобы вы видели, что было выбрано. Прежде чем продолжить, выберите доступный вариант.',
    },
  'One approval goes to the manager of whoever starts the run. Managers are set on each person’s page. If the person starting it has none, that step waits until one is set.':
    {
      uz: 'Tasdiqlaşlardan biri jarayonni işga tuşirgan xodimning rahbariga yuboriladi. Rahbar har bir xodimning sahifasida kórsatiladi. Agar rahbar kórsatilmagan bólsa, u belgilanmaguniça qadam kutib turadi.',
      ru: 'Одно из согласований приходит руководителю того, кто запустил процесс. Руководитель указывается на странице каждого сотрудника. Если он не указан, шаг будет ждать, пока его не укажут.',
    },
  'The list of assistants cannot be read right now. Workflows with only people in them can still be prepared.':
    {
      uz: 'Yordamçilar róyxatini hozir oçib bólmayapti. Faqat xodimlar qatnaşadigan jarayonlarni tayyorlaş mumkin.',
      ru: 'Сейчас не удаётся открыть список ассистентов. Процессы, в которых заняты только сотрудники, готовить можно.',
    },
  'The list of outside actions cannot be read right now, so none counts as ready.': {
    uz: 'Taşqi tizimlardagi amallar róyxatini hozir oçib bólmayapti, şuning uçun ularning heç biri tayyor hisoblanmaydi.',
    ru: 'Сейчас не удаётся открыть список действий во внешних системах, поэтому ни одно из них не считается готовым.',
  },
  'Rehearse it': { uz: 'Sinab kóriş', ru: 'Пробный запуск' },
  'A rehearsal walks through the saved steps with made-up facts. No AI model is called, nothing is sent and nothing outside Ensemus changes. It does not check that real connections are set up.':
    {
      uz: 'Sinovda saqlangan qadamlar óylab topilgan ma’lumotlar bilan birma-bir ótiladi. AI modeli işlatilmaydi, heç narsa yuborilmaydi va Ensemus’dan taşqarida heç narsa ózgarmaydi. Sinov haqiqiy ulanişlar sozlangan-sozlanmaganini tekşirmaydi.',
      ru: 'При пробном запуске сохранённые шаги проходятся на вымышленных данных. Модель ИИ не используется, ничего не отправляется и за пределами Ensemus ничего не меняется. Настроены ли реальные подключения, пробный запуск не проверяет.',
    },
  'Requesting the fixed rehearsal': { uz: 'Sinov boşlanmoqda', ru: 'Пробный запуск начинается' },
  'Run the workflow rehearsal': { uz: 'Jarayonni sinab kóriş', ru: 'Начать пробный запуск' },
  'Once the steps pass every check and the responsible person is active, you can rehearse it here.':
    {
      uz: 'Qadamlar barça tekşiruvdan ótgaç va mas’ul xodim faol bólsa, jarayonni şu yerda sinab kóriş mumkin.',
      ru: 'Когда шаги пройдут все проверки и ответственный будет активен, здесь можно будет сделать пробный запуск.',
    },
  'Recent workflow rehearsals': { uz: 'Oxirgi sinovlar', ru: 'Последние пробные запуски' },
  'Rehearsal · {date}': { uz: 'Sinov · {date}', ru: 'Пробный запуск · {date}' },
  'This version': { uz: 'Şu versiya', ru: 'Эта версия' },
  'An earlier version': { uz: 'Oldingi versiya', ru: 'Более ранняя версия' },
  'No rehearsals yet.': { uz: 'Hali sinab kórilmagan.', ru: 'Пробных запусков пока не было.' },
  'Refresh rehearsal status': {
    uz: 'Sinov holatini yangilaş',
    ru: 'Обновить статус пробного запуска',
  },
  'Ask for a review': { uz: 'Tekşiruv sóraş', ru: 'Запросить проверку' },
  'The reviewer sees exactly this version. Approving and publishing are separate steps, and neither starts the workflow.':
    {
      uz: 'Tekşiruvçi aynan şu versiyani kóradi. Tasdiqlaş va e’lon qiliş alohida bajariladi, ularning heç biri jarayonni işga tuşirmaydi.',
      ru: 'Проверяющий увидит именно эту версию. Согласование и публикация выполняются отдельно, и ни то, ни другое не запускает процесс.',
    },
  'Because of who can see it, or because it uses assistants or outside actions, someone other than you has to review it. They need to be able to read this draft.':
    {
      uz: 'Bu jarayonni kóriş çeklangan yoki unda yordamçilar yoki taşqi tizimdagi amallar bor. Şuning uçun uni siz emas, boşqa xodim tekşirişi kerak. U bu qoralamani kóra olişi kerak.',
      ru: 'Доступ к процессу ограничен, или в нём есть ассистенты либо действия во внешних системах, поэтому его должен проверить кто-то другой, а не вы. У этого сотрудника должен быть доступ к черновику.',
    },
  'A review is already open. {link} to read or close it before asking again.': {
    uz: 'Tekşiruv allaqaçon boşlangan. Yangisini sóraşdan oldin uni kóring yoki yoping: {link}.',
    ru: 'Проверка уже открыта. Прежде чем запрашивать новую, посмотрите или закройте текущую: {link}.',
  },
  'Open that review': { uz: 'tekşiruvni oçiş', ru: 'открыть проверку' },
  'Passed rehearsal to show the reviewer': {
    uz: 'Tekşiruvçiga kórsatiladigan muvaffaqiyatli sinov',
    ru: 'Успешный пробный запуск для проверяющего',
  },
  '{date} · Passed': { uz: '{date} · Muvaffaqiyatli', ru: '{date} · Успешно' },
  'Named reviewer': { uz: 'Tekşiruvçi', ru: 'Проверяющий' },
  'To change the reviewer later, cancel the review and ask again.': {
    uz: 'Tekşiruvçini keyin almaştiriş uçun tekşiruvni bekor qilib, qaytadan sórang.',
    ru: 'Чтобы потом сменить проверяющего, отмените проверку и запросите её заново.',
  },
  '{name} (you, standard reviews only)': {
    uz: '{name} (siz, faqat oddiy tekşiruvlar uçun)',
    ru: '{name} (вы, только для обычных проверок)',
  },
  'Requesting human review': { uz: 'Tekşiruv sóralmoqda', ru: 'Проверка запрашивается' },
  'Request review of this workflow': {
    uz: 'Jarayonni tekşiruvga yuboriş',
    ru: 'Отправить процесс на проверку',
  },
  'Run a rehearsal of this version first. Once it passes, you can ask for a review.': {
    uz: 'Avval şu versiyani sinab kóring. Sinov muvaffaqiyatli ótgaç, tekşiruv sóraş mumkin bóladi.',
    ru: 'Сначала сделайте пробный запуск этой версии. Если он пройдёт успешно, можно будет запросить проверку.',
  },
  'Nobody else who can review it is able to read this draft yet. Keep it private until someone can.':
    {
      uz: 'Bu jarayonni tekşira oladigan boşqa xodimlarning heç biri qoralamani hali kóra olmaydi. Şunday xodim topilmaguniça uni yopiq saqlang.',
      ru: 'Пока этот черновик не виден никому из тех, кто мог бы его проверить. Держите его закрытым, пока такой сотрудник не появится.',
    },
  'Recent workflow reviews': { uz: 'Oxirgi tekşiruvlar', ru: 'Последние проверки' },
  'Review requested {date}': {
    uz: 'Tekşiruv sóralgan: {date}',
    ru: 'Проверка запрошена: {date}',
  },
  'Responsible person': { uz: 'Mas’ul xodim', ru: 'Ответственный' },
  'No longer listed': { uz: 'Endi róyxatda yóq', ru: 'Больше нет в списке' },
  Version: { uz: 'Versiya', ru: 'Версия' },
  Updated: { uz: 'Yangilangan', ru: 'Обновлено' },
  'Edit workflow': { uz: 'Jarayonni tahrirlaş', ru: 'Изменить процесс' },
  'Saving changes closes open reviews. Published versions stay as they are.': {
    uz: 'Ózgarişlar saqlansa, oçiq tekşiruvlar yopiladi. E’lon qilingan versiyalar ózgarmaydi.',
    ru: 'При сохранении изменений открытые проверки закрываются. Опубликованные версии не меняются.',
  },
  'Definition fingerprint': { uz: 'Jarayonning nazorat kodi', ru: 'Контрольный код процесса' },
  'Not compiled': { uz: 'Hali tayyor emas', ru: 'Ещё не готов' },
  'Responsible membership': { uz: 'Mas’ul xodim kodi', ru: 'Код ответственного' },
  'Draft identifier': { uz: 'Qoralama kodi', ru: 'Код черновика' },
  'Workflow from your description': {
    uz: 'Tavsifingiz asosidagi jarayon',
    ru: 'Процесс по вашему описанию',
  },
  'This file does not hold a workflow.': {
    uz: 'Bu faylda jarayon yóq.',
    ru: 'В этом файле нет процесса.',
  },
  'This file uses steps or settings the Studio does not accept, so it cannot be used. Try asking again with more detail.':
    {
      uz: 'Fayldagi qadam yoki sozlamalar studiyaga tóǵri kelmaydi, şuning uçun undan foydalanib bólmaydi. Batafsilroq yozib, qaytadan sórab kóring.',
      ru: 'В файле есть шаги или настройки, которые Студия не принимает, поэтому использовать его нельзя. Попробуйте запросить ещё раз и описать процесс подробнее.',
    },
  'This file is too large to be a workflow.': {
    uz: 'Fayl juda katta, undan jarayon yaratib bólmaydi.',
    ru: 'Файл слишком большой, чтобы сделать из него процесс.',
  },
  'Described workflow': { uz: 'Tavsif asosidagi jarayon', ru: 'Процесс по описанию' },
  'When the assistant has saved its draft, check the steps here and choose whether to make it a workflow draft.':
    {
      uz: 'Yordamçi qoralamani saqlagaç, qadamlarni şu yerda tekşiring. Keyin undan jarayon qoralamasi yaratiş yoki yaratmaslikni hal qiling.',
      ru: 'Когда ассистент сохранит черновик, проверьте здесь шаги и решите, делать ли из него черновик процесса.',
    },
  'What you asked for': { uz: 'Sórovingiz', ru: 'Ваш запрос' },
  'The assistant did not start. You can ask again from {link}.': {
    uz: 'Yordamçi işga tuşmadi. Qaytadan sóraş uçun {link} bólimiga óting.',
    ru: 'Ассистент не запустился. Запросить ещё раз можно здесь: {link}.',
  },
  'the work’s messages': { uz: 'vazifa yozişmalari', ru: 'переписка по задаче' },
  'The assistant is still working. This page updates when it has finished.': {
    uz: 'Yordamçi hali işlamoqda. U tugatgaç, sahifa yangilanadi.',
    ru: 'Ассистент ещё работает. Когда он закончит, страница обновится.',
  },
  'No draft was saved': { uz: 'Qoralama saqlanmadi', ru: 'Черновик не сохранён' },
  'The assistant finished without saving a file. You can {more} or {again}.': {
    uz: 'Yordamçi işini tugatdi, lekin fayl saqlamadi. Unga {more} yoki {again} mumkin.',
    ru: 'Ассистент закончил работу, но не сохранил файл. Можно {more} или {again}.',
  },
  'tell it more': { uz: 'qóşimça ma’lumot beriş', ru: 'дать ему больше подробностей' },
  'ask again': { uz: 'qaytadan sóraş', ru: 'запросить ещё раз' },
  'Draft file {name}': { uz: 'Qoralama fayl: {name}', ru: 'Файл-черновик: {name}' },
  'Steps in this draft': { uz: 'Qoralamadagi qadamlar', ru: 'Шаги в этом черновике' },
  'The Studio will ask you to fix these before it can be rehearsed:': {
    uz: 'Jarayonni sinab kórişdan oldin quyidagilarni tuzatiş kerak bóladi:',
    ru: 'Перед пробным запуском нужно будет исправить:',
  },
  'This makes a workflow draft visible inside the company. You can change every step, and it is reviewed and published like any other.':
    {
      uz: 'Kompaniya xodimlariga kórinadigan jarayon qoralamasi yaratiladi. Har bir qadamni ózgartiriş mumkin, jarayon esa boşqalari kabi tekşiriladi va e’lon qilinadi.',
      ru: 'Появится черновик процесса, который виден внутри компании. Вы сможете изменить любой шаг, а проверка и публикация проходят как обычно.',
    },
  'Making the draft': { uz: 'Qoralama yaratilmoqda', ru: 'Черновик создаётся' },
  'Use this draft': { uz: 'Şu qoralamadan foydalaniş', ru: 'Использовать этот черновик' },
  'Change one part at a time and save it. If someone else saves a change meanwhile, you will be asked to look at theirs first.':
    {
      uz: 'Har safar bitta qismni ózgartiring va saqlang. Şu vaqtda boşqa kimdir ózgariş saqlasa, avval uni kórib çiqiş sóraladi.',
      ru: 'Меняйте по одной части и сохраняйте её. Если за это время кто-то сохранит свои изменения, сначала нужно будет посмотреть их.',
    },
  'Review the saved workflow': {
    uz: 'Saqlangan jarayonni kóriş',
    ru: 'Посмотреть сохранённый процесс',
  },
  'The change was saved. Check the list below before you rehearse it.': {
    uz: 'Ózgariş saqlandi. Sinab kórişdan oldin quyidagi róyxatni tekşiring.',
    ru: 'Изменение сохранено. Перед пробным запуском проверьте список ниже.',
  },
  'This draft is archived': { uz: 'Qoralama arxivda', ru: 'Черновик в архиве' },
  'Read the saved workflow': {
    uz: 'Saqlangan jarayonni kóriş',
    ru: 'Посмотреть сохранённый процесс',
  },
  'An archived workflow can be read but not changed.': {
    uz: 'Arxivdagi jarayonni kóriş mumkin, lekin ózgartirib bólmaydi.',
    ru: 'Процесс в архиве можно смотреть, но нельзя менять.',
  },
  'Name and who can see it': {
    uz: 'Nomi va kimlar kóra olişi',
    ru: 'Название и кому виден процесс',
  },
  'Open a step to change it. Each step waits for every step linked before it; when a step links to several after it, they all carry on at the same time.':
    {
      uz: 'Ózgartiriş uçun qadamni oçing. Har bir qadam ózidan oldingi barça qadamlar tugaşini kutadi. Qadamdan keyin bir neçta qadam kelsa, ularning hammasi bir vaqtda boşlanadi.',
      ru: 'Откройте шаг, чтобы изменить его. Каждый шаг ждёт завершения всех связанных с ним предыдущих шагов. Если после шага идут несколько других, они начинаются одновременно.',
    },
  '{count} points share the same saved identity, so they cannot be edited one by one. Remove this group and add the points you meant again.':
    {
      uz: '{count} ta qadamning içki kodi bir xil, şuning uçun ularni alohida tahrirlab bólmaydi. Bu guruhni olib taşlang va kerakli qadamlarni qaytadan qóşing.',
      ru: 'У нескольких шагов ({count}) одинаковый внутренний код, поэтому изменить их по отдельности нельзя. Удалите эту группу и добавьте нужные шаги заново.',
    },
  'Remove this point': { uz: 'Qadamni olib taşlaş', ru: 'Удалить шаг' },
  'Remove the duplicated group': {
    uz: 'Takroriy qadamlar guruhini olib taşlaş',
    ru: 'Удалить группу дубликатов',
  },
  'This removes the point and its links. The points around it are not joined up again for you, so check the list afterwards.':
    {
      uz: 'Qadam va uning ótişlari olib taşlanadi. Yonidagi qadamlar óz-ózidan bir-biriga ulanmaydi, şuning uçun keyin róyxatni tekşiring.',
      ru: 'Будут удалены шаг и его переходы. Соседние шаги сами между собой не свяжутся, поэтому потом проверьте список.',
    },
  'This removes every point with this duplicated identity and its links. The points around it are not joined up again for you, so check the list afterwards.':
    {
      uz: 'Içki kodi bir xil bólgan barça qadamlar va ularning ótişlari olib taşlanadi. Yonidagi qadamlar óz-ózidan bir-biriga ulanmaydi, şuning uçun keyin róyxatni tekşiring.',
      ru: 'Будут удалены все шаги с этим повторяющимся кодом и их переходы. Соседние шаги сами между собой не свяжутся, поэтому потом проверьте список.',
    },
  'Remove this point and their connections.': {
    uz: 'Bu qadam va uning ótişlarini olib taşlaş.',
    ru: 'Удалить этот шаг и его переходы.',
  },
  'Remove all duplicated points with this identity and their connections.': {
    uz: 'Içki kodi bir xil bólgan barça qadamlar va ularning ótişlarini olib taşlaş.',
    ru: 'Удалить все шаги с этим кодом и их переходы.',
  },
  'Removing the selected point': { uz: 'Qadam olib taşlanmoqda', ru: 'Шаг удаляется' },
  'Remove duplicated group': { uz: 'Takroriy qadamlarni olib taşlaş', ru: 'Удалить дубликаты' },
  'No steps yet': { uz: 'Hali qadamlar yóq', ru: 'Шагов пока нет' },
  'Add a Start point, at least one step and a Finish point below, then link them in order.': {
    uz: 'Quyida boşlaniş qadamini, kamida bitta oraliq qadamni va yakuniy qadamni qóşing, keyin ularni tartib bilan boǵlang.',
    ru: 'Добавьте ниже начало, хотя бы один шаг и завершение, а затем свяжите их по порядку.',
  },
  'Add a point': { uz: 'Qadam qóşiş', ru: 'Новый шаг' },
  'Give it a clear name for what should happen. Save any open changes above first: this adds to the saved workflow, in the place the ticked links describe.':
    {
      uz: 'Qadamda nima qilinişi nomidan aniq bólsin. Avval yuqoridagi saqlanmagan ózgarişlarni saqlang: yangi qadam jarayonning saqlangan versiyasiga, belgilangan qadamlar orasiga qóşiladi.',
      ru: 'Назовите шаг так, чтобы было ясно, что нужно сделать. Сначала сохраните изменения выше: новый шаг добавится в сохранённый процесс, в место, заданное отмеченными шагами.',
    },
  'A workflow can have up to 64 points. Remove one before adding another.': {
    uz: 'Jarayonda kópi bilan 64 ta qadam bólişi mumkin. Yangisini qóşişdan oldin bittasini olib taşlang.',
    ru: 'В процессе может быть не больше 64 шагов. Удалите один, чтобы добавить другой.',
  },
};
