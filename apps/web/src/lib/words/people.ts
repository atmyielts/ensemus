// People, teams, invitations, company setup and the Administration index.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const PEOPLE: Phrases = {
  'Everyone in your organization, what they can do here, and the teams they work in.': {
    uz: 'Taşkilotingizning barça xodimlari, ularning huquqlari va jamoalari.',
    ru: 'Все сотрудники организации, их права и команды, в которых они работают.',
  },
  'Invite someone': { uz: 'Xodim taklif qiliş', ru: 'Пригласить сотрудника' },
  'They are back and can sign in again. Repeating work that only they can see, if they have any, was left as it was. Ask them to check it.':
    {
      uz: 'Xodimning kirişi tiklandi, u yana tizimga kira oladi. Faqat uning ózi kóra oladigan takrorlanuvçi vazifalar bólsa, ular ózgarişsiz qoldi. Ularni tekşirib çiqişni sórang.',
      ru: 'Доступ возвращён, сотрудник снова может войти. Если у него есть регулярные задачи, которые видит только он, они остались без изменений. Попросите его их проверить.',
    },
  Members: { uz: 'Xodimlar', ru: 'Сотрудники' },
  'Owners look after the whole organization, including billing and who else is an owner. Admins invite people and set up teams, clients and connections. Members do their own work and see what is shared with them.':
    {
      uz: 'Taşkilot egasi butun taşkilotni, jumladan, tólovlarni va yana kim ega bólişini boşqaradi. Administrator xodimlarni taklif qiladi, jamoalar, mijozlar va ulanişlarni sozlaydi. Xodim óz vazifalarini bajaradi va ózi uçun oçilgan ma’lumotlarni kóradi.',
      ru: 'Владелец отвечает за всю организацию, включая оплату и назначение других владельцев. Администратор приглашает сотрудников, настраивает команды, клиентов и подключения. Сотрудник выполняет свои задачи и видит то, к чему ему открыли доступ.',
    },
  'Email addresses are only shown to owners and admins.': {
    uz: 'Email manzillar faqat taşkilot egalari va administratorlarga kórinadi.',
    ru: 'Адреса электронной почты видят только владельцы и администраторы.',
  },
  '(you)': { uz: '(siz)', ru: '(вы)' },
  'person:Disabled': { uz: 'Kirişi yopilgan', ru: 'Доступ закрыт' },
  'person:Disable': { uz: 'Kirişni yopiş', ru: 'Закрыть доступ' },
  'person:Disable {name}': { uz: 'Kirişni yopiş: {name}', ru: 'Закрыть доступ: {name}' },
  'Disable {name} now. They lose access on their next click, the invitations they made stop working, and open reviews they were asked for close.':
    {
      uz: '{name} uçun kiriş darhol yopiladi. Keyingi harakatidayoq u tizimdan foydalana olmay qoladi, u yuborgan takliflar bekor bóladi va undan kutilayotgan tekşiruvlar yopiladi.',
      ru: 'Закрыть доступ прямо сейчас: {name}. Доступ пропадёт при следующем же действии сотрудника, отправленные им приглашения перестанут работать, а проверки, которых от него ждали, закроются.',
    },
  'Bring back': { uz: 'Kirişni tiklaş', ru: 'Вернуть доступ' },
  'Bring back {name}': { uz: 'Kirişni tiklaş: {name}', ru: 'Вернуть доступ: {name}' },
  'Give {name} access again as {role}, with the teams and work they had. They are signed out everywhere and sign in again. Their API keys stay off, and their rules and repeating work wait until someone turns them on.':
    {
      uz: '{name} uçun kiriş tiklanadi (rol: {role}), avvalgi jamoalari va vazifalari saqlanadi. U barça qurilmalardan çiqarilgan, şuning uçun tizimga qaytadan kiradi. Uning API kalitlari óçirilgan holda qoladi, qoidalari va takrorlanuvçi vazifalari esa kimdir ularni yoqmaguniça işlamaydi.',
      ru: 'Вернуть доступ: {name}, роль: {role}. Команды и задачи сотрудника сохранятся. На всех устройствах ему нужно будет войти заново. Его ключи API останутся отключёнными, а правила и регулярные задачи не заработают, пока их кто-нибудь не включит.',
    },
  'Access for {name}': { uz: 'Rol: {name}', ru: 'Роль: {name}' },
  'role:Access': { uz: 'Rol', ru: 'Роль' },
  'Save access for {name}': { uz: 'Saqlaş, rol: {name}', ru: 'Сохранить роль: {name}' },
  'The only owner, so this stays as it is': {
    uz: 'Yagona egasi, şuning uçun rolini ózgartirib bólmaydi',
    ru: 'Единственный владелец, поэтому роль изменить нельзя',
  },
  'Only an owner can change this': {
    uz: 'Buni faqat taşkilot egasi ózgartira oladi',
    ru: 'Изменить это может только владелец',
  },
  'Enter their email address and choose what they can do. Ensemus makes a private link for you to send them, and they join when they open it.':
    {
      uz: 'Xodimning email manzilini kiriting va rolini tanlang. Ensemus şaxsiy havola yaratadi. Uni xodimga yuboring, havolani oçgaç, u taşkilotga qóşiladi.',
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
      uz: 'Havolani hozir nusxalang va xodimning şaxsan óziga yuboring: u faqat bir marta kórsatiladi. Havola faqat siz taklif qilgan email manzil uçun bir marta işlaydi. Muddati 7 kundan keyin yoki siz xodim taklif qiliş huquqini yóqotişingiz bilan tugaydi. Agar email manzil egasi tasdiqlanmagan bólsa, u qóşilişidan oldin uni şu yerda siz tasdiqlaysiz.',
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
  Confirm: { uz: 'Tasdiqlaş', ru: 'Подтвердить' },
  'Confirm {email}': { uz: 'Tasdiqlaş: {email}', ru: 'Подтвердить: {email}' },
  'Let {email} join. Someone holding this link signed in with this address, but nothing has proven the address is theirs. Only confirm if you have checked with them.':
    {
      uz: '{email} manzili bilan qóşilişga ruxsat beriş. Kimdir şu havola orqali kirib, şu manzilni kórsatdi, lekin manzil haqiqatan uniki ekani tasdiqlanmagan. Faqat xodimning ózidan aniqlagan bólsangizgina tasdiqlang.',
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
    uz: 'Bu vazifalarning har biriga yangi mas’ul xodim kerak.',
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
      uz: 'Tanlangan xodim bu vazifaga mas’ul bóladi. Hozir bu vazifani heç bir faol xodim oça olmaydi. U vazifadagi hamma narsani óqiy oladi, siz esa yóq, agar ózingizni tanlamasangiz. Bu amal tarixda qayd etiladi va taşkilotning boşqa egalariga xabar beriladi.',
      ru: 'Выбранный сотрудник станет ответственным за задачу. Сейчас её не может открыть ни один действующий сотрудник. Он сможет прочитать в ней всё, а вы нет, если только не выберете себя. Это действие сохранится в истории, а другие владельцы получат уведомление.',
    },
  'Make them the owner': { uz: 'Mas’ul etib tayinlaş', ru: 'Назначить ответственным' },
  'Teams show who works together. A team can sit inside a larger one.': {
    uz: 'Jamoalar kim kim bilan işlaşini kórsatadi. Jamoa kattaroq jamoa tarkibiga kirişi mumkin.',
    ru: 'Команды показывают, кто с кем работает. Одна команда может входить в состав другой, более крупной.',
  },
  'No teams yet': { uz: 'Hali jamoa yóq', ru: 'Команд пока нет' },
  'Create the first one below, then add the people who work in it.': {
    uz: 'Quyida birinçi jamoani yarating, sóng unda işlaydigan xodimlarni qóşing.',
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
    uz: '{count} nafar xodim bu jamoadan çiqadi. Ular taşkilotda qoladi.',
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
      uz: 'Bu jamoa Google yoki Microsoft guruhidan olingan. Uning tarkibi, nomi va mavjudligi óşa yerda belgilanadi, ózgarişlar bu yerga ózi kelib tuşadi.',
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
    uz: 'Hamkasblaringiz sizni bu yerda şunday kóradi. Email manzilingiz va maxfiy vazifalaringiz esa faqat ózingizga kórinadi.',
    ru: 'Так вас видят здесь коллеги. Кроме того, вам показаны ваш адрес и ваши личные задачи.',
  },
  'What they answer for and what is waiting on them, as far as you can see it.': {
    uz: 'Xodim nimalarga mas’ul va undan nima kutilmoqda. Faqat sizga oçiq bólgan qismi kórsatiladi.',
    ru: 'За что отвечает сотрудник и чего от него ждут. Показано только то, к чему у вас есть доступ.',
  },
  '{name} no longer has access here. What they owned stays under their name until someone else takes it over.':
    {
      uz: '{name} endi bu yerga kira olmaydi. U mas’ul bólgan hamma narsa boşqa xodimga topşirilguniça uning nomida qoladi.',
      ru: '{name}: доступ закрыт. Всё, за что отвечал сотрудник, числится за ним, пока не будет передано другому.',
    },
  'Waiting on you': { uz: 'Sizdan kutilayotgan işlar', ru: 'Ожидается от вас' },
  'Waiting on {name}': { uz: 'Kutilayotgan işlar: {name}', ru: 'Ожидается от сотрудника: {name}' },
  'Nothing is waiting': { uz: 'Kutilayotgan iş yóq', ru: 'Ничего не ожидает' },
  'Decisions somebody asked you for, and finished work only you can confirm, show here.': {
    uz: 'Sizdan sóralgan qarorlar va faqat siz tasdiqlay oladigan tugallangan vazifalar şu yerda kórinadi.',
    ru: 'Здесь появятся решения, которых ждут от вас, и выполненные задачи, подтвердить которые можете только вы.',
  },
  'Decisions somebody asked {name} for, and finished work only {name} can confirm, show here.': {
    uz: 'Bu xodimdan ({name}) sóralgan qarorlar va faqat u tasdiqlay oladigan tugallangan vazifalar şu yerda kórinadi.',
    ru: 'Здесь появятся решения, которых ждут от этого сотрудника ({name}), и выполненные задачи, подтвердить которые может только он.',
  },
  'Decisions to make': { uz: 'Qabul qilinadigan qarorlar', ru: 'Решения, которые нужно принять' },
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
    uz: 'Bu xodim mas’ul bólgan va sizga oçiq tugallanmagan vazifalar şu yerda kórinadi.',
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
      uz: 'Rahbaringiz tasdiǵi kerak bólgan jarayonni boşlaganingizda, sórov şu xodimga yuboriladi. Bu heç kimga qóşimça ruxsat bermaydi.',
      ru: 'Когда вы запускаете процесс, в котором нужно согласование вашего руководителя, запрос приходит этому сотруднику. Дополнительного доступа это никому не даёт.',
    },
  'When {name} starts a workflow that asks for their manager’s approval, it goes to this person. It gives nobody access to anything.':
    {
      uz: '{name} rahbar tasdiǵi kerak bólgan jarayonni boşlaganida, sórov şu yerda kórsatilgan rahbarga yuboriladi. Bu heç kimga qóşimça ruxsat bermaydi.',
      ru: 'Когда {name} запускает процесс, в котором нужно согласование руководителя, запрос приходит указанному здесь сотруднику. Дополнительного доступа это никому не даёт.',
    },
  'No manager': { uz: 'Rahbarsiz', ru: 'Без руководителя' },
  'Save manager': { uz: 'Rahbarni saqlaş', ru: 'Сохранить руководителя' },
  'Your company’s sign-in and security, connected tools, and how AI is used and paid for.': {
    uz: 'Kompaniyangizga kiriş va xavfsizlik, ulangan xizmatlar, AI’dan foydalaniş va uning xarajatlari.',
    ru: 'Вход и безопасность в вашей компании, подключённые сервисы, использование ИИ и расходы на него.',
  },
  'Organization controls': { uz: 'Taşkilot sozlamalari', ru: 'Управление организацией' },
  'Changes here apply to everyone in your company. Each page explains what it affects.': {
    uz: 'Bu yerdagi ózgarişlar kompaniyangizdagi barça xodimlarga ta’sir qiladi. Har bir sahifada nimalar ózgarişi tuşuntirilgan.',
    ru: 'Изменения здесь касаются всех сотрудников компании. На каждой странице объясняется, на что они влияют.',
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
    uz: 'E’tibor talab qiladigan holat çiqsa, AI modellari işini vaqtinça tóxtatiş.',
    ru: 'Приостановка работы моделей ИИ, когда что-то требует внимания.',
  },
  'Set the most any assistant published here may be given.': {
    uz: 'Bu yerda e’lon qilinadigan har qanday yordamçiga beriladigan huquq va imkoniyatlar çegarasi.',
    ru: 'Предел прав и возможностей для любого ассистента, опубликованного здесь.',
  },
  'Choose which publishers may provide signed skill packages for your company.': {
    uz: 'Kompaniyangizga imzolangan kónikmalarni kimlar yetkazib berişi mumkinligini tanlaş.',
    ru: 'Выбор поставщиков, которые могут предоставлять вашей компании подписанные навыки.',
  },
  'Inspect recorded sharing decisions and compare a proposed provider.': {
    uz: 'Ma’lumot yuborişga oid qarorlar tarixini kóriş va yangi AI xizmatini soliştiriş.',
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
      uz: 'Kompaniyani taşkilot egasi yoki administrator sozlaydi. Siz esa óz vazifalaringizni yaratib, bajaraverişingiz mumkin.',
      ru: 'Настройкой компании занимается владелец организации или администратор. Создавать и выполнять свои задачи вы можете уже сейчас.',
    },
  'Set up your company': {
    uz: 'Kompaniyangizni işga tayyorlang',
    ru: 'Подготовьте компанию к работе',
  },
  'A few steps to get your company ready. Steps marked optional can wait: everything else works without them.':
    {
      uz: 'Kompaniyangizni işga tayyorlaş uçun bir neça qadam. Ixtiyoriy deb belgilangan qadamlarni keyinga qoldiriş mumkin: qolgan hamma narsa ularsiz ham işlaydi.',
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
      uz: 'Ma’lumotlarni kim kóra olişini, ular qançalik maxfiy ekanini va qaysi AI modellariga yuboriş mumkinligini kompaniyangiz hal qiladi. Maxfiy ma’lumot qóşişdan oldin har bir manba kimlarga oçiqligini, yozuvlar qança vaqt saqlanişini va AI modeli egasi bólgan kompaniya ma’lumotlar bilan nima qilişini tekşirib oling.',
      ru: 'Ваша компания сама решает, кто видит её информацию, насколько она конфиденциальна и каким моделям ИИ её можно отправлять. Прежде чем добавлять конфиденциальные данные, проверьте, кому открыт каждый источник, сколько хранятся записи и что делает с данными компания, которой принадлежит модель ИИ.',
    },
  'Adding a model or a knowledge source does not make it ready to use, or prove that it connects. Check its status on its own page. Work needs no AI model, and actions outside Ensemus need their own approval.':
    {
      uz: 'AI modeli yoki bilimlar bazasiga manba qóşilgani uning tayyorligini yoki ulaniş işlayotganini bildirmaydi. Holatini óz sahifasida tekşiring. Vazifalar bilan işlaş uçun AI modeli kerak emas, Ensemus’dan taşqaridagi amallar esa alohida tasdiq talab qiladi.',
      ru: 'Если модель или источник для базы знаний добавлены, это ещё не значит, что они готовы к работе и подключение действует. Проверьте состояние на их собственных страницах. Для работы с задачами модель ИИ не нужна, а действия за пределами Ensemus требуют отдельного согласования.',
    },
  'Core setup was confirmed. The required records are currently present.': {
    uz: 'Asosiy sozlaş tasdiqlangan. Hozir kerakli hamma narsa joyida.',
    ru: 'Основная настройка подтверждена. Сейчас всё необходимое на месте.',
  },
  'The required records are present. Confirm core setup below.': {
    uz: 'Kerakli hamma narsa joyida. Quyida asosiy sozlaş tugaganini tasdiqlang.',
    ru: 'Всё необходимое на месте. Подтвердите основную настройку ниже.',
  },
  'Core setup was confirmed earlier. Some required records need attention now.': {
    uz: 'Asosiy sozlaş avval tasdiqlangan. Hozir esa ba’zi majburiy qadamlar e’tibor talab qiladi.',
    ru: 'Основная настройка была подтверждена раньше. Сейчас некоторые обязательные шаги требуют внимания.',
  },
  'Complete the required steps below. The optional ones can wait.': {
    uz: 'Quyidagi majburiy qadamlarni bajaring. Ixtiyoriylarini keyinga qoldirsa bóladi.',
    ru: 'Выполните обязательные шаги ниже. Необязательные могут подождать.',
  },
  'Acknowledge responsibilities': { uz: 'Tanişganimni tasdiqlaş', ru: 'Подтвердить ознакомление' },
  'I have read the data and model responsibilities above.': {
    uz: 'Yuqoridagi ma’lumotlar va AI modellari uçun mas’uliyat haqidagi matnni óqib çiqdim.',
    ru: 'Текст выше об ответственности за данные и модели ИИ мной прочитан.',
  },
  'Rehearse again': { uz: 'Yana sinab kóriş', ru: 'Повторить пробный запуск' },
  'Run the first rehearsal': { uz: 'Birinçi sinovni boşlaş', ru: 'Начать первый пробный запуск' },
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
  'rehearsal:Needs attention': { uz: 'e’tibor talab qiladi', ru: 'требует внимания' },
  'Read the rehearsal report': {
    uz: 'Sinov hisobotini óqiş',
    ru: 'Открыть отчёт о пробном запуске',
  },
  'A passed rehearsal verifies the fixed scenario only. No real email, model or external provider was used.':
    {
      uz: 'Sinov muvaffaqiyatli ótgani faqat tayyor misol tekşirilganini bildiradi. Haqiqiy xat yuborilmagan, AI modeli va taşqi xizmatlardan foydalanilmagan.',
      ru: 'Успешный пробный запуск проверяет только готовый пример. Настоящие письма не отправлялись, модель ИИ и внешние сервисы не использовались.',
    },
  'Refresh the current status': { uz: 'Holatni yangilaş', ru: 'Обновить состояние' },
  'Confirm core setup': { uz: 'Asosiy sozlaşni tasdiqlaş', ru: 'Подтвердить основную настройку' },
  'This records one historical confirmation. It does not activate a model, start execution or certify an external provider.':
    {
      uz: 'Bu tasdiq tarixda bir marta qayd etiladi. U AI modelini yoqmaydi, heç narsani işga tuşirmaydi va taşqi xizmat tekşirilganini bildirmaydi.',
      ru: 'Подтверждение один раз сохранится в истории. Оно не включает модель ИИ, ничего не запускает и не означает, что внешний сервис проверен.',
    },
  'I reviewed the current records and responsibility statement.': {
    uz: 'Hozirgi holatni va mas’uliyat haqidagi matnni kórib çiqdim.',
    ru: 'Текущее состояние и текст об ответственности мной проверены.',
  },
  'Add an example company to see how it looks': {
    uz: 'Qanday kórinişini bilmoqçi bólsangiz, namunaviy kompaniya qóşing',
    ru: 'Добавьте компанию-пример, чтобы увидеть, как всё выглядит',
  },
  'Example companies': { uz: 'Namunaviy kompaniyalar', ru: 'Компании-примеры' },
  'Back to getting started': {
    uz: 'Kompaniyani işga tayyorlaşga qaytiş',
    ru: 'Назад к подготовке компании',
  },
  "Add a made-up company's clients, project and work to see how Ensemus looks with something in it. Every name starts with “Example”. Nothing is sent to anyone, and no assistant runs.":
    {
      uz: 'Tóldirilgan Ensemus qanday kórinişini bilmoqçi bólsangiz, óylab topilgan kompaniyaning mijozlari, loyihasi va vazifalarini qóşing. Barça nomlar “Example” sózi bilan boşlanadi. Heç kimga heç narsa yuborilmaydi, yordamçilar işga tuşmaydi.',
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
    uz: 'Qóşildi. Vazifalari sizning vazifalaringiz róyxatida.',
    ru: 'Добавлено. Задачи появились в вашем списке задач.',
  },
  'Removed. Its open work was cancelled and its project and clients were archived.': {
    uz: 'Olib taşlandi. Tugallanmagan vazifalari bekor qilindi, loyihasi va mijozlari arxivlandi.',
    ru: 'Убрано. Незавершённые задачи отменены, проект и клиенты перенесены в архив.',
  },
  '{count} items were left as they were, because the usual rules refused the change. Open the example project to see what is still open, then try again.':
    {
      uz: '{count} ta narsa ózgarişsiz qoldi, çunki odatdagi qoidalar ózgartirişga yól qóymadi. Namunaviy loyihani oçib, nimalar tugallanmaganini kóring va qayta urinib kóring.',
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
    uz: '{clients}, bitta loyiha va {work}, muddatlari yaqin ikki hafta içida.',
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
      uz: 'Maxfiy ma’lumot qóşişdan oldin kompaniyangiz ruxsatlarni, ma’lumot yuboriş mumkin bólgan joylarni va AI modellaridan foydalanişni qanday nazorat qilişini óqib çiqing.',
      ru: 'Прежде чем добавлять конфиденциальные данные, прочитайте, как компания управляет доступом, разрешёнными получателями и использованием моделей ИИ.',
    },
  'Company settings': { uz: 'Kompaniya sozlamalari', ru: 'Настройки компании' },
  'Where company data must stay (optional)': {
    uz: 'Kompaniya ma’lumotlari qayerda qolişi şart (ixtiyoriy)',
    ru: 'Где должны оставаться данные компании (необязательно)',
  },
  'An owner can require your home region for all information, or only for the more private kinds. AI models outside that region are then refused. The page also shows where files, backups and everything else are kept.':
    {
      uz: 'Taşkilot egasi barça ma’lumotlar yoki faqat maxfiyroqlari asosiy hududingizda qolişini talab qilişi mumkin. Şunda bu hududdan taşqaridagi AI modellariga ruxsat berilmaydi. Sahifada fayllar, zaxira nusxalar va boşqa ma’lumotlar qayerda saqlanişi ham kórsatilgan.',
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
      uz: 'Siz qoida belgilamaguningizça hamma narsa saqlanadi. Agar kompaniyangizda biror ma’lumotni qança saqlaş kelişilgan bólsa, uni şu yerda belgilang. Óçirişga huquqiy taqiq qóyilgan ma’lumotlar óçirilmaydi.',
      ru: 'Пока вы не зададите правило, хранится всё. Если в компании решено, сколько что-то хранить, укажите это здесь. Данные, на удаление которых действует юридический запрет, не удаляются.',
    },
  'Skip how long records are kept for now': {
    uz: 'Saqlaş muddatini hozirça ótkazib yuboriş',
    ru: 'Пока пропустить срок хранения',
  },
  'Invite your team': { uz: 'Jamoangizni taklif qiling', ru: 'Пригласите коллег' },
  'A second active person or a current invitation is recorded.': {
    uz: 'Taşkilotda sizdan taşqari yana bir faol xodim yoki amaldagi taklif bólişi kerak.',
    ru: 'В организации нужен ещё хотя бы один действующий сотрудник или действующее приглашение.',
  },
  'People and invitations': { uz: 'Xodimlar va takliflar', ru: 'Сотрудники и приглашения' },
  'Set up your company structure': {
    uz: 'Kompaniya tuzilmasini kiriting',
    ru: 'Настройте структуру компании',
  },
  'At least one team or a project you can read is recorded.': {
    uz: 'Kamida bitta jamoa yoki sizga oçiq loyiha bólişi kerak.',
    ru: 'Нужна хотя бы одна команда или проект, к которому у вас есть доступ.',
  },
  'Add a trusted source (optional)': {
    uz: 'Işonçli manba qóşing (ixtiyoriy)',
    ru: 'Добавьте надёжный источник (необязательно)',
  },
  'A source has been added. Indexing, freshness and provider authorization are checked on its own page.':
    {
      uz: 'Kamida bitta manba qóşilgan bólişi kerak. Manba qidiruvga tayyormi, yangilanganmi va ulangan xizmat ruxsat berganmi, bular uning óz sahifasida tekşiriladi.',
      ru: 'Нужен хотя бы один добавленный источник. Готов ли он к поиску, актуален ли и разрешил ли доступ подключённый сервис, проверяется на его странице.',
    },
  'Skip a knowledge source for now': {
    uz: 'Manba qóşişni hozirça ótkazib yuboriş',
    ru: 'Пока пропустить добавление источника',
  },
  'Add a model profile (optional)': {
    uz: 'AI modelini qóşing (ixtiyoriy)',
    ru: 'Добавьте модель ИИ (необязательно)',
  },
  'An active profile is configured. That does not prove provider connectivity, model quality or live qualification.':
    {
      uz: 'Kamida bitta AI modeli sozlangan va yoqilgan bólişi kerak. Bu ulaniş işlayotganini, javoblar sifatli ekanini yoki model amalda sinalganini isbotlamaydi.',
      ru: 'Нужна хотя бы одна настроенная и включённая модель ИИ. Это не доказывает, что подключение работает, ответы качественные и модель проверена в деле.',
    },
  'Model profiles': { uz: 'AI modellari', ru: 'Модели ИИ' },
  'Skip model setup for now': {
    uz: 'AI modelini sozlaşni hozirça ótkazib yuboriş',
    ru: 'Пока пропустить настройку модели ИИ',
  },
  'Protect your account': { uz: 'Hisobingizni himoyalang', ru: 'Защитите свой аккаунт' },
  'Your current account has a second factor enrolled. Setup adds no new MFA prompt to ordinary work.':
    {
      uz: 'Hisobingizda ikki bosqiçli kiriş yoqilgan bólişi kerak. Kompaniyani sozlaş kundalik işga qóşimça kod sóraşni qóşmaydi.',
      ru: 'В вашем аккаунте должен быть включён двухэтапный вход. Настройка компании не добавляет новых запросов кода в повседневной работе.',
    },
  'Set up a second factor': { uz: 'Ikki bosqiçli kirişni yoqiş', ru: 'Включить двухэтапный вход' },
  'Rehearse the first workflow': {
    uz: 'Birinçi jarayonni sinab kóring',
    ru: 'Проведите пробный запуск первого процесса',
  },
  'Run the actual bundled client status update as a pure rehearsal. It shows possible steps, approvals and sends without performing them.':
    {
      uz: 'Ensemus’dagi tayyor jarayonni, ya’ni mijozga iş holati haqida xabar berişni sinab kóring. Sinov mumkin bólgan qadamlar, tasdiqlar va yuborişlarni kórsatadi, lekin ularning heç birini bajarmaydi.',
      ru: 'Попробуйте готовый процесс из Ensemus, который сообщает клиенту о ходе работы. Пробный запуск покажет возможные шаги, согласования и отправки, но ничего из этого не выполнит.',
    },
  'Open Studio': { uz: 'Studiyani oçiş', ru: 'Открыть Студию' },
  'Create your first Work': { uz: 'Birinçi vazifangizni yarating', ru: 'Создайте первую задачу' },
  'At least one Work item is currently readable. Creating it does not start an assistant or send a message.':
    {
      uz: 'Sizga oçiq kamida bitta vazifa bólişi kerak. Vazifa yaratiş yordamçini işga tuşirmaydi va heç kimga xabar yubormaydi.',
      ru: 'Нужна хотя бы одна задача, к которой у вас есть доступ. Создание задачи не запускает ассистента и не отправляет сообщений.',
    },
  'Skipped for now': { uz: 'Hozirça ótkazib yuborilgan', ru: 'Пока пропущено' },
  'To do': { uz: 'Bajariliş kerak', ru: 'Нужно сделать' },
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
    uz: 'Óşa hamkasbingiz xatning aniq matni va qabul qiluvçisini tasdiqlaydi. Ungaça heç narsa yuborilmaydi.',
    ru: 'Тот же коллега согласует получателя и точный текст письма. До этого ничего не отправляется.',
  },
  'Only owners and admins start onboarding': {
    uz: 'Buni faqat taşkilot egasi va administratorlar boşlay oladi',
    ru: 'Начать могут только владельцы и администраторы',
  },
  'Your role cannot start client onboarding. Ask an owner or admin of your organization to start it for you.':
    {
      uz: 'Sizning rolingiz yangi mijoz bilan iş boşlaşga ruxsat bermaydi. Taşkilotingiz egasi yoki administratoridan buni siz uçun boşlab berişni sórang.',
      ru: 'Ваша роль не позволяет начать работу с новым клиентом. Попросите об этом владельца или администратора организации.',
    },
  'Welcome a new client in four checked steps. Nothing reaches the client until a second person has approved the exact email.':
    {
      uz: 'Yangi mijozni tórtta tekşiriladigan qadamda kutib oling. Ikkinçi xodim xatning aniq matnini tasdiqlamaguniça mijozga heç narsa yuborilmaydi.',
      ru: 'Встретьте нового клиента за четыре проверяемых шага. Клиент ничего не получит, пока другой сотрудник не согласует точный текст письма.',
    },
  'Email sending is switched off for this Ensemus installation, so the welcome email could never go out and onboarding cannot start. Whoever runs Ensemus for your organization can switch it on.':
    {
      uz: 'Ensemus’ingizda email yuboriş óçirilgan, şuning uçun tanişuv xati yuborilmaydi va yangi mijoz bilan işni boşlab bólmaydi. Uni taşkilotingizda Ensemus’ni boşqaradigan mutaxassis yoqa oladi.',
      ru: 'В вашем Ensemus отключена отправка электронной почты, поэтому приветственное письмо не уйдёт и начать работу с клиентом нельзя. Включить отправку может специалист, который обслуживает Ensemus в вашей организации.',
    },
  'Connect an email account first': {
    uz: 'Avval email hisobini ulang',
    ru: 'Сначала подключите почту',
  },
  'Go to Connections': { uz: 'Ulanişlarga ótiş', ru: 'Перейти к подключениям' },
  'The welcome email needs an account to go out from, and none is connected and working yet. Connect one, then come back here to start.':
    {
      uz: 'Tanişuv xatini yuboriş uçun email hisobi kerak, hozirça işlaydigan ulangan hisob yóq. Hisobni ulang, sóng boşlaş uçun şu yerga qayting.',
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
  'Deal reference': { uz: 'Bitim raqami', ru: 'Номер сделки' },
  'A reference from your sales records. One onboarding is allowed per deal.': {
    uz: 'Savdo hujjatlaringizdagi raqam yoki belgi. Har bir bitim bóyiça işni faqat bir marta boşlaş mumkin.',
    ru: 'Номер или обозначение из ваших записей о продажах. По каждой сделке начать работу можно только один раз.',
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
    uz: 'Tanişuv xati yuboriladigan email hisobi.',
    ru: 'Почтовый ящик, с которого уйдёт приветственное письмо.',
  },
  'Choose an email account': { uz: 'Email hisobini tanlang', ru: 'Выберите почтовый ящик' },
  'Client contact email': {
    uz: 'Mijoz vakilining email manzili',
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
      uz: 'Tanişuv xati tasdiqlovçi aniq matnni tekşirişini kutmoqda. Xat yuborilgaç, iş yakunlanişi uçun poçta xizmati yuborilganini tasdiqlaşi kerak.',
      ru: 'Приветственное письмо ждёт, пока согласующий проверит точный текст. После отправки почтовый сервис должен её подтвердить, и только тогда работа завершится.',
    },
  'Ensemus could not confirm that the welcome email was delivered. It has not been sent again automatically. Check the email and its receipt before deciding what to do.':
    {
      uz: 'Ensemus tanişuv xati yetib borganini tasdiqlay olmadi. Xat avtomatik ravişda qayta yuborilmadi. Qaror qilişdan oldin xatni va poçta xizmati tasdiǵini tekşiring.',
      ru: 'Ensemus не удалось подтвердить, что приветственное письмо доставлено. Автоматически оно повторно не отправлялось. Прежде чем решать, что делать, проверьте письмо и подтверждение от почтового сервиса.',
    },
  'Done. The brief was reviewed, and the email service confirmed the welcome email was sent.': {
    uz: 'Tayyor. Ma’lumotnoma tekşirildi, poçta xizmati tanişuv xati yuborilganini tasdiqladi.',
    ru: 'Готово. Справка проверена, почтовый сервис подтвердил отправку приветственного письма.',
  },
  'Onboarding stopped before it could finish. Open its work to see where it got to.': {
    uz: 'Iş oxiriga yetmasdan tóxtadi. Qayerda tóxtaganini kóriş uçun tegişli vazifani oçing.',
    ru: 'Работа остановилась, не дойдя до конца. Откройте связанную задачу, чтобы увидеть, на каком этапе.',
  },
  'Ensemus is setting up the onboarding work. This page follows along as it moves on.': {
    uz: 'Ensemus kerakli vazifalarni yaratmoqda. Iş siljigan sari bu sahifa yangilanib boradi.',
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
      uz: 'Iş tóxtadi: ma’lumotnoma tayyorlaydigan tasdiqlangan yordamçi yoki uning AI modeli mavjud emas edi. Qayta boşlaşdan oldin administratordan e’lon qilingan yordamçini, faol AI modelini va byudjetni tekşirişni sórang.',
      ru: 'Работа остановлена: утверждённый ассистент, который готовит справку, или его модель ИИ были недоступны. Прежде чем начинать заново, попросите администратора проверить опубликованного ассистента, включённую модель и бюджет.',
    },
  'The person who requested this no longer has the access needed to continue. Ask an administrator to review their membership and permissions.':
    {
      uz: 'Buni boşlagan xodimda davom etiş uçun zarur ruxsat endi yóq. Administratordan uning taşkilotdagi holati va ruxsatlarini tekşirişni sórang.',
      ru: 'У сотрудника, который это начал, больше нет нужного доступа. Попросите администратора проверить его статус в организации и права.',
    },
  'A named owner or reviewer is no longer available. Check their current membership before starting another onboarding.':
    {
      uz: 'Tanlangan mas’ul yoki tekşiruvçi endi mavjud emas. Qayta boşlaşdan oldin ularning taşkilotda faol ekanini tekşiring.',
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
      uz: 'Xat yetib borganini tasdiqlab bólmadi. U avtomatik ravişda qayta yuborilmadi. Qaror qilişdan oldin yuboriş amalini va uning tasdiǵini tekşiring.',
      ru: 'Доставку письма подтвердить не удалось. Автоматически оно повторно не отправлялось. Прежде чем решать, что делать, проверьте отправку и её подтверждение.',
    },
  'Onboarding stopped because its saved inputs or permissions could not be confirmed. Open the linked work to review the current details.':
    {
      uz: 'Iş tóxtadi: kiritilgan ma’lumotlar yoki ruxsatlarni tasdiqlab bólmadi. Boǵlangan vazifani oçib, hozirgi ma’lumotlarni tekşiring.',
      ru: 'Работа остановлена: не удалось подтвердить введённые данные или права доступа. Откройте связанную задачу и проверьте текущие сведения.',
    },
  'invitations:Waiting for an answer': { uz: 'Javob kutilayotgan takliflar', ru: 'Ожидают ответа' },
};
