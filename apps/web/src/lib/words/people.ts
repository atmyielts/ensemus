// People, teams, invitations, company setup and the Administration index.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const PEOPLE: Phrases = {
  'Everyone in your organization, what they can do here, and the teams they work in.': {
    uz: 'Taşkilotingizdagi barça xodimlar, ularning huquqlari va jamoalari.',
    ru: 'Все сотрудники организации, их права и команды, в которых они работают.',
  },
  'Invite someone': { uz: 'Xodim taklif qiliş', ru: 'Пригласить сотрудника' },
  'They are back and can sign in again. Repeating work that only they can see, if they have any, was left as it was. Ask them to check it.':
    {
      uz: 'Xodimning kirişi tiklandi, u yana kira oladi. Faqat ózi kóra oladigan takrorlanuvçi vazifalari bólsa, ular ózgarmadi. Ularni tekşirib çiqişini sórang.',
      ru: 'Доступ возвращён, сотрудник снова может войти. Если у него есть регулярные задачи, которые видит только он, они остались без изменений. Попросите его их проверить.',
    },
  Members: { uz: 'Xodimlar', ru: 'Сотрудники' },
  'Owners look after the whole organization, including billing and who else is an owner. Admins invite people and set up teams, clients and connections. Members do their own work and see what is shared with them.':
    {
      uz: 'Taşkilot egasi butun taşkilotni, şu jumladan tólovlarni va boşqa egalarni boşqaradi. Administrator xodimlarni taklif qiladi, jamoalar, mijozlar va ulanişlarni sozlaydi. Xodim óz vazifalarini bajaradi va óziga oçilgan narsalarni kóradi.',
      ru: 'Владелец отвечает за всю организацию, включая оплату и назначение других владельцев. Администратор приглашает сотрудников, настраивает команды, клиентов и подключения. Сотрудник выполняет свои задачи и видит то, к чему ему открыли доступ.',
    },
  'Email addresses are only shown to owners and admins.': {
    uz: 'Elektron poçta manzillarini faqat taşkilot egalari va administratorlar kóradi.',
    ru: 'Адреса электронной почты видят только владельцы и администраторы.',
  },
  '(you)': { uz: '(siz)', ru: '(вы)' },
  'person:Disabled': { uz: 'Kirişi yopilgan', ru: 'Доступ закрыт' },
  'person:Disable': { uz: 'Kirişni yopiş', ru: 'Закрыть доступ' },
  'person:Disable {name}': { uz: 'Kirişni yopiş: {name}', ru: 'Закрыть доступ: {name}' },
  'Disable {name} now. They lose access on their next click, the invitations they made stop working, and open reviews they were asked for close.':
    {
      uz: '{name} uçun kiriş darhol yopiladi. Keyingi bosişidayoq u heç narsaga kira olmaydi, yuborgan takliflari işlamay qoladi, undan kutilayotgan tekşiruvlar yopiladi.',
      ru: 'Закрыть доступ прямо сейчас: {name}. Доступ пропадёт при следующем же действии сотрудника, отправленные им приглашения перестанут работать, а проверки, которых от него ждали, закроются.',
    },
  'Bring back': { uz: 'Kirişni tiklaş', ru: 'Вернуть доступ' },
  'Bring back {name}': { uz: 'Kirişni tiklaş: {name}', ru: 'Вернуть доступ: {name}' },
  'Give {name} access again as {role}, with the teams and work they had. They are signed out everywhere and sign in again. Their API keys stay off, and their rules and repeating work wait until someone turns them on.':
    {
      uz: '{name} uçun kiriş tiklanadi. Roli: {role}. Avvalgi jamoalari va vazifalari saqlanadi. U hamma qurilmalarda hisobdan çiqarilgan, şuning uçun qaytadan kiradi. API kalitlari óçiq qoladi, qoidalari va takrorlanuvçi vazifalari esa kimdir yoqmagunça işlamaydi.',
      ru: 'Вернуть доступ: {name}, роль: {role}. Команды и задачи сотрудника сохранятся. На всех устройствах ему нужно будет войти заново. Его ключи API останутся отключёнными, а правила и регулярные задачи не заработают, пока их кто-нибудь не включит.',
    },
  'Access for {name}': { uz: 'Rol: {name}', ru: 'Роль: {name}' },
  'role:Access': { uz: 'Rol', ru: 'Роль' },
  'Save access for {name}': { uz: 'Saqlaş, rol: {name}', ru: 'Сохранить роль: {name}' },
  'The only owner, so this stays as it is': {
    uz: 'Yagona egasi, şuning uçun roli ózgarmaydi',
    ru: 'Единственный владелец, поэтому роль изменить нельзя',
  },
  'Only an owner can change this': {
    uz: 'Buni faqat taşkilot egasi ózgartira oladi',
    ru: 'Изменить это может только владелец',
  },
  'Enter their email address and choose what they can do. Ensemus makes a private link for you to send them, and they join when they open it.':
    {
      uz: 'Xodimning elektron poçta manzilini kiriting va rolini tanlang. Ensemus şaxsiy havola yaratadi. Uni xodimga yuboring, u havolani oçib, taşkilotga qóşiladi.',
      ru: 'Укажите адрес электронной почты сотрудника и выберите его роль. Ensemus создаст личную ссылку. Отправьте её сотруднику: открыв ссылку, он присоединится к организации.',
    },
  'Your invitation is ready': { uz: 'Taklif tayyor', ru: 'Приглашение готово' },
  'Invitation link': { uz: 'Taklif havolasi', ru: 'Ссылка-приглашение' },
  'Copy link': { uz: 'Havolani nusxalaş', ru: 'Скопировать ссылку' },
  'done:Copied': { uz: 'Nusxalandi', ru: 'Скопировано' },
  'Could not copy. Select the link and copy it yourself.': {
    uz: 'Nusxalab bólmadi. Havolani belgilab, ózingiz nusxalang.',
    ru: 'Не удалось скопировать. Выделите ссылку и скопируйте её вручную.',
  },
  'Copy it now and send it to them privately: it is shown only this once. It works once, for the email address you invited, and expires in 7 days, or as soon as you lose the right to invite people. If their address has not been proven, you confirm them here before they can join.':
    {
      uz: 'Havolani hozir nusxalang va xodimning óziga yuboring: u faqat bir marta kórsatiladi. Havola faqat siz taklif qilgan elektron poçta manzili uçun, bir marta işlaydi. U 7 kundan keyin yoki xodim taklif qiliş huquqingiz yóqolişi bilan işlamay qoladi. Manzil uniki ekani tasdiqlanmagan bólsa, xodim qóşilişidan oldin uni şu yerda siz tasdiqlaysiz.',
      ru: 'Скопируйте ссылку сейчас и отправьте её сотруднику лично: она показывается только один раз. Ссылка сработает один раз и только для приглашённого адреса. Она перестанет действовать через 7 дней или сразу, если вы потеряете право приглашать сотрудников. Если адрес не подтверждён, сначала вам нужно будет подтвердить сотрудника здесь, и только потом он сможет присоединиться.',
    },
  'Past invitations ({count})': {
    uz: 'Avvalgi takliflar ({count})',
    ru: 'Прошлые приглашения ({count})',
  },
  'Asking to join': { uz: 'Qóşilişni sóramoqda', ru: 'Хочет присоединиться' },
  'Invited as {role}': { uz: 'Taklif qilingan rol: {role}', ru: 'Приглашение с ролью «{role}»' },
  'Invited as {role}, open until {date}': {
    uz: 'Taklif qilingan rol: {role}, amal qiliş muddati: {date}',
    ru: 'Приглашение с ролью «{role}», действует до {date}',
  },
  'Let them join: {email}': {
    uz: 'Qóşilişiga ruxsat beriş: {email}',
    ru: 'Впустить: {email}',
  },
  'Let {email} join. Someone holding this link signed in with this address, but nothing has proven the address is theirs. Only confirm if you have checked with them.':
    {
      uz: '{email} manzili bilan qóşilişga ruxsat beriladi. Kimdir şu havola orqali şu manzil bilan kirdi, lekin manzil haqiqatan uniki ekani tasdiqlanmagan. Faqat xodimning ózidan sórab bilgan bólsangiz, tasdiqlang.',
      ru: 'Разрешить присоединиться с адресом {email}. Кто-то открыл эту ссылку и вошёл с этим адресом, но ничто не подтверждает, что адрес принадлежит ему. Подтверждайте, только если уточнили это у самого сотрудника.',
    },
  'Withdraw the invitation for {email}': {
    uz: 'Taklifni qaytarib oliş: {email}',
    ru: 'Отозвать приглашение: {email}',
  },
  'Work whose owner was disabled': {
    uz: 'Mas’ul xodimining kirişi yopilgan vazifalar',
    ru: 'Задачи без действующего ответственного',
  },
  'Each of these needs someone new to answer for it.': {
    uz: 'Har biriga yangi mas’ul xodim kerak.',
    ru: 'Каждой из этих задач нужен новый ответственный.',
  },
  'Restricted work nobody active can open': {
    uz: 'Heç bir faol xodim oça olmaydigan qat’iy maxfiy vazifa',
    ru: 'Строго конфиденциальная задача, которую сейчас никто не может открыть',
  },
  'Reference {id}': { uz: 'Murojaat kodi: {id}', ru: 'Код обращения: {id}' },
  'Choose a new owner': { uz: 'Yangi mas’ulni tanlaş', ru: 'Выбрать нового ответственного' },
  'Choose a new owner for restricted work {id}': {
    uz: 'Yangi mas’ulni tanlaş, qat’iy maxfiy vazifa: {id}',
    ru: 'Выбрать нового ответственного для строго конфиденциальной задачи {id}',
  },
  'Make this person its accountable owner. Nobody active can open this work now. They will be able to read everything in it, and you will not, unless you choose yourself. This goes in the audit log, and any other owners are told.':
    {
      uz: 'Tanlangan xodim bu vazifaga mas’ul bóladi. Hozir uni heç bir faol xodim oça olmaydi. Yangi mas’ul vazifadagi hamma narsani óqiy oladi. Siz esa óqiy olmaysiz, agar ózingizni tanlamasangiz. Bu tarixga yoziladi va taşkilotning boşqa egalariga xabar boradi.',
      ru: 'Выбранный сотрудник станет ответственным за задачу. Сейчас её не может открыть ни один действующий сотрудник. Он сможет прочитать в ней всё, а вы нет, если только не выберете себя. Это действие сохранится в истории, а другие владельцы получат уведомление.',
    },
  'Make them the owner': { uz: 'Mas’ul qilib tayinlaş', ru: 'Назначить ответственным' },
  'Teams show who works together. A team can sit inside a larger one.': {
    uz: 'Jamoalar kim kim bilan işlaşini kórsatadi. Jamoa kattaroq jamoaning içida bólişi mumkin.',
    ru: 'Команды показывают, кто с кем работает. Одна команда может входить в состав другой, более крупной.',
  },
  'No teams yet': { uz: 'Hali jamoa yóq', ru: 'Команд пока нет' },
  'Create the first one below, then add the people who work in it.': {
    uz: 'Quyida birinçi jamoani yarating, keyin unga xodimlarni qóşing.',
    ru: 'Создайте первую команду ниже, а затем добавьте в неё сотрудников.',
  },
  'An owner or admin can create them.': {
    uz: 'Jamoalarni taşkilot egasi yoki administrator yarata oladi.',
    ru: 'Команды создаёт владелец или администратор.',
  },
  'Who is on a team is shown to the people on it, and to owners and admins.': {
    uz: 'Jamoa tarkibini uning xodimlari, taşkilot egalari va administratorlar kóradi.',
    ru: 'Состав команды видят её сотрудники, владельцы и администраторы.',
  },
  'Nobody on it yet. Add the first person below.': {
    uz: 'Jamoada hali heç kim yóq. Quyida birinçi xodimni qóşing.',
    ru: 'В команде пока никого нет. Добавьте первого сотрудника ниже.',
  },
  'Nobody on it yet.': { uz: 'Jamoada hali heç kim yóq.', ru: 'В команде пока никого нет.' },
  'Nobody on it yet': { uz: 'Jamoada hali heç kim yóq', ru: 'В команде пока никого нет' },
  'People on {team}': { uz: 'Jamoa xodimlari: {team}', ru: 'Сотрудники команды «{team}»' },
  'Remove {name} from {team}': {
    uz: 'Olib taşlaş: {name}, jamoa: {team}',
    ru: 'Убрать из команды «{team}»: {name}',
  },
  'Add to {team}': { uz: 'Jamoaga qóşiş: {team}', ru: 'Добавить в команду «{team}»' },
  'Move {team} under': {
    uz: '“{team}” jamoasini qaysi jamoa tarkibiga kóçiriş',
    ru: 'В состав какой команды перенести «{team}»',
  },
  'No parent team': { uz: 'Yuqori jamoasiz', ru: 'Без вышестоящей команды' },
  'Move {team}': { uz: 'Kóçiriş: {team}', ru: 'Переместить: {team}' },
  Move: { uz: 'Kóçiriş', ru: 'Переместить' },
  'Team name': { uz: 'Jamoa nomi', ru: 'Название команды' },
  'Inside another team (optional)': {
    uz: 'Yuqori jamoa (ixtiyoriy)',
    ru: 'Вышестоящая команда (необязательно)',
  },
  'Create team': { uz: 'Jamoa yaratiş', ru: 'Создать команду' },
  '{count} people will no longer be on it. They stay in the workspace.': {
    uz: '{count} xodim bu jamoadan çiqadi, lekin taşkilotda qoladi.',
    ru: {
      one: '{count} сотрудник выйдет из команды, но останется в организации.',
      few: '{count} сотрудника выйдут из команды, но останутся в организации.',
      many: '{count} сотрудников выйдут из команды, но останутся в организации.',
    },
  },
  'Nobody is on it.': { uz: 'Jamoada heç kim yóq.', ru: 'В команде никого нет.' },
  '{names} will move under {parent}.': {
    uz: 'Içidagi jamoalar “{parent}” tarkibiga ótadi: {names}.',
    ru: 'Вложенные команды войдут в состав команды «{parent}»: {names}.',
  },
  '{names} will move to the top, with no parent team.': {
    uz: 'Içidagi jamoalar yuqori jamoasiz, mustaqil bólib qoladi: {names}.',
    ru: 'Вложенные команды станут самостоятельными, без вышестоящей команды: {names}.',
  },
  '{count} documents are shared with it. Anyone who can read them only through this team will no longer be able to.':
    {
      uz: 'Bu jamoaga {count} ta hujjat oçilgan. Ularni faqat şu jamoa orqali óqiy olgan xodimlar endi óqiy olmaydi.',
      ru: {
        one: 'Этой команде открыт {count} документ. Кто мог читать его только через неё, потеряет доступ.',
        few: 'Этой команде открыты {count} документа. Кто мог читать их только через неё, потеряет доступ.',
        many: 'Этой команде открыто {count} документов. Кто мог читать их только через неё, потеряет доступ.',
      },
    },
  '{count} facts recorded about it will no longer be shown.': {
    uz: 'Jamoa haqida yozilgan {count} ta fakt endi kórsatilmaydi.',
    ru: {
      one: '{count} факт о команде больше не будет показываться.',
      few: '{count} факта о команде больше не будут показываться.',
      many: '{count} фактов о команде больше не будут показываться.',
    },
  },
  'A team inside {parent}.': {
    uz: 'Yuqori jamoasi: {parent}.',
    ru: 'Входит в состав команды «{parent}».',
  },
  'Who works together on this team.': {
    uz: 'Bu jamoada kimlar birga işlaydi.',
    ru: 'Кто работает вместе в этой команде.',
  },
  'Add or move people': {
    uz: 'Xodim qóşiş yoki kóçiriş',
    ru: 'Добавить или переместить сотрудников',
  },
  'This team comes from a Google or Microsoft group. Who is on it, its name and whether it exists are decided there, and changes arrive here by themselves.':
    {
      uz: 'Bu jamoa Google yoki Microsoft guruhidan olingan. Unda kimlar borligi, nomi va saqlanib qolişi óşa yerda hal bóladi. Ózgarişlar bu yerga ózi keladi.',
      ru: 'Эта команда создана из группы Google или Microsoft. Её состав, название и само существование определяются там, а изменения появляются здесь автоматически.',
    },
  'Add the first person': { uz: 'Birinçi xodimni qóşiş', ru: 'Добавить первого сотрудника' },
  'People are added to teams on the People and teams page.': {
    uz: 'Jamoaga xodimlar “Xodimlar va jamoalar” sahifasida qóşiladi.',
    ru: 'Сотрудников добавляют в команды на странице «Сотрудники и команды».',
  },
  'An owner or admin can add people.': {
    uz: 'Xodimlarni taşkilot egasi yoki administrator qóşa oladi.',
    ru: 'Добавить сотрудников может владелец или администратор.',
  },
  'About this team': { uz: 'Bu jamoa haqida', ru: 'Об этой команде' },
  'Where it sits': { uz: 'Tuzilmadagi órni', ru: 'Место в структуре' },
  Inside: { uz: 'Yuqori jamoa', ru: 'Входит в состав' },
  'Teams inside it': { uz: 'Içidagi jamoalar', ru: 'Вложенные команды' },
  'Change this team': { uz: 'Jamoani ózgartiriş', ru: 'Изменить команду' },
  'Delete this team': { uz: 'Jamoani óçiriş', ru: 'Удалить команду' },
  'Delete {name} for good. This cannot be undone.': {
    uz: '“{name}” jamoasi butunlay óçiriladi. Buni qaytarib bólmaydi.',
    ru: 'Команда «{name}» будет удалена навсегда. Отменить это нельзя.',
  },
  'Delete team': { uz: 'Jamoani óçiriş', ru: 'Удалить команду' },
  'This is how your colleagues see you here, plus your own address and private work.': {
    uz: 'Hamkasblaringiz sizni bu yerda şunday kóradi. Elektron poçta manzilingiz va maxfiy vazifalaringiz esa faqat ózingizga kórinadi.',
    ru: 'Так вас видят здесь коллеги. Кроме того, вам показаны ваш адрес и ваши личные задачи.',
  },
  'What they answer for and what is waiting on them, as far as you can see it.': {
    uz: 'Xodim nimalarga mas’ul va undan nima kutilmoqda. Faqat siz kóra oladigan qismi çiqadi.',
    ru: 'За что отвечает сотрудник и чего от него ждут. Показано только то, к чему у вас есть доступ.',
  },
  '{name} no longer has access here. What they owned stays under their name until someone else takes it over.':
    {
      uz: '{name} endi bu yerga kira olmaydi. U mas’ul bólgan narsalar boşqa xodimga topşirilgunça uning nomida qoladi.',
      ru: '{name}: доступ закрыт. Всё, за что отвечал сотрудник, числится за ним, пока не будет передано другому.',
    },
  'Waiting on you': { uz: 'Sizdan kutilayotgan işlar', ru: 'Ожидается от вас' },
  'Waiting on {name}': { uz: 'Kutilayotgan işlar: {name}', ru: 'Ожидается от сотрудника: {name}' },
  'Nothing is waiting': { uz: 'Kutilayotgan iş yóq', ru: 'Ничего не ожидает' },
  'Decisions somebody asked you for, and finished work only you can confirm, show here.': {
    uz: 'Sizdan sóralgan qarorlar va tugagan, faqat siz tasdiqlay oladigan vazifalar şu yerda kórinadi.',
    ru: 'Здесь появятся решения, которых ждут от вас, и выполненные задачи, подтвердить которые можете только вы.',
  },
  'Decisions somebody asked {name} for, and finished work only {name} can confirm, show here.': {
    uz: 'Bu xodimdan ({name}) sóralgan qarorlar va tugagan, faqat u tasdiqlay oladigan vazifalar şu yerda kórinadi.',
    ru: 'Здесь появятся решения, которых ждут от этого сотрудника ({name}), и выполненные задачи, подтвердить которые может только он.',
  },
  'Decisions to make': { uz: 'Kutilayotgan qarorlar', ru: 'Решения, которые нужно принять' },
  'Asked to decide, by {when} at the latest': {
    uz: 'Qaror sóralgan, oxirgi muddat: {when}',
    ru: 'Нужно принять решение, крайний срок: {when}',
  },
  'Work being checked': { uz: 'Tekşirilayotgan vazifalar', ru: 'Задачи на проверке' },
  'Responsible for': { uz: 'Nimalarga mas’ul', ru: 'За что отвечает' },
  '{count} pieces of open work. The {listed} due soonest are listed.': {
    uz: '{count} ta tugallanmagan vazifa. Muddati eng yaqin {listed} tasi kórsatilgan.',
    ru: {
      one: '{count} незавершённая задача. Показаны ближайшие по сроку: {listed}.',
      few: '{count} незавершённые задачи. Показаны ближайшие по сроку: {listed}.',
      many: '{count} незавершённых задач. Показаны ближайшие по сроку: {listed}.',
    },
  },
  'No open work': { uz: 'Tugallanmagan vazifa yóq', ru: 'Незавершённых задач нет' },
  'Open work you own is listed here.': {
    uz: 'Siz mas’ul bólgan tugallanmagan vazifalar şu yerda kórinadi.',
    ru: 'Здесь показываются незавершённые задачи, за которые отвечаете вы.',
  },
  'Open work they own, and you can see, is listed here.': {
    uz: 'Bu xodim mas’ul bólgan tugallanmagan vazifalar şu yerda kórinadi. Faqat siz kóra oladiganlari çiqadi.',
    ru: 'Здесь показываются незавершённые задачи этого сотрудника, к которым у вас есть доступ.',
  },
  'Open work they own': {
    uz: 'Xodim mas’ul bólgan tugallanmagan vazifalar',
    ru: 'Незавершённые задачи сотрудника',
  },
  'About {name}': { uz: 'Xodim haqida: {name}', ru: 'О сотруднике: {name}' },
  'person:About': { uz: 'Xodim haqida', ru: 'О сотруднике' },
  '(no longer active)': { uz: '(kirişi yopilgan)', ru: '(доступ закрыт)' },
  'Reports to': { uz: 'Bevosita rahbari', ru: 'Руководитель' },
  'No manager set': { uz: 'Rahbar belgilanmagan', ru: 'Руководитель не указан' },
  Manages: { uz: 'Qól ostidagi xodimlar', ru: 'Подчинённые' },
  'Teams you share': { uz: 'Umumiy jamoalaringiz', ru: 'Ваши общие команды' },
  Manager: { uz: 'Rahbar', ru: 'Руководитель' },
  'When you start a workflow that asks for your manager’s approval, it goes to this person. It gives nobody access to anything.':
    {
      uz: 'Rahbar tasdiǵi kerak bólgan jarayonni boşlasangiz, sórov şu xodimga boradi. Bu heç kimga qóşimça ruxsat bermaydi.',
      ru: 'Когда вы запускаете процесс, в котором нужно согласование вашего руководителя, запрос приходит этому сотруднику. Дополнительного доступа это никому не даёт.',
    },
  'When {name} starts a workflow that asks for their manager’s approval, it goes to this person. It gives nobody access to anything.':
    {
      uz: '{name} rahbar tasdiǵi kerak bólgan jarayonni boşlasa, sórov şu yerda kórsatilgan rahbarga boradi. Bu heç kimga qóşimça ruxsat bermaydi.',
      ru: 'Когда {name} запускает процесс, в котором нужно согласование руководителя, запрос приходит указанному здесь сотруднику. Дополнительного доступа это никому не даёт.',
    },
  'No manager': { uz: 'Rahbarsiz', ru: 'Без руководителя' },
  'Save manager': { uz: 'Rahbarni saqlaş', ru: 'Сохранить руководителя' },
  'Your company’s sign-in and security, connected tools, and how AI is used and paid for.': {
    uz: 'Kompaniyangizga kiriş va xavfsizlik, ulangan xizmatlar, AI’dan foydalaniş va uning xarajatlari.',
    ru: 'Вход и безопасность в вашей компании, подключённые сервисы, использование ИИ и расходы на него.',
  },
  'Company setup': { uz: 'Kompaniyani işga tayyorlaş', ru: 'Подготовка компании к работе' },
  'Follow the steps to prepare your workspace and rehearse your first workflow.': {
    uz: 'Taşkilotni işga tayyorlaş va birinçi jarayonni sinab kóriş qadamlari.',
    ru: 'Пошаговая подготовка организации и пробный запуск первого процесса.',
  },
  'Read installed license documents and maintenance notices.': {
    uz: 'Órnatilgan litsenziya hujjatlari va texnik xizmat haqidagi xabarlar.',
    ru: 'Установленные документы лицензии и сообщения о техническом обслуживании.',
  },
  'Prepare an encrypted archive or review data imported into a new organization.': {
    uz: 'Şifrlangan arxiv tayyorlaş yoki yangi taşkilotga import qilingan ma’lumotlarni kórib çiqiş.',
    ru: 'Подготовка зашифрованного архива и просмотр данных, импортированных в новую организацию.',
  },
  'Security and sign-in': { uz: 'Xavfsizlik va kiriş', ru: 'Безопасность и вход' },
  'Protect your account and manage company sign-in and provisioning.': {
    uz: 'Hisobingizni himoyalaş, kompaniyaga kiriş va xodimlarga hisob oçişni boşqariş.',
    ru: 'Защита вашего аккаунта, вход в компанию и создание аккаунтов для сотрудников.',
  },
  'People and access': { uz: 'Xodimlar va ruxsatlar', ru: 'Сотрудники и доступ' },
  'Invite teammates and manage who can work in this organization.': {
    uz: 'Hamkasblarni taklif qiliş va taşkilotda kimlar işlay olişini boşqariş.',
    ru: 'Приглашение коллег и управление тем, кто может работать в организации.',
  },
  'Connected tools': { uz: 'Ulangan xizmatlar', ru: 'Подключённые сервисы' },
  'Connect your tools and review their access to company work.': {
    uz: 'Kerakli xizmatlarni ulaş va ularning kompaniya ma’lumotlariga ruxsatini tekşiriş.',
    ru: 'Подключение нужных сервисов и проверка их доступа к данным компании.',
  },
  'See which regions handle your data, and how it is kept apart from others.': {
    uz: 'Ma’lumotlaringiz qaysi hududlarda saqlanişi va qayta işlanişi hamda boşqalarnikidan qanday ajratilgani.',
    ru: 'В каких регионах хранятся и обрабатываются ваши данные и как они отделены от чужих.',
  },
  'Choose which models may receive company information.': {
    uz: 'Kompaniya ma’lumotlarini qaysi AI modellariga yuboriş mumkinligini tanlaş.',
    ru: 'Выбор моделей ИИ, которым можно передавать информацию компании.',
  },
  'See model usage and set spending limits before work runs.': {
    uz: 'AI modellaridan foydalanişni kóriş va xarajat çegaralarini oldindan belgilaş.',
    ru: 'Использование моделей ИИ и лимиты расходов, которые задаются заранее.',
  },
  'AI safety controls': { uz: 'AI xavfsizligi sozlamalari', ru: 'Управление безопасностью ИИ' },
  'Pause model activity when something needs attention.': {
    uz: 'E’tibor kerak bólgan holat çiqsa, AI modellarini vaqtinça tóxtatiş.',
    ru: 'Приостановка работы моделей ИИ, когда что-то требует внимания.',
  },
  'Set the most any assistant published here may be given.': {
    uz: 'Bu yerda e’lon qilinadigan yordamçilarga eng kópi bilan qanday huquqlar beriş mumkinligini belgilaş.',
    ru: 'Предел прав и возможностей для любого ассистента, опубликованного здесь.',
  },
  'Choose which publishers may provide signed skill packages for your company.': {
    uz: 'Kompaniyangizga imzolangan kónikmalarni kimlar yetkazib berişi mumkinligini tanlaş.',
    ru: 'Выбор поставщиков, которые могут предоставлять вашей компании подписанные навыки.',
  },
  'Inspect recorded sharing decisions and compare a proposed provider.': {
    uz: 'Ma’lumot yuboriş bóyiça qarorlar tarixini kóriş va taklif qilingan AI xizmatini soliştiriş.',
    ru: 'История решений о передаче данных и сравнение с новым поставщиком ИИ.',
  },
  'Review invitations and manage grants with other organizations': {
    uz: 'Boşqa taşkilotlar bilan takliflar va ózaro ruxsatlarni boşqariş',
    ru: 'Приглашения и взаимный доступ с другими организациями',
  },
  'Company name': { uz: 'Kompaniya nomi', ru: 'Название компании' },
  'Everyone here sees this name.': {
    uz: 'Bu nomni taşkilotdagi hamma kóradi.',
    ru: 'Это название видят все сотрудники.',
  },
  'Only an owner can change it.': {
    uz: 'Uni faqat taşkilot egasi ózgartira oladi.',
    ru: 'Изменить его может только владелец.',
  },
  'Setup is for owners and administrators': {
    uz: 'Sozlaş faqat taşkilot egasi va administratorlar uçun',
    ru: 'Настройка доступна владельцам и администраторам',
  },
  'An organization owner or administrator manages company setup. You can still create and do your own Work.':
    {
      uz: 'Kompaniyani taşkilot egasi yoki administrator sozlaydi. Siz óz vazifalaringizni yaratib, bajaraverasiz.',
      ru: 'Настройкой компании занимается владелец организации или администратор. Создавать и выполнять свои задачи вы можете уже сейчас.',
    },
  'Set up your company': {
    uz: 'Kompaniyangizni işga tayyorlang',
    ru: 'Подготовьте компанию к работе',
  },
  'A few steps to get your company ready. Steps marked optional can wait: everything else works without them.':
    {
      uz: 'Kompaniyangizni işga tayyorlaş uçun bir neça qadam. Ixtiyoriy qadamlarni keyinga qoldiriş mumkin: qolgan hamma narsa ularsiz ham işlaydi.',
      ru: 'Несколько шагов, чтобы подготовить компанию к работе. Необязательные шаги можно отложить: всё остальное работает и без них.',
    },
  'Data and model responsibilities': {
    uz: 'Ma’lumotlar va AI modellari uçun mas’uliyat',
    ru: 'Ответственность за данные и модели ИИ',
  },
  'Your company uses Ensemus on its own servers.': {
    uz: 'Kompaniyangiz Ensemus’dan óz serverlarida foydalanadi.',
    ru: 'Ваша компания использует Ensemus на собственных серверах.',
  },
  'Your company uses Ensemus with its own AI model.': {
    uz: 'Kompaniyangiz Ensemus’dan óz AI modeli bilan foydalanadi.',
    ru: 'Ваша компания использует Ensemus с собственной моделью ИИ.',
  },
  'Your company uses Ensemus Cloud.': {
    uz: 'Kompaniyangiz Ensemus Cloud’dan foydalanadi.',
    ru: 'Ваша компания использует Ensemus Cloud.',
  },
  'Your company decides who can see its information, how sensitive each piece is, and which AI models it may be sent to. Before adding sensitive information, review who each source is shared with, how long records are kept, and what each AI model’s company does with data.':
    {
      uz: 'Kim nimani kóra olişini, har bir ma’lumot qançalik maxfiy ekanini va uni qaysi AI modellariga yuboriş mumkinligini kompaniyangiz hal qiladi. Maxfiy ma’lumot qóşişdan oldin tekşiring: har bir manba kimlarga oçiq, yozuvlar qança vaqt saqlanadi va AI modelini taqdim etadigan kompaniya ma’lumotlar bilan nima qiladi.',
      ru: 'Ваша компания сама решает, кто видит её информацию, насколько она конфиденциальна и каким моделям ИИ её можно отправлять. Прежде чем добавлять конфиденциальные данные, проверьте, кому открыт каждый источник, сколько хранятся записи и что делает с данными компания, которой принадлежит модель ИИ.',
    },
  'Adding a model or a knowledge source does not make it ready to use, or prove that it connects. Check its status on its own page. Work needs no AI model, and actions outside Ensemus need their own approval.':
    {
      uz: 'AI modeli yoki bilimlar bazasiga manba qóşiş u tayyor yoki ulaniş işlayapti degani emas. Holatini óz sahifasida tekşiring. Vazifalar uçun AI modeli kerak emas. Ensemus’dan taşqaridagi amallar esa alohida tasdiqlanadi.',
      ru: 'Если модель или источник для базы знаний добавлены, это ещё не значит, что они готовы к работе и подключение действует. Проверьте состояние на их собственных страницах. Для работы с задачами модель ИИ не нужна, а действия за пределами Ensemus требуют отдельного согласования.',
    },
  'Acknowledge responsibilities': {
    uz: 'Tanişganimni tasdiqlaş',
    ru: 'Подтвердить ознакомление',
  },
  'I have read the data and model responsibilities above.': {
    uz: 'Ma’lumotlar va AI modellari uçun mas’uliyat haqidagi yuqoridagi matnni óqidim.',
    ru: 'Текст выше об ответственности за данные и модели ИИ мной прочитан.',
  },
  'Rehearse again': { uz: 'Yana sinab kóriş', ru: 'Повторить пробный запуск' },
  'Run the first rehearsal': {
    uz: 'Birinçi sinovni boşlaş',
    ru: 'Начать первый пробный запуск',
  },
  'Latest current rehearsal: {status}.': {
    uz: 'Hozirgi versiyaning oxirgi sinovi: {status}.',
    ru: 'Последний пробный запуск текущей версии: {status}.',
  },
  'Passed the fixed scenario': {
    uz: 'tayyor misolda muvaffaqiyatli ótdi',
    ru: 'успешно пройден на готовом примере',
  },
  'rehearsal:Waiting for the worker': { uz: 'boşlanişi kutilmoqda', ru: 'ожидает начала' },
  'rehearsal:In progress': { uz: 'davom etmoqda', ru: 'выполняется' },
  'rehearsal:Needs attention': { uz: 'e’tibor kerak', ru: 'требует внимания' },
  'Read the rehearsal report': {
    uz: 'Sinov hisobotini óqiş',
    ru: 'Открыть отчёт о пробном запуске',
  },
  'Refresh the current status': { uz: 'Holatni yangilaş', ru: 'Обновить состояние' },
  'Add an example company to see how it looks': {
    uz: 'Qanday kórinişini biliş uçun namunaviy kompaniya qóşing',
    ru: 'Добавьте компанию-пример, чтобы увидеть, как всё выглядит',
  },
  'Example companies': { uz: 'Namunaviy kompaniyalar', ru: 'Компании-примеры' },
  'Back to getting started': {
    uz: 'Kompaniyani işga tayyorlaşga qaytiş',
    ru: 'Назад к подготовке компании',
  },
  "Add a made-up company's clients, project and work to see how Ensemus looks with something in it. Every name starts with “Example”. Nothing is sent to anyone, and no assistant runs.":
    {
      uz: 'Içi tóldirilgan Ensemus qanday kórinişini biliş uçun óylab topilgan kompaniyaning mijozlari, loyihasi va vazifalarini qóşing. Barça nomlar “Example” sózi bilan boşlanadi. Heç kimga heç narsa yuborilmaydi, yordamçilar işga tuşmaydi.',
      ru: 'Добавьте клиентов, проект и задачи вымышленной компании, чтобы увидеть, как выглядит заполненный Ensemus. Все названия начинаются со слова “Example”. Никому ничего не отправляется, ассистенты не запускаются.',
    },
  'Marketing agency': { uz: 'Marketing agentligi', ru: 'Маркетинговое агентство' },
  'Two example clients and a campaign launch, from brief to report.': {
    uz: 'Ikkita namunaviy mijoz va reklama kampaniyasini boşlaş: topşiriqdan hisobotgaça.',
    ru: 'Два клиента-примера и запуск рекламной кампании: от брифа до отчёта.',
  },
  Clinic: { uz: 'Klinika', ru: 'Клиника' },
  'An example of running a clinic’s admin: new-patient forms and supplies. It holds no patient data.':
    {
      uz: 'Klinikaning ma’muriy işlariga misol: yangi bemorlar uçun anketalar va sarf materiallari. Bemorlar haqida ma’lumot yóq.',
      ru: 'Пример административной работы клиники: анкеты новых пациентов и расходные материалы. Данных о пациентах в нём нет.',
    },
  'Online shop': { uz: 'Onlayn dókon', ru: 'Интернет-магазин' },
  'An example online shop: a new product line, stock and customer replies.': {
    uz: 'Namunaviy onlayn dókon: yangi mahsulotlar turkumi, ombordagi zaxira va xaridorlarga javoblar.',
    ru: 'Пример интернет-магазина: новая линейка товаров, складские остатки и ответы покупателям.',
  },
  'Added. Its work is on your work list.': {
    uz: 'Qóşildi. Vazifalari vazifalaringiz róyxatida turibdi.',
    ru: 'Добавлено. Задачи появились в вашем списке задач.',
  },
  'Removed. Its open work was cancelled and its project and clients were archived.': {
    uz: 'Olib taşlandi. Tugallanmagan vazifalari bekor qilindi, loyihasi va mijozlari arxivlandi.',
    ru: 'Убрано. Незавершённые задачи отменены, проект и клиенты перенесены в архив.',
  },
  '{count} items were left as they were, because the usual rules refused the change. Open the example project to see what is still open, then try again.':
    {
      uz: '{count} ta narsa ózgarmadi, çunki odatdagi qoidalar bunga ruxsat bermadi. Namunaviy loyihani oçib, nima tugallanmaganini kóring, keyin qayta urinib kóring.',
      ru: {
        one: '{count} запись осталась без изменений: обычные правила не позволили её изменить. Откройте проект-пример, посмотрите, что ещё не завершено, и попробуйте снова.',
        few: '{count} записи остались без изменений: обычные правила не позволили их изменить. Откройте проект-пример, посмотрите, что ещё не завершено, и попробуйте снова.',
        many: '{count} записей остались без изменений: обычные правила не позволили их изменить. Откройте проект-пример, посмотрите, что ещё не завершено, и попробуйте снова.',
      },
    },
  '{count} clients': {
    uz: '{count} ta mijoz',
    ru: { one: '{count} клиент', few: '{count} клиента', many: '{count} клиентов' },
  },
  '{count} pieces of work': {
    uz: '{count} ta vazifa',
    ru: { one: '{count} задача', few: '{count} задачи', many: '{count} задач' },
  },
  '{clients}, one project and {work}, due over the next two weeks.': {
    uz: '{clients}, bitta loyiha va {work}. Muddatlari yaqin ikki hafta içida.',
    ru: '{clients}, один проект и {work} со сроками в ближайшие две недели.',
  },
  'Added {when}.': { uz: 'Qóşilgan vaqti: {when}.', ru: 'Добавлено: {when}.' },
  'Open its project': { uz: 'Loyihasini oçiş', ru: 'Открыть проект' },
  'Remove the example {company}': {
    uz: 'Olib taşlaş, namuna: {company}',
    ru: 'Убрать пример: {company}',
  },
  'Its open work is cancelled and its project and clients are archived. Nothing is deleted, and work someone completed stays completed.':
    {
      uz: 'Tugallanmagan vazifalar bekor qilinadi, loyiha va mijozlar arxivlanadi. Heç narsa óçirilmaydi, bajarilgan vazifalar bajarilganiça qoladi.',
      ru: 'Незавершённые задачи будут отменены, проект и клиенты перейдут в архив. Ничего не удаляется, а выполненные задачи останутся выполненными.',
    },
  'Add this example': { uz: 'Bu namunani qóşiş', ru: 'Добавить этот пример' },
  'Read how your company controls access, approved destinations and model use before adding sensitive data.':
    {
      uz: 'Maxfiy ma’lumot qóşişdan oldin kompaniyangiz ruxsatlarni, ma’lumot yuboriladigan joylarni va AI modellarini qanday nazorat qilişini óqing.',
      ru: 'Прежде чем добавлять конфиденциальные данные, прочитайте, как компания управляет доступом, разрешёнными получателями и использованием моделей ИИ.',
    },
  'Company settings': { uz: 'Kompaniya sozlamalari', ru: 'Настройки компании' },
  'Where company data must stay (optional)': {
    uz: 'Kompaniya ma’lumotlari qayerda qolişi şart (ixtiyoriy)',
    ru: 'Где должны оставаться данные компании (необязательно)',
  },
  'An owner can require your home region for all information, or only for the more private kinds. AI models outside that region are then refused. The page also shows where files, backups and everything else are kept.':
    {
      uz: 'Taşkilot egasi barça ma’lumotlar yoki faqat maxfiyroqlari asosiy hududingizda qolişini talab qilişi mumkin. Şunda boşqa hududdagi AI modellariga ruxsat berilmaydi. Fayllar, zaxira nusxalar va qolgan hamma narsa qayerda saqlanişi ham şu sahifada kórsatilgan.',
      ru: 'Владелец может потребовать, чтобы вся информация или только более конфиденциальная оставалась в вашем основном регионе. Модели ИИ за его пределами тогда использовать нельзя. На странице также показано, где хранятся файлы, резервные копии и всё остальное.',
    },
  'Skip where data must stay for now': {
    uz: 'Ma’lumotlar joyini hozirça ótkazib yuboriş',
    ru: 'Пока пропустить выбор места для данных',
  },
  'No home region has been confirmed for this Ensemus, so you cannot require one yet. Ask whoever runs Ensemus for you where your data is kept. They can confirm the region.':
    {
      uz: 'Ensemus’ingiz uçun asosiy hudud hali tasdiqlanmagan, şuning uçun hozirça bunday talab qóyib bólmaydi. Ma’lumotlaringiz qayerda saqlanişini Ensemus’ni boşqaradigan mutaxassisdan sórang. Hududni u tasdiqlay oladi.',
      ru: 'Для вашего Ensemus основной регион ещё не подтверждён, поэтому установить такое требование пока нельзя. Узнайте у специалиста, который обслуживает Ensemus, где хранятся ваши данные. Он может подтвердить регион.',
    },
  'How long records are kept (optional)': {
    uz: 'Yozuvlar qança vaqt saqlanadi (ixtiyoriy)',
    ru: 'Сколько хранятся записи (необязательно)',
  },
  'Until you set a rule, everything is kept. If your company has agreed how long to keep something, set that here. Nothing under a legal hold is removed.':
    {
      uz: 'Qoida belgilamaguningizça hamma narsa saqlanadi. Kompaniyangizda biror ma’lumotni qança saqlaş kelişilgan bólsa, şu yerda belgilang. Huquqiy taqiq qóyilgan ma’lumotlar óçirilmaydi.',
      ru: 'Пока вы не зададите правило, хранится всё. Если в компании решено, сколько что-то хранить, укажите это здесь. Данные, на удаление которых действует юридический запрет, не удаляются.',
    },
  'Skip how long records are kept for now': {
    uz: 'Saqlaş muddatini hozirça ótkazib yuboriş',
    ru: 'Пока пропустить срок хранения',
  },
  'Invite your team': { uz: 'Jamoangizni taklif qiling', ru: 'Пригласите коллег' },
  'People and invitations': { uz: 'Xodimlar va takliflar', ru: 'Сотрудники и приглашения' },
  'Set up your company structure': {
    uz: 'Kompaniya tuzilmasini kiriting',
    ru: 'Настройте структуру компании',
  },
  'Skip a knowledge source for now': {
    uz: 'Manba qóşişni hozirça ótkazib yuboriş',
    ru: 'Пока пропустить добавление источника',
  },
  'Skip model setup for now': {
    uz: 'AI modelini sozlaşni hozirça ótkazib yuboriş',
    ru: 'Пока пропустить настройку модели ИИ',
  },
  'Protect your account': { uz: 'Hisobingizni himoyalang', ru: 'Защитите свой аккаунт' },
  'Open Studio': { uz: 'Studiyani oçiş', ru: 'Открыть Студию' },
  'Skipped for now': { uz: 'Hozirça ótkazib yuborilgan', ru: 'Пока пропущено' },
  'To do': { uz: 'Bajariş kerak', ru: 'Нужно сделать' },
  'Not available here': { uz: 'Bu yerda mavjud emas', ru: 'Здесь недоступно' },
  'Start client onboarding': {
    uz: 'Yangi mijoz bilan iş boşlaş',
    ru: 'Начать работу с новым клиентом',
  },
  'Client onboarding progress': {
    uz: 'Yangi mijoz bilan iş borişi',
    ru: 'Ход работы с новым клиентом',
  },
  'What happens when you start': {
    uz: 'Boşlaganingizdan keyin nima bóladi',
    ru: 'Что произойдёт после начала',
  },
  'The client is set up': { uz: 'Mijoz qóşiladi', ru: 'Клиент добавляется' },
  'Ensemus adds the client, its project and the work that tracks the onboarding.': {
    uz: 'Ensemus mijozni, uning loyihasini va iş borişini kuzatiş uçun vazifalarni qóşadi.',
    ru: 'Ensemus добавит клиента, его проект и задачи, по которым виден ход работы.',
  },
  'A brief is prepared': { uz: 'Ma’lumotnoma tayyorlanadi', ru: 'Готовится справка' },
  'An assistant writes a brief about the client from what your organization already knows.': {
    uz: 'Yordamçi taşkilotingizda bor ma’lumotlar asosida mijoz haqida qisqa ma’lumotnoma yozadi.',
    ru: 'Ассистент составит краткую справку о клиенте по данным, которые уже есть в организации.',
  },
  'A colleague reviews it': { uz: 'Hamkasbingiz uni tekşiradi', ru: 'Коллега её проверяет' },
  'Someone other than you and the owner reads the brief and its sources, then accepts or rejects it.':
    {
      uz: 'Siz va mas’uldan boşqa xodim ma’lumotnoma va uning manbalarini óqib, uni qabul qiladi yoki rad etadi.',
      ru: 'Сотрудник, который не является ни вами, ни ответственным, прочитает справку и её источники, а затем примет её или отклонит.',
    },
  'The welcome email goes out': {
    uz: 'Tanişuv xati yuboriladi',
    ru: 'Отправляется приветственное письмо',
  },
  'The same colleague approves the exact recipient and message. Nothing is sent before that.': {
    uz: 'Óşa hamkasbingiz xatning aniq matnini va u kimga borişini tasdiqlaydi. Ungaça heç narsa yuborilmaydi.',
    ru: 'Тот же коллега согласует получателя и точный текст письма. До этого ничего не отправляется.',
  },
  'Only owners and admins start onboarding': {
    uz: 'Buni faqat taşkilot egasi va administratorlar boşlay oladi',
    ru: 'Начать могут только владельцы и администраторы',
  },
  'Your role cannot start client onboarding. Ask an owner or admin of your organization to start it for you.':
    {
      uz: 'Rolingiz yangi mijoz bilan iş boşlaşga ruxsat bermaydi. Taşkilot egasi yoki administratordan buni siz uçun boşlab berişni sórang.',
      ru: 'Ваша роль не позволяет начать работу с новым клиентом. Попросите об этом владельца или администратора организации.',
    },
  'Welcome a new client in four checked steps. Nothing reaches the client until a second person has approved the exact email.':
    {
      uz: 'Yangi mijozni tórt qadamda kutib oling, har bir qadam tekşiriladi. Ikkinçi xodim xatning aniq matnini tasdiqlamagunça mijozga heç narsa yuborilmaydi.',
      ru: 'Встретьте нового клиента за четыре проверяемых шага. Клиент ничего не получит, пока другой сотрудник не согласует точный текст письма.',
    },
  'Email sending is switched off for this Ensemus installation, so the welcome email could never go out and onboarding cannot start. Whoever runs Ensemus for your organization can switch it on.':
    {
      uz: 'Ensemus’ingizda xat yuboriş óçirilgan. Tanişuv xati ketmaydi, şuning uçun yangi mijoz bilan işni boşlab bólmaydi. Uni taşkilotingizda Ensemus’ni boşqaradigan mutaxassis yoqa oladi.',
      ru: 'В вашем Ensemus отключена отправка электронной почты, поэтому приветственное письмо не уйдёт и начать работу с клиентом нельзя. Включить отправку может специалист, который обслуживает Ensemus в вашей организации.',
    },
  'Connect an email account first': {
    uz: 'Avval poçta hisobini ulang',
    ru: 'Сначала подключите почту',
  },
  'Go to Connections': { uz: 'Ulanişlarga ótiş', ru: 'Перейти к подключениям' },
  'The welcome email needs an account to go out from, and none is connected and working yet. Connect one, then come back here to start.':
    {
      uz: 'Tanişuv xatini yuboriş uçun poçta hisobi kerak, lekin hali ulangan va işlayotgan hisob yóq. Hisobni ulang, keyin boşlaş uçun şu yerga qayting.',
      ru: 'Приветственное письмо нужно отправить с какого-то почтового ящика, а подключённого и работающего пока нет. Подключите почту и вернитесь сюда, чтобы начать.',
    },
  'Start onboarding': { uz: 'Işni boşlaş', ru: 'Начать работу' },
  "Contact details stay in your organization's records.": {
    uz: 'Aloqa ma’lumotlari taşkilotingiz yozuvlarida qoladi.',
    ru: 'Контактные данные остаются в записях вашей организации.',
  },
  'What the work for them is called, such as "Website refresh".': {
    uz: 'Mijoz uçun bajariladigan işning nomi, masalan, “Saytni yangilaş”.',
    ru: 'Как называется работа для клиента, например «Обновление сайта».',
  },
  'The person who answers for this onboarding until it is done.': {
    uz: 'Bu iş tugaguniça unga javob beradigan xodim.',
    ru: 'Сотрудник, который отвечает за эту работу до её завершения.',
  },
  'Brief reviewer and email approver': {
    uz: 'Ma’lumotnomani tekşiruvçi va xatni tasdiqlovçi',
    ru: 'Проверяющий справку и согласующий письмо',
  },
  'Someone other than you and the owner. They check the brief, then approve the welcome email.': {
    uz: 'Siz va mas’uldan boşqa xodim. U avval ma’lumotnomani tekşiradi, keyin tanişuv xatini tasdiqlaydi.',
    ru: 'Другой сотрудник, не вы и не ответственный. Он проверит справку, а затем согласует приветственное письмо.',
  },
  'Choose a different person': { uz: 'Boşqa xodimni tanlang', ru: 'Выберите другого сотрудника' },
  'Send from': { uz: 'Qaysi manzildan yuboriladi', ru: 'Откуда отправить' },
  'The email account the welcome email goes out from.': {
    uz: 'Tanişuv xati şu poçta hisobidan yuboriladi.',
    ru: 'Почтовый ящик, с которого уйдёт приветственное письмо.',
  },
  'Choose an email account': { uz: 'Poçta hisobini tanlang', ru: 'Выберите почтовый ящик' },
  'Client contact email': {
    uz: 'Mijoz vakilining elektron poçta manzili',
    ru: 'Электронная почта контакта у клиента',
  },
  'Who receives the welcome email.': {
    uz: 'Tanişuv xatini oladigan manzil.',
    ru: 'Кто получит приветственное письмо.',
  },
  Now: { uz: 'Hozir', ru: 'Сейчас' },
  'step:Not yet': { uz: 'Navbatda', ru: 'Впереди' },
  'The brief is ready for its reviewer. They read it and its sources, then accept or reject it.': {
    uz: 'Ma’lumotnoma tekşiruvga tayyor. Tekşiruvçi uni va manbalarini óqib, qabul qiladi yoki rad etadi.',
    ru: 'Справка готова к проверке. Проверяющий прочитает её и источники, а затем примет или отклонит.',
  },
  'The welcome email is waiting for its approver to check the exact message. Once it is sent, the email service has to confirm it before this onboarding can finish.':
    {
      uz: 'Tanişuv xati tasdiqlovçini kutmoqda: u aniq matnni tekşirişi kerak. Xat yuborilgaç, iş tugaşi uçun poçta xizmati buni tasdiqlaşi kerak.',
      ru: 'Приветственное письмо ждёт, пока согласующий проверит точный текст. После отправки почтовый сервис должен её подтвердить, и только тогда работа завершится.',
    },
  'Ensemus could not confirm that the welcome email was delivered. It has not been sent again automatically. Check the email and its receipt before deciding what to do.':
    {
      uz: 'Ensemus tanişuv xati yetib borganini tasdiqlay olmadi. Xat avtomatik qayta yuborilmadi. Qaror qilişdan oldin xatni va poçta xizmati tasdiǵini tekşiring.',
      ru: 'Ensemus не удалось подтвердить, что приветственное письмо доставлено. Автоматически оно повторно не отправлялось. Прежде чем решать, что делать, проверьте письмо и подтверждение от почтового сервиса.',
    },
  'Done. The brief was reviewed, and the email service confirmed the welcome email was sent.': {
    uz: 'Tayyor. Ma’lumotnoma tekşirildi, poçta xizmati tanişuv xati yuborilganini tasdiqladi.',
    ru: 'Готово. Справка проверена, почтовый сервис подтвердил отправку приветственного письма.',
  },
  'Onboarding stopped before it could finish. Open its work to see where it got to.': {
    uz: 'Iş oxiriga yetmay tóxtadi. Qayerda tóxtaganini kóriş uçun vazifasini oçing.',
    ru: 'Работа остановилась, не дойдя до конца. Откройте связанную задачу, чтобы увидеть, на каком этапе.',
  },
  'Ensemus is setting up the onboarding work. This page follows along as it moves on.': {
    uz: 'Ensemus kerakli vazifalarni yaratmoqda. Iş borgani sari bu sahifa yangilanadi.',
    ru: 'Ensemus создаёт нужные задачи. Страница обновляется по мере продвижения.',
  },
  'receipt:provider': { uz: 'xizmatning ózi', ru: 'сам сервис' },
  'receipt:reconciliation': { uz: 'keyingi tekşiruv', ru: 'последующая проверка' },
  'receipt:person': { uz: 'xodim', ru: 'сотрудник' },
  'receipt:system': { uz: 'Ensemus yozuvlari', ru: 'записи Ensemus' },
  'Receipt basis: {basis}': {
    uz: 'Tasdiq manbasi: {basis}',
    ru: 'Источник подтверждения: {basis}',
  },
  'Set up the client, its project and work': {
    uz: 'Mijoz, uning loyihasi va vazifalarini qóşiş',
    ru: 'Добавить клиента, его проект и задачи',
  },
  'Prepare the brief': { uz: 'Ma’lumotnoma tayyorlaş', ru: 'Подготовить справку' },
  'Prepare and review the brief': {
    uz: 'Ma’lumotnomani tayyorlaş va tekşiriş',
    ru: 'Подготовить и проверить справку',
  },
  'A colleague reviews the brief': {
    uz: 'Hamkasb ma’lumotnomani tekşiradi',
    ru: 'Коллега проверяет справку',
  },
  'Review the brief and sources': {
    uz: 'Ma’lumotnoma va manbalarni tekşiriş',
    ru: 'Проверить справку и источники',
  },
  'Confirm the reviewed outcome': {
    uz: 'Tekşirilgan natijani tasdiqlaş',
    ru: 'Подтвердить проверенный результат',
  },
  'Approve and send the welcome email': {
    uz: 'Tanişuv xatini tasdiqlaş va yuboriş',
    ru: 'Согласовать и отправить приветственное письмо',
  },
  'Welcome email and receipt': {
    uz: 'Tanişuv xati va yuborilgani tasdiǵi',
    ru: 'Приветственное письмо и подтверждение отправки',
  },
  'Deal {reference}': { uz: 'Bitim: {reference}', ru: 'Сделка: {reference}' },
  'overview:Summary': { uz: 'Umumiy ma’lumot', ru: 'Общие сведения' },
  'Welcome email': { uz: 'Tanişuv xati', ru: 'Приветственное письмо' },
  'Sent, and confirmed by the email service': {
    uz: 'Yuborilgan, poçta xizmati tasdiqlagan',
    ru: 'Отправлено и подтверждено почтовым сервисом',
  },
  'Delivery not confirmed': { uz: 'Yetib borgani tasdiqlanmagan', ru: 'Доставка не подтверждена' },
  'No confirmed sending receipt': {
    uz: 'Yuborilgani tasdiqlanmagan',
    ru: 'Отправка не подтверждена',
  },
  'Not sent yet': { uz: 'Hali yuborilmagan', ru: 'Ещё не отправлено' },
  'Open onboarding work': { uz: 'Asosiy vazifani oçiş', ru: 'Открыть основную задачу' },
  'The run has more than one output or retained output attempt, so a single brief could not be confirmed. Open the brief work to inspect its run and outputs before starting another onboarding.':
    {
      uz: 'Yordamçi bir neça natija qoldirgan, şuning uçun qaysi biri ma’lumotnoma ekanini aniqlab bólmadi. Qayta boşlaşdan oldin ma’lumotnoma vazifasini oçib, yordamçi işi va natijalarini kórib çiqing.',
      ru: 'Ассистент оставил несколько результатов, поэтому определить единственную справку не удалось. Прежде чем начинать заново, откройте задачу со справкой и просмотрите запуск и его результаты.',
    },
  'Onboarding stopped because the approved brief agent or its model setup was unavailable. Ask an administrator to check the published client brief agent, active model and budget before starting another onboarding.':
    {
      uz: 'Iş tóxtadi, çunki ma’lumotnoma tayyorlaydigan tasdiqlangan yordamçi yoki uning AI modeli işlamadi. Qayta boşlaşdan oldin administratordan e’lon qilingan yordamçini, faol AI modelini va byudjetni tekşirişni sórang.',
      ru: 'Работа остановлена: утверждённый ассистент, который готовит справку, или его модель ИИ были недоступны. Прежде чем начинать заново, попросите администратора проверить опубликованного ассистента, включённую модель и бюджет.',
    },
  'The person who requested this no longer has the access needed to continue. Ask an administrator to review their membership and permissions.':
    {
      uz: 'Buni boşlagan xodimning davom etişga ruxsati qolmagan. Administratordan uning taşkilotdagi holati va ruxsatlarini tekşirişni sórang.',
      ru: 'У сотрудника, который это начал, больше нет нужного доступа. Попросите администратора проверить его статус в организации и права.',
    },
  'A named owner or reviewer is no longer available. Check their current membership before starting another onboarding.':
    {
      uz: 'Tanlangan mas’ul yoki tekşiruvçi endi bu işda qatnaşa olmaydi. Qayta boşlaşdan oldin ularning taşkilotda faol ekanini tekşiring.',
      ru: 'Выбранный ответственный или проверяющий больше недоступен. Прежде чем начинать заново, проверьте, что они по-прежнему работают в организации.',
    },
  'The named reviewer is no longer assigned or eligible to review this brief. Open the brief work to check its owner and contributors.':
    {
      uz: 'Tanlangan tekşiruvçi endi bu ma’lumotnomaga tayinlanmagan yoki uni tekşira olmaydi. Ma’lumotnoma vazifasini oçib, mas’ul va iştirokçilarni kóring.',
      ru: 'Выбранный проверяющий больше не назначен или не может проверять эту справку. Откройте задачу со справкой и посмотрите, кто за неё отвечает и кто в ней участвует.',
    },
  'The linked work, its owner or its objective changed. Onboarding stopped so an earlier review cannot be used for a different outcome.':
    {
      uz: 'Boǵlangan vazifa, uning mas’uli yoki maqsadi ózgardi. Avvalgi tekşiruv boşqa natija uçun işlatilmasligi uçun iş tóxtatildi.',
      ru: 'Связанная задача, её ответственный или цель изменились. Работа остановлена, чтобы прежняя проверка не была засчитана для другого результата.',
    },
  'The brief agent stopped without a completed result. Open the brief work to review its run and the recorded reason.':
    {
      uz: 'Yordamçi ma’lumotnomani tugatmasdan tóxtadi. Ma’lumotnoma vazifasini oçib, yordamçi işini va tóxtaş sababini kóring.',
      ru: 'Ассистент остановился, не закончив справку. Откройте задачу со справкой, чтобы посмотреть запуск и указанную причину.',
    },
  'The run did not produce exactly one confirmed brief. Open the brief work to inspect its outputs before starting another onboarding.':
    {
      uz: 'Yordamçi bitta tasdiqlangan ma’lumotnoma tayyorlay olmadi. Qayta boşlaşdan oldin ma’lumotnoma vazifasini oçib, natijalarini kórib çiqing.',
      ru: 'Ассистент не подготовил одну подтверждённую справку. Прежде чем начинать заново, откройте задачу со справкой и просмотрите её результаты.',
    },
  'The named reviewer rejected the brief. Open the brief verification page to read the review.': {
    uz: 'Tekşiruvçi ma’lumotnomani rad etdi. Uning fikrini óqiş uçun ma’lumotnomani tekşiriş sahifasini oçing.',
    ru: 'Проверяющий отклонил справку. Откройте страницу проверки, чтобы прочитать его отзыв.',
  },
  'The brief or its supporting information is no longer available to this onboarding. Open the linked work to review current access.':
    {
      uz: 'Ma’lumotnoma yoki unga asos bólgan ma’lumotlar endi bu iş uçun oçiq emas. Boǵlangan vazifani oçib, hozirgi ruxsatlarni tekşiring.',
      ru: 'Справка или данные, на которых она основана, больше недоступны для этой работы. Откройте связанную задачу и проверьте текущий доступ.',
    },
  'The welcome email was not confirmed as sent. Open the email work to review the action and its recorded outcome.':
    {
      uz: 'Tanişuv xati yuborilgani tasdiqlanmadi. Xat vazifasini oçib, yuboriş amali va uning natijasini kóring.',
      ru: 'Отправка приветственного письма не подтверждена. Откройте задачу с письмом и посмотрите, чем закончилась отправка.',
    },
  'Email delivery could not be confirmed. It has not been automatically sent again. Review the email action and receipt before deciding what to do.':
    {
      uz: 'Xat yetib borganini tasdiqlab bólmadi. U avtomatik qayta yuborilmadi. Qaror qilişdan oldin yuboriş amalini va uning tasdiǵini tekşiring.',
      ru: 'Доставку письма подтвердить не удалось. Автоматически оно повторно не отправлялось. Прежде чем решать, что делать, проверьте отправку и её подтверждение.',
    },
  'Onboarding stopped because its saved inputs or permissions could not be confirmed. Open the linked work to review the current details.':
    {
      uz: 'Iş tóxtadi: kiritilgan ma’lumotlar yoki ruxsatlarni tasdiqlab bólmadi. Boǵlangan vazifani oçib, hozirgi ma’lumotlarni tekşiring.',
      ru: 'Работа остановлена: не удалось подтвердить введённые данные или права доступа. Откройте связанную задачу и проверьте текущие сведения.',
    },
  'invitations:Waiting for an answer': { uz: 'Javob kutilayotgan takliflar', ru: 'Ожидают ответа' },
  'People and sign-in': { uz: 'Xodimlar va kiriş', ru: 'Сотрудники и вход' },
  'Who works here, what they may do and how they sign in.': {
    uz: 'Kim işlaydi, nima qila oladi va tizimga qanday kiradi.',
    ru: 'Кто здесь работает, что может делать и как входит в систему.',
  },
  'Assistants and AI': { uz: 'Yordamçilar va AI', ru: 'Ассистенты и ИИ' },
  'Everyone’s assistant, the AI model behind it, what it may spend and its limits.': {
    uz: 'Har bir xodimning yordamçisi, unga kerak AI modeli, xarajat çegarasi va qoidalar.',
    ru: 'Ассистент для каждого, модель ИИ для него, лимит расходов и ограничения.',
  },
  'Other tools and companies': {
    uz: 'Boşqa dasturlar va kompaniyalar',
    ru: 'Другие программы и компании',
  },
  'Email, calendars and other services your company works with.': {
    uz: 'Kompaniyangiz işlatadigan poçta, taqvim va boşqa xizmatlar.',
    ru: 'Почта, календари и другие сервисы, с которыми работает компания.',
  },
  'Your company and its data': {
    uz: 'Kompaniya va uning ma’lumotlari',
    ru: 'Компания и её данные',
  },
  'First setup, where data is kept, and taking a copy of it.': {
    uz: 'Dastlabki sozlaş, ma’lumotlar saqlanadigan joy va ulardan nusxa oliş.',
    ru: 'Первая настройка, место хранения данных и их копия.',
  },
  'Invite at least one colleague, so work can be shared and checked.': {
    uz: 'Kamida bitta hamkasbingizni taklif qiling. Şunda işni bólişib, bir-biringizni tekşira olasiz.',
    ru: 'Пригласите хотя бы одного коллегу, чтобы делить работу и проверять друг друга.',
  },
  'Add a team or a project, so work has somewhere to belong.': {
    uz: 'Jamoa yoki loyiha qóşing. Şunda vazifalar tartibli turadi.',
    ru: 'Добавьте команду или проект, чтобы задачи были сгруппированы.',
  },
  'Add your company’s documents (optional)': {
    uz: 'Kompaniya hujjatlarini qóşing (ixtiyoriy)',
    ru: 'Добавьте документы компании (необязательно)',
  },
  'Add a document your team uses, such as a price list or a contract. Answers and drafts can rest on it once its own page says it is ready.':
    {
      uz: 'Jamoangiz işlatadigan hujjatni qóşing, masalan, narxlar róyxati yoki şartnoma. Óz sahifasida tayyor deb yozilgaç, javoblar va qoralamalar unga tayanadi.',
      ru: 'Добавьте документ, которым пользуется команда, например прайс-лист или договор. Ответы и черновики смогут опираться на него, когда на его странице будет указано, что он готов.',
    },
  'Connect an AI model (optional)': {
    uz: 'AI modelini ulang (ixtiyoriy)',
    ru: 'Подключите модель ИИ (необязательно)',
  },
  'Assistants and answers need an AI model. You can connect one now or later. Adding one does not prove that it works: its own page shows that.':
    {
      uz: 'Yordamçilar işlaşi va savollarga javob beriş uçun AI modeli kerak. Uni hozir yoki keyinroq ulasangiz bóladi. Qóşilgani hali işlaşini bildirmaydi: buni óz sahifasi kórsatadi.',
      ru: 'Ассистентам и ответам на вопросы нужна модель ИИ. Её можно подключить сейчас или позже. Добавить её ещё не значит, что она работает: это видно на её странице.',
    },
  'Open AI models': { uz: 'AI modellarini oçiş', ru: 'Открыть модели ИИ' },
  'Add a second sign-in step, such as a code from your phone. It protects your account if a password leaks.':
    {
      uz: 'Ikkinçi kiriş bosqiçini qóşing, masalan, telefondagi kod. Parolingiz boşqa birovga ma’lum bólib qolsa ham, hisobingiz himoyada qoladi.',
      ru: 'Добавьте второй шаг входа, например код с телефона. Он защитит аккаунт, даже если пароль кто-то узнает.',
    },
  'Add a second sign-in step': {
    uz: 'Ikkinçi kiriş bosqiçini qóşiş',
    ru: 'Добавить второй шаг входа',
  },
  'Try a practice run': { uz: 'Bir sinab kóring', ru: 'Попробуйте на примере' },
  'See how a client update goes from start to finish: the steps, the approvals and what would be sent. Nothing is sent.':
    {
      uz: 'Mijozga xabar beriş jarayoni boşidan oxirigaça qanday ótişini kóring: qadamlar, tasdiqlar va yuboriladigan xat. Heç narsa yuborilmaydi.',
      ru: 'Посмотрите от начала до конца, как готовится сообщение клиенту: шаги, согласования и что было бы отправлено. Ничего не отправляется.',
    },
  'Add your first piece of work': { uz: 'Birinçi vazifani qóşing', ru: 'Добавьте первую задачу' },
  'Write down one thing your team needs to do, and choose who does it.': {
    uz: 'Jamoangiz qilişi kerak bólgan bitta işni yozing va kim bajarişini tanlang.',
    ru: 'Запишите одно дело, которое нужно сделать команде, и выберите, кто его выполнит.',
  },
  'Setup is finished.': { uz: 'Sozlaş tugadi.', ru: 'Настройка завершена.' },
  'Every step you need is done. Finish setup at the bottom of this page.': {
    uz: 'Kerakli qadamlarning hammasi bajarildi. Sahifa oxirida sozlaşni yakunlang.',
    ru: 'Все нужные шаги сделаны. Завершите настройку внизу страницы.',
  },
  'Setup was finished earlier, and some steps need another look now.': {
    uz: 'Sozlaş avval tugagan, lekin ayrim qadamlarni yana kórib çiqiş kerak.',
    ru: 'Настройка была завершена, но некоторые шаги нужно посмотреть ещё раз.',
  },
  'Do these steps in any order. The optional ones can wait.': {
    uz: 'Qadamlarni istalgan tartibda bajaring. Ixtiyoriylarini keyinga qoldirsa bóladi.',
    ru: 'Выполняйте шаги в любом порядке. Необязательные могут подождать.',
  },
  'A practice run uses a made-up example. No real email, AI model or outside service is used.': {
    uz: 'Sinovda óylab topilgan misol işlatiladi. Haqiqiy xat, AI modeli yoki taşqi xizmat qatnaşmaydi.',
    ru: 'В пробном запуске вымышленный пример. Настоящие письма, модели ИИ и внешние сервисы не используются.',
  },
  'This only notes that setup is finished. Nothing starts or changes.': {
    uz: 'Bu faqat sozlaş tugaganini belgilaydi. Heç narsa işga tuşmaydi va ózgarmaydi.',
    ru: 'Это лишь отметка, что настройка закончена. Ничего не запускается и не меняется.',
  },
  'I have checked the steps above.': {
    uz: 'Yuqoridagi qadamlarni kórib çiqdim.',
    ru: 'Я просмотрел(а) шаги выше.',
  },
  'A second person has to check the brief and the email, and you are the only one here.': {
    uz: 'Tavsif va xatni ikkinçi xodim tekşirişi kerak, hozir esa bu yerda faqat ózingizsiz.',
    ru: 'Описание и письмо должен проверить второй человек, а вы здесь пока одни.',
  },
  'Invite a colleague first.': {
    uz: 'Avval hamkasbingizni taklif qiling.',
    ru: 'Сначала пригласите коллегу.',
  },
  'Your own reference for this client': {
    uz: 'Bu mijoz uçun óz belgingiz',
    ru: 'Ваше обозначение для этого клиента',
  },
  'A number or name from your sales records. Each one can be used once.': {
    uz: 'Savdo hujjatlaringizdagi raqam yoki nom. Har birini faqat bir marta işlatiş mumkin.',
    ru: 'Номер или название из ваших документов по продажам. Каждое можно использовать один раз.',
  },
  'Let them join': { uz: 'Qóşilişiga ruxsat beriş', ru: 'Впустить' },
  'Find a person': { uz: 'Xodimni qidiriş', ru: 'Найти сотрудника' },
  'Nobody here has that name.': {
    uz: 'Bunday ismli xodim topilmadi.',
    ru: 'Сотрудника с таким именем нет.',
  },
};
