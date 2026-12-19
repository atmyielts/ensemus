// Words several pages share: statuses, priorities, roles, and the small parts pages are built from.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const SHARED: Phrases = {
  'This stored business proposal cannot be described safely. Ask for a new proposal before deciding.':
    {
      uz: 'Saqlangan bu taklifni aniq kórsatib bólmayapti. Qaror qilişdan oldin yangi taklif sórang.',
      ru: 'Это сохранённое предложение не удаётся показать точно. Прежде чем принять решение, запросите новое.',
    },
  'The exact proposed change': {
    uz: 'Taklif qilinayotgan ózgariş',
    ru: 'Что именно предлагается изменить',
  },
  'Source record': { uz: 'Taşqi tizim yozuvi', ru: 'Запись во внешней системе' },
  'Expected source version': {
    uz: 'Yozuvning kutilayotgan versiyasi',
    ru: 'Ожидаемая версия записи',
  },
  'Not provided by the source': {
    uz: 'Taşqi tizimda kórsatilmagan',
    ru: 'Во внешней системе не указано',
  },
  'Clear this field': { uz: 'Bu maydonni tozalaş', ru: 'Очистить это поле' },
  'Empty text': { uz: 'Bóş matn', ru: 'Пустой текст' },
  'A draft in the accounting system. This does not post an invoice or move money.': {
    uz: 'Buxgalteriya tizimidagi qoralama. Hisob-faktura ótkazilmaydi va pul kóçirilmaydi.',
    ru: 'Черновик в бухгалтерской системе. Счёт не проводится, деньги не списываются.',
  },
  'Customer reference': { uz: 'Mijoz kodi', ru: 'Код клиента' },
  Currency: { uz: 'Valyuta', ru: 'Валюта' },
  'Due date': { uz: 'Muddat', ru: 'Срок' },
  Reference: { uz: 'Raqami', ru: 'Номер' },
  Memo: { uz: 'Izoh', ru: 'Комментарий' },
  Quantity: { uz: 'Miqdori', ru: 'Количество' },
  'Unit price': { uz: 'Birlik narxi', ru: 'Цена за единицу' },
  'Owner: {name}': { uz: 'Mas’ul: {name}', ru: 'Ответственный: {name}' },
  unknown: { uz: 'noma’lum', ru: 'неизвестно' },
  'Due {date}': { uz: 'Muddat: {date}', ru: 'Срок: {date}' },
  'No due date': { uz: 'Muddatsiz', ru: 'Без срока' },
  'Will be able to see {subject}:': {
    uz: '{subject} — endi kóra oladiganlar:',
    ru: '{subject} — теперь увидят:',
  },
  'Will no longer see {subject}:': {
    uz: '{subject} — endi kóra olmaydiganlar:',
    ru: '{subject} — больше не увидят:',
  },
  'Everyone who gains sight of it': {
    uz: 'Yangi kóra oladiganlarning hammasi',
    ru: 'Все, кому станет видно',
  },
  'Everyone who loses sight of it': {
    uz: 'Endi kóra olmaydiganlarning hammasi',
    ru: 'Все, кому больше не будет видно',
  },
  'Nobody gains or loses sight of it.': {
    uz: 'Kóra oladiganlar róyxati ózgarmaydi.',
    ru: 'Список тех, кому это видно, не изменится.',
  },
  '{count} people will be able to see it afterwards.': {
    uz: 'Şundan keyin uni {count} kişi kóra oladi.',
    ru: {
      one: 'После этого его увидит {count} человек.',
      few: 'После этого его увидят {count} человека.',
      many: 'После этого его увидят {count} человек.',
    },
  },
  'I have checked who this affects': {
    uz: 'Bu kimlarga taalluqli ekanini tekşirdim',
    ru: 'Проверено, кого это касается',
  },
  'Leave it as it is': { uz: 'Óz holiça qoldiriş', ru: 'Оставить как есть' },
  Rename: { uz: 'Nomini ózgartiriş', ru: 'Переименовать' },
  'Save name': { uz: 'Nomni saqlaş', ru: 'Сохранить название' },
  'Working on it': { uz: 'Bajarilmoqda', ru: 'Выполняется' },
  Removed: { uz: 'Óçirilgan', ru: 'Удалено' },
  'Saved, waiting to process': {
    uz: 'Saqlandi, qayta işlaş navbatida',
    ru: 'Сохранено, ожидает обработки',
  },
  'Processing document': { uz: 'Hujjat qayta işlanmoqda', ru: 'Документ обрабатывается' },
  'Available in search': { uz: 'Qidiruvda topiladi', ru: 'Доступно в поиске' },
  Rejected: { uz: 'Rad etilgan', ru: 'Отклонено' },
  'Indexing for semantic search': {
    uz: 'Ma’no bóyiça qidiruvga tayyorlanmoqda',
    ru: 'Готовится к поиску по смыслу',
  },
  Indexed: { uz: 'Ma’no bóyiça qidiruvga tayyor', ru: 'Готово к поиску по смыслу' },
  'Needs review': { uz: 'Tekşiriş kerak', ru: 'Требует проверки' },
  'Waiting for an administrator to review': {
    uz: 'Administrator tekşiruvini kutmoqda',
    ru: 'Ожидает проверки администратором',
  },
  Verified: { uz: 'Tasdiqlangan', ru: 'Подтверждено' },
  'Needs another review': { uz: 'Qayta tekşiriş kerak', ru: 'Требует повторной проверки' },
  Replaced: { uz: 'Yangisi bilan almaştirilgan', ru: 'Заменено новым' },
  Answered: { uz: 'Javob berilgan', ru: 'Ответ дан' },
  'No supporting passages': {
    uz: 'Mos parçalar topilmadi',
    ru: 'Подходящих фрагментов не найдено',
  },
  'Could not answer': { uz: 'Javob berib bólmadi', ru: 'Не удалось ответить' },
  'Not available': { uz: 'Mavjud emas', ru: 'Недоступно' },
  'Getting started': { uz: 'Boşlanmoqda', ru: 'Начинается' },
  'Preparing the brief': { uz: 'Ma’lumotnoma tayyorlanmoqda', ru: 'Готовится справка' },
  'Waiting for a person to review': {
    uz: 'Xodim tekşiruvini kutmoqda',
    ru: 'Ожидает проверки сотрудником',
  },
  'Waiting for email confirmation': {
    uz: 'Xat yuborilişi tasdiqlanişini kutmoqda',
    ru: 'Ожидает подтверждения отправки письма',
  },
  'Waiting to start': { uz: 'Navbatda', ru: 'В очереди' },
  Ready: { uz: 'Boşlaşga tayyor', ru: 'Готово к работе' },
  'In progress': { uz: 'Bajarilmoqda', ru: 'В работе' },
  Blocked: { uz: 'Tósiq bor', ru: 'Есть препятствие' },
  'Waiting for approval': { uz: 'Tasdiq kutilmoqda', ru: 'Ожидает согласования' },
  Checking: { uz: 'Tekşirilmoqda', ru: 'На проверке' },
  Done: { uz: 'Bajarildi', ru: 'Выполнено' },
  Failed: { uz: 'Bajarilmadi', ru: 'Не выполнено' },
  Stopped: { uz: 'Tóxtatilgan', ru: 'Остановлено' },
  Closed: { uz: 'Yopilgan', ru: 'Закрыто' },
  'Out of date': { uz: 'Eskirgan', ru: 'Устарело' },
  Waiting: { uz: 'Kutilmoqda', ru: 'Ожидает' },
  Approved: { uz: 'Tasdiqlangan', ru: 'Согласовано' },
  Denied: { uz: 'Rad etilgan', ru: 'Отклонено' },
  Expired: { uz: 'Muddati tugagan', ru: 'Срок истёк' },
  Paused: { uz: 'Tóxtatib turilgan', ru: 'Приостановлено' },
  'Waiting for a delegated task': {
    uz: 'Boşqa yordamçiga topşirilgan vazifa natijasini kutmoqda',
    ru: 'Ожидает результата от другого ассистента',
  },
  Preparing: { uz: 'Tayyorlanmoqda', ru: 'Готовится' },
  'Spending limit reached': { uz: 'Xarajat çegarasiga yetildi', ru: 'Достигнут лимит расходов' },
  'Stopped by a rule': { uz: 'Qoida bóyiça tóxtatildi', ru: 'Остановлено по правилу' },
  'Time limit reached': { uz: 'Ajratilgan vaqt tugadi', ru: 'Истекло отведённое время' },
  'Needs a result check': { uz: 'Natijani tekşiriş kerak', ru: 'Нужно проверить результат' },
  'Delivery unknown': { uz: 'Yetib borgani noma’lum', ru: 'Неизвестно, доставлено ли' },
  Draft: { uz: 'Qoralama', ru: 'Черновик' },
  'In review': { uz: 'Tekşirilmoqda', ru: 'На проверке' },
  Submitted: { uz: 'Yuborilgan', ru: 'Отправлено' },
  Withdrawn: { uz: 'Qaytarib olingan', ru: 'Отозвано' },
  Suspended: { uz: 'Vaqtinça tóxtatilgan', ru: 'Приостановлено' },
  Requested: { uz: 'Sóralgan', ru: 'Запрошено' },
  Installing: { uz: 'Órnatilmoqda', ru: 'Устанавливается' },
  Installed: { uz: 'Órnatilgan', ru: 'Установлено' },
  Published: { uz: 'E’lon qilingan', ru: 'Опубликовано' },
  Archived: { uz: 'Arxivda', ru: 'В архиве' },
  Passed: { uz: 'Muvaffaqiyatli ótdi', ru: 'Успешно пройдено' },
  'Could not finish': { uz: 'Oxiriga yetkazib bólmadi', ru: 'Не удалось завершить' },
  Active: { uz: 'Faol', ru: 'Активно' },
  'Checking the connection': { uz: 'Ulaniş tekşirilmoqda', ru: 'Проверяется подключение' },
  Disabled: { uz: 'Óçirilgan', ru: 'Отключено' },
  Retired: { uz: 'Endi işlatilmaydi', ru: 'Больше не используется' },
  Ended: { uz: 'Yakunlangan', ru: 'Завершено' },
  Revoked: { uz: 'Bekor qilingan', ru: 'Отозвано' },
  'Update selected CRM fields': {
    uz: 'CRM’dagi tanlangan maydonlarni yangilaş',
    ru: 'Обновить выбранные поля CRM',
  },
  'Update selected ticket fields': {
    uz: 'Murojaatning tanlangan maydonlarini yangilaş',
    ru: 'Обновить выбранные поля обращения',
  },
  'Add an internal ticket note': {
    uz: 'Murojaatga içki izoh qóşiş',
    ru: 'Добавить внутренний комментарий к обращению',
  },
  'Update accounting annotations': {
    uz: 'Buxgalteriyadagi izohlarni yangilaş',
    ru: 'Обновить примечания в бухгалтерии',
  },
  'Create an invoice draft': {
    uz: 'Hisob-faktura qoralamasini yaratiş',
    ru: 'Создать черновик счёта',
  },
  'Anyone can see it': { uz: 'Hamma kóra oladi', ru: 'Видно всем' },
  'Everyone in this workspace can see it': {
    uz: 'Taşkilotdagi barça xodimlar kóra oladi',
    ru: 'Видно всем сотрудникам организации',
  },
  'Its owner, the people they name, and owners and admins can see it': {
    uz: 'Mas’ul xodim, u belgilagan xodimlar hamda taşkilot egalari va administratorlari kóra oladi',
    ru: 'Видно ответственному, выбранным им сотрудникам, владельцам и администраторам организации',
  },
  'Only its owner and the people they name can see it': {
    uz: 'Faqat mas’ul xodim va u belgilagan xodimlar kóra oladi',
    ru: 'Видно только ответственному и выбранным им сотрудникам',
  },
  'Everyone in this workspace': {
    uz: 'Taşkilotdagi barça xodimlar',
    ru: 'Все сотрудники организации',
  },
  'Its owner, named people, and owners and admins': {
    uz: 'Mas’ul xodim, belgilangan xodimlar, taşkilot egalari va administratorlari',
    ru: 'Ответственный, выбранные сотрудники, владельцы и администраторы организации',
  },
  'Only its owner and named people': {
    uz: 'Faqat mas’ul va belgilangan xodimlar',
    ru: 'Только ответственный и выбранные сотрудники',
  },
  '{count} people': {
    uz: '{count} kişi',
    ru: { one: '{count} человек', few: '{count} человека', many: '{count} человек' },
  },
  '{names} and {count} more': { uz: '{names} va yana {count} kişi', ru: '{names} и ещё {count}' },
  Owner: { uz: 'Egasi', ru: 'Владелец' },
  Admin: { uz: 'Administrator', ru: 'Администратор' },
  Member: { uz: 'Xodim', ru: 'Сотрудник' },
  'Mark ready': { uz: 'Boşlaşga tayyor deb belgilaş', ru: 'Отметить готовой к работе' },
  Start: { uz: 'Boşlaş', ru: 'Начать' },
  'Mark blocked': { uz: 'Tósiq borligini belgilaş', ru: 'Отметить препятствие' },
  'Send for checking': { uz: 'Tekşiruvga yuboriş', ru: 'Отправить на проверку' },
  'Mark done': { uz: 'Bajarildi deb belgilaş', ru: 'Отметить выполненной' },
  'Mark failed': { uz: 'Bajarilmadi deb belgilaş', ru: 'Отметить невыполненной' },
  'Back to in progress': { uz: 'Işga qaytariş', ru: 'Вернуть в работу' },
  'Confirm this is done': { uz: 'Bajarilganini tasdiqlaş', ru: 'Подтвердить выполнение' },
  'People do this work and update its status.': {
    uz: 'Vazifani xodimlar bajaradi va holatini ózlari yangilaydi.',
    ru: 'Задачу выполняют сотрудники, они же обновляют её статус.',
  },
  'The plan is running. It does not mark this work done: a person does that once the evidence is in place.':
    {
      uz: 'Reja bajarilmoqda. U vazifani “Bajarildi” deb belgilamaydi: barça tasdiqlovçi ma’lumotlar yiǵilgaç, buni xodim qiladi.',
      ru: 'План выполняется. Сам он не отмечает задачу выполненной: это делает сотрудник, когда собраны все подтверждения.',
    },
  'A plan is attached. It only starts when someone presses Run the plan.': {
    uz: 'Vazifaga reja biriktirilgan. U faqat kimdir “Rejani işga tuşiriş” tugmasini bosganda boşlanadi.',
    ru: 'К задаче прикреплён план. Он начнётся, только когда кто-нибудь нажмёт «Запустить план».',
  },
  'A plan is attached. It can only start once this is ready again.': {
    uz: 'Vazifaga reja biriktirilgan. Vazifa yana boşlaşga tayyor bólgandagina uni işga tuşiriş mumkin.',
    ru: 'К задаче прикреплён план. Его можно запустить, только когда задача снова будет готова к работе.',
  },
  'A plan is attached, but this was started by hand, so people do this work and update its status.':
    {
      uz: 'Reja biriktirilgan, lekin vazifa qólda boşlangan. Şuning uçun uni xodimlar bajaradi va holatini ózlari yangilaydi.',
      ru: 'План прикреплён, но задачу начали вручную, поэтому её выполняют сотрудники и сами обновляют статус.',
    },
  'A plan is attached, and it does not mark work done. A person does that once the evidence is in place.':
    {
      uz: 'Reja biriktirilgan, lekin u vazifani “Bajarildi” deb belgilamaydi. Barça tasdiqlovçi ma’lumotlar yiǵilgaç, buni xodim qiladi.',
      ru: 'План прикреплён, но сам он не отмечает задачу выполненной. Это делает сотрудник, когда собраны все подтверждения.',
    },
  'Owner confirms': { uz: 'Mas’ul tasdiqlaydi', ru: 'Подтверждает ответственный' },
  'a file is attached': { uz: 'fayl biriktirilgan', ru: 'прикреплён файл' },
  'a reviewer approves': { uz: 'tekşiruvçi tasdiqlagan', ru: 'проверяющий согласовал' },
  'the outside system confirms it': {
    uz: 'taşqi tizim tasdiqlagan',
    ru: 'внешняя система подтвердила',
  },
  'Met when done': {
    uz: 'Bajarilganda talabga javob bergan',
    ru: 'Было выполнено на момент завершения',
  },
  'In place': { uz: 'Bor', ru: 'Есть' },
  '{missing} of {total} still needed': {
    uz: '{total} tadan {missing} tasi yetişmaydi',
    ru: 'не хватает {missing} из {total}',
  },
  'Internal note on ticket {ticket}. This does not reply to the customer.': {
    uz: 'Murojaatga içki izoh: {ticket}. U mijozga yuborilmaydi.',
    ru: 'Внутренний комментарий к обращению {ticket}. Клиент его не увидит.',
  },
  'responsible:Owner': { uz: 'Mas’ul', ru: 'Ответственный' },
};
