# The product's words in English, Uzbek and Russian

Every Uzbek and Russian phrase in the app and the guides follows this list (ADR-075). The words were chosen from what people see in the office software they already use: task managers, document approval, accounting. **Nobody who speaks the languages from birth has checked it yet.** To change a word, change it here first, then everywhere.

Uzbek is in the 2021 alphabet (ó, ǵ, ş, ç), as the owner decided (ADR-050 D4). Its wording is what an educated colleague in Tashkent would say: short, verb last, and never a word-for-word copy of the English.

## People and roles

| English | Uzbek | Russian | Avoid |
|---|---|---|---|
| owner of a piece of work, an assistant, a client, a project, a document | mas’ul, mas’ul xodim | ответственный | ega; владелец |
| owner (the role in an organization) | egasi, taşkilot egasi | владелец, владелец организации | ega; собственник |
| admin | administrator | администратор | админ |
| member (the role, and people in a company) | xodim | сотрудник | a’zo; член, участник |
| people and teams | xodimlar va jamoalar | сотрудники и команды | odamlar; люди |
| a person, as opposed to AI | inson | человек | odam |
| someone working on one task | iştirokçi | участник | kontributor; контрибьютор |
| reviewer | tekşiruvçi | проверяющий | kórib çiquvçi; ревьюер |
| approver | tasdiqlovçi | согласующий | утверждающий |
| whoever runs Ensemus for your company | Ensemus’ni boşqaradigan mutaxassis | специалист, который обслуживает Ensemus | operator; оператор, хост |

## Work

| English | Uzbek | Russian | Avoid |
|---|---|---|---|
| work, a piece of work | vazifa; in a list, vazifalar | задача; in a list, задачи | iş, işlar; работа, единица работы |
| work in general, carrying on | iş, işni davom ettiriş | работа, продолжить работу | |
| repeating work | takrorlanuvçi vazifalar | регулярные задачи | повторяющаяся работа |
| what should be true when it is done | kutilayotgan natija | ожидаемый результат | что должно быть верно |
| details | tafsilotlar | описание | подробности, сведения |
| due date | muddat | срок | |
| depends on | avval bajarilişi kerak | сначала нужно завершить | boǵliqlik; зависимость |
| draft | qoralama | черновик | |
| ready | boşlaşga tayyor | готова к работе | |
| in progress | bajarilmoqda | в работе | |
| blocked | tósiq bor | есть препятствие | tósilgan; заблокировано |
| on hold, paused | tóxtatib turilgan | приостановлено | pauzada; на паузе |
| done | bajarildi | выполнено | |
| stopped | tóxtatilgan | остановлено | |
| history | tarix | история | jurnal; лог, аудит |

## Deciding and checking

| English | Uzbek | Russian | Avoid |
|---|---|---|---|
| approvals (the menu) | tasdiqlaş | согласования | |
| approval, an approval request | tasdiq; tasdiq sórovi | согласование; запрос на согласование | апрув, утверждение |
| approve, turn down | tasdiqlaş, rad etiş | согласовать, отклонить | отказать |
| review | tekşiruv, tekşiriş | проверка, проверить | ревью |
| evidence | tasdiqlovçi ma’lumot | подтверждение | dalil; доказательство, свидетельство |
| confirmation from an outside system | taşqi tizim tasdiǵi | подтверждение из внешней системы | kvitansiya; квитанция |
| external action | taşqi tizimdagi amal | действие во внешней системе | |
| rule | qoida | правило | siyosat; политика |

## Assistants and automation

| English | Uzbek | Russian | Avoid |
|---|---|---|---|
| assistant, AI assistant | yordamçi, AI yordamçi | ассистент, ИИ-ассистент | agent, bot; агент, бот |
| AI model | AI modeli | модель ИИ | LLM |
| instructions | kórsatmalar | инструкции | prompt; промпт |
| skill | kónikma | навык | skill; скилл |
| run (noun) | işga tuşiriş | запуск | ran; прогон |
| workflow, process | jarayon | процесс | workflow; воркфлоу, сценарий |
| step | qadam | шаг | |
| Automation Studio | Avtomatlaştiriş studiyasi | Студия автоматизации | |
| publish | e’lon qiliş | опубликовать | naşr qiliş; релиз |
| version | versiya | версия | |
| rehearsal, simulation, trial, sandbox | sinov, sinab kóriş | пробный запуск | simulyatsiya, sandbox; симуляция, песочница |
| pack | tayyor yeçim | готовое решение | paket; пакет |
| marketplace | yeçimlar katalogi | каталог решений | marketpleys; маркетплейс |
| hand-off | topşiriş | передача | |
| spending limit, budget | xarajat çegarasi, byudjet | лимит расходов, бюджет | |
| usage | foydalaniş | использование | |

