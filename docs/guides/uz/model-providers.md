---
title: Model provayderlari va yónaltiriş
---

# Model provayderlari va yónaltiriş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

**Models** (modellar) sahifasida kompaniyangiz qóşgan AI modellari sanab ótiladi. Yordamçi faqat şu yerda faol bólgan modeldan foydalana oladi.

**Boşqaruv** bólimini, keyin **Models** sahifasini oçing. Uni faqat taşkilot egalari va administratorlari oça oladi. Boşqa har kim **Page not found** (sahifa topilmadi) javobini oladi.

## Model qóşiş

1. **Add a model** (model qóşiş) ostida **Who provides it** (uni kim taqdim etadi) maydonida birini tanlang: OpenAI, Anthropic, Google Gemini, Azure OpenAI, Amazon Bedrock, **Another provider, on a public address** (oçiq manzildagi boşqa provayder) yoki **A model on your own network** (óz tarmoǵingizdagi model). Buni keyin ózgartirib bólmaydi.
2. **Name people will see** (odamlar kóradigan nom) va **Model name at the provider** (provayderdagi model nomi) maydonlarini tóldiring. OpenAI, Anthropic va Google Gemini uçun **Address** (manzil) maydonini bóş qoldiring. Qolganlariga manzil kerak.
3. Çegaralarni kiriting: **Longest input, in tokens** (eng uzun sórov, tokenlarda) va **Longest answer, in tokens** (eng uzun javob, tokenlarda).
4. Model nimalarni qila olişini, unga nima yuborilişi mumkinligini va u nima uçun işlatilişi mumkinligini belgilang. Yordamçilarga kamida **Internal** (içki) va **Working things out** (masalalarni yeçiş) kerak. Vositalardan foydalanadigan yordamçiga **Tool calls** (vosita çaqiruvlari) ham kerak. Bularning heç biri siz uçun oldindan belgilanmagan.
5. **Add model** (model qóşiş) tugmasini bosing.

Oçilgan sahifada modelning kalitini **Key** (kalit) ostida, narxlarini esa **What it costs** (u qança turadi) ostida saqlang, keyin **Test this model** (bu modelni sinaş) tugmasini bosing. Sinov uçun autentifikator ilovangizdan yaqinda olingan kod sóraladi. [Muhim amallar uçun kóp bosqiçli kiriş](mfa.md) sahifasiga qarang. Kalitlar va manzillar haqida [Óz modellaringizdan foydalaniş](your-own-models.md) sahifasida yozilgan.

Sinov bitta qisqa, ózgarmas sórov yuboradi, unda kompaniyangizning heç qanday ma’lumoti yóq. U javoblar qançalik yaxşi ekanini emas, ulaniş işlaşini kórsatadi. Provayderingiz buning uçun haq olişi mumkin.

| Holat | Bu nimani anglatadi |
|---|---|
| **Not tested yet** (hali sinalmagan) | Model yangi yoki uning kaliti, manzili yoxud model nomi ózgargan |
| **Being tested** (sinalmoqda) | Sinov tugamagan. Model sinovdan ótmaguniça undan foydalanib bólmaydi, u avval faol bólgan bólsa ham |
| **Test failed** (sinovdan ótmadi) | Undan foydalanib bólmaydi. Kalit, manzil va model nomini tekşiring, keyin qayta sinang |
| **Active** (faol) | Sinovdan ótgan |
| **Turned off** (óçirilgan) | Kimdir uni óçirib qóygan. Yangi sinovdan ótsa, qaytadi |

Faol modelda hali nimadir yetişmasa, uning sahifasi buni **An assistant cannot use this model until these are sorted out:** (Quyidagilar hal qilinmaguniça yordamçi bu modeldan foydalana olmaydi:) ostida sanab beradi.

## Har bir modelga nima yuborilişi mumkin

Siz belgilagan sinflardan taşqari quyidagi qoidalar ham amal qiladi:

| Ma’lumot | Taşqi provayder | Óz tarmoǵingizdagi model |
|---|---|---|
| Ommaviy | Ruxsat etiladi | Ruxsat etiladi |
| Içki | **Region** (hudud) kerak | Ruxsat etiladi |
| Maxfiy | **Region**, **Their terms are recorded** (ularning şartlari qayd etilgan) tanlovi va şartlar qayerda qayd etilgani kerak | **Nobody has reviewed their terms** (ularning şartlarini heç kim kórib çiqmagan) deb turgan payt rad etiladi |
| Çeklangan | Rad etiladi | Faqat **We run this model ourselves** (bu modelni ózimiz yuritamiz) deb belgilangan bólsa |

Ensemus siz kiritgan narsaga tayanadi va uning tóǵriligini tekşirmaydi. [Ma’lumot sinflari va nima taşqariga çiqadi](data-classes-and-egress.md) sahifasiga qarang.

## Model qanday tanlanadi

Har bir işga tuşiriş uçun modelni ózingiz tanlamaysiz. Işga tuşirişda modelga birinçi murojaatdan oldin Ensemus:

1. Hisobingiz murojaatga yól qóyişini va şu oy byudjetida joy borligini tekşiradi.
2. Yordamçiga kerak bólgan hamma narsani qila oladigan faol modellarni oladi.
3. Ularni nomi bóyiça tartiblaydi. Yordamçining **Model quality** (model sifati) sozlamasi **Economy** (tejamkor) bólsa, eng arzoni birinçi turadi.
4. Narxlari bor va şu ma’lumotni şu maqsadda olişga ruxsati bor birinçi modeldan foydalanadi.

