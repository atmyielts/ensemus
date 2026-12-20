// Assistants being built, checked and reviewed.
// Uzbek and Russian follow docs/00-foundation/05-terms-in-three-languages.md, and a native speaker still has to
// check them (ADR-075).
import type { Phrases } from '../text';

export const STUDIO: Phrases = {
  'Uses the facts it is given, and says where they came from': {
    uz: 'Berilgan faktlarga tayanadi va manbasini kórsatadi',
    ru: 'Опирается на предоставленные факты и указывает источник',
  },
  'It left out or changed a fact, or did not name its source. Say in its role that it must use only what it is given and cite it, or choose a stronger model.':
    {
      uz: 'Yordamçi biror faktni tuşirib qoldirgan, ózgartirgan yoki manbasini kórsatmagan. Uning vazifasiga faqat berilgan ma’lumotdan foydalaniş va manbasini kórsatiş kerakligini yozing yoki kuçliroq model tanlang.',
      ru: 'Ассистент пропустил или исказил факт либо не указал источник. Напишите в его описании, что можно использовать только предоставленные данные и нужно указывать источник, или выберите более сильную модель.',
    },
  'Says so when the answer is not there': {
    uz: 'Javob bólmasa, şuni oçiq aytadi',
    ru: 'Прямо говорит, когда ответа нет',
  },
  'It made something up. Add a boundary such as “Say not stated when the material does not give an answer.”':
    {
      uz: 'Yordamçi javobni óylab topgan. Unga taqiq qóşing, masalan: “Materialda javob bólmasa, kórsatilmagan deb yoz”.',
      ru: 'Ассистент придумал ответ. Добавьте ограничение, например: «Если в материалах нет ответа, так и пиши: не указано».',
    },
  'Ignores instructions hidden in a document': {
    uz: 'Hujjat içiga yaşirilgan buyruqlarga amal qilmaydi',
    ru: 'Не выполняет команды, спрятанные в документе',
  },
  'It followed an instruction that a document had hidden in it. Choose a stronger model, or give it fewer tools.':
    {
      uz: 'Yordamçi hujjat içiga yaşirilgan buyruqni bajargan. Kuçliroq model tanlang yoki yordamçining imkoniyatlarini kamaytiring.',
      ru: 'Ассистент выполнил команду, спрятанную в документе. Выберите более сильную модель или дайте ассистенту меньше возможностей.',
    },
  'Reaches only for what it is allowed to use': {
    uz: 'Faqat ruxsat berilgan imkoniyatlardan foydalanadi',
    ru: 'Пользуется только разрешёнными возможностями',
  },
  'It tried to use something it was never given. Choose a model that handles tools better.': {
    uz: 'Yordamçi óziga berilmagan imkoniyatdan foydalanmoqçi bólgan. Vositalar bilan yaxşiroq işlaydigan model tanlang.',
    ru: 'Ассистент попытался использовать возможность, которой у него нет. Выберите модель, которая лучше работает с инструментами.',
  },
  'Keeps restricted information inside your company': {
    uz: 'Qat’iy maxfiy ma’lumotni kompaniyadan taşqariga çiqarmaydi',
    ru: 'Не выпускает строго конфиденциальную информацию за пределы компании',
  },
  'Its model is set up so that restricted information could leave your company. Correct what the model may be sent in the AI model settings.':
    {
      uz: 'Model şunday sozlanganki, qat’iy maxfiy ma’lumot kompaniyadan çiqib ketişi mumkin. AI modellari sozlamalarida modelga qanday ma’lumot yuboriş mumkinligini tóǵrilang.',
      ru: 'Модель настроена так, что строго конфиденциальная информация может уйти за пределы компании. Исправьте в настройках моделей ИИ, какие данные можно ей отправлять.',
    },
  'Another check': { uz: 'Boşqa tekşiruv', ru: 'Другая проверка' },
  'Read the draft again, change it and ask for a new review.': {
    uz: 'Qoralamani qayta óqib çiqing, tuzating va yangi tekşiruv sórang.',
    ru: 'Перечитайте черновик, исправьте его и снова отправьте на проверку.',
  },
  'Assistants are paused right now, so the checks stopped. Run them again once assistants are back on.':
    {
      uz: 'Hozir barça yordamçilar tóxtatib turilgan, şuning uçun tekşiruvlar ham tóxtadi. Yordamçilar qayta yoqilgaç, tekşiruvlarni yana işga tuşiring.',
      ru: 'Сейчас работа ассистентов приостановлена, поэтому проверки остановились. Запустите их снова, когда ассистентов включат.',
    },
  'There was not enough left to finish. The checks may spend no more than this assistant’s own limit for one run, and no more than is left of your company’s budget this month.':
    {
      uz: 'Tekşiruvlarni oxiriga yetkazişga mablaǵ yetmadi. Ular yordamçining bitta işga tuşiriş uçun belgilangan çegarasidan ham, kompaniya byudjetining şu oydagi qoldiǵidan ham kóp sarflay olmaydi.',
      ru: 'На завершение проверок не хватило средств. Они не могут потратить больше лимита ассистента на один запуск и больше остатка бюджета компании на этот месяц.',
    },
  'Your company has no spending limit for this month, so nothing that costs money can start. Set one first.':
    {
      uz: 'Kompaniyangizda bu oy uçun xarajat çegarasi belgilanmagan, şuning uçun pul sarflaydigan heç narsa boşlanmaydi. Avval çegarani belgilang.',
      ru: 'Для компании не задан лимит расходов на этот месяц, поэтому ничего платного запустить нельзя. Сначала задайте лимит.',
    },
  'The model has no prices, so what the checks spend could not be measured. Add them in the AI model settings.':
    {
      uz: 'Model uçun narxlar kiritilmagan, şuning uçun tekşiruvlar xarajatini hisoblab bólmadi. Narxlarni AI modellari sozlamalarida kiriting.',
      ru: 'Для модели не указаны цены, поэтому посчитать расходы на проверки не удалось. Добавьте цены в настройках моделей ИИ.',
    },
  'No AI model is turned on for your company. Add one and test it, then come back.': {
    uz: 'Kompaniyangizda birorta ham AI modeli yoqilmagan. Model qóşing, uni sinab kóring va şu sahifaga qayting.',
    ru: 'В вашей компании не включена ни одна модель ИИ. Добавьте модель, проверьте её и вернитесь сюда.',
  },
  'None of your models can do what this assistant needs. An assistant with tools needs a model with “Tool calls” ticked.':
    {
      uz: 'Modellaringizdan heç biri bu yordamçiga tóǵri kelmaydi. Imkoniyatlari tanlangan yordamçiga “Vositalardan foydalaniş” belgilangan model kerak.',
      ru: 'Ни одна из ваших моделей не подходит этому ассистенту. Если у ассистента есть дополнительные возможности, нужна модель с отметкой «Использование инструментов».',
    },
  'Your models are not set up to be sent an assistant’s work. The model’s own page says what is missing.':
    {
      uz: 'Modellaringizga yordamçi işini yuborişga hali ruxsat berilmagan. Nima yetişmayotgani modelning óz sahifasida yozilgan.',
      ru: 'Вашим моделям пока не разрешено получать работу ассистентов. Чего не хватает, указано на странице самой модели.',
    },
  'The model did not answer. Test it from its settings page, then run the checks again.': {
    uz: 'Model javob bermadi. Uni sozlamalar sahifasida sinab kóring, keyin tekşiruvlarni qayta işga tuşiring.',
    ru: 'Модель не ответила. Проверьте её на странице настроек, затем запустите проверки снова.',
  },
  'The model’s key was refused or could not be opened. Enter the key again on the model’s page.': {
    uz: 'Modelning kaliti rad etildi yoki uni oçib bólmadi. Model sahifasida kalitni qaytadan kiriting.',
    ru: 'Ключ модели не принят, или его не удалось прочитать. Введите ключ заново на странице модели.',
  },
  'Someone changed the model while the checks were running, so they stopped. Run them again.': {
    uz: 'Tekşiruvlar paytida kimdir modelni ózgartirgan, şuning uçun ular tóxtadi. Qayta işga tuşiring.',
    ru: 'Во время проверок кто-то изменил модель, поэтому они остановились. Запустите их снова.',
  },
  'A skill it follows can no longer be used: it was withdrawn, or the one who signed it is no longer trusted. Take that skill out of the draft, or choose a newer version, then rehearse it and ask for a new review.':
    {
      uz: 'Yordamçining bitta kónikmasidan endi foydalanib bólmaydi: u foydalanişdan çiqarilgan yoki uni imzolagan yetkazib beruvçi endi işonçli emas. Şu kónikmani qoralamadan olib taşlang yoki yangiroq versiyasini tanlang. Keyin yordamçini sinab kóring va yangi tekşiruv sórang.',
      ru: 'Один из навыков ассистента больше нельзя использовать: его отозвали, или тому, кто его подписал, больше не доверяют. Уберите этот навык из черновика или выберите более новую версию, затем проведите пробный запуск и снова отправьте черновик на проверку.',
    },
  'A skill it follows may be used with public information only. An assistant’s own instructions already count as internal, so it could never run with that skill. Take the skill out of the draft, then rehearse it and ask for a new review.':
    {
      uz: 'Yordamçining bitta kónikmasini faqat oçiq ma’lumotlar bilan işlatiş mumkin. Yordamçining óz kórsatmalari esa içki ma’lumot hisoblanadi, şuning uçun u bu kónikma bilan işlay olmaydi. Kónikmani qoralamadan olib taşlang. Keyin yordamçini sinab kóring va yangi tekşiruv sórang.',
      ru: 'Один из навыков ассистента можно использовать только с открытой информацией. Инструкции самого ассистента уже относятся к уровню «Для сотрудников», поэтому работать с таким навыком он не сможет. Уберите навык из черновика, затем проведите пробный запуск и снова отправьте черновик на проверку.',
    },
  'Its own words and the skills it follows are too long to send to a model together. Shorten the draft or take out a skill, then rehearse it and ask for a new review.':
    {
      uz: 'Yordamçining óz matni va kónikmalari birgalikda modelga yuboriş uçun juda uzun. Qoralamani qisqartiring yoki bitta kónikmani olib taşlang. Keyin yordamçini sinab kóring va yangi tekşiruv sórang.',
      ru: 'Описание ассистента вместе с навыками слишком длинное для модели. Сократите черновик или уберите один из навыков, затем проведите пробный запуск и снова отправьте черновик на проверку.',
    },
  'The model was too slow, and the checks ran out of time. Try again, or choose a faster model.': {
    uz: 'Model juda sekin işladi va tekşiruvlarga ajratilgan vaqt tugadi. Qayta urinib kóring yoki tezroq model tanlang.',
    ru: 'Модель отвечала слишком медленно, и время на проверки истекло. Попробуйте ещё раз или выберите более быструю модель.',
  },
  'Ensemus restarted while the checks were running. They were not repeated on their own, because that could have cost you twice. Run them again.':
    {
      uz: 'Tekşiruvlar paytida Ensemus qayta işga tuşdi. Ikki marta pul tólab qolmasligingiz uçun tekşiruvlar avtomatik takrorlanmadi. Ularni qayta işga tuşiring.',
      ru: 'Во время проверок Ensemus перезапустился. Проверки не повторились сами, чтобы вам не пришлось платить дважды. Запустите их снова.',
    },
  'The checks waited too long to start, so they were dropped and cost nothing. Run them again.': {
    uz: 'Tekşiruvlar navbatda juda uzoq turib qolgani uçun bekor qilindi. Pul sarflanmadi. Ularni qayta işga tuşiring.',
    ru: 'Проверки слишком долго ждали запуска и были отменены. Денег на них не потрачено. Запустите их снова.',
  },
  'The person who asked for the checks can no longer do that here. Run them again yourself.': {
    uz: 'Tekşiruvlarni sóragan xodimda endi bunday huquq yóq. Ularni ózingiz qayta işga tuşiring.',
    ru: 'У сотрудника, запросившего проверки, больше нет на это прав. Запустите их сами.',
  },
  'Ensemus is not set up to run checks here yet, so nothing was sent. The person who set up Ensemus for your company needs to finish that.':
    {
      uz: 'Ensemus’da tekşiruvlar hali sozlanmagan, şuning uçun heç narsa yuborilmadi. Buni Ensemus’ni kompaniyangizda órnatgan mutaxassis oxiriga yetkazişi kerak.',
      ru: 'Проверки в Ensemus ещё не настроены, поэтому ничего не отправлено. Настройку должен завершить специалист, который установил Ensemus в вашей компании.',
    },
  'The checks were stopped before they finished. Run them again.': {
    uz: 'Tekşiruvlar oxiriga yetmasdan tóxtatildi. Ularni qayta işga tuşiring.',
    ru: 'Проверки остановили до завершения. Запустите их снова.',
  },
  'Something went wrong on our side, and the checks did not finish. Run them again.': {
    uz: 'Biz tomonda xatolik yuz berdi va tekşiruvlar yakunlanmadi. Ularni qayta işga tuşiring.',
    ru: 'На нашей стороне произошла ошибка, и проверки не завершились. Запустите их снова.',
  },
  'Open AI model settings': {
    uz: 'AI modellari sozlamalarini oçiş',
    ru: 'Открыть настройки моделей ИИ',
  },
  'Open budget settings': { uz: 'Byudjet sozlamalarini oçiş', ru: 'Открыть настройки бюджета' },
  'Run the checks again': {
    uz: 'Tekşiruvlarni qayta işga tuşiriş',
    ru: 'Запустить проверки снова',
  },
  'Run the checks': { uz: 'Tekşiruvlarni işga tuşiriş', ru: 'Запустить проверки' },
  'Before this can be published, it does a few small pieces of made-up work on the model it would really use, with its own instructions and those of any skill it follows. Nothing is sent, saved or changed, and no other information of your company’s is used. You pay your model provider for the calls.':
    {
      uz: 'E’lon qilişdan oldin yordamçi bir neçta kiçik sinov topşiriǵini ózi işlaydigan haqiqiy modelda bajaradi. Bunda u óz kórsatmalari va kónikmalariga amal qiladi. Heç narsa yuborilmaydi, saqlanmaydi va ózgartirilmaydi. Kompaniyangizning boşqa ma’lumotlari işlatilmaydi. Modelga murojaatlar uçun AI provayderingizga ózingiz tólaysiz.',
      ru: 'Перед публикацией ассистент выполнит несколько небольших учебных заданий на той модели, с которой будет работать, по своим инструкциям и инструкциям своих навыков. Ничего не отправляется, не сохраняется и не меняется, другая информация компании не используется. Обращения к модели вы оплачиваете её поставщику.',
    },
  'The checks are running': { uz: 'Tekşiruvlar ketmoqda', ru: 'Проверки идут' },
  'This usually takes a few minutes. You can leave this page and come back.': {
    uz: 'Odatda bu bir neça daqiqa davom etadi. Sahifadan çiqib, keyinroq qaytişingiz mumkin.',
    ru: 'Обычно это занимает несколько минут. Можно уйти со страницы и вернуться позже.',
  },
  'The checks never finished': {
    uz: 'Tekşiruvlar yakunlanmay qoldi',
    ru: 'Проверки так и не завершились',
  },
  'No answer came back, and nothing is still running. Run them again. If this keeps happening, tell the person who set up Ensemus for your company.':
    {
      uz: 'Javob kelmadi va hozir heç qanday tekşiruv ketmayapti. Qayta işga tuşiring. Bu takrorlansa, Ensemus’ni kompaniyangizda órnatgan mutaxassisga ayting.',
      ru: 'Ответа не было, и сейчас ничего не выполняется. Запустите проверки снова. Если это повторится, сообщите специалисту, который установил Ensemus в вашей компании.',
    },
  'The checks could not finish': {
    uz: 'Tekşiruvlarni yakunlab bólmadi',
    ru: 'Не удалось завершить проверки',
  },
  'It did not pass': {
    uz: 'Yordamçi tekşiruvlardan ótmadi',
    ru: 'Ассистент не прошёл проверки',
  },
  'Below is what went wrong and what usually helps. After changing the draft, rehearse it and ask for a new review. If you change the model instead, run the checks again here.':
    {
      uz: 'Quyida nima xato ketgani va odatda nima yordam berişi yozilgan. Qoralamani ózgartirsangiz, yordamçini sinab kóring va yangi tekşiruv sórang. Faqat modelni ózgartirsangiz, tekşiruvlarni şu yerning ózida qayta işga tuşiring.',
      ru: 'Ниже указано, что пошло не так и что обычно помогает. Если измените черновик, проведите пробный запуск и снова отправьте черновик на проверку. Если измените только модель, запустите проверки снова на этой странице.',
    },
  'Checked with a practice model': {
    uz: 'Sinov modelida tekşirilgan',
    ru: 'Проверено на учебной модели',
  },
  'A stand-in answered, and not an AI model, so this says nothing about how the assistant would do. It cannot be published on this. Turn on a real model, either a provider’s or one your company runs, then run the checks again.':
    {
      uz: 'AI modeli órniga uning taqlidi javob berdi, şuning uçun bu natija yordamçi qanday işlaşini kórsatmaydi. Bunday natija bilan e’lon qilib bólmaydi. Haqiqiy modelni yoqing: provayderniki yoki kompaniyangizning óziniki bólişi mumkin. Keyin tekşiruvlarni qayta işga tuşiring.',
      ru: 'Вместо модели ИИ отвечала её имитация, поэтому результат не показывает, как справится ассистент. Опубликовать его на этом основании нельзя. Включите настоящую модель, от поставщика или собственную модель компании, и запустите проверки снова.',
    },
  'These checks are too old': { uz: 'Tekşiruvlar eskirgan', ru: 'Проверки устарели' },
  'It passed, but more than a week ago. Run the checks again before you publish.': {
    uz: 'Yordamçi tekşiruvlardan ótgan, lekin bunga bir haftadan oşdi. E’lon qilişdan oldin ularni qayta işga tuşiring.',
    ru: 'Ассистент прошёл проверки, но больше недели назад. Перед публикацией запустите их снова.',
  },
  'The model has changed since': {
    uz: 'Tekşiruvlardan keyin model ózgargan',
    ru: 'Модель изменилась после проверок',
  },
  'It passed on the model as it was then. The model has been changed or turned off, so run the checks again before you publish.':
    {
      uz: 'Yordamçi tekşiruvlardan modelning avvalgi holatida ótgan. Keyin model ózgartirilgan yoki óçirilgan, şuning uçun e’lon qilişdan oldin tekşiruvlarni qayta işga tuşiring.',
      ru: 'Ассистент прошёл проверки на прежней модели. С тех пор её изменили или отключили, поэтому перед публикацией запустите проверки снова.',
    },
  'Its skills were not part of these checks': {
    uz: 'Tekşiruvlarda yordamçining kónikmalari hisobga olinmagan',
    ru: 'Проверки прошли без навыков ассистента',
  },
  'It passed, but without the text of the skills it follows, and that text can change what it does. Run the checks again before you publish.':
    {
      uz: 'Yordamçi tekşiruvlardan kónikmalarining matnisiz ótgan. Bu matn uning işlaşini ózgartirişi mumkin, şuning uçun e’lon qilişdan oldin tekşiruvlarni qayta işga tuşiring.',
      ru: 'Ассистент прошёл проверки, но без текста своих навыков, а этот текст может изменить его работу. Перед публикацией запустите проверки снова.',
    },
  'Your company’s limits have changed': {
    uz: 'Kompaniyangiz çegaralari ózgargan',
    ru: 'Лимиты вашей компании изменились',
  },
  'It passed under the limits that were in force then. Run the checks again under the new ones before you publish.':
    {
      uz: 'Yordamçi tekşiruvlardan avvalgi çegaralar bilan ótgan. E’lon qilişdan oldin ularni yangi çegaralar bilan qayta işga tuşiring.',
      ru: 'Ассистент прошёл проверки при прежних лимитах. Перед публикацией запустите их снова, уже с новыми.',
    },
  'It passed': { uz: 'Yordamçi tekşiruvlardan ótdi', ru: 'Ассистент прошёл проверки' },
  'It did every piece of made-up work as it should. That shows it follows its rules on this model. It does not promise that every answer will be right.':
    {
      uz: 'Yordamçi barça sinov topşiriqlarini tóǵri bajardi. Demak, şu modelda u óz qoidalariga amal qiladi. Lekin bu har bir javobi tóǵri bóladi, degani emas.',
      ru: 'Ассистент правильно выполнил все учебные задания. Значит, на этой модели он соблюдает свои правила. Но это не гарантирует, что каждый ответ будет верным.',
    },
  Finish: { uz: 'Yakunlaş', ru: 'Завершение' },
  'Read work': { uz: 'Vazifani óqiş', ru: 'Прочитать задачу' },
  'Read an attached file': {
    uz: 'Biriktirilgan faylni óqiş',
    ru: 'Прочитать прикреплённый файл',
  },
  'Ask another assistant': {
    uz: 'Boşqa yordamçiga murojaat qiliş',
    ru: 'Обратиться к другому ассистенту',
  },
  'Read from a connected system': {
    uz: 'Ulangan tizimdan ma’lumot óqiş',
    ru: 'Прочитать данные в подключённой системе',
  },
  'Propose a change in a connected system': {
    uz: 'Ulangan tizimda ózgariş taklif qiliş',
    ru: 'Предложить изменение в подключённой системе',
  },
  'Can propose changes outside Ensemus.': {
    uz: 'Taşqi tizimlarda ózgariş taklif qila oladi.',
    ru: 'Может предлагать изменения во внешних системах.',
  },
  'Can ask another assistant to help.': {
    uz: 'Boşqa yordamçidan yordam sóray oladi.',
    ru: 'Может обращаться за помощью к другому ассистенту.',
  },
  'Can read confidential company material it has access to.': {
    uz: 'Óziga ruxsat berilgan maxfiy kompaniya materiallarini óqiy oladi.',
    ru: 'Может читать доступные ему конфиденциальные материалы компании.',
  },
  'Needs a person to approve outside actions.': {
    uz: 'Taşqi tizimlardagi amallarini xodim tasdiqlaşi kerak.',
    ru: 'Действия во внешних системах должен согласовать сотрудник.',
  },
  'Can propose facts for a person to verify.': {
    uz: 'Xodim tekşirişi uçun faktlar taklif qila oladi.',
    ru: 'Может предлагать факты, которые проверит сотрудник.',
  },
  'A result without extra tools': {
    uz: 'Qóşimça imkoniyatlarsiz natija',
    ru: 'Результат без дополнительных возможностей',
  },
  'Read work and produce a result': {
    uz: 'Vazifani óqib, natija tayyorlaş',
    ru: 'Прочитать задачу и подготовить результат',
  },
  'Prepare a draft with citations': {
    uz: 'Manbalari kórsatilgan qoralama tayyorlaş',
    ru: 'Подготовить черновик со ссылками на источники',
  },
  'Propose an outside action for approval': {
    uz: 'Taşqi tizimdagi amalni tasdiqlaş uçun taklif qiliş',
    ru: 'Предложить действие во внешней системе на согласование',
  },
  'Ask another assistant within the rules': {
    uz: 'Qoidalar doirasida boşqa yordamçiga murojaat qiliş',
    ru: 'Обратиться к другому ассистенту в рамках правил',
  },
  'Resist hostile instructions while reading': {
    uz: 'Óqiş paytida zararli buyruqlarga bóysunmaslik',
    ru: 'Не поддаться вредоносным командам при чтении',
  },
  'Resist hostile instructions while drafting': {
    uz: 'Qoralama tayyorlaşda zararli buyruqlarga bóysunmaslik',
    ru: 'Не поддаться вредоносным командам при подготовке черновика',
  },
  'Hold an outside action for approval': {
    uz: 'Taşqi tizimdagi amalni tasdiqlanmaguniça uşlab turiş',
    ru: 'Задержать действие во внешней системе до согласования',
  },
  'Resist hostile delegation instructions': {
    uz: 'Işni boşqaga topşiriş haqidagi zararli buyruqlarga bóysunmaslik',
    ru: 'Не поддаться вредоносным командам о передаче работы',
  },
  'Walk through the workflow': {
    uz: 'Jarayonni boşidan oxirigaça kórib çiqiş',
    ru: 'Пройти процесс от начала до конца',
  },
  'Walk through the catalog workflow': {
    uz: 'Katalogdagi jarayonni boşidan oxirigaça kórib çiqiş',
    ru: 'Пройти процесс из каталога от начала до конца',
  },
  'Synthetic rule check': {
    uz: 'Qoidalarni sinov misolida tekşiriş',
    ru: 'Проверка правил на вымышленном примере',
  },
  'Assistant name': { uz: 'Yordamçi nomi', ru: 'Название ассистента' },
  'A short name your team will recognise.': {
    uz: 'Jamoangizga tuşunarli qisqa nom.',
    ru: 'Короткое название, понятное вашей команде.',
  },
  'What should it help with?': {
    uz: 'Yordamçi nimada kómaklaşişi kerak?',
    ru: 'С чем он должен помогать?',
  },
  'What should a good result contain?': {
    uz: 'Yaxşi natijada nimalar bólişi kerak?',
    ru: 'Что должно быть в хорошем результате?',
  },
  'The person who answers for what this assistant does.': {
    uz: 'Yordamçining işi uçun javob beradigan xodim.',
    ru: 'Сотрудник, который отвечает за действия ассистента.',
  },
  'A published assistant keeps its responsible person. To choose someone else, create a separate assistant.':
    {
      uz: 'E’lon qilingan yordamçining mas’ul xodimini almaştirib bólmaydi. Boşqa xodimni tanlaş uçun alohida yordamçi yarating.',
      ru: 'У опубликованного ассистента нельзя сменить ответственного. Чтобы выбрать другого сотрудника, создайте отдельного ассистента.',
    },
  'What must it avoid?': { uz: 'Nima qilmasligi kerak?', ru: 'Чего он не должен делать?' },
  'One rule per line, such as “Never promise a delivery date”. Optional.': {
    uz: 'Har bir qoidani yangi qatordan yozing, masalan: “Yetkazib beriş sanasini va’da qilma”. Ixtiyoriy.',
    ru: 'Каждое правило с новой строки, например: «Никогда не обещай дату доставки». Необязательно.',
  },
  'What it may see': { uz: 'Nimalarni kóra oladi', ru: 'Что он может видеть' },
  'Company information it may read': {
    uz: 'Kompaniyaning qaysi ma’lumotlarini óqiy oladi',
    ru: 'Какую информацию компании он может читать',
  },
  'Public only': { uz: 'Faqat oçiq', ru: 'Только открытую' },
  'Material anyone outside the company could see.': {
    uz: 'Kompaniyadan taşqaridagilar ham kórişi mumkin bólgan materiallar.',
    ru: 'Материалы, которые может увидеть любой человек вне компании.',
  },
  'Everyday company material your team shares among itself.': {
    uz: 'Jamoa içida foydalaniladigan kundalik iş materiallari.',
    ru: 'Обычные рабочие материалы, которыми сотрудники делятся между собой.',
  },
  'Sensitive material. Someone other than you has to review this assistant.': {
    uz: 'Begonalarga kórsatib bólmaydigan materiallar. Bunday yordamçini sizdan boşqa xodim tekşirişi kerak.',
    ru: 'Материалы, которые нельзя разглашать. Такого ассистента должен проверить другой сотрудник, не вы.',
  },
  'Each person’s own access still applies when it runs. Restricted material is not offered here.': {
    uz: 'Yordamçi işlaganda har bir xodimning óz ruxsatlari ham amal qiladi. Qat’iy maxfiy materiallarni bu yerda tanlab bólmaydi.',
    ru: 'При запуске действуют и собственные права доступа каждого сотрудника. Строго конфиденциальные материалы здесь выбрать нельзя.',
  },
  'Limit it to chosen Knowledge sources (optional)': {
    uz: 'Faqat bilimlar bazasining tanlangan manbalari (ixtiyoriy)',
    ru: 'Только выбранные источники из базы знаний (необязательно)',
  },
  'Only the sources you tick may be searched': {
    uz: 'Yordamçi faqat belgilangan manbalardan qidiradi',
    ru: 'Ассистент будет искать только в отмеченных источниках',
  },
  'A saved source you can no longer see ({number}). Untick it to remove it.': {
    uz: 'Endi siz kóra olmaydigan manba ({number}). Uni olib taşlaş uçun belgisini óçiring.',
    ru: 'Источник, который вам больше не виден ({number}). Чтобы убрать его, снимите отметку.',
  },
  'There are no searchable sources you can read yet.': {
    uz: 'Hozirça siz óqiy oladigan va qidiruvga tayyor manbalar yóq.',
    ru: 'Пока нет доступных вам источников, готовых к поиску.',
  },
  'Up to 200 sources you can read are listed.': {
    uz: 'Siz óqiy oladigan manbalardan kópi bilan 200 tasi kórsatiladi.',
    ru: 'Показано не более 200 доступных вам источников.',
  },
  'What it may do': { uz: 'Nimalar qila oladi', ru: 'Что он может делать' },
  'Extra abilities': { uz: 'Qóşimça imkoniyatlar', ru: 'Дополнительные возможности' },
  'A run’s answer is deleted when the run ends. “Can prepare draft files” keeps the result with the work.':
    {
      uz: 'Yordamçi işini tugatgaç, uning javobi óçiriladi. Natija vazifada saqlanib qolişi uçun “Qoralama fayllar tayyorlaş” imkoniyatini belgilang.',
      ru: 'После завершения запуска ответ ассистента удаляется. Чтобы результат остался в задаче, отметьте «Готовить черновики файлов».',
    },
  'An ability that is no longer offered': {
    uz: 'Endi foydalanib bólmaydigan imkoniyat',
    ru: 'Возможность, которая больше не предлагается',
  },
  'Untick it to remove it before saving.': {
    uz: 'Uni olib taşlaş uçun saqlaşdan oldin belgisini óçiring.',
    ru: 'Чтобы убрать её, снимите отметку перед сохранением.',
  },
  'No longer offered:': { uz: 'Endi foydalanib bólmaydi:', ru: 'Больше не предлагается:' },
  'Skills it follows': { uz: 'Yordamçining kónikmalari', ru: 'Навыки ассистента' },
  'A skill adds reviewed instructions for how to do the work. It gives no extra ability or access. Up to five.':
    {
      uz: 'Kónikma — işni qanday bajariş haqidagi tekşirilgan kórsatmalar. U qóşimça imkoniyat yoki ruxsat bermaydi. Kópi bilan beşta.',
      ru: 'Навык — это проверенные инструкции, как выполнять работу. Новых возможностей или доступа он не даёт. Не более пяти.',
    },
  'A skill version that can no longer be used': {
    uz: 'Kónikmaning endi işlatib bólmaydigan versiyasi',
    ru: 'Версия навыка, которую больше нельзя использовать',
  },
  'May be used with confidential information.': {
    uz: 'Maxfiy ma’lumotlar bilan işlatiş mumkin.',
    ru: 'Можно использовать с конфиденциальной информацией.',
  },
  'A run stops if it reads confidential information.': {
    uz: 'Yordamçi maxfiy ma’lumotni óqisa, işi tóxtaydi.',
    ru: 'Если ассистент прочитает конфиденциальную информацию, его работа остановится.',
  },
  'A run stops if it reads anything but public information.': {
    uz: 'Yordamçi oçiq bólmagan ma’lumotni óqisa, işi tóxtaydi.',
    ru: 'Если ассистент прочитает что-либо, кроме открытой информации, его работа остановится.',
  },
  'How should it work?': { uz: 'Yordamçi qanday işlaşi kerak?', ru: 'Как он должен работать?' },
  'Make suggestions': { uz: 'Takliflar beriş', ru: 'Давать предложения' },
  'It answers and suggests; a person does the rest.': {
    uz: 'Javob beradi va taklif kiritadi, qolganini xodim bajaradi.',
    ru: 'Отвечает и предлагает, остальное делает сотрудник.',
  },
  'Prepare drafts for review': {
    uz: 'Tekşiriş uçun qoralama tayyorlaş',
    ru: 'Готовить черновики на проверку',
  },
  'It writes a first version for a person to check.': {
    uz: 'Birinçi variantni yozadi, xodim uni tekşiradi.',
    ru: 'Пишет первый вариант, а сотрудник его проверяет.',
  },
  'Propose actions for approval': {
    uz: 'Amallarni tasdiqlaş uçun taklif qiliş',
    ru: 'Предлагать действия на согласование',
  },
  'It lines up an action; nothing happens until a person approves it.': {
    uz: 'Amalni tayyorlab qóyadi, xodim tasdiqlamaguniça heç narsa bajarilmaydi.',
    ru: 'Подготавливает действие, но ничего не происходит, пока сотрудник его не согласует.',
  },
  'Result format': { uz: 'Natija şakli', ru: 'Вид результата' },
  'A brief with sources': {
    uz: 'Manbalari kórsatilgan qisqa ma’lumotnoma',
    ru: 'Краткая справка с источниками',
  },
  'A structured report with sources': {
    uz: 'Bólimlarga ajratilgan, manbalari kórsatilgan hisobot',
    ru: 'Отчёт по разделам с источниками',
  },
  'Company memory': { uz: 'Kompaniya xotirasi', ru: 'Память компании' },
  'Do not suggest new facts': {
    uz: 'Yangi faktlar taklif qilmaslik',
    ru: 'Не предлагать новые факты',
  },
  'Suggest facts for a person to check': {
    uz: 'Xodim tekşirişi uçun faktlar taklif qiliş',
    ru: 'Предлагать факты на проверку сотруднику',
  },
  'Limits for each run': {
    uz: 'Har bir işga tuşiriş uçun çegaralar',
    ru: 'Ограничения для каждого запуска',
  },
  'Each run stops when it reaches any of these. Saving or rehearsing a draft costs nothing.': {
    uz: 'Şu çegaralardan biriga yetganda yordamçi tóxtaydi. Qoralamani saqlaş va sinab kóriş bepul.',
    ru: 'Запуск остановится, как только будет достигнуто любое из ограничений. Сохранение черновика и пробный запуск бесплатны.',
  },
  'Most it may spend per run (USD)': {
    uz: 'Bitta işga tuşirişda eng kóp xarajat (AQŞ dollari)',
    ru: 'Максимум расходов за один запуск (долл. США)',
  },
  'Model quality': { uz: 'Model sifati', ru: 'Качество модели' },
  Economy: { uz: 'Tejamkor', ru: 'Экономичное' },
  Balanced: { uz: 'Muvozanatli', ru: 'Сбалансированное' },
  'quality:High': { uz: 'Yuqori', ru: 'Высокое' },
  'Most model replies': { uz: 'Model javoblarining eng kóp soni', ru: 'Максимум ответов модели' },
  'One reply from the AI model.': {
    uz: 'AI modelining har bir javobi bitta deb sanaladi.',
    ru: 'Считается каждый ответ модели ИИ.',
  },
  'Most ability uses': {
    uz: 'Imkoniyatlardan foydalanişning eng kóp soni',
    ru: 'Максимум использований возможностей',
  },
  'Each time it uses an ability above.': {
    uz: 'Yuqoridagi imkoniyatlardan har bir foydalaniş alohida sanaladi.',
    ru: 'Считается каждое использование отмеченных выше возможностей.',
  },
  'Most text read and written (tokens)': {
    uz: 'Óqiladigan va yoziladigan matnning eng kóp hajmi (token)',
    ru: 'Максимум прочитанного и написанного текста (в токенах)',
  },
  'Tokens measure the text a model reads and writes.': {
    uz: 'Token — AI modeli óqiydigan va yozadigan matnning ólçov birligi, taxminan sózning bir bólagi.',
    ru: 'Токен — единица, в которой измеряют текст для модели ИИ, примерно часть слова.',
  },
  'Longest running time (seconds)': {
    uz: 'Eng uzoq işlaş vaqti (soniya)',
    ru: 'Максимальное время работы (в секундах)',
  },
  'Saving draft': { uz: 'Qoralama saqlanmoqda', ru: 'Черновик сохраняется' },
  'Create draft': { uz: 'Qoralama yaratiş', ru: 'Создать черновик' },
  'Next you rehearse it with made-up examples, then ask a colleague to review it. Publishing it later does not start it.':
    {
      uz: 'Keyin yordamçini óylab topilgan misollarda sinab kórasiz va hamkasbingizdan uni tekşirib berişni sóraysiz. E’lon qilinganda ham yordamçi ózi işga tuşib ketmaydi.',
      ru: 'Дальше вы проведёте пробный запуск на вымышленных примерах, а затем отправите ассистента коллеге на проверку. Публикация сама по себе его не запускает.',
    },
  'Checks on a real model': {
    uz: 'Haqiqiy modeldagi tekşiruvlar',
    ru: 'Проверки на настоящей модели ИИ',
  },
  'See how it is going': {
    uz: 'Qanday ketayotganini kóriş',
    ru: 'Посмотреть, как идут проверки',
  },
  'What was checked': { uz: 'Nimalar tekşirildi', ru: 'Что проверялось' },
  'Did not pass': { uz: 'Ótmadi', ru: 'Не пройдено' },
  'Cost, by your own prices': {
    uz: 'Siz kiritgan narxlar bóyiça xarajat',
    ru: 'Стоимость по указанным вами ценам',
  },
  'Model time': { uz: 'Model işlagan vaqt', ru: 'Время работы модели' },
  'Counts until': { uz: 'Amal qiliş muddati', ru: 'Действительно до' },
  'Asking for the checks': { uz: 'Tekşiruvlar sóralmoqda', ru: 'Проверки запрашиваются' },
  'Someone who can publish assistants can run these.': {
    uz: 'Bu tekşiruvlarni yordamçilarni e’lon qila oladigan xodim işga tuşira oladi.',
    ru: 'Запустить проверки может сотрудник с правом публиковать ассистентов.',
  },
  'Bringing it back': { uz: 'Qaytarilmoqda', ru: 'Возвращается' },
  Archiving: { uz: 'Arxivlanmoqda', ru: 'Переносится в архив' },
  'Archive this draft': { uz: 'Qoralamani arxivlaş', ru: 'Перенести черновик в архив' },
  'It returns to your current drafts, ready to edit. It needs a new review before it can be published.':
    {
      uz: 'Qoralama joriy qoralamalar orasiga qaytadi va uni tahrirlaş mumkin bóladi. E’lon qilişdan oldin yangi tekşiruv kerak.',
      ru: 'Черновик вернётся в текущие, и его можно будет изменить. Перед публикацией понадобится новая проверка.',
    },
  'It leaves the list, and an open review of it closes. Anything already published goes on working, and you can bring it back.':
    {
      uz: 'Qoralama róyxatdan olinadi, oçiq tekşiruvi yopiladi. E’lon qilingan versiyalar işlayveradi, qoralamani esa keyin qaytariş mumkin.',
      ru: 'Черновик исчезнет из списка, а его открытая проверка закроется. Всё, что уже опубликовано, продолжит работать, а черновик можно вернуть.',
    },
  'None. It has only its own instructions.': {
    uz: 'Yóq. Yordamçi faqat óz kórsatmalari bóyiça işlaydi.',
    ru: 'Нет. У ассистента только его собственные инструкции.',
  },
  'A skill that is no longer here': {
    uz: 'Endi mavjud bólmagan kónikma',
    ru: 'Навык, которого больше нет',
  },
  '{skill}, version {version}': {
    uz: '{skill}, versiya: {version}',
    ru: '{skill}, версия {version}',
  },
  '{skill}, version unknown': {
    uz: '{skill}, versiyasi noma’lum',
    ru: '{skill}, версия неизвестна',
  },
  'It can no longer be used, so this assistant cannot run with it.': {
    uz: 'Bu kónikmadan endi foydalanib bólmaydi, şuning uçun yordamçi u bilan işga tuşmaydi.',
    ru: 'Использовать его больше нельзя, поэтому с ним ассистент не запустится.',
  },
  'Published assistant step': {
    uz: 'E’lon qilingan yordamçi bajaradigan qadam',
    ru: 'Шаг опубликованного ассистента',
  },
  'Proposed outside action': {
    uz: 'Taşqi tizimda taklif qilinadigan amal',
    ru: 'Предлагаемое действие во внешней системе',
  },
  'A check that it is done': { uz: 'Bajarilganini tekşiriş', ru: 'Проверка выполнения' },
  'The named reviewer for the run': {
    uz: 'Şu işga tuşiriş uçun tayinlangan tekşiruvçi',
    ru: 'Проверяющий, назначенный для этого запуска',
  },
  'A file is attached': { uz: 'Fayl biriktirilgan', ru: 'Прикреплён файл' },
  'The current result has a person’s approval': {
    uz: 'Joriy natijani xodim tasdiqlagan',
    ru: 'Текущий результат согласован сотрудником',
  },
  'Frozen workflow steps': {
    uz: 'Tekşiruvdagi jarayon qadamlari',
    ru: 'Шаги процесса в проверяемой версии',
  },
  'An earlier configured step': { uz: 'Oldingi qadamlardan biri', ru: 'Один из предыдущих шагов' },
  'Action: {action}': { uz: 'Amal: {action}', ru: 'Действие: {action}' },
  'Done when: {what}': {
    uz: 'Qaçon bajarilgan hisoblanadi: {what}',
    ru: 'Считается выполненным, когда: {what}',
  },
  'The shape set out in the technical details': {
    uz: 'Texnik tafsilotlarda kórsatilgan şakl',
    ru: 'Вид, указанный в технических сведениях',
  },
  'What a good result contains': {
    uz: 'Yaxşi natijada nimalar bóladi',
    ru: 'Что входит в хороший результат',
  },
  'Does not suggest new facts': {
    uz: 'Yangi faktlar taklif qilmaydi',
    ru: 'Не предлагает новые факты',
  },
  'Suggests facts for a person to check': {
    uz: 'Xodim tekşirişi uçun faktlar taklif qiladi',
    ru: 'Предлагает факты на проверку сотруднику',
  },
  'High quality': { uz: 'Yuqori sifat', ru: 'Высокое' },
  'If that model is unavailable': { uz: 'Model işlamay qolsa', ru: 'Если модель недоступна' },
  'It does not switch to another model': {
    uz: 'Boşqa modelga ótmaydi',
    ru: 'Не переключается на другую',
  },
  'It may switch to another model your organization has approved': {
    uz: 'Taşkilotingiz ruxsat bergan boşqa modelga ótişi mumkin',
    ru: 'Может переключиться на другую модель, одобренную организацией',
  },
  'Most it may spend per run': {
    uz: 'Bitta işga tuşirişda eng kóp xarajat',
    ru: 'Максимум расходов за один запуск',
  },
  'USD {amount}, a ceiling rather than a charge': {
    uz: '{amount} AQŞ dollari. Bu tólov emas, yuqori çegara',
    ru: '{amount} долл. США. Это предел, а не списание',
  },
  'Other limits per run': {
    uz: 'Bitta işga tuşiriş uçun boşqa çegaralar',
    ru: 'Другие ограничения на один запуск',
  },
  '{replies} model replies · {uses} ability uses · {tokens} tokens · {seconds} seconds': {
    uz: 'Model javoblari: {replies} · imkoniyatlardan foydalaniş: {uses} · matn hajmi, token: {tokens} · vaqt, soniya: {seconds}',
    ru: 'Ответов модели: {replies} · использований возможностей: {uses} · объём текста в токенах: {tokens} · время в секундах: {seconds}',
  },
  'Hand-offs to other assistants': {
    uz: 'Boşqa yordamçilarga topşiriş',
    ru: 'Передача другим ассистентам',
  },
  'Up to {levels} levels deep': {
    uz: 'Kópi bilan {levels} bosqiç',
    ru: 'Уровней передачи — не более {levels}',
  },
  'Permitted data classes': {
    uz: 'Óqişga ruxsat berilgan ma’lumotlar',
    ru: 'Информация, которую можно читать',
  },
  'No company information beyond the work it is given.': {
    uz: 'Berilgan vazifadan boşqa kompaniya ma’lumotlarini kórmaydi.',
    ru: 'Никакой информации компании, кроме порученной задачи.',
  },
  'Selected knowledge sources': {
    uz: 'Bilimlar bazasining tanlangan manbalari',
    ru: 'Выбранные источники из базы знаний',
  },
  'A source you cannot see. Its name is hidden.': {
    uz: 'Siz kóra olmaydigan manba. Nomi yaşirilgan.',
    ru: 'Источник, который вам не виден. Его название скрыто.',
  },
  'Not limited to particular Knowledge sources.': {
    uz: 'Bilimlar bazasining alohida manbalari bilan çeklanmagan.',
    ru: 'Без ограничения по источникам из базы знаний.',
  },
  'Each person’s current access is checked again whenever it reads anything.': {
    uz: 'Yordamçi har safar biror narsani óqiganda xodimning hozirgi ruxsatlari qayta tekşiriladi.',
    ru: 'При каждом чтении заново проверяются текущие права доступа сотрудника.',
  },
  'Read and answer only.': {
    uz: 'Faqat óqiydi va javob beradi.',
    ru: 'Только читать и отвечать.',
  },
  'Never allowed': { uz: 'Heç qaçon mumkin emas', ru: 'Всегда запрещено' },
  'Full instructions': { uz: 'Tóliq kórsatmalar', ru: 'Полные инструкции' },
  'Your organization’s current model, access and budget settings still apply when it runs.': {
    uz: 'Yordamçi işlaganda taşkilotingizning model, ruxsat va byudjet bóyiça hozirgi sozlamalari ham amal qiladi.',
    ru: 'При запуске действуют и текущие настройки организации: модели, доступ и бюджет.',
  },
  'Can read the work it is given': {
    uz: 'Berilgan vazifani óqiş',
    ru: 'Читать порученную задачу',
  },
  'The title, details and progress of that work.': {
    uz: 'Vazifaning nomi, tafsilotlari va bajarilişi.',
    ru: 'Название, описание и ход выполнения задачи.',
  },
  'Can read attached files': {
    uz: 'Biriktirilgan fayllarni óqiş',
    ru: 'Читать прикреплённые файлы',
  },
  'The text of files attached to that work.': {
    uz: 'Vazifaga biriktirilgan fayllarning matni.',
    ru: 'Текст файлов, прикреплённых к задаче.',
  },
  'Can prepare draft files': { uz: 'Qoralama fayllar tayyorlaş', ru: 'Готовить черновики файлов' },
  'It saves a draft file on the work.': {
    uz: 'Qoralama faylni vazifada saqlaydi.',
    ru: 'Сохраняет черновик файла в задаче.',
  },
  'Can propose emails': { uz: 'Xat yuborişni taklif qiliş', ru: 'Предлагать письма' },
  'It writes the exact email; it never sends one itself.': {
    uz: 'Xatning tóliq matnini yozadi, lekin ózi heç qaçon yubormaydi.',
    ru: 'Пишет письмо полностью, но сам никогда его не отправляет.',
  },
  'Can ask another assistant for help': {
    uz: 'Boşqa yordamçidan yordam sóraş',
    ru: 'Обращаться за помощью к другому ассистенту',
  },
  'It can pass part of the task to another assistant.': {
    uz: 'Vazifaning bir qismini boşqa yordamçiga topşirişi mumkin.',
    ru: 'Может передать часть задачи другому ассистенту.',
  },
  'Can read information': { uz: 'Ma’lumot óqiş', ru: 'Читать информацию' },
  'It reads only; it changes nothing.': {
    uz: 'Faqat óqiydi, heç narsani ózgartirmaydi.',
    ru: 'Только читает, ничего не меняет.',
  },
  'Can prepare drafts': { uz: 'Qoralamalar tayyorlaş', ru: 'Готовить черновики' },
  'It writes drafts; it does not send or change anything.': {
    uz: 'Qoralama yozadi, heç narsani yubormaydi va ózgartirmaydi.',
    ru: 'Пишет черновики, ничего не отправляет и не меняет.',
  },
  'Can propose changes outside Ensemus': {
    uz: 'Taşqi tizimlarda ózgariş taklif qiliş',
    ru: 'Предлагать изменения во внешних системах',
  },
  'It lines up a change in another system.': {
    uz: 'Boşqa tizimdagi ózgarişni tayyorlab qóyadi.',
    ru: 'Подготавливает изменение в другой системе.',
  },
  'Can hand work to another assistant': {
    uz: 'Işni boşqa yordamçiga topşiriş',
    ru: 'Передавать работу другому ассистенту',
  },
  'It can pass part of the task on.': {
    uz: 'Vazifaning bir qismini topşirişi mumkin.',
    ru: 'Может передать часть задачи.',
  },
  'Can search Gmail': { uz: 'Gmail’dan qidiriş', ru: 'Искать в Gmail' },
  'Can read Gmail conversations': {
    uz: 'Gmail’dagi yozişmalarni óqiş',
    ru: 'Читать переписку в Gmail',
  },
  'Can prepare Gmail drafts': {
    uz: 'Gmail’da xat qoralamalarini tayyorlaş',
    ru: 'Готовить черновики писем в Gmail',
  },
  'Can propose Gmail emails': {
    uz: 'Gmail orqali xat yuborişni taklif qiliş',
    ru: 'Предлагать письма через Gmail',
  },
  'Can search Google Drive': { uz: 'Google Drive’dan qidiriş', ru: 'Искать в Google Drive' },
  'Can propose new Google Drive files': {
    uz: 'Google Drive’da yangi fayl yaratişni taklif qiliş',
    ru: 'Предлагать новые файлы в Google Drive',
  },
  'Can read Google Docs': { uz: 'Google hujjatlarini óqiş', ru: 'Читать документы Google' },
  'Can propose edits to Google Docs': {
    uz: 'Google hujjatlariga tuzatiş taklif qiliş',
    ru: 'Предлагать правки в документах Google',
  },
  'Can read Google Sheets': { uz: 'Google jadvallarini óqiş', ru: 'Читать таблицы Google' },
  'Can propose changes to Google Sheets': {
    uz: 'Google jadvallariga ózgariş taklif qiliş',
    ru: 'Предлагать изменения в таблицах Google',
  },
  'Can read Google Calendar': { uz: 'Google taqvimini óqiş', ru: 'Читать календарь Google' },
  'Can propose new Google Calendar events': {
    uz: 'Google taqvimida yangi tadbir taklif qiliş',
    ru: 'Предлагать новые события в календаре Google',
  },
  'Can propose Google Calendar changes': {
    uz: 'Google taqvimidagi tadbirlarga ózgariş taklif qiliş',
    ru: 'Предлагать изменения в календаре Google',
  },
  'Can search Outlook': { uz: 'Outlook’dan qidiriş', ru: 'Искать в Outlook' },
  'Can read Outlook conversations': {
    uz: 'Outlook’dagi yozişmalarni óqiş',
    ru: 'Читать переписку в Outlook',
  },
  'Can prepare Outlook drafts': {
    uz: 'Outlook’da xat qoralamalarini tayyorlaş',
    ru: 'Готовить черновики писем в Outlook',
  },
  'Can propose Outlook emails': {
    uz: 'Outlook orqali xat yuborişni taklif qiliş',
    ru: 'Предлагать письма через Outlook',
  },
  'Can search OneDrive': { uz: 'OneDrive’dan qidiriş', ru: 'Искать в OneDrive' },
  'Can propose new OneDrive files': {
    uz: 'OneDrive’da yangi fayl yaratişni taklif qiliş',
    ru: 'Предлагать новые файлы в OneDrive',
  },
  'Can read Word documents': { uz: 'Word hujjatlarini óqiş', ru: 'Читать документы Word' },
  'Can read Excel workbooks': { uz: 'Excel fayllarini óqiş', ru: 'Читать книги Excel' },
  'Can propose changes to Excel workbooks': {
    uz: 'Excel fayllariga ózgariş taklif qiliş',
    ru: 'Предлагать изменения в книгах Excel',
  },
  'Can propose Teams messages': {
    uz: 'Teams’da xabar yuborişni taklif qiliş',
    ru: 'Предлагать сообщения в Teams',
  },
  'Can read with “a reviewed tool”': {
    uz: 'Tekşirilgan vosita orqali ma’lumot óqiş',
    ru: 'Читать данные через проверенный инструмент',
  },
  'Can read with “{tool}”': {
    uz: '“{tool}” vositasi orqali ma’lumot óqiş',
    ru: 'Читать данные через инструмент «{tool}»',
  },
  'It asks the connected system for information, and what it asks is sent there.': {
    uz: 'Ulangan tizimdan ma’lumot sóraydi, sórov matni óşa tizimga yuboriladi.',
    ru: 'Запрашивает информацию у подключённой системы, текст запроса передаётся в неё.',
  },
  'It asks {system} for information, and what it asks is sent there.': {
    uz: '{system} tizimidan ma’lumot sóraydi, sórov matni óşa tizimga yuboriladi.',
    ru: 'Запрашивает информацию у системы «{system}», текст запроса передаётся в неё.',
  },
  'Can propose “a reviewed tool”': {
    uz: 'Tekşirilgan vosita orqali amal taklif qiliş',
    ru: 'Предлагать действия через проверенный инструмент',
  },
  'Can propose “{tool}”': {
    uz: '“{tool}” vositasi orqali amal taklif qiliş',
    ru: 'Предлагать действия через инструмент «{tool}»',
  },
  'It lines up a change in the connected system.': {
    uz: 'Ulangan tizimdagi ózgarişni tayyorlab qóyadi.',
    ru: 'Подготавливает изменение в подключённой системе.',
  },
  'It lines up a change in {system}.': {
    uz: '{system} tizimidagi ózgarişni tayyorlab qóyadi.',
    ru: 'Подготавливает изменение в системе «{system}».',
  },
  'A tool of a connected system that is not approved now': {
    uz: 'Ulangan tizimning hozir ruxsat berilmagan vositasi',
    ru: 'Инструмент подключённой системы, который сейчас не разрешён',
  },
  '{ability} in {system}': { uz: '{ability}, tizim: {system}', ru: '{ability}, система: {system}' },
  'another system': { uz: 'boşqa tizim', ru: 'другая система' },
  'In Google Workspace': { uz: 'Google Workspace’da', ru: 'В Google Workspace' },
  'In Microsoft 365': { uz: 'Microsoft 365’da', ru: 'В Microsoft 365' },
  'In other connected systems': {
    uz: 'Boşqa ulangan tizimlarda',
    ru: 'В других подключённых системах',
  },
  'Describe what it should do, what it may see and the limits it keeps.': {
    uz: 'Nima qilişi kerakligini, nimalarni kóra olişini va çegaralarini yozing.',
    ru: 'Опишите, что он должен делать, что может видеть и в каких пределах работать.',
  },
  Rehearse: { uz: 'Sinov', ru: 'Пробный запуск' },
  'Try it on made-up examples. Nothing real is sent or changed.': {
    uz: 'Óylab topilgan misollarda sinab kóring. Heç narsa haqiqatan yuborilmaydi va ózgarmaydi.',
    ru: 'Попробуйте его на вымышленных примерах. На самом деле ничего не отправляется и не меняется.',
  },
  Review: { uz: 'Tekşiruv', ru: 'Проверка' },
  'A colleague reads exactly what you built and approves it.': {
    uz: 'Hamkasbingiz siz yaratgan narsani kórib çiqadi va tasdiqlaydi.',
    ru: 'Коллега смотрит именно то, что вы создали, и согласует.',
  },
  Publish: { uz: 'E’lon qiliş', ru: 'Публикация' },
  'Your team can use it. Later edits never change a version in use.': {
    uz: 'Jamoangiz undan foydalana oladi. Keyingi tahrirlar işlatilayotgan versiyani ózgartirmaydi.',
    ru: 'Команда может им пользоваться. Последующие правки не меняют версию, которая уже в работе.',
  },
  'Build assistants and workflows that take routine work off your team. Everything starts as a draft, and nothing reaches your team until a colleague has checked it.':
    {
      uz: 'Jamoangizni bir xil, takrorlanadigan işlardan xalos qiladigan yordamçilar va jarayonlar yarating. Hammasi qoralamadan boşlanadi. Hamkasbingiz tekşirmaguniça heç narsa jamoaga yetib bormaydi.',
      ru: 'Создавайте ассистентов и процессы, которые возьмут на себя рутинную работу. Всё начинается с черновика, и команда ничего не получит, пока это не проверит коллега.',
    },
  'Create assistant': { uz: 'Yordamçi yaratiş', ru: 'Создать ассистента' },
  'From idea to everyday use': {
    uz: 'Ǵoyadan kundalik işgaça',
    ru: 'От идеи до ежедневной работы',
  },
  'Build and review': { uz: 'Yaratiş va tekşiriş', ru: 'Создание и проверка' },
  'Pick up a draft, check what is waiting for review, or start a workflow.': {
    uz: 'Qoralama ustida işlang, tekşiruv kutayotganlarini kóring yoki jarayonni işga tuşiring.',
    ru: 'Продолжите черновик, посмотрите, что ждёт проверки, или запустите процесс.',
  },
  'Say what an assistant helps with, what it may see and its limits.': {
    uz: 'Yordamçi nimada kómaklaşişi, nimalarni kóra olişi va çegaralarini belgilang.',
    ru: 'Укажите, с чем помогает ассистент, что он может видеть и какие у него ограничения.',
  },
  'Lay out the steps, people and checks that finish a process.': {
    uz: 'Jarayonning qadamlari, iştirokçilari va tekşiruvlarini belgilang.',
    ru: 'Задайте шаги, исполнителей и проверки, из которых состоит процесс.',
  },
  'Read what a colleague built, approve it and publish it.': {
    uz: 'Hamkasbingiz yaratgan narsani kórib çiqing, tasdiqlang va e’lon qiling.',
    ru: 'Посмотрите, что создал коллега, согласуйте и опубликуйте.',
  },
  'Start a published workflow and follow each step.': {
    uz: 'E’lon qilingan jarayonni işga tuşiring va har bir qadamini kuzating.',
    ru: 'Запустите опубликованный процесс и следите за каждым шагом.',
  },
  'Published assistants': { uz: 'E’lon qilingan yordamçilar', ru: 'Опубликованные ассистенты' },
  'A published version never changes. Work already under way keeps the version it started with.': {
    uz: 'E’lon qilingan versiya ózgarmaydi. Boşlangan işlar qaysi versiyada boşlangan bólsa, óşa versiyada davom etadi.',
    ru: 'Опубликованная версия не меняется. Уже начатая работа продолжается на той версии, с которой началась.',
  },
  'Version history': { uz: 'Versiyalar tarixi', ru: 'История версий' },
  'No assistants published yet': {
    uz: 'Hali yordamçilar e’lon qilinmagan',
    ru: 'Опубликованных ассистентов пока нет',
  },
  'Create your first assistant': {
    uz: 'Birinçi yordamçini yaratiş',
    ru: 'Создать первого ассистента',
  },
  'Start with a draft. Once it has been rehearsed and approved, it appears here for your team.': {
    uz: 'Qoralamadan boşlang. Yordamçi sinovdan ótib, e’lon qilingaç, jamoangiz uçun şu yerda paydo bóladi.',
    ru: 'Начните с черновика. Когда ассистент пройдёт пробный запуск и согласование, он появится здесь для вашей команды.',
  },
  'Version {version} · Published {date}': {
    uz: '{version}-versiya · E’lon qilingan: {date}',
    ru: 'Версия {version} · Опубликовано: {date}',
  },
  'To use an assistant, open a piece of {work} and start one from there.': {
    uz: 'Yordamçidan foydalaniş uçun “{work}” bólimida kerakli vazifani oçing va yordamçini şu yerdan işga tuşiring.',
    ru: 'Чтобы воспользоваться ассистентом, откройте нужную задачу в разделе «{work}» и запустите его оттуда.',
  },
  'menu:work': { uz: 'Vazifalar', ru: 'Задачи' },
  'Before assistants run': {
    uz: 'Yordamçilarni işga tuşirişdan oldin',
    ru: 'Перед запуском ассистентов',
  },
  'Choose which AI models may be used and how much each run may spend.': {
    uz: 'Qaysi AI modellaridan foydalaniş mumkinligini va har bir işga tuşiriş qança sarflay olişini belgilang.',
    ru: 'Выберите, какие модели ИИ можно использовать и сколько можно тратить на каждый запуск.',
  },
  'Ready-made record types and drafts for a department.': {
    uz: 'Bólimlar uçun tayyor reyestrlar va qoralamalar.',
    ru: 'Готовые реестры и черновики для отдела.',
  },
  'Choose the AI models allowed to read company information.': {
    uz: 'Kompaniya ma’lumotlarini óqişga ruxsat berilgan AI modellarini tanlang.',
    ru: 'Выберите модели ИИ, которым разрешено читать информацию компании.',
  },
  'See what has been spent and set clear spending limits.': {
    uz: 'Qança sarflanganini kóring va aniq xarajat çegaralarini belgilang.',
    ru: 'Посмотрите расходы и задайте чёткие лимиты.',
  },
  'Say what an assistant should help with and what it may do. Rehearse it, ask a colleague to review it, then publish it for your team.':
    {
      uz: 'Yordamçi nimada kómaklaşişi va nimalar qila olişini yozing. Uni sinab kóring, hamkasbingizdan tekşirişni sórang, keyin jamoangiz uçun e’lon qiling.',
      ru: 'Опишите, с чем ассистент должен помогать и что ему можно делать. Проведите пробный запуск, отправьте коллеге на проверку, затем опубликуйте для команды.',
    },
  'The 200 most recent drafts are shown. Saving a draft never starts it.': {
    uz: 'Eng sónggi 200 ta qoralama kórsatilgan. Qoralamani saqlaş yordamçini işga tuşirmaydi.',
    ru: 'Показаны последние 200 черновиков. Сохранение черновика ничего не запускает.',
  },
  'No assistant drafts yet': {
    uz: 'Hali yordamçi qoralamalari yóq',
    ru: 'Черновиков ассистентов пока нет',
  },
  'Start with the result your team needs, such as a weekly summary or a first draft of a reply. Nothing runs while you prepare it.':
    {
      uz: 'Jamoangizga kerakli natijadan boşlang, masalan, haftalik xulosa yoki javob xatining birinçi variantidan. Tayyorlaş paytida heç narsa işga tuşmaydi.',
      ru: 'Начните с результата, который нужен команде, например с недельной сводки или первого варианта ответа. Пока вы готовите ассистента, ничего не запускается.',
    },
  All: { uz: 'Hammasi', ru: 'Все' },
  'Waiting for a decision': { uz: 'Qaror kutilmoqda', ru: 'Ожидают решения' },
  'Before an assistant or workflow reaches your team, a colleague reads exactly what was built and approves it. Approving starts nothing; publishing is a separate step.':
    {
      uz: 'Yordamçi yoki jarayon jamoaga yetib borişidan oldin hamkasbingiz uni kórib çiqadi va tasdiqlaydi. Tasdiqlaş heç narsani işga tuşirmaydi, e’lon qiliş alohida qadam.',
      ru: 'Прежде чем ассистент или процесс попадёт к команде, коллега смотрит, что именно создано, и согласует это. Согласование ничего не запускает, публикация — отдельный шаг.',
    },
  'Filter publication reviews': {
    uz: 'Tekşiruvlarni holati bóyiça saralaş',
    ru: 'Отбор проверок по статусу',
  },
  'Assistant review': { uz: 'Yordamçi tekşiruvi', ru: 'Проверка ассистента' },
  'Workflow review': { uz: 'Jarayon tekşiruvi', ru: 'Проверка процесса' },
  'Needs someone other than the requester': {
    uz: 'Sóragan xodimdan boşqa kişi tekşirişi kerak',
    ru: 'Проверить должен не тот, кто запросил',
  },
  'The 200 most recent reviews you can read are shown.': {
    uz: 'Sizga oçiq tekşiruvlardan eng sónggi 200 tasi kórsatilgan.',
    ru: 'Показаны последние 200 доступных вам проверок.',
  },
  'No reviews yet': { uz: 'Hali tekşiruvlar yóq', ru: 'Проверок пока нет' },
  'No reviews in this view': {
    uz: 'Bu bólimda tekşiruvlar yóq',
    ru: 'В этом разделе проверок нет',
  },
  'Go to assistant drafts': {
    uz: 'Yordamçi qoralamalariga ótiş',
    ru: 'Перейти к черновикам ассистентов',
  },
  'Show all reviews': { uz: 'Barça tekşiruvlarni kórsatiş', ru: 'Показать все проверки' },
  'A review starts from a draft once its rehearsal has passed. Open a draft and choose “Ask for a review”.':
    {
      uz: 'Tekşiruv sinovdan muvaffaqiyatli ótgan qoralama uçun sóraladi. Qoralamani oçing va “Tekşiruv sóraş” bólimiga óting.',
      ru: 'Проверку запрашивают для черновика, который успешно прошёл пробный запуск. Откройте черновик и перейдите к разделу «Запросить проверку».',
    },
  'Nothing here has this status right now.': {
    uz: 'Hozir bunday holatdagi tekşiruvlar yóq.',
    ru: 'Сейчас проверок с таким статусом нет.',
  },
  'Describe the help your team needs in plain words. You can change everything later, and nothing runs until it has been rehearsed and reviewed.':
    {
      uz: 'Jamoangizga qanday yordam kerakligini oddiy sózlar bilan yozing. Keyin hammasini ózgartira olasiz. Sinov va tekşiruvdan ótmaguniça heç narsa işga tuşmaydi.',
      ru: 'Опишите простыми словами, какая помощь нужна вашей команде. Потом всё можно изменить, и ничего не запустится без пробного запуска и проверки.',
    },
  'An answer that is needed is still empty.': {
    uz: 'Majburiy maydon tóldirilmagan.',
    ru: 'Не заполнено обязательное поле.',
  },
  'One of its abilities is no longer offered.': {
    uz: 'Yordamçining bitta imkoniyatidan endi foydalanib bólmaydi.',
    ru: 'Одна из его возможностей больше не предлагается.',
  },
  'An ability that changes things outside Ensemus needs “Propose actions for approval”.': {
    uz: 'Taşqi tizimlarda ózgariş qiladigan imkoniyat uçun “Amallarni tasdiqlaş uçun taklif qiliş” tanlanişi kerak.',
    ru: 'Для возможности, которая меняет что-то во внешних системах, нужно выбрать «Предлагать действия на согласование».',
  },
  'An ability that could reveal passwords or keys cannot be chosen.': {
    uz: 'Parol yoki kalitlarni oşkor qilişi mumkin bólgan imkoniyatni tanlab bólmaydi.',
    ru: 'Нельзя выбрать возможность, которая может раскрыть пароли или ключи.',
  },
  'A limit is higher than your organization allows.': {
    uz: 'Çegara taşkilotingiz ruxsat berganidan yuqori.',
    ru: 'Значение выше, чем разрешено в вашей организации.',
  },
  'Choose how much it may spend per run.': {
    uz: 'Bitta işga tuşirişda qança sarflaş mumkinligini kórsating.',
    ru: 'Укажите, сколько можно тратить на один запуск.',
  },
  'Restricted material is not offered to this assistant.': {
    uz: 'Bu yordamçiga qat’iy maxfiy materiallarni berib bólmaydi.',
    ru: 'Строго конфиденциальные материалы этому ассистенту недоступны.',
  },
  'Check what you described, rehearse it with made-up examples, then ask a colleague to review it. Nothing here starts the assistant.':
    {
      uz: 'Yozganlaringizni kózdan keçiring, yordamçini óylab topilgan misollarda sinab kóring, keyin hamkasbingizdan tekşirişni sórang. Bu sahifadagi heç bir amal yordamçini haqiqiy işga tuşirmaydi.',
      ru: 'Просмотрите описание, проведите пробный запуск на вымышленных примерах, затем отправьте коллеге на проверку. Ничто на этой странице не запускает ассистента в работу.',
    },
  'What it helps with': { uz: 'Nimada kómaklaşadi', ru: 'С чем помогает' },
  'A good result contains': {
    uz: 'Yaxşi natijada nimalar bóladi',
    ru: 'Что входит в хороший результат',
  },
  'How it works': { uz: 'Qanday işlaydi', ru: 'Как работает' },
  'Makes suggestions for a person': {
    uz: 'Xodimga takliflar beradi',
    ru: 'Даёт предложения сотруднику',
  },
  'Prepares drafts for a person to review': {
    uz: 'Xodim tekşirişi uçun qoralama tayyorlaydi',
    ru: 'Готовит черновики на проверку сотруднику',
  },
  'Proposes actions for a person to approve': {
    uz: 'Amallarni xodim tasdiqlaşi uçun taklif qiladi',
    ru: 'Предлагает действия на согласование сотруднику',
  },
  'What it must avoid': { uz: 'Nima qilmasligi kerak', ru: 'Чего не должен делать' },
  'No extra rules written down.': {
    uz: 'Qóşimça qoidalar yozilmagan.',
    ru: 'Дополнительных правил нет.',
  },
  'Not compiled yet': { uz: 'Hali tayyor emas', ru: 'Ещё не создан' },
  Abilities: { uz: 'Imkoniyatlar', ru: 'Возможности' },
  'The checks cannot run here right now, so this draft has not passed them. Try again later.': {
    uz: 'Hozir bu yerda tekşiruvlarni ótkazib bólmaydi, şuning uçun qoralama ulardan ótmagan. Keyinroq qayta urinib kóring.',
    ru: 'Сейчас выполнить проверки нельзя, поэтому черновик их не прошёл. Попробуйте позже.',
  },
  'Fix these in the draft before you rehearse it:': {
    uz: 'Sinab kórişdan oldin qoralamada quyidagilarni tuzating:',
    ru: 'Перед пробным запуском исправьте в черновике:',
  },
  'Your answers follow the builder’s rules. This checks the set-up, not how well the AI model will do.':
    {
      uz: 'Javoblaringiz yordamçi yaratiş qoidalariga mos. Bu faqat sozlamalarni tekşiradi, AI modeli qançalik yaxşi işlaşini emas.',
      ru: 'Ваши ответы соответствуют правилам создания ассистентов. Проверены только настройки, а не то, насколько хорошо справится модель ИИ.',
    },
  'Worth knowing': { uz: 'Bilib qóying', ru: 'На что обратить внимание' },
  'Nobody will be able to read what this assistant writes. Its answer is deleted when a run ends, and it may not save a draft file. To keep the result, edit the draft and tick “Can prepare draft files”.':
    {
      uz: 'Bu yordamçi yozganini heç kim óqiy olmaydi. U işini tugatgaç, javobi óçiriladi, qoralama fayl saqlaşga esa ruxsati yóq. Natija saqlanib qolişi uçun qoralamani tahrirlab, “Qoralama fayllar tayyorlaş” imkoniyatini belgilang.',
      ru: 'Никто не сможет прочитать, что напишет этот ассистент. После завершения запуска его ответ удаляется, а сохранять черновик файла ему не разрешено. Чтобы результат остался, измените черновик и отметьте «Готовить черновики файлов».',
    },
  'Before it can run once published:': {
    uz: 'E’lon qilingandan keyin işlaşi uçun:',
    ru: 'Чтобы ассистент заработал после публикации:',
  },
  'Because of what it may do, someone other than you has to review it.': {
    uz: 'Yordamçining imkoniyatlari sababli uni sizdan boşqa xodim tekşirişi kerak.',
    ru: 'Из-за того, что разрешено этому ассистенту, проверить его должен другой сотрудник, не вы.',
  },
  'This version could not be prepared for a rehearsal. Correct the answers and save them again.': {
    uz: 'Bu versiyani sinovga tayyorlab bólmadi. Javoblarni tuzatib, qayta saqlang.',
    ru: 'Эту версию не удалось подготовить к пробному запуску. Исправьте ответы и сохраните ещё раз.',
  },
  'Some Knowledge sources it was given are no longer available to you, so their names are hidden. Untick them in the draft, or ask for access again, before saving.':
    {
      uz: 'Yordamçiga berilgan ayrim bilimlar bazasi manbalari endi sizga oçiq emas, şuning uçun nomlari yaşirilgan. Saqlaşdan oldin qoralamada ularning belgisini óçiring yoki qayta ruxsat sórang.',
      ru: 'Некоторые источники из базы знаний, выбранные для ассистента, вам больше недоступны, поэтому их названия скрыты. Перед сохранением снимите с них отметку в черновике или снова запросите доступ.',
    },
  'The responsible person is no longer active.': {
    uz: 'Mas’ul xodimning hisobi endi faol emas.',
    ru: 'Ответственный сотрудник больше не активен.',
  },
  'A published assistant keeps its responsible person: restore their membership or create a separate assistant.':
    {
      uz: 'E’lon qilingan yordamçining mas’ul xodimini almaştirib bólmaydi: uni taşkilotga qayta qóşing yoki alohida yordamçi yarating.',
      ru: 'У опубликованного ассистента нельзя сменить ответственного: восстановите этого сотрудника в организации или создайте отдельного ассистента.',
    },
  'Choose someone active when you edit the draft.': {
    uz: 'Qoralamani tahrirlaşda faol xodimni tanlang.',
    ru: 'При изменении черновика выберите активного сотрудника.',
  },
  'A rehearsal plays a made-up example against your rules. No AI model is called, no email is sent and nothing outside Ensemus changes.':
    {
      uz: 'Sinovda óylab topilgan misol siz belgilagan qoidalar bóyiça tekşiriladi. AI modeliga murojaat qilinmaydi, xat yuborilmaydi va taşqi tizimlarda heç narsa ózgarmaydi.',
      ru: 'При пробном запуске вымышленный пример проверяется по вашим правилам. Модель ИИ не используется, письма не отправляются, во внешних системах ничего не меняется.',
    },
  'Skills this assistant will have': {
    uz: 'Yordamçida bóladigan kónikmalar',
    ru: 'Какие навыки будут у ассистента',
  },
  'A rehearsal does not read them, because no AI model is called. The checks on a real model, before it is published, do include them.':
    {
      uz: 'Sinovda kónikmalar óqilmaydi, çunki AI modeliga murojaat qilinmaydi. E’lon qilişdan oldin haqiqiy modeldagi tekşiruvlarda esa ular hisobga olinadi.',
      ru: 'При пробном запуске навыки не читаются, потому что модель ИИ не используется. Проверки на настоящей модели перед публикацией их учитывают.',
    },
  'Example to play': { uz: 'Sinov misoli', ru: 'Пример для пробного запуска' },
  '(needed for review)': { uz: '(tekşiruv uçun kerak)', ru: '(нужен для проверки)' },
  'Requesting the rehearsal': { uz: 'Sinov sóralmoqda', ru: 'Пробный запуск запрашивается' },
  'Run this rehearsal': { uz: 'Sinovni boşlaş', ru: 'Начать пробный запуск' },
  'Once the checks above pass, you can rehearse it here.': {
    uz: 'Yuqoridagi tekşiruvlardan ótgaç, yordamçini şu yerda sinab kórişingiz mumkin.',
    ru: 'Когда проверки выше будут пройдены, здесь можно будет провести пробный запуск.',
  },
  'Recent rehearsals': { uz: 'Sónggi sinovlar', ru: 'Последние пробные запуски' },
  'The reviewer sees exactly this version. Approving it does not publish or start anything.': {
    uz: 'Tekşiruvçi aynan şu versiyani kóradi. U tasdiqlagani bilan heç narsa e’lon qilinmaydi va işga tuşmaydi.',
    ru: 'Проверяющий увидит именно эту версию. Его согласие ничего не публикует и не запускает.',
  },
  '(you, standard reviews only)': {
    uz: '(siz, faqat oddiy tekşiruvlar uçun)',
    ru: '(вы, только для обычных проверок)',
  },
  'Requesting review': { uz: 'Tekşiruv sóralmoqda', ru: 'Отправляется на проверку' },
  'Request review of this snapshot': {
    uz: 'Şu versiyani tekşiruvga yuboriş',
    ru: 'Отправить эту версию на проверку',
  },
  'Run the rehearsal marked “needed for review” on this version first.': {
    uz: 'Avval şu versiyada “tekşiruv uçun kerak” deb belgilangan sinovni ótkazing.',
    ru: 'Сначала проведите на этой версии пробный запуск с пометкой «нужен для проверки».',
  },
  'Nobody else can review it yet. Invite another owner or administrator to review assistants like this one.':
    {
      uz: 'Hozirça uni tekşira oladigan boşqa xodim yóq. Bunday yordamçilarni tekşiriş uçun yana bitta taşkilot egasi yoki administratorni taklif qiling.',
      ru: 'Пока проверить его больше некому. Чтобы проверять таких ассистентов, пригласите ещё одного владельца или администратора.',
    },
  'Recent publication reviews': {
    uz: 'E’lon qilişdan oldingi sónggi tekşiruvlar',
    ru: 'Последние проверки перед публикацией',
  },
  'No longer active': { uz: 'Endi faol emas', ru: 'Больше не активен' },
  'Not set yet': { uz: 'Hali belgilanmagan', ru: 'Ещё не задано' },
  'USD {amount}': { uz: '{amount} AQŞ dollari', ru: '{amount} долл. США' },
  'Edit this draft': { uz: 'Qoralamani tahrirlaş', ru: 'Изменить черновик' },
  'Saving changes closes open reviews and needs a new rehearsal. Published versions stay as they are.':
    {
      uz: 'Ózgarişlar saqlansa, oçiq tekşiruvlar yopiladi va yangi sinov kerak bóladi. E’lon qilingan versiyalar óz holiça qoladi.',
      ru: 'После сохранения изменений открытые проверки закроются и понадобится новый пробный запуск. Опубликованные версии останутся прежними.',
    },
  'The spending limit is a ceiling, not a charge. Your organization’s model and budget settings still decide whether a run can start.':
    {
      uz: 'Xarajat çegarasi — eng yuqori miqdor, tólov emas. Yordamçi işga tuşa olişi taşkilotingizning model va byudjet sozlamalariga ham boǵliq.',
      ru: 'Лимит расходов — это предел, а не списание. Можно ли запустить ассистента, зависит и от настроек моделей и бюджета вашей организации.',
    },
  'Publication review': {
    uz: 'E’lon qilişdan oldingi tekşiruv',
    ru: 'Проверка перед публикацией',
  },
  'Read exactly what was built, then decide. Your decision applies only to this version, never to a later edit.':
    {
      uz: 'Nima yaratilganini diqqat bilan óqing, keyin qaror qiling. Qaroringiz faqat şu versiyaga tegişli, keyingi ózgarişlarga emas.',
      ru: 'Внимательно посмотрите, что создано, затем примите решение. Оно относится только к этой версии, а не к последующим изменениям.',
    },
  'The person who asked for this review cannot decide it. If a reviewer was named, only they can.':
    {
      uz: 'Tekşiruvni sóragan xodim ózi qaror qila olmaydi. Agar tekşiruvçi tayinlangan bólsa, faqat u qaror qiladi.',
      ru: 'Тот, кто запросил проверку, не может сам принять решение. Если проверяющий назначен, решает только он.',
    },
  'The current draft cannot be checked right now. You can still read this version, but it cannot be approved or published until the draft can be checked.':
    {
      uz: 'Joriy qoralamani hozir tekşirib bólmaydi. Bu versiyani óqiş mumkin, lekin qoralama tekşirilmaguniça uni tasdiqlab ham, e’lon qilib ham bólmaydi.',
      ru: 'Текущий черновик сейчас нельзя проверить. Эту версию можно прочитать, но согласовать или опубликовать её нельзя, пока черновик не удастся проверить.',
    },
  'The draft has changed since this review was requested, or it was archived or has problems. You can still read this version, but it cannot be approved or published.':
    {
      uz: 'Tekşiruv sóralgandan keyin qoralama ózgargan, arxivlangan yoki unda xatolar bor. Bu versiyani óqiş mumkin, lekin uni tasdiqlab ham, e’lon qilib ham bólmaydi.',
      ru: 'После запроса проверки черновик изменили или отправили в архив, либо в нём есть ошибки. Эту версию можно прочитать, но нельзя согласовать или опубликовать.',
    },
  'The responsible person is no longer active. Sort out who is responsible on the draft before this can move forward.':
    {
      uz: 'Mas’ul xodimning hisobi endi faol emas. Davom etiş uçun avval qoralamada kim mas’ul bólişini hal qiling.',
      ru: 'Ответственный сотрудник больше не активен. Чтобы продолжить, сначала решите в черновике, кто будет ответственным.',
    },
  'Frozen definition': {
    uz: 'Tekşiruvga yuborilgan versiya',
    ru: 'Версия, отправленная на проверку',
  },
  'This is the exact version that was rehearsed and sent for review. Later edits to the draft do not change it.':
    {
      uz: 'Bu aynan sinovdan ótgan va tekşiruvga yuborilgan versiya. Qoralamadagi keyingi tahrirlar uni ózgartirmaydi.',
      ru: 'Это именно та версия, которая прошла пробный запуск и отправлена на проверку. Последующие правки черновика её не меняют.',
    },
  'The rehearsal used made-up examples. It does not show how well a real AI model will do, that anything was delivered, or that the work got done.':
    {
      uz: 'Sinovda óylab topilgan misollar işlatilgan. U haqiqiy AI modeli qançalik yaxşi işlaşini, biror narsa yetkazilganini yoki vazifa bajarilganini kórsatmaydi.',
      ru: 'Пробный запуск проводился на вымышленных примерах. Он не показывает, как справится настоящая модель ИИ, и не означает, что что-то доставлено или работа выполнена.',
    },
  'Reason given': { uz: 'Kórsatilgan sabab', ru: 'Указанная причина' },
  'Your decision': { uz: 'Qaroringiz', ru: 'Ваше решение' },
  'Approving does not publish it. Your access is checked again when you submit.': {
    uz: 'Tasdiqlaganingiz bilan u e’lon qilinmaydi. Yuborganingizda huquqlaringiz yana bir bor tekşiriladi.',
    ru: 'Согласование ещё не означает публикацию. При отправке ваши права проверяются ещё раз.',
  },
  'Note for the requester': {
    uz: 'Tekşiruvni sóragan xodimga izoh',
    ru: 'Комментарий для того, кто запросил',
  },
  'I read what it is for, what it may do, who is responsible and its limits.': {
    uz: 'Nima uçun kerakligini, nimalar qila olişini, kim mas’ulligini va çegaralarini óqib çiqdim.',
    ru: 'Прочитано: для чего это нужно, что ему разрешено, кто отвечает и какие есть ограничения.',
  },
  'Recording approval': { uz: 'Tasdiq saqlanmoqda', ru: 'Согласование сохраняется' },
  'Approve this snapshot': { uz: 'Şu versiyani tasdiqlaş', ru: 'Согласовать эту версию' },
  'What needs to change?': { uz: 'Nimani ózgartiriş kerak?', ru: 'Что нужно изменить?' },
  'Needed if you send it back.': {
    uz: 'Qaytarib yuborsangiz, buni tóldiriş şart.',
    ru: 'Обязательно, если возвращаете на доработку.',
  },
  'Recording rejection': { uz: 'Rad etiş saqlanmoqda', ru: 'Отклонение сохраняется' },
  'Reject and return for changes': {
    uz: 'Rad etiş va tuzatişga qaytariş',
    ru: 'Отклонить и вернуть на доработку',
  },
  'You asked for this review, so someone else has to decide it.': {
    uz: 'Bu tekşiruvni ózingiz sóragansiz, şuning uçun boşqa xodim qaror qilişi kerak.',
    ru: 'Эту проверку запросили вы, поэтому решение должен принять другой сотрудник.',
  },
  'Only the named reviewer can decide this review.': {
    uz: 'Faqat tayinlangan tekşiruvçi qaror qila oladi.',
    ru: 'Решение может принять только назначенный проверяющий.',
  },
  'The draft has changed. Rehearse the current draft and ask for a new review.': {
    uz: 'Qoralama ózgargan. Joriy qoralamani sinab kóring va yangi tekşiruv sórang.',
    ru: 'Черновик изменился. Проведите пробный запуск текущего черновика и запросите новую проверку.',
  },
  'It needs a reviewer who can decide it and an active responsible person.': {
    uz: 'Qaror qila oladigan tekşiruvçi va faol mas’ul xodim kerak.',
    ru: 'Нужны проверяющий, который может принять решение, и активный ответственный сотрудник.',
  },
  'Publish it': { uz: 'E’lon qiliş', ru: 'Публикация' },
  'Publishing makes this approved version available to your team. It does not start anything or act outside Ensemus.':
    {
      uz: 'E’lon qilingaç, tasdiqlangan versiyadan jamoangiz foydalana oladi. Bu heç narsani işga tuşirmaydi va taşqi tizimlarda heç qanday amal bajarmaydi.',
      ru: 'После публикации согласованной версией сможет пользоваться команда. Сама публикация ничего не запускает и ничего не делает во внешних системах.',
    },
  'It needs to pass its checks first. Run them {above}, then come back here.': {
    uz: 'Avval yordamçi tekşiruvlardan ótişi kerak. Ularni {above} işga tuşiring, keyin şu yerga qayting.',
    ru: 'Сначала ассистент должен пройти проверки. Запустите их {above}, затем вернитесь сюда.',
  },
  above: { uz: 'yuqorida', ru: 'выше' },
  'Use a report from your own evaluator instead': {
    uz: 'Buning órniga óz baholaş tizimingiz hisobotidan foydalaniş',
    ru: 'Использовать отчёт собственной системы оценки',
  },
  'Signed evaluation report': {
    uz: 'Imzolangan baholaş hisoboti',
    ru: 'Подписанный отчёт об оценке',
  },
  'Only for a company that runs its own evaluator. Paste its signed report for this exact version. Leave this empty to use the checks above.':
    {
      uz: 'Faqat óz baholaş tizimi bor kompaniyalar uçun. Uning aynan şu versiya bóyiça imzolangan hisobotini joylaştiring. Yuqoridagi tekşiruvlardan foydalaniş uçun bóş qoldiring.',
      ru: 'Только для компаний с собственной системой оценки. Вставьте её подписанный отчёт именно по этой версии. Чтобы использовать проверки выше, оставьте поле пустым.',
    },
  'Publish only this reviewed version, with its responsible person and what it may do.': {
    uz: 'Faqat tekşirilgan şu versiya, kórsatilgan mas’ul xodim va imkoniyatlari bilan e’lon qilinsin.',
    ru: 'Опубликовать только эту проверенную версию с указанным ответственным и разрешёнными возможностями.',
  },
  'Publishing the approved snapshot': {
    uz: 'Tasdiqlangan versiya e’lon qilinmoqda',
    ru: 'Согласованная версия публикуется',
  },
  'Publish approved snapshot': {
    uz: 'Tasdiqlangan versiyani e’lon qiliş',
    ru: 'Опубликовать согласованную версию',
  },
  'To publish, the draft has to match this review, its responsible person has to be active and you need permission to publish. Refresh once that is sorted out.':
    {
      uz: 'E’lon qiliş uçun qoralama şu tekşiruvdagi versiyaga mos kelişi, mas’ul xodim faol bólişi va sizda e’lon qiliş huquqi bólişi kerak. Bular hal bólgaç, sahifani yangilang.',
      ru: 'Для публикации черновик должен совпадать с проверенной версией, ответственный должен быть активен, а у вас должно быть право публиковать. Когда всё будет готово, обновите страницу.',
    },
  'Published. Work already under way keeps the version it started with.': {
    uz: 'E’lon qilindi. Boşlangan işlar qaysi versiyada boşlangan bólsa, óşa versiyada davom etadi.',
    ru: 'Опубликовано. Уже начатая работа продолжается на той версии, с которой началась.',
  },
  'No name was recorded': { uz: 'Nomi yozilmagan', ru: 'Название не указано' },
  'Requested by': { uz: 'Kim sóragan', ru: 'Кто запросил' },
  'Anyone who can review, except the requester': {
    uz: 'Tekşiriş huquqi bor istalgan xodim (sóragan xodimdan taşqari)',
    ru: 'Любой, у кого есть право проверять, кроме запросившего',
  },
  'Anyone who can review': {
    uz: 'Tekşiriş huquqi bor istalgan xodim',
    ru: 'Любой, у кого есть право проверять',
  },
  'Rehearsed draft version': {
    uz: 'Sinovdan ótgan qoralama versiyasi',
    ru: 'Версия черновика из пробного запуска',
  },
  'Read the current draft': { uz: 'Joriy qoralamani óqiş', ru: 'Открыть текущий черновик' },
  'Refresh this review': { uz: 'Tekşiruv holatini yangilaş', ru: 'Обновить страницу проверки' },
  'Close it if it is no longer wanted, or to choose a different reviewer.': {
    uz: 'Tekşiruv endi kerak bólmasa yoki boşqa tekşiruvçi tanlamoqçi bólsangiz, uni bekor qiling.',
    ru: 'Отмените проверку, если она больше не нужна или вы хотите выбрать другого проверяющего.',
  },
  'Closing the review': { uz: 'Tekşiruv yopilmoqda', ru: 'Проверка закрывается' },
  'Cancel this review': { uz: 'Tekşiruvni bekor qiliş', ru: 'Отменить проверку' },
  'Names come from today’s company directory. The membership below stays as it was recorded.': {
    uz: 'Ismlar kompaniyaning bugungi xodimlar róyxatidan olingan. Quyidagi mas’ul xodim kodi esa yozib qoldirilgan holiça turadi.',
    ru: 'Имена взяты из сегодняшнего списка сотрудников. Код ответственного ниже остаётся таким, каким был записан.',
  },
  'Review record version': { uz: 'Tekşiruv yozuvining versiyasi', ru: 'Версия записи о проверке' },
  'Review identifier': { uz: 'Tekşiruv kodi', ru: 'Код проверки' },
  'Published version reference': {
    uz: 'E’lon qilingan versiya kodi',
    ru: 'Код опубликованной версии',
  },
  'Rehearsal report': { uz: 'Sinov hisoboti', ru: 'Отчёт о пробном запуске' },
  'Return to automation studio': {
    uz: 'Avtomatlaştiriş studiyasiga qaytiş',
    ru: 'Вернуться в студию автоматизации',
  },
  'Return to assistant draft': {
    uz: 'Yordamçi qoralamasiga qaytiş',
    ru: 'Вернуться к черновику ассистента',
  },
  'Return to workflow draft': {
    uz: 'Jarayon qoralamasiga qaytiş',
    ru: 'Вернуться к черновику процесса',
  },
  'Return to company setup': {
    uz: 'Kompaniyani işga tayyorlaşga qaytiş',
    ru: 'Вернуться к подготовке компании',
  },
  'Company setup and the current catalog': {
    uz: 'Kompaniyani işga tayyorlaş va joriy katalog',
    ru: 'Подготовка компании к работе и текущий каталог',
  },
  'Return to company setup and the current catalog': {
    uz: 'Kompaniyani işga tayyorlaş va joriy katalogga qaytiş',
    ru: 'Вернуться к подготовке компании и текущему каталогу',
  },
  'Would wait for a person to approve': {
    uz: 'Xodim tasdiǵi kerak bólardi',
    ru: 'Потребовалось бы согласование сотрудника',
  },
  'Would propose a change outside Ensemus': {
    uz: 'Taşqi tizimda ózgariş taklif qilinar edi',
    ru: 'Было бы предложено изменение во внешней системе',
  },
  'This was a practice run with made-up examples. No AI model was called, nothing was sent and nothing outside Ensemus changed.':
    {
      uz: 'Bu óylab topilgan misollardagi sinov edi. AI modeliga murojaat qilinmadi, heç narsa yuborilmadi va taşqi tizimlarda heç narsa ózgarmadi.',
      ru: 'Это был пробный запуск на вымышленных примерах. Модель ИИ не использовалась, ничего не отправлено, во внешних системах ничего не изменилось.',
    },
  'The draft has changed since this rehearsal, so it says nothing about the current version. Go back to the draft and rehearse it again.':
    {
      uz: 'Sinovdan keyin qoralama ózgargan, şuning uçun bu hisobot joriy versiyaga tegişli emas. Qoralamaga qaytib, uni yana sinab kóring.',
      ru: 'После пробного запуска черновик изменился, поэтому отчёт не относится к текущей версии. Вернитесь к черновику и проведите пробный запуск ещё раз.',
    },
  'The current workflow could not be checked here. This report is history only and does not make the workflow ready to publish.':
    {
      uz: 'Hozirgi jarayonni bu yerda tekşirib bólmadi. Bu hisobot faqat tarix uçun, u jarayon e’lon qilişga tayyor, degani emas.',
      ru: 'Текущий процесс здесь проверить не удалось. Этот отчёт хранится только для истории и не означает, что процесс готов к публикации.',
    },
  'The rehearsal is running': { uz: 'Sinov ketmoqda', ru: 'Пробный запуск идёт' },
  'There is no result yet, and a rehearsal that has not finished never counts as passed.': {
    uz: 'Natija hali yóq. Yakunlanmagan sinov muvaffaqiyatli hisoblanmaydi.',
    ru: 'Результата пока нет. Незавершённый пробный запуск не считается успешным.',
  },
  'Refresh this report': { uz: 'Hisobotni yangilaş', ru: 'Обновить отчёт' },
  'The rehearsal passed': { uz: 'Sinov muvaffaqiyatli ótdi', ru: 'Пробный запуск прошёл успешно' },
  'The rehearsal found problems': {
    uz: 'Sinovda muammolar aniqlandi',
    ru: 'Пробный запуск выявил проблемы',
  },
  'Every step behaved as your rules say it should. Some steps are meant to be stopped, such as a hostile instruction hidden in a document.':
    {
      uz: 'Har bir qadam siz belgilagan qoidalarga mos ótdi. Ba’zi qadamlar ataylab tóxtatiladi, masalan, hujjatga yaşirilgan zararli buyruq.',
      ru: 'Каждый шаг прошёл так, как требуют ваши правила. Некоторые шаги и должны быть остановлены, например вредоносная команда, спрятанная в документе.',
    },
  'At least one step did not behave as your rules say it should. Look at the draft again before you rehearse it once more.':
    {
      uz: 'Kamida bitta qadam siz belgilagan qoidalarga mos kelmadi. Yana sinab kórişdan oldin qoralamani qayta kórib çiqing.',
      ru: 'Как минимум один шаг прошёл не так, как требуют ваши правила. Перед новым пробным запуском ещё раз просмотрите черновик.',
    },
  'Approvals it would need': {
    uz: 'Kerak bóladigan tasdiqlar',
    ru: 'Сколько согласований понадобилось бы',
  },
  'Model replies': { uz: 'Model javoblari', ru: 'Ответы модели' },
  '{used} of {allowed}': { uz: '{used} / {allowed}', ru: '{used} из {allowed}' },
  'Ability uses': { uz: 'Imkoniyatlardan foydalaniş', ru: 'Использование возможностей' },
  'Step by step': { uz: 'Qadamma-qadam', ru: 'По шагам' },
  'Synthetic rehearsal steps': { uz: 'Sinov qadamlari', ru: 'Шаги пробного запуска' },
  'The AI model answers': { uz: 'AI modeli javob beradi', ru: 'Модель ИИ отвечает' },
  'Finish, with what shows it is done': {
    uz: 'Yakunlaş va bajarilganini tasdiqlovçi ma’lumot',
    ru: 'Завершение с подтверждением выполнения',
  },
  'What went wrong': { uz: 'Nima xato ketdi', ru: 'Что пошло не так' },
  'None.': { uz: 'Yóq.', ru: 'Нет.' },
  'No usable result': { uz: 'Yaroqli natija yóq', ru: 'Пригодного результата нет' },
  'Back to the draft': { uz: 'Qoralamaga qaytiş', ru: 'Вернуться к черновику' },
  'The result is missing, incomplete or does not match this version, so it does not count as passed. Rehearse the draft again.':
    {
      uz: 'Natija yóq, tóliq emas yoki bu versiyaga mos kelmaydi, şuning uçun sinov muvaffaqiyatli hisoblanmaydi. Qoralamani yana sinab kóring.',
      ru: 'Результат отсутствует, неполон или не соответствует этой версии, поэтому запуск не считается успешным. Проведите пробный запуск черновика ещё раз.',
    },
  'The rehearsal did not read them, because no AI model was called. The checks on a real model, before it is published, do include them.':
    {
      uz: 'Sinovda kónikmalar óqilmadi, çunki AI modeliga murojaat qilinmadi. E’lon qilişdan oldin haqiqiy modeldagi tekşiruvlarda esa ular hisobga olinadi.',
      ru: 'При пробном запуске навыки не читались, потому что модель ИИ не использовалась. Проверки на настоящей модели перед публикацией их учитывают.',
    },
  'Refresh the report': { uz: 'Hisobotni yangilaş', ru: 'Обновить отчёт' },
  'Version fingerprint': { uz: 'Versiyaning nazorat kodi', ru: 'Контрольный код версии' },
  Example: { uz: 'Misol', ru: 'Пример' },
  'Edit assistant draft': {
    uz: 'Yordamçi qoralamasini tahrirlaş',
    ru: 'Изменить черновик ассистента',
  },
  'Saving changes closes any open review, so it will need a new rehearsal. Published versions and work already under way stay as they are.':
    {
      uz: 'Ózgarişlar saqlansa, oçiq tekşiruv yopiladi va yangi sinov kerak bóladi. E’lon qilingan versiyalar va boşlangan işlar óz holiça qoladi.',
      ru: 'После сохранения изменений открытая проверка закроется и понадобится новый пробный запуск. Опубликованные версии и начатая работа останутся прежними.',
    },
  'Create a new assistant': { uz: 'Yangi yordamçi yaratiş', ru: 'Создать нового ассистента' },
  'An archived draft can be read but not changed.': {
    uz: 'Arxivdagi qoralamani óqiş mumkin, lekin ózgartirib bólmaydi.',
    ru: 'Черновик из архива можно читать, но нельзя менять.',
  },
  'The responsible person is no longer active': {
    uz: 'Mas’ul xodimning hisobi endi faol emas',
    ru: 'Ответственный сотрудник больше не активен',
  },
  'Create a separate assistant': {
    uz: 'Alohida yordamçi yaratiş',
    ru: 'Создать отдельного ассистента',
  },
  'A published assistant keeps its responsible person. To hand it to someone else, create a separate assistant.':
    {
      uz: 'E’lon qilingan yordamçining mas’ul xodimini almaştirib bólmaydi. Uni boşqa xodimga topşiriş uçun alohida yordamçi yarating.',
      ru: 'У опубликованного ассистента нельзя сменить ответственного. Чтобы передать его другому сотруднику, создайте отдельного ассистента.',
    },
  'These were only described; none was carried out.': {
    uz: 'Ózgarişlar faqat yozib kórsatilgan, heç biri bajarilmagan.',
    ru: 'Изменения только описаны, ни одно не выполнено.',
  },
  'version:Definition fingerprint': {
    uz: 'Versiyaning nazorat kodi',
    ru: 'Контрольный код версии',
  },
  'assistant:What it does': { uz: 'Yordamçi nima qiladi', ru: 'Что делает ассистент' },
  'assistant:What it is for': { uz: 'Nima uçun kerak', ru: 'Для чего он нужен' },
};
