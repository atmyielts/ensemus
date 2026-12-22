// AI models, spending, what is shared with them and the safety controls.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const MODELS: Phrases = {
  Models: { uz: 'AI modellari', ru: 'Модели ИИ' },
  'The AI models your company has approved. An assistant can only use a model that is active here.':
    {
      uz: 'Kompaniyangiz tasdiqlagan AI modellari. Yordamçilar faqat şu yerda yoqilgan modeldan foydalana oladi.',
      ru: 'Модели ИИ, одобренные в вашей компании. Ассистенты могут использовать только те модели, которые здесь включены.',
    },
  'Knowledge workload approvals': {
    uz: 'Bilimlar bazasi uçun AI ruxsatlari',
    ru: 'Разрешения ИИ для базы знаний',
  },
  'Approved models': { uz: 'Tasdiqlangan modellar', ru: 'Одобренные модели' },
  'No models yet': { uz: 'Hali model qóşilmagan', ru: 'Моделей пока нет' },
  'Add the first one below. Assistants can use it once it has passed a test and been turned on.': {
    uz: 'Birinçi modelni quyida qóşing. U sinovdan ótib, yoqilgaç, yordamçilar undan foydalana oladi.',
    ru: 'Добавьте первую модель ниже. Ассистенты смогут её использовать, когда она пройдёт проверку и будет включена.',
  },
  'An administrator adds models here. Assistants can use one once it is turned on.': {
    uz: 'Modellarni bu yerda administrator qóşadi. Model yoqilgaç, yordamçilar undan foydalana oladi.',
    ru: 'Модели здесь добавляет администратор. Ассистенты смогут использовать модель, когда она будет включена.',
  },
  'key on file': { uz: 'kaliti saqlangan', ru: 'ключ сохранён' },
  'no key on file': { uz: 'kaliti yóq', ru: 'ключа нет' },
  'Add a model': { uz: 'Model qóşiş', ru: 'Добавить модель' },
  'A new model cannot be used until it has passed a test. You add its key on the next page.': {
    uz: 'Yangi modeldan sinovdan ótmaguniça foydalanib bólmaydi. Uning kalitini keyingi sahifada qóşasiz.',
    ru: 'Новую модель нельзя использовать, пока она не пройдёт проверку. Ключ добавляется на следующей странице.',
  },
  'Who provides it': { uz: 'Model provayderi', ru: 'Поставщик модели' },
  'Add model': { uz: 'Modelni qóşiş', ru: 'Добавить модель' },
  'Another provider, on a public address': {
    uz: 'Internetda işlaydigan boşqa provayder',
    ru: 'Другой поставщик, доступный через интернет',
  },
  'A model on your own network': {
    uz: 'Kompaniyangiz tarmoǵidagi model',
    ru: 'Модель в сети вашей компании',
  },
  'Not tested yet': { uz: 'Hali sinalmagan', ru: 'Ещё не проверено' },
  'Being tested': { uz: 'Sinovdan ótmoqda', ru: 'Проверяется' },
  'Test failed': { uz: 'Sinovdan ótmadi', ru: 'Проверка не пройдена' },
  'Turned off': { uz: 'Óçirilgan', ru: 'Отключено' },
  'Nobody has reviewed their terms': {
    uz: 'Provayder şartlari kórib çiqilmagan',
    ru: 'Условия поставщика никто не изучал',
  },
  'Their terms are recorded': {
    uz: 'Provayder şartlari qayd etilgan',
    ru: 'Условия поставщика зафиксированы',
  },
  'We run this model ourselves': {
    uz: 'Bu model óz serverlarimizda işlaydi',
    ru: 'Модель работает на наших серверах',
  },
  'Tool calls': { uz: 'Vositalardan foydalaniş', ru: 'Использование инструментов' },
  'Structured output': { uz: 'Belgilangan şakldagi javob', ru: 'Ответ в заданном формате' },
  Images: { uz: 'Rasmlar', ru: 'Изображения' },
  'Long documents': { uz: 'Uzun hujjatlar', ru: 'Длинные документы' },
  Sorting: { uz: 'Turlarga ajratiş', ru: 'Распределение по категориям' },
  'Pulling out details': {
    uz: 'Kerakli ma’lumotlarni ajratib oliş',
    ru: 'Извлечение нужных данных',
  },
  'Working things out': { uz: 'Mulohaza yuritiş', ru: 'Рассуждение' },
  Research: { uz: 'Tadqiqot', ru: 'Исследование' },
  Writing: { uz: 'Matn yoziş', ru: 'Написание текстов' },
  'Embedding knowledge': {
    uz: 'Bilimlar bazasini ma’no bóyiça qidiruvga tayyorlaş',
    ru: 'Подготовка базы знаний к поиску по смыслу',
  },
  'Ranking evidence': {
    uz: 'Topilgan parçalarni saralaş',
    ru: 'Упорядочивание найденных фрагментов',
  },
  'Answering questions': { uz: 'Savollarga javob beriş', ru: 'Ответы на вопросы' },
  'Name people will see': {
    uz: 'Xodimlarga kórinadigan nom',
    ru: 'Название, которое увидят сотрудники',
  },
  'Model name at the provider': {
    uz: 'Modelning provayderdagi nomi',
    ru: 'Название модели у поставщика',
  },
  Address: { uz: 'Manzil', ru: 'Адрес' },
  'Changing this removes the key and sends the model back to be tested, because a key is only ever good for the address it was given for.':
    {
      uz: 'Manzilni ózgartirsangiz, kalit óçiriladi va model qayta sinaladi, çunki kalit faqat ózi berilgan manzilda işlaydi.',
      ru: 'Если изменить адрес, ключ будет удалён, а модель придётся проверить заново: ключ действует только для того адреса, для которого его выдали.',
    },
  'Leave this empty for OpenAI, Anthropic and Google Gemini. For any other, use the address your provider or your own team gave you.':
    {
      uz: 'OpenAI, Anthropic va Google Gemini uçun bóş qoldiring. Boşqa modellar uçun provayder yoki óz mutaxassislaringiz bergan manzilni kiriting.',
      ru: 'Для OpenAI, Anthropic и Google Gemini оставьте поле пустым. Для остальных укажите адрес, который дал поставщик или ваши специалисты.',
    },
  'Region (optional)': { uz: 'Hudud (ixtiyoriy)', ru: 'Регион (необязательно)' },
  'Where the provider processes what it is sent, such as eu or us-east-1. A provider outside your company needs one before it can be sent internal information.':
    {
      uz: 'Provayder unga yuborilgan ma’lumotni qaysi hududda qayta işlaydi, masalan, eu yoki us-east-1. Hududi kórsatilmagan taşqi provayderga içki ma’lumot yuborib bólmaydi.',
      ru: 'Где поставщик обрабатывает полученные данные, например eu или us-east-1. Пока регион не указан, внутренние данные внешнему поставщику не отправляются.',
    },
  'model:Limits': { uz: 'Hajm çegaralari', ru: 'Ограничения по объёму' },
  'Measured in tokens, the pieces of text a model reads and writes. A token is roughly three-quarters of a word. The model’s own documentation gives these numbers.':
    {
      uz: 'Hajm tokenlarda ólçanadi. Token — model óqiydigan va yozadigan matn bólagi, taxminan sózning tórtdan uç qismi. Bu sonlar modelning óz hujjatlarida yozilgan.',
      ru: 'Объём измеряется в токенах: такими частями модель читает и пишет. Один токен — примерно три четверти слова. Эти числа указаны в документации модели.',
    },
  'Longest input, in tokens': {
    uz: 'Sórovning eng katta hajmi, tokenlarda',
    ru: 'Максимальный объём запроса, в токенах',
  },
  'Longest answer, in tokens': {
    uz: 'Javobning eng katta hajmi, tokenlarda',
    ru: 'Максимальный объём ответа, в токенах',
  },
  'Uses and access': { uz: 'Foydalaniş va ruxsatlar', ru: 'Использование и доступ' },
  'What it can do': { uz: 'Model nimalarga qodir', ru: 'Что умеет модель' },
  'What it may be sent, by who can see it': {
    uz: 'Modelga qaysi darajadagi ma’lumotni yuboriş mumkin',
    ru: 'Данные какого уровня можно передавать модели',
  },
  'Work marked with a level you leave clear is never sent to this model. Assistants need Internal at least.':
    {
      uz: 'Belgilanmagan darajadagi ma’lumot bu modelga heç qaçon yuborilmaydi. Yordamçilar işlaşi uçun kamida “Içki” daraja kerak.',
      ru: 'Данные неотмеченных уровней никогда не передаются этой модели. Ассистентам нужен как минимум уровень «Для сотрудников».',
    },
  'What it may be used for': {
    uz: 'Modeldan nima uçun foydalaniş mumkin',
    ru: 'Для чего можно использовать модель',
  },
  'Assistants need “Working things out”.': {
    uz: 'Yordamçilar uçun “Mulohaza yuritiş” kerak.',
    ru: 'Ассистентам нужно «Рассуждение».',
  },
  'How they keep your data': {
    uz: 'Ma’lumotlaringiz qanday saqlanadi',
    ru: 'Как хранятся ваши данные',
  },
  'What is known about how they keep data': {
    uz: 'Provayderning ma’lumot saqlaş şartlari',
    ru: 'Что известно об условиях хранения данных',
  },
  'Where their terms are recorded (optional)': {
    uz: 'Şartlar qaysi hujjatda qayd etilgan (ixtiyoriy)',
    ru: 'Где зафиксированы условия (необязательно)',
  },
  'Without this, confidential work is never sent to this model.': {
    uz: 'Bu maydon tóldirilmasa, maxfiy ma’lumotlar bu modelga heç qaçon yuborilmaydi.',
    ru: 'Если не заполнить это поле, конфиденциальные данные никогда не будут передаваться этой модели.',
  },
  'When it is unavailable': { uz: 'Model işlamay qolganda', ru: 'Если модель недоступна' },
  'If this model is unavailable, try these (off unless you choose one)': {
    uz: 'Bu model işlamay qolsa, quyidagilardan foydalanilsin (tanlanmasa, almaştirilmaydi)',
    ru: 'Если эта модель недоступна, использовать следующие (если ничего не выбрать, замены не будет)',
  },
  Model: { uz: 'Model', ru: 'Модель' },
  'All models': { uz: 'Barça modellar', ru: 'Все модели' },
  Terms: { uz: 'Şartlar', ru: 'Условия' },
  'Passed its test': { uz: 'Sinovdan ótgan sana', ru: 'Дата успешной проверки' },
  'Test this model to start using it.': {
    uz: 'Modeldan foydalanişni boşlaş uçun uni sinovdan ótkazing.',
    ru: 'Чтобы начать пользоваться моделью, проверьте её.',
  },
  'A test is waiting for its result. Refresh to check its progress. A test that may have been paid for is never repeated automatically.':
    {
      uz: 'Sinov natijasi kutilmoqda. Holatni biliş uçun sahifani yangilang. Pul yeçilgan bólişi mumkin bólgan sinov heç qaçon avtomatik takrorlanmaydi.',
      ru: 'Ожидается результат проверки. Чтобы узнать, как она идёт, обновите страницу. Проверка, за которую могли взять деньги, никогда не повторяется автоматически.',
    },
  'The last test failed, so nothing is being sent to this model. Check the address and the key, then test it again.':
    {
      uz: 'Oxirgi sinov muvaffaqiyatsiz tugadi, şuning uçun bu modelga heç narsa yuborilmayapti. Manzil va kalitni tekşirib, modelni qayta sinang.',
      ru: 'Последняя проверка не пройдена, поэтому модели ничего не отправляется. Проверьте адрес и ключ и повторите проверку.',
    },
  'This model passed its test, and assistants can use it.': {
    uz: 'Model sinovdan ótgan, yordamçilar undan foydalana oladi.',
    ru: 'Модель прошла проверку, ассистенты могут её использовать.',
  },
  'This model is turned off. Test it again to bring it back.': {
    uz: 'Model óçirilgan. Uni yana yoqiş uçun qayta sinovdan ótkazing.',
    ru: 'Модель отключена. Чтобы снова её включить, проверьте её ещё раз.',
  },
  'An assistant cannot use this model until these are sorted out:': {
    uz: 'Quyidagilar hal qilinmaguniça yordamçilar bu modeldan foydalana olmaydi:',
    ru: 'Ассистенты не смогут использовать эту модель, пока не сделано следующее:',
  },
  'Ask for the test again: {model}': {
    uz: 'Sinovni qayta sóraş: {model}',
    ru: 'Запросить проверку ещё раз: {model}',
  },
  'Test this model: {model}': { uz: 'Modelni sinaş: {model}', ru: 'Проверить модель: {model}' },
  'Ask for the test again': { uz: 'Sinovni qayta sóraş', ru: 'Запросить проверку ещё раз' },
  'Test this model': { uz: 'Modelni sinaş', ru: 'Проверить модель' },
  Key: { uz: 'Kalit', ru: 'Ключ' },
  'A key is on file. Nobody can see it again, here or anywhere. To change it, enter a new one.': {
    uz: 'Kalit saqlangan. Endi uni heç kim, heç qayerda kóra olmaydi. Almaştiriş uçun yangisini kiriting.',
    ru: 'Ключ сохранён. Посмотреть его больше нельзя нигде и никому. Чтобы заменить ключ, введите новый.',
  },
  'No key is on file, so this model cannot be tested yet.': {
    uz: 'Kalit kiritilmagan, şuning uçun modelni hali sinab bólmaydi.',
    ru: 'Ключа нет, поэтому проверить модель пока нельзя.',
  },
  'No key is on file. A model on your own network may not need one.': {
    uz: 'Kalit kiritilmagan. Óz tarmoǵingizdagi modelga kalit kerak bólmasligi mumkin.',
    ru: 'Ключа нет. Модели в вашей собственной сети он может и не понадобиться.',
  },
  'New key': { uz: 'Yangi kalit', ru: 'Новый ключ' },
  'It is sealed as soon as you save it, and it is good only for this model at this address. Saving it means the model has to pass its test again.':
    {
      uz: 'Kalit saqlangan zahoti şifrlanadi va faqat şu model va şu manzil uçun işlaydi. Yangi kalit saqlangaç, model qayta sinovdan ótişi kerak bóladi.',
      ru: 'Ключ шифруется сразу после сохранения и действует только для этой модели по этому адресу. После сохранения модель нужно будет проверить заново.',
    },
  'Save key': { uz: 'Kalitni saqlaş', ru: 'Сохранить ключ' },
  'You cannot save a key for this model yet. The person who set up Ensemus for your company decides when keys for models outside it may be kept here, and turns that on. Nothing on this page can. Once they have, come back and add the key.':
    {
      uz: 'Bu model uçun hozirça kalit saqlab bólmaydi. Taşqi modellarning kalitlarini bu yerda qaçondan saqlaş mumkinligini Ensemus’ni kompaniyangizda órnatgan mutaxassis hal qiladi va buni ózi yoqadi. Bu sahifadan yoqib bólmaydi. U yoqqaç, şu yerga qaytib, kalitni qóşing.',
      ru: 'Сохранить ключ для этой модели пока нельзя. Когда здесь можно будет хранить ключи внешних моделей, решает специалист, который настроил Ensemus в вашей компании, он же включает эту возможность. На этой странице включить её нельзя. Когда он это сделает, вернитесь и добавьте ключ.',
    },
  'What it costs': { uz: 'Narxi', ru: 'Стоимость' },
  'Your estimate, version {version}: ${input} for each million input tokens and ${output} for each million output tokens.':
    {
      uz: 'Siz kiritgan narx, {version}-versiya. Bir million token uçun: yuborilgan matn — {input} $, olingan javob — {output} $.',
      ru: 'Указанная вами цена, версия {version}. За миллион токенов: запрос — {input} $, ответ — {output} $.',
    },
  'No estimate yet. Assistants cannot use this model until it has one, because what they spend could not be measured.':
    {
      uz: 'Narx hali kiritilmagan. U kiritilmaguniça yordamçilar bu modeldan foydalana olmaydi, çunki xarajatni hisoblab bólmaydi.',
      ru: 'Цена ещё не указана. Без неё ассистенты не могут использовать модель, потому что расходы невозможно посчитать.',
    },
  'Dollars per million input tokens': {
    uz: 'Sórovdagi 1 million token narxi, $ (masalan, 2.50)',
    ru: 'Цена 1 млн токенов в запросе, $ (например, 2.50)',
  },
  'Dollars per million output tokens': {
    uz: 'Javobdagi 1 million token narxi, $ (masalan, 10.00)',
    ru: 'Цена 1 млн токенов в ответе, $ (например, 10.00)',
  },
  'Save estimate for {model}': { uz: 'Narxni saqlaş: {model}', ru: 'Сохранить цену: {model}' },
  'Save estimate': { uz: 'Narxni saqlaş', ru: 'Сохранить цену' },
  'model:Details': { uz: 'Model sozlamalari', ru: 'Настройки модели' },
  'Save details of {model}': {
    uz: 'Sozlamalarni saqlaş: {model}',
    ru: 'Сохранить настройки: {model}',
  },
  'Save details': { uz: 'Sozlamalarni saqlaş', ru: 'Сохранить настройки' },
  'Turn it off': { uz: 'Modelni óçiriş', ru: 'Отключение модели' },
  'Assistants stop using it at their next step. You can test it and turn it on again later.': {
    uz: 'Yordamçilar keyingi qadamdan boşlab bu modeldan foydalanmaydi. Keyinroq uni sinab, qayta yoqişingiz mumkin.',
    ru: 'Ассистенты перестанут использовать модель со следующего шага. Позже её можно проверить и снова включить.',
  },
  'Turn off {model}': { uz: 'Óçiriş: {model}', ru: 'Отключить: {model}' },
  'Turn off {model} now. Assistants using it stop at their next step, and nothing else is sent to it.':
    {
      uz: '{model} modeli hozir óçiriladi. Undan foydalanayotgan yordamçilar keyingi qadamda tóxtaydi va modelga boşqa heç narsa yuborilmaydi.',
      ru: 'Модель {model} будет отключена сейчас. Ассистенты, которые её используют, остановятся на следующем шаге, и больше ничего ей отправляться не будет.',
    },
  'Saving keys for models outside your company is turned off. The person who set up Ensemus for your company turns it on, once they are happy with how keys are protected.':
    {
      uz: 'Taşqi modellarning kalitlarini saqlaş óçirilgan. Ensemus’ni kompaniyangizda órnatgan mutaxassis kalitlar yaxşi himoyalanganiga işonç hosil qilgaç, uni yoqadi.',
      ru: 'Сохранение ключей для внешних моделей отключено. Его включает специалист, который настроил Ensemus в вашей компании, когда убедится, что ключи надёжно защищены.',
    },
  'Ensemus has no way out to {provider} from here yet, so a test will not get an answer. The person who set up Ensemus for your company can open one, for {provider} alone.':
    {
      uz: 'Ensemus hali {provider} xizmatiga ulana olmaydi, şuning uçun sinovga javob kelmaydi. Ensemus’ni kompaniyangizda órnatgan mutaxassis aloqani faqat {provider} uçun oçib berişi mumkin.',
      ru: 'Ensemus пока не может связаться с сервисом {provider}, поэтому проверка останется без ответа. Открыть доступ может специалист, который настроил Ensemus в вашей компании, причём только к {provider}.',
    },
  'Ensemus has no way out to this provider from here yet, so a test will not get an answer. The person who set up Ensemus for your company can open one, for this provider alone.':
    {
      uz: 'Ensemus hali bu provayderga ulana olmaydi, şuning uçun sinovga javob kelmaydi. Ensemus’ni kompaniyangizda órnatgan mutaxassis aloqani faqat şu provayder uçun oçib berişi mumkin.',
      ru: 'Ensemus пока не может связаться с этим поставщиком, поэтому проверка останется без ответа. Открыть доступ может специалист, который настроил Ensemus в вашей компании, причём только к этому поставщику.',
    },
  'It has no key. Add the one your provider gave you, under Key.': {
    uz: 'Modelning kaliti yóq. Provayder bergan kalitni “Kalit” bólimida qóşing.',
    ru: 'У модели нет ключа. Добавьте ключ, полученный от поставщика, в разделе «Ключ».',
  },
  'It has no prices, so spending could not be measured. Add them under What it costs.': {
    uz: 'Model narxlari kiritilmagan, şuning uçun xarajatni hisoblab bólmaydi. Ularni “Narxi” bólimida kiriting.',
    ru: 'Для модели не указаны цены, поэтому расходы невозможно посчитать. Добавьте их в разделе «Стоимость».',
  },
  'It may only be sent public information. An assistant’s work is internal at least, so tick Internal under Details.':
    {
      uz: 'Modelga faqat oçiq ma’lumot yuboriş mumkin. Yordamçi işlaydigan ma’lumotlar esa kamida içki darajada bóladi, şuning uçun “Model sozlamalari” bólimida “Içki” darajani belgilang.',
      ru: 'Модели можно передавать только открытые данные. Ассистент же работает как минимум с данными для сотрудников, поэтому отметьте «Для сотрудников» в разделе «Настройки модели».',
    },
  'It has no region. Internal information only goes to a provider whose region is recorded, so fill in Region under Details.':
    {
      uz: 'Model hududi kórsatilmagan. Içki ma’lumot faqat hududi kórsatilgan provayderga yuboriladi, şuning uçun “Model sozlamalari” bólimida hududni kiriting.',
      ru: 'Не указан регион. Внутренние данные передаются только поставщику с указанным регионом, поэтому заполните поле «Регион» в разделе «Настройки модели».',
    },
  'It is not allowed to do an assistant’s work. Tick “{purpose}” under Details.': {
    uz: 'Modelga yordamçi işini bajarişga ruxsat berilmagan. “Model sozlamalari” bólimida “{purpose}” bandini belgilang.',
    ru: 'Модели не разрешено выполнять работу ассистента. Отметьте «{purpose}» в разделе «Настройки модели».',
  },
  'Spending and execution limits': {
    uz: 'Xarajat va iş çegaralari',
    ru: 'Лимиты расходов и выполнения',
  },
  'Limits apply to each job and remain subject to the organization budget and model policy. One US dollar is 1,000,000 micro-USD.':
    {
      uz: 'Çegaralar har bir topşiriqqa alohida qóllanadi, taşkilot byudjeti va model qoidalari ham amal qiladi. Hajm tokenlarda ólçanadi. 1 AQŞ dollari — 1 000 000 mikrodollar.',
      ru: 'Лимиты действуют для каждого задания, при этом учитываются бюджет организации и правила для модели. Объём измеряется в токенах. 1 доллар США — это 1 000 000 микродолларов.',
    },
  'Maximum calls': {
    uz: 'Modelga murojaatlarning eng kóp soni',
    ru: 'Максимум обращений к модели',
  },
  'Maximum input tokens per call': {
    uz: 'Bitta sórovning eng katta hajmi, tokenlarda',
    ru: 'Максимальный объём одного запроса, в токенах',
  },
  'Maximum output tokens per call': {
    uz: 'Bitta javobning eng katta hajmi, tokenlarda',
    ru: 'Максимальный объём одного ответа, в токенах',
  },
  'Maximum total tokens per job': {
    uz: 'Bitta topşiriqning eng katta umumiy hajmi, tokenlarda',
    ru: 'Максимальный общий объём на задание, в токенах',
  },
  'Maximum cost per job (micro-USD)': {
    uz: 'Bitta topşiriqning eng katta xarajati, mikrodollarda',
    ru: 'Максимальные расходы на задание, в микродолларах',
  },
  'Time limit per job (seconds)': {
    uz: 'Bitta topşiriqqa ajratilgan vaqt, soniyada',
    ru: 'Время на одно задание, в секундах',
  },
  'Semantic indexing': {
    uz: 'Ma’no bóyiça qidiruvga tayyorlaş',
    ru: 'Подготовка к поиску по смыслу',
  },
  'Search ranking': {
    uz: 'Qidiruv natijalarini saralaş',
    ru: 'Упорядочивание результатов поиска',
  },
  'Grounded answers': { uz: 'Hujjatlarga asoslangan javoblar', ru: 'Ответы на основе документов' },
  'Index documents': {
    uz: 'Hujjatlarni qidiruvga tayyorlaş',
    ru: 'Подготовка документов к поиску',
  },
  'Semantic search': { uz: 'Ma’no bóyiça qidiruv', ru: 'Поиск по смыслу' },
  'Answer a question': { uz: 'Savolga javob beriş', ru: 'Ответ на вопрос' },
  'Agent evidence': {
    uz: 'Yordamçi uçun ma’lumot topiş',
    ru: 'Подбор материалов для ассистента',
  },
  'The whole company': { uz: 'Butun kompaniya', ru: 'Вся компания' },
  'One source': { uz: 'Bitta manba', ru: 'Один источник' },
  'One connection': { uz: 'Bitta ulaniş', ru: 'Одно подключение' },
  'A paid attempt has no confirmed outcome. It is not retried automatically.': {
    uz: 'Pullik uriniş qanday tugagani aniq emas. U avtomatik takrorlanmaydi.',
    ru: 'Результат платной попытки не подтверждён. Автоматически она не повторяется.',
  },
  'Earlier profile version': {
    uz: 'Sozlamalarning avvalgi versiyasi',
    ru: 'Прежняя версия настроек',
  },
  'This evidence cannot authorize the current profile version.': {
    uz: 'Bu natija model sozlamalarining joriy versiyasi uçun yaramaydi.',
    ru: 'Этот результат не действует для текущей версии настроек модели.',
  },
  Qualified: { uz: 'Sinovdan ótgan', ru: 'Проверка пройдена' },
  'The exact capability and current profile version passed.': {
    uz: 'Model joriy sozlamalari bilan aynan şu imkoniyat bóyiça sinovdan ótdi.',
    ru: 'Модель с текущими настройками прошла проверку именно по этой возможности.',
  },
  'model:Unavailable': { uz: 'Hozir foydalanib bólmaydi', ru: 'Сейчас использовать нельзя' },
  'The evidence passed, but this model is not active.': {
    uz: 'Sinov muvaffaqiyatli ótgan, lekin model faol emas.',
    ru: 'Проверка пройдена, но модель не включена.',
  },
  'No qualification was granted. Review the recorded refusal before making a new request.': {
    uz: 'Sinov natijasi qabul qilinmadi. Yangi sórov yuborişdan oldin rad etiş sababini kórib çiqing.',
    ru: 'Проверка не засчитана. Прежде чем отправлять новый запрос, посмотрите причину отказа.',
  },
  'test:Failed': { uz: 'Sinovdan ótmadi', ru: 'Проверка не пройдена' },
  'The capability did not pass. No workload is authorized by this evidence.': {
    uz: 'Model bu imkoniyat bóyiça sinovdan ótmadi. Bu natija heç qanday işga ruxsat bermaydi.',
    ru: 'Модель не прошла проверку по этой возможности. На основании этого результата ничего не разрешается.',
  },
  'test:In progress': { uz: 'Sinov ketmoqda', ru: 'Проверка идёт' },
  'Waiting for a confirmed worker result. Queueing is not qualification.': {
    uz: 'Sinovning tasdiqlangan natijasi kutilmoqda. Navbatda turiş sinovdan ótdi, degani emas.',
    ru: 'Ожидается подтверждённый результат. Место в очереди ещё не значит, что проверка пройдена.',
  },
  'Model evidence unavailable': {
    uz: 'Model sinovi natijasi yaroqsiz',
    ru: 'Результат проверки модели не действует',
  },
  'Approved within limits': {
    uz: 'Çegaralar doirasida ruxsat berilgan',
    ru: 'Разрешено в пределах лимитов',
  },
  'Knowledge capabilities': {
    uz: 'Bilimlar bazasi bilan işlaş imkoniyatlari',
    ru: 'Возможности для работы с базой знаний',
  },
  'A connection test does not qualify semantic indexing, ranking or answers. Each capability needs a confirmed test for this exact profile version. Tests use fixed synthetic material and may incur the explicit cost below. Workload approval is a separate step.':
    {
      uz: 'Ulaniş sinovi model ma’no bóyiça qidiruvga tayyorlaş, natijalarni saralaş yoki javob berişni uddalaşini kórsatmaydi. Har bir imkoniyat model sozlamalarining aynan şu versiyasida alohida sinovdan ótişi kerak. Sinovda oldindan tuzilgan namunaviy matnlar işlatiladi. Sinov pullik bólişi mumkin, xarajat çegarasi quyida kórsatilgan. Foydalanişga ruxsat alohida beriladi.',
      ru: 'Проверка подключения не показывает, годится ли модель для подготовки к поиску по смыслу, упорядочивания результатов или ответов. Каждую возможность нужно отдельно проверить именно с этой версией настроек. Для проверки берутся заранее составленные учебные тексты. Проверка может стоить денег, её лимит указывается ниже. Разрешение на использование выдаётся отдельно.',
    },
  'No capability evidence yet.': {
    uz: 'Sinov natijalari hali yóq.',
    ru: 'Результатов проверки пока нет.',
  },
  '{purpose} · profile version {version}': {
    uz: '{purpose} · sozlamalarning {version}-versiyasi',
    ru: '{purpose} · версия настроек {version}',
  },
  'Evidence reference': { uz: 'Sinov natijasi kodi', ru: 'Код результата проверки' },
  Protocol: { uz: 'Sinov protokoli', ru: 'Протокол проверки' },
  'Vector dimensions / space version': {
    uz: 'Vektor ólçami / vektor fazosi versiyasi',
    ru: 'Размерность векторов / версия векторного пространства',
  },
  'Result digest': { uz: 'Natijaning nazorat kodi', ru: 'Контрольный код результата' },
  'Refusal code': { uz: 'Rad etiş kodi', ru: 'Код отказа' },
  'Job reference': { uz: 'Topşiriq kodi', ru: 'Код задания' },
  'figure:Unavailable': { uz: 'Ma’lumot yóq', ru: 'Нет данных' },
  'Approved test ceiling': { uz: 'Sinov uçun belgilangan çegara', ru: 'Лимит на проверку' },
  '{cost} micro-USD; {tokens} tokens; {seconds} seconds': {
    uz: '{cost} mikrodollar; {tokens} token; {seconds} soniya',
    ru: 'микродолларов: {cost}; токенов: {tokens}; секунд: {seconds}',
  },
  'More capability evidence': { uz: 'Boşqa sinov natijalari', ru: 'Другие результаты проверки' },
  'Qualify a capability': {
    uz: 'Model imkoniyatini sinovdan ótkaziş',
    ru: 'Проверить модель для базы знаний',
  },
  'Enable a Knowledge purpose in this model’s details before requesting qualification.': {
    uz: 'Avval model sozlamalarida uni bilimlar bazasi uçun işlatişga ruxsat bering, keyin sinov sórang.',
    ru: 'Сначала разрешите в настройках модели использовать её для базы знаний, затем запросите проверку.',
  },
  'Requesting a test pauses this profile while it is checked. This request is pinned to profile version {version}; changing its configuration invalidates the evidence.':
    {
      uz: 'Sinov sórasangiz, u tugaguniça model tóxtatib turiladi. Sórov sozlamalarning {version}-versiyasiga tegişli: sozlamalar ózgarsa, sinov natijasi óz kuçini yóqotadi.',
      ru: 'Пока идёт проверка, использование модели приостановлено. Запрос относится к версии настроек {version}: если изменить настройки, результат проверки перестанет действовать.',
    },
  Capability: { uz: 'Nima sinaladi', ru: 'Что проверяется' },
  'Choose a capability': { uz: 'Sinov turini tanlang', ru: 'Выберите, что проверить' },
  'Embedding dimensions': { uz: 'Vektor ólçami', ru: 'Размерность векторов' },
  'Required only for semantic indexing. Leave blank for ranking and answers.': {
    uz: 'Faqat ma’no bóyiça qidiruvga tayyorlaş uçun kerak. Saralaş va javoblar uçun bóş qoldiring.',
    ru: 'Нужна только для подготовки к поиску по смыслу. Для упорядочивания и ответов оставьте поле пустым.',
  },
  'Embedding space version': {
    uz: 'Vektor fazosi versiyasi',
    ru: 'Версия векторного пространства',
  },
  'Your explicit space identifier, required only for indexing. The exact profile, dimension and space version stay bound together.':
    {
      uz: 'Ózingiz tanlaydigan belgi, faqat qidiruvga tayyorlaş uçun kerak. Model sozlamalari, vektor ólçami va fazo versiyasi bir-biriga boǵlab saqlanadi.',
      ru: 'Обозначение, которое вы задаёте сами; нужно только для подготовки к поиску. Настройки модели, размерность и версия пространства остаются связаны между собой.',
    },
  'Native sign-in and the organization’s SSO policy apply. Recent second-factor verification is checked again when the request is saved.':
    {
      uz: 'Buning uçun Ensemus’ga ózingiz kirgan bólişingiz kerak. Taşkilotning yagona kiriş (SSO) qoidalari ham amal qiladi. Sórov saqlanayotganda ikki bosqiçli kirişdan yaqinda ótganingiz yana tekşiriladi.',
      ru: 'Для этого нужно самостоятельно войти в Ensemus; действуют и правила единого входа (SSO) организации. При сохранении запроса ещё раз проверяется, что двухэтапный вход подтверждён недавно.',
    },
  'Request capability test': { uz: 'Sinov sóraş', ru: 'Запросить проверку' },
  'Let one kind of Knowledge work (a workload, such as search indexing or answering questions) use models that passed their tests, within limits you set and until a date you choose.':
    {
      uz: 'Bilimlar bazasidagi bitta iş turiga (masalan, hujjatlarni qidiruvga tayyorlaş yoki savollarga javob beriş) sinovdan ótgan modellardan foydalanişga ruxsat bering. Ruxsat siz belgilagan çegaralar doirasida va siz tanlagan sanagaça amal qiladi.',
      ru: 'Разрешите использовать проверенные модели для отдельного вида работы с базой знаний, например для подготовки документов к поиску или ответов на вопросы. Разрешение действует в пределах ваших лимитов и до выбранной даты.',
    },
  'Without a usable approval, search matches words only and paid AI generation is refused. An approval is a ceiling, not a promise to spend: access, model rules, the company budget and the model’s availability are still checked on every call.':
    {
      uz: 'Amaldagi ruxsat bólmasa, qidiruv faqat sózlar bóyiça işlaydi va AI’dan pullik javob olib bólmaydi. Ruxsat — yuqori çegara, pul albatta sarflanadi, degani emas. Har bir murojaatda kiriş huquqi, model qoidalari, kompaniya byudjeti va model işlab turgani baribir tekşiriladi.',
      ru: 'Без действующего разрешения поиск идёт только по словам, а платные ответы ИИ недоступны. Разрешение задаёт верхний предел, а не обязывает тратить: доступ, правила для модели, бюджет компании и доступность модели всё равно проверяются при каждом обращении.',
    },
  'Recorded approvals': { uz: 'Berilgan ruxsatlar', ru: 'Выданные разрешения' },
  'No approvals yet': { uz: 'Hali ruxsatlar yóq', ru: 'Разрешений пока нет' },
  'Approvals you record below are listed here, with their limits and expiry.': {
    uz: 'Quyida berilgan ruxsatlar çegaralari va amal qiliş muddati bilan şu yerda kórinadi.',
    ru: 'Здесь появятся разрешения, выданные ниже, с лимитами и сроком действия.',
  },
  'Approval reference': { uz: 'Ruxsat kodi', ru: 'Код разрешения' },
  Scope: { uz: 'Qamrovi', ru: 'Область действия' },
  'Highest permitted classification': {
    uz: 'Ruxsat etilgan eng yuqori maxfiylik darajasi',
    ru: 'Максимальный уровень конфиденциальности',
  },
  Purposes: { uz: 'Nima uçun', ru: 'Назначение' },
  Expires: { uz: 'Amal qiliş muddati', ru: 'Действует до' },
  'Per-job ceilings': { uz: 'Bitta topşiriq uçun çegaralar', ru: 'Лимиты на одно задание' },
  '{calls} calls; {tokens} total tokens; {cost} micro-USD; {seconds} seconds': {
    uz: 'modelga {calls} ta murojaat; jami {tokens} token; {cost} mikrodollar; {seconds} soniya',
    ru: 'обращений к модели: {calls}; всего токенов: {tokens}; микродолларов: {cost}; секунд: {seconds}',
  },
  'Per-call token ceilings': {
    uz: 'Bitta murojaatdagi tokenlar çegarasi',
    ru: 'Лимиты токенов на одно обращение',
  },
  '{input} input; {output} output': {
    uz: 'sórov: {input}; javob: {output}',
    ru: 'запрос: {input}; ответ: {output}',
  },
  'Capability evidence': { uz: 'Sinov natijalari', ru: 'Результаты проверки' },
  unavailable: { uz: 'hozir yaroqsiz', ru: 'сейчас не действует' },
  'Revoke approval {reference}': {
    uz: 'Ruxsatni bekor qiliş: {reference}',
    ru: 'Отозвать разрешение {reference}',
  },
  'Stop new model calls under this approval. Calls already sent may still settle. Revocation does not erase usage or retry an unknown outcome.':
    {
      uz: 'Bu ruxsat bóyiça modelga yangi murojaatlar tóxtatiladi. Yuborib bólingan murojaatlar yakunlanişi va hisobga olinişi mumkin. Ruxsatni bekor qiliş sarf ma’lumotlarini óçirmaydi va natijasi noma’lum murojaatni takrorlamaydi.',
      ru: 'Новых обращений к модели по этому разрешению не будет. Уже отправленные могут завершиться и быть учтены. Отзыв не удаляет данные об использовании и не повторяет обращения с неизвестным результатом.',
    },
  'Confirm revocation of {reference}': {
    uz: 'Ruxsat bekor qilinişini tasdiqlaş: {reference}',
    ru: 'Подтвердить отзыв разрешения {reference}',
  },
  'More approvals': { uz: 'Boşqa ruxsatlar', ru: 'Другие разрешения' },
  'Approve a bounded workload': {
    uz: 'Çegaralangan ruxsat beriş',
    ru: 'Выдать разрешение с лимитами',
  },
  'Only current, passed capability evidence (a model’s test result for one use) can be chosen. Approving needs a recent sign-in that meets your company sign-in rules, and a fresh code from your authenticator app. Revoking does not need a new code.':
    {
      uz: 'Faqat model muvaffaqiyatli ótgan va hozir ham amalda bólgan sinov natijalarini tanlaş mumkin. Ruxsat beriş uçun yaqinda kompaniyangizning kiriş qoidalariga mos tarzda kirgan bólişingiz kerak. Autentifikator ilovasidagi yangi kod ham kerak bóladi. Bekor qiliş uçun yangi kod kerak emas.',
      ru: 'Выбрать можно только действующие результаты успешных проверок. Чтобы выдать разрешение, нужно недавно войти по правилам вашей компании и ввести новый код из приложения-аутентификатора. Для отзыва новый код не нужен.',
    },
  'No tested models to choose from': {
    uz: 'Sinovdan ótgan modellar yóq',
    ru: 'Нет проверенных моделей',
  },
  'Qualify a model': { uz: 'Modelni sinovdan ótkaziş', ru: 'Проверить модель' },
  'Test a model for a use first, and its result can be chosen here.': {
    uz: 'Avval modelni kerakli iş turi bóyiça sinang, şunda natijasini bu yerda tanlaş mumkin bóladi.',
    ru: 'Сначала проверьте модель для нужной цели, и результат можно будет выбрать здесь.',
  },
  'Choose a workload': { uz: 'Iş turini tanlang', ru: 'Выберите вид работы' },
  'Choose a scope': { uz: 'Qamrovni tanlang', ru: 'Выберите область действия' },
  'Organization · search, answers or agent evidence': {
    uz: 'Taşkilot · qidiruv, javoblar yoki yordamçi uçun ma’lumot topiş',
    ru: 'Организация · поиск, ответы или подбор материалов для ассистента',
  },
  'One source · document indexing': {
    uz: 'Bitta manba · hujjatlarni qidiruvga tayyorlaş',
    ru: 'Один источник · подготовка документов к поиску',
  },
  'One connection · document indexing': {
    uz: 'Bitta ulaniş · hujjatlarni qidiruvga tayyorlaş',
    ru: 'Одно подключение · подготовка документов к поиску',
  },
  'Required only for source scope. Leave the connection reference blank.': {
    uz: 'Faqat “Bitta manba” tanlanganda kerak. Ulaniş kodini bóş qoldiring.',
    ru: 'Нужен, только если выбран «Один источник». Код подключения оставьте пустым.',
  },
  'Required only for connection scope. Leave the source reference blank.': {
    uz: 'Faqat “Bitta ulaniş” tanlanganda kerak. Manba kodini bóş qoldiring.',
    ru: 'Нужен, только если выбрано «Одно подключение». Код источника оставьте пустым.',
  },
  'Permitted purposes': { uz: 'Nimalarga ruxsat beriladi', ru: 'Что разрешается' },
  'Exact capability evidence': {
    uz: 'Asos bóladigan sinov natijalari',
    ru: 'Результаты проверки, на которых основано разрешение',
  },
  '{model} · version {version} · {purpose} · {protocol}': {
    uz: '{model} · {version}-versiya · {purpose} · {protocol}',
    ru: '{model} · версия {version} · {purpose} · {protocol}',
  },
  '{dimension} dimensions / {space}': {
    uz: 'vektor ólçami {dimension} / {space}',
    ru: 'размерность {dimension} / {space}',
  },
  'Select evidence for every permitted purpose. A later profile change makes that evidence unavailable; it never moves this approval to another model.':
    {
      uz: 'Ruxsat berilayotgan har bir iş uçun sinov natijasini tanlang. Keyinçalik model sozlamalari ózgarsa, bu natija óz kuçini yóqotadi, lekin ruxsat heç qaçon boşqa modelga ótib ketmaydi.',
      ru: 'Выберите результат проверки для каждого разрешаемого назначения. Если позже изменить настройки модели, результат перестанет действовать, но разрешение никогда не перейдёт к другой модели.',
    },
  'Choose a classification': {
    uz: 'Maxfiylik darajasini tanlang',
    ru: 'Выберите уровень конфиденциальности',
  },
  'Expiry, including timezone': {
    uz: 'Tugaş vaqti, vaqt mintaqasi bilan',
    ru: 'Срок действия с часовым поясом',
  },
  'A date and time with its time zone, such as 2027-01-31T17:00:00+01:00, or with Z on the end for UTC. No expiry is chosen for you.':
    {
      uz: 'Sana va vaqtni vaqt mintaqasi bilan kiriting, masalan, 2027-01-31T17:00:00+05:00. UTC vaqti uçun oxiriga Z qóying. Muddat avtomatik tanlanmaydi.',
      ru: 'Укажите дату и время с часовым поясом, например 2027-01-31T17:00:00+05:00. Для времени UTC поставьте в конце Z. Автоматически срок не выбирается.',
    },
  'Approve workload': { uz: 'Ruxsat beriş', ru: 'Выдать разрешение' },
  'More capability choices': { uz: 'Boşqa natijalar', ru: 'Другие результаты' },
  'Budgets and usage': { uz: 'Byudjet va foydalaniş', ru: 'Бюджет и использование' },
  'What assistants may spend each month, and what they have spent. Until a budget is set for a month, no assistant can run in it.':
    {
      uz: 'Yordamçilar har oy qança sarflaşi mumkinligi va qança sarflagani. Oy uçun byudjet belgilanmaguniça, óşa oyda heç bir yordamçi işlamaydi.',
      ru: 'Сколько ассистенты могут тратить в месяц и сколько уже потратили. Пока на месяц не задан бюджет, ни один ассистент в этом месяце работать не будет.',
    },
  'Ensemus Cloud': { uz: 'Ensemus Cloud', ru: 'Ensemus Cloud' },
  'Ensemus Cloud, with your own AI model': {
    uz: 'Ensemus Cloud, óz AI modelingiz bilan',
    ru: 'Ensemus Cloud с вашей собственной моделью ИИ',
  },
  'Ensemus on your own servers': {
    uz: 'Ensemus óz serverlaringizda',
    ru: 'Ensemus на ваших серверах',
  },
  'Running assistants': { uz: 'Yordamçilarni işga tuşiriş', ru: 'Запуск ассистентов' },
  'Calling a model': { uz: 'AI modelidan foydalaniş', ru: 'Обращение к модели ИИ' },
  'Not included for this organization. This is about the account, not your rules.': {
    uz: 'Taşkilotingiz uçun bu imkoniyat yoqilmagan. Sabab qoidalaringizda emas, hisobingizda.',
    ru: 'Для вашей организации это не включено. Дело в аккаунте, а не в ваших правилах.',
  },
  'Stopped by a spending limit, or by an AI model with no prices set.': {
    uz: 'Xarajat çegarasi sababli yoki AI modeli narxlari kiritilmagani uçun tóxtatildi.',
    ru: 'Остановлено из-за лимита расходов или из-за того, что для модели ИИ не указаны цены.',
  },
  'Stopped by your organization’s own policy. The account would have allowed it.': {
    uz: 'Taşkilotingizning óz qoidasi bóyiça tóxtatildi. Hisobingiz bunga ruxsat bergan bólardi.',
    ru: 'Остановлено по правилу вашей организации. Условия аккаунта это позволяют.',
  },
  'Estimated spend': { uz: 'Taxminiy xarajat', ru: 'Примерные расходы' },
  Spend: { uz: 'Xarajat', ru: 'Расходы' },
  Month: { uz: 'Oy', ru: 'Месяц' },
  'Show month': { uz: 'Oyni kórsatiş', ru: 'Показать месяц' },
  'Usage in {period}': { uz: 'Foydalaniş: {period}', ru: 'Использование: {period}' },
  'Held for work in progress': {
    uz: 'Bajarilayotgan işlar uçun band qilingan',
    ru: 'Зарезервировано на текущую работу',
  },
  'Company limit': { uz: 'Kompaniya çegarasi', ru: 'Лимит компании' },
  'Tokens sent and received': {
    uz: 'Yuborilgan va olingan tokenlar',
    ru: 'Отправлено и получено токенов',
  },
  '{input} and {output}': { uz: '{input} va {output}', ru: '{input} и {output}' },
  'These are estimates from your rate cards, and a lost answer counts at the most it could have cost, so they can run higher than the real bill.':
    {
      uz: 'Bular siz kiritgan narxlar bóyiça taxminiy hisob. Yetib kelmagan javob eng yuqori narxda hisoblanadi, şuning uçun summa haqiqiy hisobdan kóproq çiqişi mumkin.',
      ru: 'Это примерный расчёт по указанным вами ценам. Потерянный ответ учитывается по максимально возможной цене, поэтому сумма может быть выше реального счёта.',
    },
  'Ensemus does not bill for this usage: the company behind your AI model does.': {
    uz: 'Buning uçun Ensemus pul olmaydi: hisobni AI modelingiz provayderi çiqaradi.',
    ru: 'Ensemus за это использование денег не берёт: счёт выставляет поставщик вашей модели ИИ.',
  },
  'Budgets for {period}': { uz: 'Byudjet: {period}', ru: 'Бюджет: {period}' },
  'No budget for this month': {
    uz: 'Bu oy uçun byudjet belgilanmagan',
    ru: 'На этот месяц бюджет не задан',
  },
  'Assistants cannot run this month until it has one. Set a limit below.': {
    uz: 'Byudjet belgilanmaguniça yordamçilar bu oyda işlay olmaydi. Çegarani quyida belgilang.',
    ru: 'Пока бюджета нет, ассистенты в этом месяце не работают. Задайте лимит ниже.',
  },
  'Assistants cannot run this month until an administrator sets a limit.': {
    uz: 'Administrator çegara belgilamaguniça yordamçilar bu oyda işlay olmaydi.',
    ru: 'Ассистенты не смогут работать в этом месяце, пока администратор не задаст лимит.',
  },
  '{name}, version {version}': { uz: '{name}, {version}-versiya', ru: '{name}, версия {version}' },
  Agent: { uz: 'Yordamçi', ru: 'Ассистент' },
  '{spent} spent and {held} held, of {limit}': {
    uz: 'Sarflangan: {spent}; band qilingan: {held}; çegara: {limit}',
    ru: 'Потрачено: {spent}; зарезервировано: {held}; лимит: {limit}',
  },
  'Set a limit for the whole company, or for one version of an assistant. Setting it again replaces the limit for this month.':
    {
      uz: 'Butun kompaniya yoki yordamçining bitta versiyasi uçun çegara belgilang. Qayta belgilasangiz, bu oyning avvalgi çegarasi yangisiga almaşadi.',
      ru: 'Задайте лимит для всей компании или для одной версии ассистента. Новый лимит заменит прежний на этот месяц.',
    },
  'Limit in US dollars': {
    uz: 'Çegara, AQŞ dollarida (masalan, 50.25)',
    ru: 'Лимит в долларах США (например, 50.25)',
  },
  'Set budget': { uz: 'Byudjetni belgilaş', ru: 'Задать бюджет' },
  'Why assistants were stopped': {
    uz: 'Yordamçilar nega tóxtatilgan',
    ru: 'Почему ассистенты останавливались',
  },
  'Nothing stopped': { uz: 'Tóxtatilgan holatlar yóq', ru: 'Остановок не было' },
  'No assistant was stopped by a limit or a rule this month.': {
    uz: 'Bu oy birorta yordamçi ham çegara yoki qoida tufayli tóxtatilmagan.',
    ru: 'В этом месяце лимиты и правила не остановили ни одного ассистента.',
  },
  '{count} runs.': {
    uz: '{count} ta işga tuşiriş.',
    ru: { one: '{count} запуск.', few: '{count} запуска.', many: '{count} запусков.' },
  },
  'What your plan includes': { uz: 'Tarifingizga nimalar kiradi', ru: 'Что входит в ваш тариф' },
  'Credits included each period': {
    uz: 'Har bir davr uçun kreditlar',
    ru: 'Кредитов на каждый период',
  },
  'Active member limit': {
    uz: 'Faol xodimlarning eng kóp soni',
    ru: 'Максимум активных сотрудников',
  },
  'An amount that cannot be read is shown as unavailable, never as zero.': {
    uz: 'Miqdorni aniqlab bólmasa, nol emas, “Ma’lumot yóq” deb kórsatiladi.',
    ru: 'Если значение не удалось получить, показывается «Нет данных», а не ноль.',
  },
  'Nothing included yet': { uz: 'Hali heç narsa kirmagan', ru: 'Пока ничего не включено' },
  'Model data sharing': {
    uz: 'AI modellariga ma’lumot yuboriş',
    ru: 'Передача данных моделям ИИ',
  },
  'Your role cannot inspect model data-sharing policy. Ask an organization administrator.': {
    uz: 'Rolingiz AI modellariga ma’lumot yuboriş qoidalarini kórişga ruxsat bermaydi. Taşkilot administratoriga murojaat qiling.',
    ru: 'Ваша роль не позволяет смотреть правила передачи данных моделям ИИ. Обратитесь к администратору организации.',
  },
  'Back to administration': { uz: 'Boşqaruvga qaytiş', ru: 'Вернуться к администрированию' },
  'Each time company information was sent to an AI model, or held back, and why. You can also check a proposed AI model arrangement without sending anything.':
    {
      uz: 'Kompaniya ma’lumoti AI modeliga qaçon yuborilgani yoki yuborilmagani va nima uçun. Yangi AI provayderini ham heç narsa yubormasdan oldindan tekşirib kóriş mumkin.',
      ru: 'Когда данные компании передавались модели ИИ или не были переданы и почему. Здесь же можно заранее оценить нового поставщика ИИ, ничего ему не отправляя.',
    },
  'This record covers knowledge (search and answers) only for now. Assistant runs are not included yet, so a comparison cannot confirm what would be sent for them.':
    {
      uz: 'Hozirça bu yerda faqat bilimlar bazasi (qidiruv va javoblar) bóyiça ma’lumot bor. Yordamçilar işi hali kiritilmagan, şuning uçun taqqoslaş natijasi ular uçun nima yuborilişini kórsatmaydi.',
      ru: 'Пока здесь учитывается только база знаний: поиск и ответы. Работа ассистентов ещё не учитывается, поэтому сравнение не покажет, что передавалось бы для них.',
    },
  'Recorded decisions': { uz: 'Qayd etilgan qarorlar', ru: 'Записанные решения' },
  'Download these decisions': { uz: 'Bu qarorlarni yuklab oliş', ru: 'Скачать эти решения' },
  'Nothing recorded yet': { uz: 'Hali yozuvlar yóq', ru: 'Записей пока нет' },
  'When company information is sent to an AI model, or held back, the decision is recorded here.': {
    uz: 'Kompaniya ma’lumoti AI modeliga yuborilsa yoki yuborilmasa, qaror şu yerda qayd etiladi.',
    ru: 'Когда данные компании передаются модели ИИ или передача отклоняется, решение записывается здесь.',
  },
  'Model transmission decisions': {
    uz: 'AI modellariga ma’lumot yuboriş bóyiça qarorlar',
    ru: 'Решения о передаче данных моделям ИИ',
  },
  'Sent to': { uz: 'Qayerga', ru: 'Куда' },
  'No destination selected': { uz: 'Manzil tanlanmagan', ru: 'Адресат не выбран' },
  Allowed: { uz: 'Ruxsat berilgan', ru: 'Разрешено' },
  'Earlier decisions': { uz: 'Avvalgi qarorlar', ru: 'Более ранние решения' },
  'Compare a proposed provider': {
    uz: 'Yangi provayderni qoidalar bilan taqqoslaş',
    ru: 'Сравнить нового поставщика с правилами',
  },
  'Compare proposal': { uz: 'Taqqoslaş', ru: 'Сравнить' },
  'Compare data-sharing policy for this proposal. This sends no company text and changes no settings. A compatible result still needs an approved model, budget and permitted connection before a real call can run.':
    {
      uz: 'Bu provayder ma’lumot yuboriş qoidalaringizga mos keladimi, tekşirib kóring. Bunda kompaniya matnlari yuborilmaydi va sozlamalar ózgarmaydi. Natija ijobiy bólsa ham, amalda foydalaniş uçun tasdiqlangan model, byudjet va ruxsat etilgan ulaniş kerak.',
      ru: 'Узнайте, подходит ли поставщик под ваши правила передачи данных. Тексты компании при этом никуда не отправляются, настройки не меняются. Даже если поставщик подходит, для реальной работы понадобятся одобренная модель, бюджет и разрешённое подключение.',
    },
  'Provider arrangement': { uz: 'Modeldan foydalaniş usuli', ru: 'Как используется модель' },
  'Customer private inference': {
    uz: 'Model kompaniyaning óz serverlarida',
    ru: 'Модель на серверах компании',
  },
  'Customer API account': {
    uz: 'Kompaniyaning provayderdagi óz hisobi',
    ru: 'Собственный аккаунт компании у поставщика',
  },
  'Ensemus-managed provider': {
    uz: 'Ensemus orqali ulangan provayder',
    ru: 'Поставщик, подключённый через Ensemus',
  },
  'Provider hostname': { uz: 'Provayder serverining nomi', ru: 'Имя сервера поставщика' },
  'Host only, without a URL path, token or credential.': {
    uz: 'Faqat server nomini yozing, havolaning qolgan qismi, kalit va parol kerak emas.',
    ru: 'Только имя сервера, без остальной части ссылки, ключей и паролей.',
  },
  'Who pays the provider?': { uz: 'Provayderga kim tólaydi?', ru: 'Кто платит поставщику?' },
  'payer:Customer': { uz: 'Kompaniyangiz', ru: 'Ваша компания' },
  'Retention arrangement': { uz: 'Ma’lumot saqlaş şartlari', ru: 'Условия хранения данных' },
  'Not reviewed': { uz: 'Kórib çiqilmagan', ru: 'Не изучены' },
  'Contract recorded': { uz: 'Şartnoma qayd etilgan', ru: 'Договор зафиксирован' },
  'Self-hosted': { uz: 'Óz serverlarimizda', ru: 'На своих серверах' },
  Region: { uz: 'Hudud', ru: 'Регион' },
  'Approved use to compare': {
    uz: 'Nima uçun foydalaniladi',
    ru: 'Для чего будет использоваться',
  },
  'Classify information': { uz: 'Ma’lumotni turlarga ajratiş', ru: 'Распределение по категориям' },
  'Extract information': { uz: 'Ma’lumotni ajratib oliş', ru: 'Извлечение данных' },
  'Reason over work': { uz: 'Vazifa ustida mulohaza yuritiş', ru: 'Рассуждение над задачей' },
  'Write content': { uz: 'Matn yoziş', ru: 'Написание текстов' },
  'Prepare semantic search': {
    uz: 'Ma’no bóyiça qidiruvga tayyorlaş',
    ru: 'Подготовка к поиску по смыслу',
  },
  'Rank search results': {
    uz: 'Qidiruv natijalarini saralaş',
    ru: 'Упорядочивание результатов поиска',
  },
  'Sensitivity to evaluate': {
    uz: 'Ma’lumotning maxfiylik darajasi',
    ru: 'Уровень конфиденциальности данных',
  },
  Safety: { uz: 'AI xavfsizligi', ru: 'Безопасность ИИ' },
  'An emergency stop for your AI agents (the assistants built in Automation Studio). People’s own work carries on, and only agents stop.':
    {
      uz: 'AI yordamçilarni (Avtomatlaştiriş studiyasida yaratilganlarini) favqulodda tóxtatiş. Faqat yordamçilar tóxtaydi, xodimlar işini davom ettiradi.',
      ru: 'Экстренная остановка ИИ-ассистентов, созданных в Студии автоматизации. Останавливаются только ассистенты, сотрудники продолжают работать.',
    },
  'For owners and administrators': {
    uz: 'Taşkilot egalari va administratorlar uçun',
    ru: 'Для владельцев и администраторов',
  },
  'Only owners and administrators can see and change emergency stops.': {
    uz: 'Favqulodda tóxtatişlarni faqat taşkilot egalari va administratorlar kóradi va ózgartiradi.',
    ru: 'Видеть и менять экстренные остановки могут только владельцы и администраторы.',
  },
  'Stops in force': { uz: 'Amaldagi tóxtatişlar', ru: 'Действующие остановки' },
  'Nothing is stopped': { uz: 'Heç narsa tóxtatilmagan', ru: 'Остановок нет' },
  'Agents can run. If something goes wrong, use a stop below.': {
    uz: 'Yordamçilar işlaşi mumkin. Muammo yuzaga kelsa, ularni quyida tóxtating.',
    ru: 'Ассистенты могут работать. Если что-то пойдёт не так, остановите их ниже.',
  },
  '{reason}. Since {time}.': {
    uz: '{reason}. Tóxtatilgan vaqti: {time}.',
    ru: '{reason}. Остановлено: {time}.',
  },
  'Set by whoever runs Ensemus for your company. Only they can lift it.': {
    uz: 'Buni Ensemus’ni boşqaradigan mutaxassis tóxtatgan. Faqat uning ózi bekor qila oladi.',
    ru: 'Остановку включил специалист, который обслуживает Ensemus. Снять её может только он.',
  },
  'Lift this stop': { uz: 'Tóxtatişni bekor qiliş', ru: 'Снять остановку' },
  'Lift the stop on: {covers}': {
    uz: 'Tóxtatişni bekor qiliş: {covers}',
    ru: 'Снять остановку: {covers}',
  },
  'Let agents covered by this stop run again. Runs it already ended stay ended. Lifting it goes in the audit log.':
    {
      uz: 'Tóxtatilgan yordamçilar yana işlay oladi. Tóxtab qolgan işlari ózi davom etmaydi. Tóxtatiş bekor qilingani tarixga yoziladi.',
      ru: 'Остановленные ассистенты снова смогут работать. Уже прерванные запуски не возобновятся. Снятие остановки записывается в историю.',
    },
  'Stop every agent in your company': {
    uz: 'Kompaniyadagi barça yordamçilarni tóxtatiş',
    ru: 'Остановить всех ассистентов компании',
  },
  'A model call in flight is cut off, and no queued run, model call or tool action can start until this is lifted. Anything an agent already sent stays sent.':
    {
      uz: 'AI modeliga ketayotgan murojaat uziladi. Tóxtatiş bekor qilinmaguniça navbatdagi yordamçilar işga tuşmaydi, modelga yangi murojaatlar va vositalar bilan amallar boşlanmaydi. Yordamçi yuborib bólgan narsalar qaytarib olinmaydi.',
      ru: 'Текущее обращение к модели ИИ прерывается. Пока остановка не снята, не начнётся ни один запуск из очереди, ни одно обращение к модели или действие с инструментом. То, что ассистент уже отправил, отозвать нельзя.',
    },
  'A stop like this is already in force.': {
    uz: 'Bunday tóxtatiş allaqaçon amalda.',
    ru: 'Такая остановка уже действует.',
  },
  'Stop every agent': { uz: 'Barça yordamçilarni tóxtatiş', ru: 'Остановить всех ассистентов' },
  'Stop every agent in this organization now. This goes in the audit log, and it stays until an owner or admin lifts it.':
    {
      uz: 'Taşkilotdagi barça yordamçilar hozir tóxtatiladi. Bu tarixga yoziladi va taşkilot egasi yoki administrator bekor qilmaguniça amalda bóladi.',
      ru: 'Все ассистенты организации будут остановлены прямо сейчас. Это записывается в историю и действует, пока владелец или администратор не снимет остановку.',
    },
  'Stop one agent version': {
    uz: 'Yordamçining bitta versiyasini tóxtatiş',
    ru: 'Остановить одну версию ассистента',
  },
  'Stop a single published version, and every other agent carries on.': {
    uz: 'E’lon qilingan bitta versiya tóxtatiladi, boşqa barça yordamçilar işlayveradi.',
    ru: 'Остановится одна опубликованная версия, все остальные ассистенты продолжат работать.',
  },
  'No agents yet': { uz: 'Hali yordamçilar yóq', ru: 'Ассистентов пока нет' },
  'Once an agent is published in Automation Studio, you can stop it here.': {
    uz: 'Yordamçi Avtomatlaştiriş studiyasida e’lon qilingaç, uni şu yerda tóxtatiş mumkin bóladi.',
    ru: 'Когда ассистент будет опубликован в Студии автоматизации, его можно будет остановить здесь.',
  },
  'Stop this version now, in this organization. Other agents carry on. This goes in the audit log, and it stays until an owner or admin lifts it.':
    {
      uz: 'Bu versiya taşkilotingizda hozir tóxtatiladi. Boşqa yordamçilar işlayveradi. Bu tarixga yoziladi va taşkilot egasi yoki administrator bekor qilmaguniça amalda bóladi.',
      ru: 'Эта версия будет остановлена в вашей организации прямо сейчас. Остальные ассистенты продолжат работать. Это записывается в историю и действует, пока владелец или администратор не снимет остановку.',
    },
  'Stop this version': { uz: 'Bu versiyani tóxtatiş', ru: 'Остановить эту версию' },
  'Agent version': { uz: 'Yordamçi versiyasi', ru: 'Версия ассистента' },
  'Choose a version': { uz: 'Versiyani tanlang', ru: 'Выберите версию' },
  'A security incident': { uz: 'Xavfsizlik hodisasi', ru: 'Инцидент безопасности' },
  'An agent may have been manipulated by something it read': {
    uz: 'Yordamçi óqigan matnidagi yaşirin buyruqqa aldangan bólişi mumkin',
    ru: 'Ассистента могло ввести в заблуждение то, что он прочитал',
  },
  'An agent is doing something it should not': {
    uz: 'Yordamçi qilmasligi kerak bólgan işni qilyapti',
    ru: 'Ассистент делает то, чего не должен',
  },
  'Agents are spending more than expected': {
    uz: 'Yordamçilar kutilganidan kóp sarflayapti',
    ru: 'Ассистенты тратят больше, чем ожидалось',
  },
  'Another reason': { uz: 'Boşqa sabab', ru: 'Другая причина' },
  'Every agent using {provider}': {
    uz: '{provider} modellaridan foydalanadigan barça yordamçilar',
    ru: 'Все ассистенты, использующие модели {provider}',
  },
  'Every agent using OpenAI-compatible endpoints': {
    uz: 'OpenAI bilan mos modellardan foydalanadigan barça yordamçilar',
    ru: 'Все ассистенты, использующие модели, совместимые с OpenAI',
  },
  'Every agent using private inference endpoints': {
    uz: 'Kompaniya serverlaridagi modellardan foydalanadigan barça yordamçilar',
    ru: 'Все ассистенты, использующие модели на собственных серверах',
  },
  'Every agent using one model provider': {
    uz: 'Bitta AI provayderi modellaridan foydalanadigan barça yordamçilar',
    ru: 'Все ассистенты, использующие модели одного поставщика',
  },
  'Every agent, in every organization on this Ensemus installation': {
    uz: 'Şu Ensemus tizimidagi barça taşkilotlarning barça yordamçilari',
    ru: 'Все ассистенты всех организаций в этой системе Ensemus',
  },
  'Every agent in this organization': {
    uz: 'Taşkilotdagi barça yordamçilar',
    ru: 'Все ассистенты организации',
  },
  'One agent: {name}': { uz: 'Bitta yordamçi: {name}', ru: 'Один ассистент: {name}' },
  'One agent version': { uz: 'Yordamçining bitta versiyasi', ru: 'Одна версия ассистента' },
  'Agents across this Ensemus installation': {
    uz: 'Şu Ensemus tizimidagi yordamçilar',
    ru: 'Ассистенты в этой системе Ensemus',
  },
  'budget:Applies to': { uz: 'Kimga taalluqli', ru: 'Для кого' },
  'approval:Workload': { uz: 'Iş turi', ru: 'Вид работы' },
  'model:Choose a provider': { uz: 'Provayderni tanlang', ru: 'Выберите поставщика' },
  'model:Where it stands': { uz: 'Joriy holat', ru: 'Текущее состояние' },
  'budget:Not set': { uz: 'Belgilanmagan', ru: 'Не задан' },
  'See your plan': { uz: 'Tarifingizni kóriş', ru: 'Посмотреть тариф' },
  'Your plan does not include assistants yet, so they cannot run.': {
    uz: 'Tarifingizga yordamçilar hali kirmagan, şuning uçun ular işlay olmaydi.',
    ru: 'Ассистенты пока не входят в ваш тариф, поэтому работать не могут.',
  },
};