**Balanced** (muvozanatli) va **High** (yuqori) bugun bu tartibni ózgartirmaydi.

Işga tuşiriş unga birinçi javobni bergan modelda qoladi. Óşa model óçirilsa yoki sozlamalari ózgarsa, işga tuşiriş tóxtaydi va boşqa modelga ótmaydi.

**If this model is unavailable, try these (off unless you choose one)** (bu model mavjud bólmasa, bularni sinab kóriş; birini tanlamaguningizça óçiq) ostida boşqa modellarni belgilaşingiz mumkin. [Avtomatlaştiriş studiyasi](agent-studio.md) sahifasida tuzilgan yordamçilar bugun bu róyxatdan foydalanmaydi. Undan faqat manifestdan naşr qilingan yordamçi foydalana oladi, manifest bunga yól qóysa va faqat birinçi javobidan oldin.

## Bilimlar uçun modellar

Kompaniyangiz hujjatlari bilan işlaş uçun yuqoridagi sinovdan kóproǵi kerak. Model sahifasidagi **Qualify a capability** (imkoniyatni tekşiruvdan ótkaziş) **Semantic indexing** (ma’no bóyiça indekslaş), **Search ranking** (qidiruv natijalarini saralaş) yoki **Grounded answers** (manbaga asoslangan javoblar) imkoniyatini sinaydi. Bu sinov davom etayotganda yoki u muvaffaqiyatsiz tugasa, modeldan foydalanib bólmaydi.

Keyin **Knowledge workload approvals** (bilimlar ustidagi işlarga ruxsatlar) sahifasini oçing va **Approve a bounded workload** (çegaralangan işga ruxsat beriş) şaklini tóldiring. Unda model nima qila olişi, qaysi ma’lumot bilan, qanday çegaralarda va qaçongaça işlaşi belgilanadi. **Revoke approval** (ruxsatni bekor qiliş) uni muddatidan oldin tugatadi.

Bugun ruxsatning ikki turi foydali:

- **Index documents** (hujjatlarni indekslaş) hujjatlarni ma’no bóyiça qidiruvga tayyorlaydi. [Hujjatlar qanday indekslanadi](embeddings.md) sahifasiga qarang. **Find a passage** (parça topiş) hali ham faqat sózlar mosligini qidiradi.
- **Answer a question** (savolga javob beriş) odamlarga **Bilimlar** sahifasida savol berişga imkon beradi. **Organization** (taşkilot) qamrovini tanlang, **Grounded answers** (manbaga asoslangan javoblar) bandini va şu iş uçun sinovdan ótgan modelni belgilang. [Bilimlar va manbali javoblar](knowledge-and-citations.md) sahifasiga qarang.

Javoblar uçun **Highest permitted classification** (ruxsat etilgan eng yuqori maxfiylik darajasi) maydonida model olişi mumkin bólgan eng maxfiy savol va hujjatlar darajasini tanlang. Har bir savol ruxsatdagi çegaralargaça sarflaşi mumkin. **Maximum input tokens per call** (bitta murojaatdagi eng kóp kiriş tokenlari) kiçik bólsa, uzun parçalar siǵmaydi va savol **Failed** (bajarilmadi) holatida, **The budget for this has been used up.** (Buning uçun ajratilgan byudjet tugadi.) xabari bilan tugaydi. Bir neçta modelga ruxsat berilgan bólsa, savol beruvçi bittasini tanlaydi.

## Modelni óçirib qóyiş

Model sahifasida **Turn it off** (uni óçirib qóyiş) qismiga óting, **Turn off** (óçirib qóyiş) bólimini oçing va tasdiqlang. Undan foydalanayotgan işga tuşirişlar keyingi qadamida tóxtaydi. Yordamçilarning ózini tóxtatiş uçun [Agentlarni tóxtatiş](stopping-agents.md) sahifasiga qarang.

## Rad etganda

- **"This AI model has no prices set, so its cost cannot be tracked. Add its prices in the AI model settings first."** (Bu AI modelining narxlari belgilanmagan, şuning uçun uning xarajatini hisoblab bólmaydi. Avval AI modeli sozlamalarida narxlarini kiriting.) **What it costs** qismini tóldiring.
- **"No spending limit is set yet, so assistants cannot start. An administrator can set one in the budget settings."** (Xarajat çegarasi hali belgilanmagan, şuning uçun yordamçilar işga tuşa olmaydi. Administrator uni byudjet sozlamalarida belgilaşi mumkin.) [Foydalaniş va byudjetlar](usage-and-budgets.md) sahifasiga qarang.
- **"Your plan does not include this."** (Tarifingizga bu kirmaydi.) Gap hisobingizda: amaldagi tarif yóq, kredit yetmaydi yoki Ensemus’ni yurituvçi odam modelga murojaatlarni yoqmagan. [Tariflar va AI kreditlari](plans-and-credits.md) sahifasiga qarang.
- **"Please check the details and try again."** (Ma’lumotlarni tekşirib, qayta urinib kóring.) Biror maydon tóldirilmagan yoki provayderga mos emas yoxud bu nom allaqaçon işlatilgan.
