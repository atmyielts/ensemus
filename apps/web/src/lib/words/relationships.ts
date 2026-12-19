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
      uz: 'Çetga olib qóyilgan, róyxat va tanlovlarda kórinmaydi. Içida nima borligini óqiş yoki qaytariş uçun birini oçing.',
      ru: 'Убраны и не показываются в списках и вариантах выбора. Откройте, чтобы прочитать, что внутри, или вернуть.',
    },
  'The companies you do work for, and the projects that group that work, so everyone can see what belongs together and who may see it.':
    {
      uz: 'Siz işlaydigan kompaniyalar va óşa işlarni birlaştiradigan loyihalar. Şunda nima nimaga tegişli va kim kóra olişi hammaga ayon bóladi.',
      ru: 'Компании, для которых вы работаете, и проекты, которые объединяют эту работу, чтобы всем было видно, что к чему относится и кому это доступно.',
    },
  'Back to current ones': { uz: 'Joriylariga qaytiş', ru: 'Назад к текущим' },
  'See archived': { uz: 'Arxivni kóriş', ru: 'Открыть архив' },
  Clients: { uz: 'Mijozlar', ru: 'Клиенты' },
  'A client keeps its projects and work together. Each client has an owner, who decides who else can see it.':
    {
      uz: 'Mijoz óz loyihalari va işlarini birga saqlaydi. Har bir mijozning egasi bor va uni yana kim kóra olişini u hal qiladi.',
      ru: 'Клиент держит вместе свои проекты и работу. У каждого есть владелец, который решает, кто ещё его видит.',
    },
  'No archived clients': { uz: 'Arxivda mijoz yóq', ru: 'В архиве нет клиентов' },
  'No clients yet': { uz: 'Hali mijoz yóq', ru: 'Клиентов пока нет' },
  'A client’s owner can archive it from its own page. It then appears here.': {
    uz: 'Mijozning egasi uni óz sahifasidan arxivlaşi mumkin. Keyin u şu yerda kórinadi.',
    ru: 'Владелец клиента может отправить его в архив с его страницы. После этого он появится здесь.',
  },
  'Add the first company you do work for below. You can then group its work into projects and choose who can see it.':
    {
      uz: 'Quyida siz işlaydigan birinçi kompaniyani qóşing. Keyin uning işlarini loyihalarga birlaştirib, kim kóra olişini tanlaysiz.',
      ru: 'Добавьте ниже первую компанию, для которой вы работаете. Затем можно объединить её работу в проекты и выбрать, кто её видит.',
    },
  'An owner or admin adds clients. Once they do, the ones you can see appear here.': {
    uz: 'Mijozlarni ega yoki administrator qóşadi. Şundan keyin siz kóra oladiganlari şu yerda paydo bóladi.',
    ru: 'Клиентов добавляет владелец или администратор. После этого здесь появятся те, кого вы можете видеть.',
  },
  'Who can see it is not known': { uz: 'Kim kóra olişi noma’lum', ru: 'Кто это видит, неизвестно' },
  'Manage access': { uz: 'Kirişni boşqariş', ru: 'Управлять доступом' },
  'Client name': { uz: 'Mijoz nomi', ru: 'Имя клиента' },
  'Who can see this client': { uz: 'Bu mijozni kim kóra oladi', ru: 'Кто видит этого клиента' },
  'You, named people and administrators': {
    uz: 'Siz, nomi kórsatilgan odamlar va administratorlar',
    ru: 'Вы, названные люди и администраторы',
  },
  'Only you and named people': {
    uz: 'Faqat siz va nomi kórsatilgan odamlar',
    ru: 'Только вы и названные люди',
  },
  'Add client': { uz: 'Mijoz qóşiş', ru: 'Добавить клиента' },
  Projects: { uz: 'Loyihalar', ru: 'Проекты' },
  'A project groups the work for one job, such as a website refresh. Open one to see its work.': {
    uz: 'Loyiha bitta topşiriqqa oid işlarni birlaştiradi, masalan, saytni yangilaş. Işlarini kóriş uçun birini oçing.',
    ru: 'Проект объединяет работу над одной задачей, например обновлением сайта. Откройте его, чтобы увидеть работу.',
  },
  'No archived projects': { uz: 'Arxivda loyiha yóq', ru: 'В архиве нет проектов' },
  'No projects yet': { uz: 'Hali loyiha yóq', ru: 'Проектов пока нет' },
  'A project can be archived from its own page. It then appears here.': {
    uz: 'Loyihani óz sahifasidan arxivlaş mumkin. Keyin u şu yerda kórinadi.',
    ru: 'Проект можно отправить в архив с его страницы. После этого он появится здесь.',
  },
  'Add one below, with its client if it has one, and its work will appear together.': {
    uz: 'Quyida loyiha qóşing, mijozi bólsa, uni ham kórsating, şunda işlari birga kórinadi.',
    ru: 'Добавьте проект ниже, с клиентом, если он есть, и его работа будет показана вместе.',
  },
  'An owner or admin adds projects. Once they do, they appear here.': {
    uz: 'Loyihalarni ega yoki administrator qóşadi. Şundan keyin ular şu yerda kórinadi.',
    ru: 'Проекты добавляет владелец или администратор. После этого они появятся здесь.',
  },
  'For {clientName}': { uz: 'Mijoz: {clientName}', ru: 'Клиент: {clientName}' },
  'No client': { uz: 'Mijozsiz', ru: 'Без клиента' },
  'Project name': { uz: 'Loyiha nomi', ru: 'Название проекта' },
  'Client (optional)': { uz: 'Mijoz (ixtiyoriy)', ru: 'Клиент (необязательно)' },
  'Add project': { uz: 'Loyiha qóşiş', ru: 'Добавить проект' },
  'Its projects, the work going on for it, and what your company knows about it.': {
    uz: 'Uning loyihalari, u uçun bajarilayotgan işlar va kompaniyangiz u haqida nimalarni bilişi.',
    ru: 'Его проекты, работа, которая для него идёт, и то, что о нём знает ваша компания.',
  },
  'Choose named people': { uz: 'Odamlarni nomma-nom tanlaş', ru: 'Выбрать людей поимённо' },
  'This client was archived on {when}. It is left out of lists and choices, and everything it holds can still be read here.':
    {
      uz: 'Bu mijoz {when} arxivlangan. U róyxat va tanlovlarda kórinmaydi, undagi hamma narsani esa şu yerda óqiş mumkin.',
      ru: 'Этот клиент в архиве с {when}. В списках и вариантах выбора его нет, но всё, что к нему относится, по-прежнему можно прочитать здесь.',
    },
  'You can bring it back below.': {
    uz: 'Uni quyida qaytarişingiz mumkin.',
    ru: 'Вернуть его можно ниже.',
  },
  'Work going on now': { uz: 'Hozir bajarilayotgan işlar', ru: 'Текущая работа' },
  '{count} pieces of work you can see are open. The {listed} due soonest are listed.': {
    uz: 'Siz kóra oladigan {count} ta iş oçiq. Muddati eng yaqin {listed} tasi kórsatilgan.',
    ru: {
      one: 'Открыта {count} работа, которую вы видите. Показано ближайших по сроку: {listed}.',
      few: 'Открыто {count} работы, которые вы видите. Показано ближайших по сроку: {listed}.',
      many: 'Открыто {count} работ, которые вы видите. Показано ближайших по сроку: {listed}.',
    },
  },
  'Open work in its projects that you can see, with what is due soonest first.': {
    uz: 'Uning loyihalaridagi siz kóra oladigan oçiq işlar, avval muddati yaqinlari.',
    ru: 'Открытая работа в его проектах, которую вы видите. Сначала ближайшая по сроку.',
  },
  'Nothing open right now': { uz: 'Hozir oçiq iş yóq', ru: 'Сейчас открытой работы нет' },
  'Start some work': { uz: 'Iş boşlaş', ru: 'Начать работу' },
  'Work appears here once it is put in one of this client’s projects.': {
    uz: 'Iş şu mijozning loyihalaridan biriga qóyilganda bu yerda kórinadi.',
    ru: 'Работа появится здесь, когда её добавят в один из проектов этого клиента.',
  },
  'Open work': { uz: 'Oçiq işlar', ru: 'Открытая работа' },
  'Add a project': { uz: 'Loyiha qóşiş', ru: 'Добавить проект' },
  'A project groups the work for one job you do for this client.': {
    uz: 'Loyiha şu mijoz uçun bitta topşiriqqa oid işlarni birlaştiradi.',
    ru: 'Проект объединяет работу над одной задачей для этого клиента.',
  },
  'Nothing open': { uz: 'Oçiq iş yóq', ru: 'Открытого нет' },
  '{count} open': { uz: '{count} ta oçiq', ru: 'открыто: {count}' },
  'Documents and people linked to it': {
    uz: 'Unga boǵlangan hujjatlar va odamlar',
    ru: 'Связанные документы и люди',
  },
  'Nothing linked yet': { uz: 'Hali heç narsa boǵlanmagan', ru: 'Пока ничего не связано' },
  'Documents, people and teams show here once company knowledge connects them to this client.': {
    uz: 'Kompaniya bilimlari hujjatlar, odamlar va jamoalarni bu mijozga boǵlaganda, ular şu yerda kórinadi.',
    ru: 'Документы, люди и команды появятся здесь, когда знания компании свяжут их с этим клиентом.',
  },
  Documents: { uz: 'Hujjatlar', ru: 'Документы' },
  Teams: { uz: 'Jamoalar', ru: 'Команды' },
  'About this client': { uz: 'Bu mijoz haqida', ru: 'Об этом клиенте' },
  'Nobody yet': { uz: 'Hali heç kim', ru: 'Пока никто' },
  'No longer active here': { uz: 'Bu yerda endi faol emas', ru: 'Здесь больше не активен' },
  'Who can see it': { uz: 'Kim kóra oladi', ru: 'Кто это видит' },
  '{classification}. That is {audienceSize}.': {
    uz: '{classification}. Bu {audienceSize}.',
    ru: '{classification}. Это {audienceSize}.',
  },
  'Named by you: {namedPeople}.': {
    uz: 'Siz nomini kórsatganlar: {namedPeople}.',
    ru: 'Вы назвали: {namedPeople}.',
  },
  Added: { uz: 'Qóşilgan', ru: 'Добавлено' },
  'Only {name} can change this client.': {
    uz: 'Bu mijozni faqat {name} ózgartira oladi.',
    ru: 'Изменить этого клиента может только {name}.',
  },
  'Change this client': { uz: 'Bu mijozni ózgartiriş', ru: 'Изменить этого клиента' },
  'Change who can see it': { uz: 'Kim kóra olişini ózgartiriş', ru: 'Изменить, кто это видит' },
  'Nothing changes until you have checked who it affects.': {
    uz: 'Kimga ta’sir qilişini tekşirmaguningizça heç narsa ózgarmaydi.',
    ru: 'Ничего не изменится, пока вы не проверите, кого это затронет.',
  },
  'See who this affects': {
    uz: 'Bu kimga ta’sir qilişini kóriş',
    ru: 'Посмотреть, кого это затронет',
  },
  'this client and its projects': {
    uz: 'şu mijoz va uning loyihalari',
    ru: 'этот клиент и его проекты',
  },
  'Change who can see it to “{see}”.': {
    uz: 'Kim kóra olişini “{see}” deb ózgartiriş.',
    ru: 'Изменить, кто это видит, на «{see}».',
  },
  'Choose an owner': { uz: 'Egani tanlaş', ru: 'Выбрать владельца' },
  'Nobody active here owns this client, so nobody can change it. You can choose who answers for it from now on.':
    {
      uz: 'Bu mijozning bu yerda faol egasi yóq, şuning uçun uni heç kim ózgartira olmaydi. Bundan buyon unga kim javob berişini tanlaşingiz mumkin.',
      ru: 'У этого клиента нет активного владельца, поэтому изменить его никто не может. Вы можете выбрать, кто отвечает за него с этого момента.',
    },
  'They decide who can see it from then on.': {
    uz: 'Şundan boşlab uni kim kóra olişini u hal qiladi.',
    ru: 'С этого момента этот человек решает, кто его видит.',
  },
  '{name} becomes the owner, and can change it and who sees it.': {
    uz: '{name} egasi bóladi, uni va uni kim kórişini ózgartira oladi.',
    ru: 'Владельцем станет {name} и сможет менять клиента и то, кто его видит.',
  },
  'You will no longer be able to change it. You go on seeing it as a named person, until the new owner removes you.':
    {
      uz: 'Siz uni endi ózgartira olmaysiz. Yangi egasi sizni olib taşlamaguniça, nomi kórsatilgan odam sifatida uni kórişda davom etasiz.',
      ru: 'Изменять его вы больше не сможете. Видеть будете и дальше, как названный человек, пока новый владелец вас не уберёт.',
    },
  'Make {name} the owner': { uz: '{name} — egasi qiliş', ru: 'Сделать владельцем: {name}' },
  'Bring it back': { uz: 'Qaytariş', ru: 'Вернуть' },
  Archive: { uz: 'Arxivlaş', ru: 'В архив' },
  'It returns to lists and choices, with the projects that were not archived themselves.': {
    uz: 'U róyxat va tanlovlarga qaytadi, alohida arxivlanmagan loyihalari bilan birga.',
    ru: 'Он вернётся в списки и варианты выбора вместе с проектами, которые не отправляли в архив отдельно.',
  },
  'Bring this client back': { uz: 'Bu mijozni qaytariş', ru: 'Вернуть этого клиента' },
  '{count} pieces of work are still open.': {
    uz: '{count} ta iş hali oçiq.',
    ru: {
      one: '{count} работа ещё открыта.',
      few: '{count} работы ещё открыты.',
      many: '{count} работ ещё открыто.',
    },
  },
  'Finish or stop that work first. It is listed under {link}.': {
    uz: 'Avval şu işlarni tugating yoki tóxtating. Ular “{link}” ostida kórsatilgan.',
    ru: 'Сначала завершите или остановите эту работу. Она в разделе «{link}».',
  },
  'It leaves lists and choices, along with its projects. Nothing is deleted, the same people can still read it, and you can bring it back.':
    {
      uz: 'U loyihalari bilan birga róyxat va tanlovlardan ketadi. Heç narsa óçirilmaydi, óşa odamlar uni óqiy oladi va siz uni qaytarişingiz mumkin.',
      ru: 'Он уйдёт из списков и вариантов выбора вместе со своими проектами. Ничего не удаляется, те же люди смогут его читать, и его можно вернуть.',
    },
  'Archive this client': { uz: 'Bu mijozni arxivlaş', ru: 'Отправить клиента в архив' },
  'A project for {displayName}.': {
    uz: 'Loyiha, mijozi: {displayName}.',
    ru: 'Проект, клиент: {displayName}.',
  },
  'A project with no client.': { uz: 'Mijozsiz loyiha.', ru: 'Проект без клиента.' },
  'See all its work': { uz: 'Barça işlarini kóriş', ru: 'Вся его работа' },
  'This project was archived on {when}. It is left out of lists and choices, and its work can still be read here.':
    {
      uz: 'Bu loyiha {when} arxivlangan. U róyxat va tanlovlarda kórinmaydi, işlarini esa şu yerda óqiş mumkin.',
      ru: 'Этот проект в архиве с {when}. В списках и вариантах выбора его нет, но его работу по-прежнему можно прочитать здесь.',
    },
  'This project is put away with its client, {displayName}. It comes back when the client does.': {
    uz: 'Bu loyiha mijozi {displayName} bilan birga arxivlangan. Mijoz qaytganda u ham qaytadi.',
    ru: 'Этот проект в архиве вместе с клиентом {displayName}. Он вернётся, когда вернётся клиент.',
  },
  'Due next': { uz: 'Muddati yaqinlari', ru: 'Ближайшие сроки' },
  'Nothing has a due date': { uz: 'Heç narsaning muddati yóq', ru: 'Ни у чего нет срока' },
  'Open work below has no due date. Give it one on its own page and it appears here.': {
    uz: 'Quyidagi oçiq işlarning muddati yóq. Uni işning óz sahifasida belgilang, keyin u şu yerda kórinadi.',
    ru: 'У открытой работы ниже нет срока. Назначьте его на странице работы, и она появится здесь.',
  },
  'Open work with a due date appears here, soonest first.': {
    uz: 'Muddati bor oçiq işlar şu yerda kórinadi, avval yaqinlari.',
    ru: 'Здесь появляется открытая работа со сроком, сначала ближайшая.',
  },
  'Work due next': { uz: 'Muddati yaqin işlar', ru: 'Работа с ближайшими сроками' },
  '{count} pieces are open. The {listed} due soonest are listed.': {
    uz: '{count} ta iş oçiq. Muddati eng yaqin {listed} tasi kórsatilgan.',
    ru: {
      one: 'Открыта {count} работа. Показано ближайших по сроку: {listed}.',
      few: 'Открыто {count} работы. Показано ближайших по сроку: {listed}.',
      many: 'Открыто {count} работ. Показано ближайших по сроку: {listed}.',
    },
  },
  'Choose this project when you start some work, and it appears here.': {
    uz: 'Iş boşlaganda şu loyihani tanlang, u şu yerda kórinadi.',
    ru: 'Выберите этот проект, когда начинаете работу, и она появится здесь.',
  },
  'About this project': { uz: 'Bu loyiha haqida', ru: 'Об этом проекте' },
  'The {count} people who can see {displayName}': {
    uz: '{displayName} mijozini kóra oladigan {count} kişi',
    ru: {
      one: '{count} человек, которому виден клиент {displayName}',
      few: '{count} человека, которым виден клиент {displayName}',
      many: '{count} человек, которым виден клиент {displayName}',
    },
  },
  'No work you can see yet.': {
    uz: 'Hali siz kóra oladigan iş yóq.',
    ru: 'Пока нет работы, которую вы видите.',
  },
  'See {count} pieces of work with this status': {
    uz: 'Bu holatdagi {count} ta işni kóriş',
    ru: {
      one: 'Показать {count} работу с этим статусом',
      few: 'Показать {count} работы с этим статусом',
      many: 'Показать {count} работ с этим статусом',
    },
  },
  'Change this project': { uz: 'Bu loyihani ózgartiriş', ru: 'Изменить этот проект' },
  'Move to another client': { uz: 'Boşqa mijozga kóçiriş', ru: 'Перенести к другому клиенту' },
  'Move it to': { uz: 'Qayerga kóçiriş', ru: 'Куда перенести' },
  'Whoever can see the new client can see this project. Nothing changes until you have checked who it affects.':
    {
      uz: 'Yangi mijozni kóra oladiganlar bu loyihani ham kóra oladi. Kimga ta’sir qilişini tekşirmaguningizça heç narsa ózgarmaydi.',
      ru: 'Проект увидят те, кому виден новый клиент. Ничего не изменится, пока вы не проверите, кого это затронет.',
    },
  'Choose a client': { uz: 'Mijozni tanlang', ru: 'Выберите клиента' },
  'this project': { uz: 'şu loyiha', ru: 'этот проект' },
  'Move this project to {name}. Its work comes with it, and who can see each piece of work stays as it is.':
    {
      uz: 'Bu loyihani {name} mijoziga kóçiriş. Işlari u bilan birga kóçadi, har bir işni kim kóra olişi esa ózgarmaydi.',
      ru: 'Перенести этот проект к клиенту {name}. Работа переходит вместе с ним, а кто видит каждую работу, не меняется.',
    },
  'Take this project away from its client. Its work comes with it, and who can see each piece of work stays as it is.':
    {
      uz: 'Bu loyihani mijozidan ajratiş. Işlari u bilan birga qoladi, har bir işni kim kóra olişi esa ózgarmaydi.',
      ru: 'Отделить этот проект от клиента. Работа остаётся с ним, а кто видит каждую работу, не меняется.',
    },
  'Move to {name}': { uz: '{name} mijoziga kóçiriş', ru: 'Перенести к клиенту {name}' },
  'Remove the client': { uz: 'Mijozdan ajratiş', ru: 'Отделить от клиента' },
  'Only the owner of {displayName} can move this project away from it.': {
    uz: 'Bu loyihani undan faqat {displayName} mijozining egasi kóçira oladi.',
    ru: 'Перенести этот проект может только владелец клиента {displayName}.',
  },
  'Its client is archived too. Bring back {link} first.': {
    uz: 'Uning mijozi ham arxivda. Avval {link} mijozini qaytaring.',
    ru: 'Его клиент тоже в архиве. Сначала верните клиента {link}.',
  },
  'It returns to lists and choices, with its work.': {
    uz: 'U işlari bilan birga róyxat va tanlovlarga qaytadi.',
    ru: 'Он вернётся в списки и варианты выбора вместе с работой.',
  },
  'Bring this project back': { uz: 'Bu loyihani qaytariş', ru: 'Вернуть этот проект' },
  'It leaves lists and choices. Nothing is deleted, the same people can still read it, and you can bring it back.':
    {
      uz: 'U róyxat va tanlovlardan ketadi. Heç narsa óçirilmaydi, óşa odamlar uni óqiy oladi va siz uni qaytarişingiz mumkin.',
      ru: 'Он уйдёт из списков и вариантов выбора. Ничего не удаляется, те же люди смогут его читать, и его можно вернуть.',
    },
  'Archive this project': { uz: 'Bu loyihani arxivlaş', ru: 'Отправить проект в архив' },
  'Client access': { uz: 'Mijozga kiriş', ru: 'Доступ к клиенту' },
  'People who can see this client': {
    uz: 'Bu mijozni kóra oladigan odamlar',
    ru: 'Кто видит этого клиента',
  },
  'Only you and the people you select can see this client and its projects.': {
    uz: 'Bu mijozni va uning loyihalarini faqat siz va siz tanlagan odamlar kóra oladi.',
    ru: 'Этого клиента и его проекты видите только вы и выбранные вами люди.',
  },
  'You, organization owners and administrators can see this client. You can name additional people below.':
    {
      uz: 'Bu mijozni siz, taşkilot egalari va administratorlar kóra oladi. Quyida yana odamlarni kórsatişingiz mumkin.',
      ru: 'Этого клиента видите вы, владельцы организации и администраторы. Ниже можно назвать ещё людей.',
    },
  'Everyone in this workspace can see this client. Named access also remains if the client becomes more restricted.':
    {
      uz: 'Bu mijozni iş maydonidagi hamma kóra oladi. Mijoz keyin çeklansa ham, nomma-nom berilgan ruxsat saqlanadi.',
      ru: 'Этого клиента видят все в рабочем пространстве. Доступ названных людей сохранится, даже если клиента потом ограничат.',
    },
  'Named people': { uz: 'Nomi kórsatilgan odamlar', ru: 'Названные люди' },
  'Nobody else here yet': {
    uz: 'Bu yerda hali boşqa heç kim yóq',
    ru: 'Здесь пока больше никого нет',
  },
  'Invite someone to the workspace before sharing this client.': {
    uz: 'Bu mijozni ulaşişdan oldin iş maydoniga kimnidir taklif qiling.',
    ru: 'Прежде чем делиться этим клиентом, пригласите кого-нибудь в рабочее пространство.',
  },
  "Only you can change this named access. Removing someone also removes their access to the client's projects, search results and facts. Access to source documents is managed separately.":
    {
      uz: 'Nomma-nom berilgan bu ruxsatni faqat siz ózgartira olasiz. Odam olib taşlansa, uning mijoz loyihalari, qidiruv natijalari va faktlariga kirişi ham tugaydi. Manba hujjatlariga kiriş alohida boşqariladi.',
      ru: 'Менять этот список можете только вы. Если убрать человека, он потеряет доступ и к проектам клиента, результатам поиска и фактам. Доступ к исходным документам настраивается отдельно.',
    },
  'Inactive people have no access and are removed from this list when you save.': {
    uz: 'Faol bólmagan odamlarda ruxsat yóq, saqlaganingizda ular bu róyxatdan olib taşlanadi.',
    ru: 'У неактивных людей доступа нет, и при сохранении они уйдут из этого списка.',
  },
  'Save access': { uz: 'Ruxsatlarni saqlaş', ru: 'Сохранить доступ' },
};