## Information

| English | Uzbek | Russian | Avoid |
|---|---|---|---|
| knowledge | bilimlar bazasi | база знаний | bilimlar; знания |
| source | manba | источник | |
| passage | parça | фрагмент | |
| fact | fakt | факт | |
| file, attach | fayl, biriktiriş | файл, прикрепить | |
| custom records, a record type | reyestrlar, reyestr | реестры, реестр | maxsus yozuvlar; кастомные записи |
| source records | taşqi tizim yozuvlari | записи из внешних систем | |
| field | maydon | поле | |
| connection | ulaniş | подключение | konnektor; коннектор, интеграция |
| export, import | eksport, import | экспорт, импорт | |
| Public, Internal, Confidential, Restricted | Oçiq, Içki, Maxfiy, Qat’iy maxfiy | Открыто, Для сотрудников, Конфиденциально, Строго конфиденциально | Ommaviy; Публичный, Внутренний |

## Places and everything else

| English | Uzbek | Russian | Avoid |
|---|---|---|---|
| organization, and workspace where it means the company | taşkilot | организация | tenant; тенант |
| page (a person’s own), block | sahifa, blok | страница, блок | |
| note (on a page) | qayd | заметка | izoh; примечание |
| workspace (the menu heading) | iş maydoni | рабочее пространство | |
| company | kompaniya | компания | |
| client | mijoz | клиент | |
| client onboarding | yangi mijozlar | новые клиенты | onbording; онбординг |
| project | loyiha | проект | |
| client portal | mijoz sahifasi | страница клиента | portal; портал |
| inbox | xabarlar | входящие | inboks; инбокс |
| notification, alert | bildirişnoma | уведомление | alert; алерт |
| digest | xulosa | сводка | daydjest; дайджест |
| Company Pulse | Kompaniya holati | Пульс компании | |
| meeting | uçraşuv | встреча | |
| account | hisob | аккаунт | akkaunt; учётная запись |
| two-step sign-in | ikki bosqiçli kiriş | двухэтапный вход | 2FA |
| plan (what is paid for) | tarif | тариф | |
| invoice | hisob-faktura | счёт | инвойс |
| help | yordam | справка | |
| reference (a code to quote) | murojaat kodi | код обращения | |
| time zone | vaqt mintaqasi | часовой пояс | |

## How it speaks

- **Say it as an office colleague would,** not as a word-for-word copy of the English. If the sentence would not be said aloud in an Uzbek or Russian office, write another with the same meaning. Keep every fact and every warning.
- **Polite and level.** Uzbek “siz”, Russian «вы» with a small letter. No slang, no exclamation marks, no scolding: “Sanani kiriting”, «Укажите дату», not «Это не дата».
- **Buttons name the act:** Uzbek “Saqlaş”, Russian «Сохранить». Headings are nouns, instructions are polite imperatives: “tanlang”, «выберите».
- **Name the thing instead of “this”.** English “This is paused” becomes «Задача приостановлена», “Vazifa tóxtatib turilgan”.
- **Badges fit any noun:** Russian neuter or a noun phrase, «Выполнено», «В работе».
- **No developer words:** no token, API, webhook, endpoint, payload, schema, ID, hash, log, backend, sync or cache where a plain word will do. On a page made for developers, say what it is for and keep the one name they will search for, such as API or webhook.
- **Quotes** are “…” in Uzbek and «…» in Russian. A button quoted in a sentence is spelled exactly as on the button.
- **What people wrote, names, IDs and codes** are never translated.
- **Uzbek takes suffixes on values badly.** Put a value before a colon or a noun: “Mas’ul: {name}”, “{name} ismli xodim”, not “{name}ning”. The same for Russian cases: «Ответственный: {name}», not «у {name}».
