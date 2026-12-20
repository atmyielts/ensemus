// Clients and projects.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const RELATIONSHIPS: Phrases = {
  'Archived clients and projects': {
    uz: 'Arxivdagi mijozlar va loyihalar',
    ru: 'Клиенты и проекты в архиве',
  },
  'Put away, and left out of lists and choices. Open one to read what it holds, or to bring it back.':
    {
      uz: 'Arxivdagi mijoz va loyihalar róyxatlarda kórinmaydi, ularni tanlab ham bólmaydi. Kóriş yoki arxivdan qaytariş uçun keraklisini oçing.',
      ru: 'Клиенты и проекты из архива не показываются в списках и при выборе. Откройте нужный, чтобы посмотреть его данные или вернуть из архива.',
    },
  'The companies you do work for, and the projects that group that work, so everyone can see what belongs together and who may see it.':
    {
      uz: 'Siz xizmat kórsatadigan kompaniyalar va ular bóyiça loyihalar. Qaysi vazifa qayerga tegişli va uni kim kóra oladi, hammaga aniq bóladi.',
      ru: 'Компании, для которых вы работаете, и проекты, по которым сгруппированы задачи. Сразу видно, что к чему относится и кому доступно.',
    },
  'Back to current ones': { uz: 'Amaldagilariga qaytiş', ru: 'Вернуться к действующим' },
  'See archived': { uz: 'Arxivni kóriş', ru: 'Открыть архив' },
  Clients: { uz: 'Mijozlar', ru: 'Клиенты' },
  'A client keeps its projects and work together. Each client has an owner, who decides who else can see it.':
    {
      uz: 'Mijozning loyihalari va vazifalari bir joyda turadi. Har bir mijozning mas’uli bor, uni yana kim kóra olişini u hal qiladi.',
      ru: 'На странице клиента собраны его проекты и задачи. У каждого клиента есть ответственный, он решает, кому ещё виден клиент.',
    },
  'No archived clients': { uz: 'Arxivda mijozlar yóq', ru: 'В архиве нет клиентов' },
  'No clients yet': { uz: 'Hali mijozlar yóq', ru: 'Клиентов пока нет' },
  'A client’s owner can archive it from its own page. It then appears here.': {
    uz: 'Mijozni mas’ul xodim uning sahifasida arxivlaşi mumkin. Şundan keyin u şu yerda kórinadi.',
    ru: 'Отправить клиента в архив может ответственный на странице клиента. После этого клиент появится здесь.',
  },
  'Add the first company you do work for below. You can then group its work into projects and choose who can see it.':
    {
      uz: 'Quyida birinçi mijozingizni qóşing. Keyin vazifalarini loyihalarga ajratasiz va uni kim kóra olişini tanlaysiz.',
      ru: 'Добавьте ниже первую компанию, для которой вы работаете. Затем можно распределить её задачи по проектам и выбрать, кому она видна.',
    },
  'An owner or admin adds clients. Once they do, the ones you can see appear here.': {
    uz: 'Mijozlarni taşkilot egasi yoki administrator qóşadi. Qóşilgaç, siz kóra oladiganlari şu yerda çiqadi.',
    ru: 'Клиентов добавляет владелец организации или администратор. После этого здесь появятся те, кто доступен вам.',
  },
  'Who can see it is not known': {
    uz: 'Kim kóra olişi noma’lum',
    ru: 'Неизвестно, кому это видно',
  },
  'Manage access': { uz: 'Ruxsatlarni sozlaş', ru: 'Настроить доступ' },
  'Client name': { uz: 'Mijoz nomi', ru: 'Название клиента' },
  'Who can see this client': { uz: 'Mijozni kim kóra oladi', ru: 'Кому виден клиент' },
  'You, named people and administrators': {
    uz: 'Siz, tanlangan xodimlar, taşkilot egalari va administratorlar',
    ru: 'Вы, выбранные сотрудники, владельцы и администраторы',
  },
  'Only you and named people': {
    uz: 'Faqat siz va tanlangan xodimlar',
    ru: 'Только вы и выбранные сотрудники',
  },
  'Add client': { uz: 'Mijoz qóşiş', ru: 'Добавить клиента' },
  Projects: { uz: 'Loyihalar', ru: 'Проекты' },
  'A project groups the work for one job, such as a website refresh. Open one to see its work.': {
    uz: 'Loyihada bitta iş bóyiça vazifalar turadi, masalan, saytni yangilaş. Vazifalarni kóriş uçun loyihani oçing.',
    ru: 'В проекте собраны задачи по одному заказу, например обновлению сайта. Откройте проект, чтобы увидеть его задачи.',
  },
  'No archived projects': { uz: 'Arxivda loyihalar yóq', ru: 'В архиве нет проектов' },
  'No projects yet': { uz: 'Hali loyihalar yóq', ru: 'Проектов пока нет' },
  'A project can be archived from its own page. It then appears here.': {
    uz: 'Loyihani uning óz sahifasida arxivlaş mumkin. Şundan keyin loyiha şu yerda kórinadi.',
    ru: 'Проект можно отправить в архив на его странице. После этого он появится здесь.',
  },
  'Add one below, with its client if it has one, and its work will appear together.': {
    uz: 'Quyida loyiha qóşing va mijozi bólsa, uni kórsating. Şunda loyiha vazifalari bir joyda kórinadi.',
    ru: 'Добавьте проект ниже и укажите клиента, если он есть. Все задачи проекта будут собраны в одном месте.',
  },
  'An owner or admin adds projects. Once they do, they appear here.': {
    uz: 'Loyihalarni taşkilot egasi yoki administrator qóşadi. Qóşilgaç, ular şu yerda kórinadi.',
    ru: 'Проекты добавляет владелец организации или администратор. После этого они появятся здесь.',
  },
  'For {clientName}': { uz: 'Mijoz: {clientName}', ru: 'Клиент: {clientName}' },
  'No client': { uz: 'Mijozsiz', ru: 'Без клиента' },
  'Project name': { uz: 'Loyiha nomi', ru: 'Название проекта' },
  'Client (optional)': { uz: 'Mijoz (ixtiyoriy)', ru: 'Клиент (необязательно)' },
  'Add project': { uz: 'Loyiha qóşiş', ru: 'Добавить проект' },
  'Its projects, the work going on for it, and what your company knows about it.': {
    uz: 'Mijozning loyihalari, hozirgi vazifalar va kompaniyangizda u haqida bor ma’lumotlar.',
    ru: 'Проекты клиента, текущие задачи и всё, что о нём известно вашей компании.',
  },
  'Choose named people': { uz: 'Xodimlarni tanlaş', ru: 'Выбрать сотрудников' },
  'This client was archived on {when}. It is left out of lists and choices, and everything it holds can still be read here.':
    {
      uz: 'Mijoz arxivlangan: {when}. U róyxatlarda kórinmaydi va uni tanlab bólmaydi, lekin barça ma’lumotlarini şu yerda óqiş mumkin.',
      ru: 'Клиент отправлен в архив: {when}. Его нет в списках и при выборе, но все его данные по-прежнему доступны здесь.',
    },
  'You can bring it back below.': {
    uz: 'Uni quyida arxivdan qaytarişingiz mumkin.',
    ru: 'Вернуть его из архива можно ниже.',
  },
  'Work going on now': { uz: 'Hozirgi vazifalar', ru: 'Текущие задачи' },
  '{count} pieces of work you can see are open. The {listed} due soonest are listed.': {
    uz: 'Sizga kórinadigan tugallanmagan vazifalar: {count} ta. Muddati eng yaqin {listed} tasi kórsatilgan.',
    ru: {
      one: 'Вам видна {count} незавершённая задача. Показано ближайших по сроку: {listed}.',
      few: 'Вам видны {count} незавершённые задачи. Показано ближайших по сроку: {listed}.',
      many: 'Вам видно {count} незавершённых задач. Показано ближайших по сроку: {listed}.',
    },
  },
  'Open work in its projects that you can see, with what is due soonest first.': {
    uz: 'Mijoz loyihalaridagi sizga kórinadigan tugallanmagan vazifalar. Avval muddati yaqinlari turadi.',
    ru: 'Незавершённые задачи из проектов клиента, которые вам видны. Сначала ближайшие по сроку.',
  },
  'Nothing open right now': {
    uz: 'Hozir tugallanmagan vazifalar yóq',
    ru: 'Сейчас незавершённых задач нет',
  },
  'Start some work': { uz: 'Yangi vazifa yaratiş', ru: 'Создать задачу' },
  'Work appears here once it is put in one of this client’s projects.': {
    uz: 'Vazifa şu mijozning biror loyihasiga qóşilgaç, bu yerda kórinadi.',
    ru: 'Задачи появятся здесь, когда их добавят в один из проектов клиента.',
  },
  'Open work': { uz: 'Tugallanmagan vazifalar', ru: 'Незавершённые задачи' },
  'Add a project': { uz: 'Loyiha qóşiş', ru: 'Добавить проект' },
  'A project groups the work for one job you do for this client.': {
    uz: 'Loyihada şu mijoz uçun bitta iş bóyiça vazifalar turadi.',
    ru: 'В проекте собраны задачи по одному заказу этого клиента.',
  },
  'Nothing open': { uz: 'Tugallanmagan vazifalar yóq', ru: 'Незавершённых задач нет' },
  '{count} open': { uz: 'Tugallanmagan: {count} ta', ru: 'Не завершено: {count}' },
  'Documents and people linked to it': {
    uz: 'Mijozga oid hujjatlar va xodimlar',
    ru: 'Связанные документы и сотрудники',
  },
  'Nothing linked yet': { uz: 'Hozirça heç narsa boǵlanmagan', ru: 'Пока ничего не связано' },
  'Documents, people and teams show here once company knowledge connects them to this client.': {
    uz: 'Bilimlar bazasida mijozga boǵlangan hujjatlar, xodimlar va jamoalar şu yerda kórinadi.',
    ru: 'Здесь появятся документы, сотрудники и команды, которые связаны с клиентом в базе знаний.',
  },
  Documents: { uz: 'Hujjatlar', ru: 'Документы' },
  Teams: { uz: 'Jamoalar', ru: 'Команды' },
  'About this client': { uz: 'Mijoz haqida', ru: 'О клиенте' },
  'Nobody yet': { uz: 'Hali tayinlanmagan', ru: 'Пока не назначен' },
  'No longer active here': { uz: 'Kirişi yopilgan', ru: 'Доступ закрыт' },
  'Who can see it': { uz: 'Kim kóra oladi', ru: 'Кому видно' },
  '{classification}. That is {audienceSize}.': {
    uz: '{classification}. Jami: {audienceSize}.',
    ru: '{classification}. Всего: {audienceSize}.',
  },
  'Named by you: {namedPeople}.': {
    uz: 'Siz tanlagan xodimlar: {namedPeople}.',
    ru: 'Вы выбрали: {namedPeople}.',
  },
  Added: { uz: 'Qóşilgan', ru: 'Добавлено' },
  'Only {name} can change this client.': {
    uz: 'Mijoz ma’lumotlarini faqat {name} ózgartira oladi.',
    ru: 'Изменить данные клиента может только {name}.',
  },
  'Change this client': { uz: 'Mijozni tahrirlaş', ru: 'Изменить клиента' },
  'Change who can see it': {
    uz: 'Kim kóra olişini ózgartiriş',
    ru: 'Изменить, кому виден клиент',
  },
  'Nothing changes until you have checked who it affects.': {
    uz: 'Bu kimlarga ta’sir qilişini tekşirmaguningizça heç narsa ózgarmaydi.',
    ru: 'Ничего не изменится, пока вы не проверите, кого это коснётся.',
  },
  'See who this affects': {
    uz: 'Kimlarga ta’sir qilişini kóriş',
    ru: 'Посмотреть, кого это коснётся',
  },
  'this client and its projects': { uz: 'Mijoz va uning loyihalari', ru: 'Клиент и его проекты' },
  'Change who can see it to “{see}”.': {
    uz: 'Endi mijozni kóra oladiganlar: {see}.',
    ru: 'Кто теперь будет видеть клиента: {see}.',
  },
  'Choose an owner': { uz: 'Mas’ulni tanlang', ru: 'Выберите ответственного' },
  'Nobody active here owns this client, so nobody can change it. You can choose who answers for it from now on.':
    {
      uz: 'Hozir bu mijozning faol mas’uli yóq, şuning uçun uni heç kim ózgartira olmaydi. Yangi mas’ulni siz tanlaşingiz mumkin.',
      ru: 'Сейчас за этого клиента никто не отвечает, поэтому изменить его данные некому. Вы можете назначить нового ответственного.',
    },
  'They decide who can see it from then on.': {
    uz: 'Şundan boşlab mijozni kim kóra olişini u belgilaydi.',
    ru: 'С этого момента он решает, кому виден клиент.',
  },
  '{name} becomes the owner, and can change it and who sees it.': {
    uz: 'Yangi mas’ul: {name}. Bu xodim mijoz ma’lumotlarini va uni kim kóra olişini ózgartira oladi.',
    ru: 'Новый ответственный: {name}. Этот сотрудник сможет менять данные клиента и решать, кому он виден.',
  },
  'You will no longer be able to change it. You go on seeing it as a named person, until the new owner removes you.':
    {
      uz: 'Siz endi mijoz ma’lumotlarini ózgartira olmaysiz. Yangi mas’ul sizni tanlangan xodimlar róyxatidan çiqarmagunça mijoz sizga kórinaveradi.',
      ru: 'Вы больше не сможете менять данные клиента. Он останется виден вам, пока новый ответственный не уберёт вас из списка выбранных сотрудников.',
    },
  'Make {name} the owner': {
    uz: 'Mas’ul qilib tayinlaş: {name}',
    ru: 'Назначить ответственным: {name}',
  },
  'Bring it back': { uz: 'Arxivdan qaytariş', ru: 'Вернуть из архива' },
  Archive: { uz: 'Arxivlaş', ru: 'Отправить в архив' },
  'It returns to lists and choices, with the projects that were not archived themselves.': {
    uz: 'Mijoz yana róyxatlarda kórinadi va uni tanlaş mumkin bóladi. Alohida arxivlanmagan loyihalari ham qaytadi.',
    ru: 'Клиент снова появится в списках и при выборе вместе с проектами, которые не отправляли в архив отдельно.',
  },
  'Bring this client back': { uz: 'Mijozni arxivdan qaytariş', ru: 'Вернуть клиента из архива' },
  '{count} pieces of work are still open.': {
    uz: 'Hali {count} ta vazifa tugallanmagan.',
    ru: {
      one: 'Ещё не завершена {count} задача.',
      few: 'Ещё не завершены {count} задачи.',
      many: 'Ещё не завершено {count} задач.',
    },
  },
  'Finish or stop that work first. It is listed under {link}.': {
    uz: 'Avval bu vazifalarni tugating yoki tóxtating. Ularning róyxati: {link}.',
    ru: 'Сначала завершите или остановите их. Список здесь: {link}.',
  },
  'It leaves lists and choices, along with its projects. Nothing is deleted, the same people can still read it, and you can bring it back.':
    {
      uz: 'Mijoz va uning loyihalari róyxatlarda kórinmaydi, ularni tanlab ham bólmaydi. Heç narsa óçirilmaydi: avval kóra olgan xodimlar kóraveradi, siz esa uni arxivdan qaytara olasiz.',
      ru: 'Клиент и его проекты исчезнут из списков и вариантов выбора. Ничего не удаляется: те же сотрудники смогут открывать данные клиента, а вы сможете вернуть его из архива.',
    },
  'Archive this client': { uz: 'Mijozni arxivlaş', ru: 'Отправить клиента в архив' },
  'A project for {displayName}.': {
    uz: 'Loyiha mijozi: {displayName}.',
    ru: 'Клиент проекта: {displayName}.',
  },
  'A project with no client.': { uz: 'Mijozsiz loyiha.', ru: 'Проект без клиента.' },
  'See all its work': { uz: 'Loyihaning barça vazifalari', ru: 'Все задачи проекта' },
  'This project was archived on {when}. It is left out of lists and choices, and its work can still be read here.':
    {
      uz: 'Loyiha arxivlangan: {when}. U róyxatlarda kórinmaydi va uni tanlab bólmaydi, lekin vazifalarini şu yerda óqiş mumkin.',
      ru: 'Проект отправлен в архив: {when}. Его нет в списках и при выборе, но его задачи по-прежнему доступны здесь.',
    },
  'This project is put away with its client, {displayName}. It comes back when the client does.': {
    uz: 'Loyiha mijozi bilan birga arxivlangan: {displayName}. Mijoz arxivdan qaytarilsa, loyiha ham qaytadi.',
    ru: 'Проект в архиве вместе с клиентом: {displayName}. Он вернётся, когда из архива вернут клиента.',
  },
  'Due next': { uz: 'Yaqin muddatlar', ru: 'Ближайшие сроки' },
  'Nothing has a due date': { uz: 'Muddati belgilangan vazifalar yóq', ru: 'Задач со сроком нет' },
  'Open work below has no due date. Give it one on its own page and it appears here.': {
    uz: 'Quyidagi tugallanmagan vazifalarning muddati belgilanmagan. Vazifa sahifasida muddatni belgilasangiz, u şu yerda kórinadi.',
    ru: 'У незавершённых задач ниже нет срока. Укажите срок на странице задачи, и она появится здесь.',
  },
  'Open work with a due date appears here, soonest first.': {
    uz: 'Bu yerda muddati belgilangan tugallanmagan vazifalar kórinadi, avval muddati yaqinlari.',
    ru: 'Здесь показываются незавершённые задачи со сроком, сначала ближайшие.',
  },
  'Work due next': { uz: 'Muddati yaqin vazifalar', ru: 'Задачи с ближайшим сроком' },
  '{count} pieces are open. The {listed} due soonest are listed.': {
    uz: 'Tugallanmagan vazifalar: {count} ta. Muddati eng yaqin {listed} tasi kórsatilgan.',
    ru: {
      one: 'Не завершена {count} задача. Показано ближайших по сроку: {listed}.',
      few: 'Не завершены {count} задачи. Показано ближайших по сроку: {listed}.',
      many: 'Не завершено {count} задач. Показано ближайших по сроку: {listed}.',
    },
  },
  'Choose this project when you start some work, and it appears here.': {
    uz: 'Yangi vazifa yaratişda şu loyihani tanlang, vazifa şu yerda kórinadi.',
    ru: 'Выберите этот проект при создании задачи, и она появится здесь.',
  },
  'About this project': { uz: 'Loyiha haqida', ru: 'О проекте' },
  'The {count} people who can see {displayName}': {
    uz: 'Mijozni {count} kişi kóra oladi: {displayName}',
    ru: {
      one: '{count} человек, которому виден клиент: {displayName}',
      few: '{count} человека, которым виден клиент: {displayName}',
      many: '{count} человек, которым виден клиент: {displayName}',
    },
  },
  'No work you can see yet.': {
    uz: 'Sizga kórinadigan vazifalar hali yóq.',
    ru: 'Доступных вам задач пока нет.',
  },
  'See {count} pieces of work with this status': {
    uz: 'Şu holatdagi {count} ta vazifani kóriş',
    ru: {
      one: 'Показать {count} задачу с этим статусом',
      few: 'Показать {count} задачи с этим статусом',
      many: 'Показать {count} задач с этим статусом',
    },
  },
  'Change this project': { uz: 'Loyihani tahrirlaş', ru: 'Изменить проект' },
  'Move to another client': { uz: 'Boşqa mijozga ótkaziş', ru: 'Перенести к другому клиенту' },
  'Move it to': { uz: 'Qaysi mijozga', ru: 'К какому клиенту' },
  'Whoever can see the new client can see this project. Nothing changes until you have checked who it affects.':
    {
      uz: 'Yangi mijozni kim kóra olsa, loyihani ham kóra oladi. Bu kimlarga ta’sir qilişini tekşirmaguningizça heç narsa ózgarmaydi.',
      ru: 'Проект увидят все, кому виден новый клиент. Ничего не изменится, пока вы не проверите, кого это коснётся.',
    },
  'Choose a client': { uz: 'Mijozni tanlang', ru: 'Выберите клиента' },
  'this project': { uz: 'Loyiha', ru: 'Проект' },
  'Move this project to {name}. Its work comes with it, and who can see each piece of work stays as it is.':
    {
      uz: 'Loyiha boşqa mijozga ótkaziladi: {name}. Vazifalari ham birga ótadi, har bir vazifani kim kóra olişi esa ózgarmaydi.',
      ru: 'Проект перейдёт к другому клиенту: {name}. Задачи перейдут вместе с ним, а кому видна каждая задача, не изменится.',
    },
  'Take this project away from its client. Its work comes with it, and who can see each piece of work stays as it is.':
    {
      uz: 'Loyiha mijozdan ajratiladi. Vazifalari loyihada qoladi, har bir vazifani kim kóra olişi esa ózgarmaydi.',
      ru: 'Проект больше не будет связан с клиентом. Задачи останутся в проекте, а кому видна каждая задача, не изменится.',
    },
  'Move to {name}': { uz: 'Ótkaziş: {name}', ru: 'Перенести к клиенту: {name}' },
  'Remove the client': { uz: 'Mijozdan ajratiş', ru: 'Отвязать от клиента' },
  'Only the owner of {displayName} can move this project away from it.': {
    uz: 'Loyihani boşqa mijozga faqat hozirgi mijozning mas’uli ótkaza oladi: {displayName}.',
    ru: 'Перенести проект может только ответственный за клиента: {displayName}.',
  },
  'Its client is archived too. Bring back {link} first.': {
    uz: 'Loyihaning mijozi ham arxivda. Avval mijozni qaytaring: {link}.',
    ru: 'Клиент проекта тоже в архиве. Сначала верните его: {link}.',
  },
  'It returns to lists and choices, with its work.': {
    uz: 'Loyiha vazifalari bilan birga yana róyxatlarda kórinadi va uni tanlaş mumkin bóladi.',
    ru: 'Проект вместе с задачами снова появится в списках и при выборе.',
  },
  'Bring this project back': { uz: 'Loyihani arxivdan qaytariş', ru: 'Вернуть проект из архива' },
  'It leaves lists and choices. Nothing is deleted, the same people can still read it, and you can bring it back.':
    {
      uz: 'Loyiha róyxatlarda kórinmaydi va uni tanlab bólmaydi. Heç narsa óçirilmaydi: avval kóra olgan xodimlar kóraveradi, siz esa uni arxivdan qaytara olasiz.',
      ru: 'Проект исчезнет из списков и вариантов выбора. Ничего не удаляется: те же сотрудники смогут его открывать, а вы сможете вернуть его из архива.',
    },
  'Archive this project': { uz: 'Loyihani arxivlaş', ru: 'Отправить проект в архив' },
  'Client access': { uz: 'Mijozni kóriş ruxsati', ru: 'Доступ к клиенту' },
  'People who can see this client': {
    uz: 'Mijozni kóra oladigan xodimlar',
    ru: 'Сотрудники, которым виден клиент',
  },
  'Only you and the people you select can see this client and its projects.': {
    uz: 'Mijoz va uning loyihalarini faqat siz va siz tanlagan xodimlar kóra oladi.',
    ru: 'Клиента и его проекты видите только вы и выбранные вами сотрудники.',
  },
  'You, organization owners and administrators can see this client. You can name additional people below.':
    {
      uz: 'Mijozni siz, taşkilot egalari va administratorlar kóra oladi. Quyida yana boşqa xodimlarni tanlaşingiz mumkin.',
      ru: 'Клиента видите вы, владельцы и администраторы организации. Ниже можно выбрать и других сотрудников.',
    },
  'Everyone in this workspace can see this client. Named access also remains if the client becomes more restricted.':
    {
      uz: 'Mijozni taşkilotdagi barça xodimlar kóra oladi. Keyin kóriş çeklansa ham, tanlangan xodimlarning ruxsati qoladi.',
      ru: 'Клиента видят все сотрудники организации. Если позже ограничить доступ, у выбранных ниже сотрудников он сохранится.',
    },
  'Named people': { uz: 'Tanlangan xodimlar', ru: 'Выбранные сотрудники' },
  'Nobody else here yet': {
    uz: 'Taşkilotda hozirça sizdan boşqa heç kim yóq',
    ru: 'В организации пока никого, кроме вас',
  },
  'Invite someone to the workspace before sharing this client.': {
    uz: 'Mijozni boşqalarga kórsatiş uçun avval taşkilotga xodim taklif qiling.',
    ru: 'Чтобы открыть клиента другим, сначала пригласите сотрудника в организацию.',
  },
  "Only you can change this named access. Removing someone also removes their access to the client's projects, search results and facts. Access to source documents is managed separately.":
    {
      uz: 'Bu róyxatni faqat siz ózgartira olasiz. Xodim róyxatdan çiqarilsa, u mijozning loyihalari, qidiruv natijalari va faktlarini ham kóra olmaydi. Manba hujjatlarga ruxsat alohida sozlanadi.',
      ru: 'Менять этот список можете только вы. Если убрать сотрудника, он перестанет видеть и проекты клиента, результаты поиска и факты. Доступ к исходным документам настраивается отдельно.',
    },
  'Inactive people have no access and are removed from this list when you save.': {
    uz: 'Kirişi yopilgan xodimlar mijozni kóra olmaydi va saqlaganingizda bu róyxatdan çiqariladi.',
    ru: 'Сотрудники с закрытым доступом не видят клиента и исчезнут из списка при сохранении.',
  },
  'Save access': { uz: 'Róyxatni saqlaş', ru: 'Сохранить доступ' },
  'client:its owner': { uz: 'mas’ul xodim', ru: 'ответственный' },
};
