---
title: AI modellarini qóşiş va tanlaş
---

# AI modellarini qóşiş va tanlaş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Kompaniyangiz qóşgan AI modellari **AI modellari** sahifasida turadi. Yordamçi faqat şu yerda faol bólgan modeldan foydalanadi.

**Boşqaruv** bólimini, keyin **AI modellari** sahifasini oçing. Uni faqat taşkilot egalari va administratorlar oça oladi. Boşqalarda **Sahifa topilmadi** deb çiqadi.

## Model qóşiş

1. **Model qóşiş** ostidagi **Model provayderi** maydonida birini tanlang: OpenAI, Anthropic, Google Gemini, Azure OpenAI, Amazon Bedrock, **Internetda işlaydigan boşqa provayder** yoki **Kompaniyangiz tarmoǵidagi model**. Buni keyin ózgartirib bólmaydi.
2. **Xodimlarga kórinadigan nom** va **Modelning provayderdagi nomi** maydonlarini tóldiring. OpenAI, Anthropic va Google Gemini uçun **Manzil** maydonini bóş qoldiring. Qolganlari uçun manzil kerak.
3. Çegaralarni kiriting: **Sórovning eng katta hajmi, tokenlarda** va **Javobning eng katta hajmi, tokenlarda**.
4. Model nimalarni qila oladi, unga qanday ma’lumot yuborsa bóladi va u nima uçun işlatiladi — şularni belgilang. Yordamçilar uçun kamida **Içki** va **Mulohaza yuritiş** kerak. Vositalardan foydalanadigan yordamçiga **Vositalardan foydalaniş** ham kerak. Boşida ularning heç biri belgilanmagan.
5. **Modelni qóşiş** tugmasini bosing.

Oçilgan sahifada model kalitini **Kalit** ostida, narxlarini esa **Narxi** ostida saqlang, keyin **Modelni sinaş** tugmasini bosing. Sinovdan oldin autentifikator ilovangizdagi yangi kod sóraladi: [Ikki bosqiçli kiriş](mfa.md) sahifasiga qarang. Kalitlar va manzillar haqida [Óz modellaringizdan foydalaniş](your-own-models.md) sahifasida yozilgan.

Sinovda modelga bitta qisqa, har doim bir xil sórov yuboriladi, unda kompaniyangizning heç qanday ma’lumoti bólmaydi. Sinov faqat ulaniş işlaşini kórsatadi, javoblar yaxşi yoki yomonligini emas. Provayder sinov uçun ham haq olişi mumkin.

| Holat | Bu nima degani |
|---|---|
| **Hali sinalmagan** | Model yangi yoki uning kaliti, manzili yoki provayderdagi nomi ózgargan |
| **Sinovdan ótmoqda** | Sinov tugamagan. Sinovdan ótmagunça modeldan foydalanib bólmaydi, avval faol bólgan bólsa ham |
| **Sinovdan ótmadi** | Undan foydalanib bólmaydi. Kalit, manzil va model nomini tekşiring, keyin qayta sinang |
| **Faol** | Sinovdan ótgan |
| **Óçirilgan** | Kimdir uni óçirib qóygan. Yangi sinovdan ótsa, yana yoqiladi |

Faol modelga hali biror narsa yetişmasa, uning sahifasida **Quyidagilar hal qilinmaguniça yordamçilar bu modeldan foydalana olmaydi:** ostida róyxat çiqadi.

## Har bir modelga qanday ma’lumot yuborilişi mumkin

Siz belgilagan maxfiylik darajalaridan taşqari quyidagi qoidalar ham amal qiladi:

| Ma’lumot | Taşqi provayder | Óz tarmoǵingizdagi model |
|---|---|---|
| Oçiq | Ruxsat etiladi | Ruxsat etiladi |
| Içki | **Hudud** kórsatilişi kerak | Ruxsat etiladi |
| Maxfiy | **Hudud** kórsatilişi, **Provayder şartlari qayd etilgan** tanlanişi va ular qayerda turgani yozilişi kerak | **Provayder şartlari kórib çiqilmagan** tanlangan bólsa, rad etiladi |
| Qat’iy maxfiy | Rad etiladi | Faqat **Bu model óz serverlarimizda işlaydi** deb belgilangan bólsa |

Ensemus kiritgan ma’lumotingizga işonadi, tóǵri yoki notóǵriligini tekşirmaydi. [Maxfiylik darajalari va qaysi ma’lumotlar taşqariga çiqadi](data-classes-and-egress.md) sahifasiga qarang.

## Model qanday tanlanadi

Yordamçini har işga tuşirganda modelni ózingiz tanlamaysiz. Yordamçi modelga birinçi marta murojaat qilişidan oldin Ensemus şunday qiladi:

1. Hisobingizda bunga ruxsat borligini va şu oy byudjeti yetişini tekşiradi.
2. Faol modellar içidan yordamçiga kerak işlarning hammasini qila oladiganlarini ajratadi.
3. Ularni nomi bóyiça tartiblaydi. Yordamçining **Model sifati** sozlamasi **Tejamkor** bólsa, eng arzoni birinçi turadi.
4. Narxlari kiritilgan va şu iş uçun şunday ma’lumotni olişiga ruxsat berilgan birinçi modelni işlatadi.

**Muvozanatli** va **Yuqori** sozlamalari hozirça bu tartibni ózgartirmaydi.

Yordamçi birinçi javobni bergan model bilan işini oxirigaça davom ettiradi. Óşa model óçirilsa yoki sozlamalari ózgarsa, yordamçi işi tóxtaydi, boşqa modelga ótmaydi.

**Bu model işlamay qolsa, quyidagilardan foydalanilsin (tanlanmasa, almaştirilmaydi)** ostida boşqa modellarni belgilab qóyişingiz mumkin. [Avtomatlaştiriş studiyasi](agent-studio.md) bólimida yaratilgan yordamçilar hozirça bu róyxatdan foydalanmaydi. Undan faqat tavsif fayli (manifest) orqali e’lon qilingan yordamçi foydalanadi: şu faylda bunga ruxsat berilgan bólsa va faqat birinçi javobgaça.

## Bilimlar bazasi uçun modellar

Kompaniyangiz hujjatlari bilan işlaş uçun yuqoridagi sinovning ózi yetmaydi. Model sahifasidagi **Model imkoniyatini sinovdan ótkaziş** orqali **Ma’no bóyiça qidiruvga tayyorlaş**, **Qidiruv natijalarini saralaş** yoki **Hujjatlarga asoslangan javoblar** imkoniyatini sinang. Bu sinov tugamagunça yoki model undan ótmasa, modeldan foydalanib bólmaydi.

Keyin **Bilimlar bazasi uçun AI ruxsatlari** sahifasini oçing va **Çegaralangan ruxsat beriş** şaklini tóldiring. Unda model nima qila olişi, qaysi ma’lumotdan foydalanişi, çegaralari va ruxsat qaçongaça amal qilişi belgilanadi. **Ruxsatni bekor qiliş** tugmasi ruxsatni muddatidan oldin tugatadi.

Hozirça ruxsatning ikki turi kerak bóladi:

- **Hujjatlarni qidiruvga tayyorlaş** hujjatlarni ma’no bóyiça qidiruvga tayyorlaydi. [Hujjatlar qidiruvga qanday tayyorlanadi](embeddings.md) sahifasiga qarang. **Hujjatlardan parça topiş** esa hozirça faqat sózlarni qidiradi.
- **Savolga javob beriş** xodimlarga **Bilimlar bazasi** sahifasida savol beriş imkonini beradi. **Taşkilot** bandini tanlang, **Hujjatlarga asoslangan javoblar** bandini va şu iş uçun sinovdan ótgan modelni belgilang. [Bilimlar bazasi va manbali javoblar](knowledge-and-citations.md) sahifasiga qarang.

Javoblar uçun **Ruxsat etilgan eng yuqori maxfiylik darajasi** maydonida model eng kópi bilan qançalik maxfiy savol va hujjatlarni olişi mumkinligini tanlang. Har bir savolga ruxsatda belgilangan çegaragaça sarflanişi mumkin. **Bitta sórovning eng katta hajmi, tokenlarda** kiçik bólsa, uzun parçalar siǵmaydi va savol **Bajarilmadi** holatida, **Buning uçun ajratilgan byudjet tugadi.** xabari bilan tugaydi. Bir neçta modelga ruxsat berilgan bólsa, savol berayotgan xodim bittasini tanlaydi.

## Modelni óçirib qóyiş

Model sahifasida **Modelni óçiriş** qismiga óting, **Óçirib qóyiş** tugmasini bosing va tasdiqlang. Şu modelda işlayotgan yordamçilar keyingi qadamda tóxtaydi. Yordamçilarning ózini tóxtatiş haqida [Yordamçilarni tóxtatiş](stopping-agents.md) sahifasida yozilgan.

## Amal bajarilmasa

- **“Bu AI modelining narxlari kiritilmagan, şuning uçun xarajatini hisoblab bólmaydi. Avval AI modellari sozlamalarida narxlarni kiriting.”** **Narxi** qismini tóldiring.
- **“Xarajat çegarasi hali belgilanmagan, şuning uçun yordamçilar iş boşlay olmaydi. Administrator uni byudjet sozlamalarida belgilaşi mumkin.”** [Foydalaniş va byudjetlar](usage-and-budgets.md) sahifasiga qarang.
- **“Bu sizning tarifingizga kirmaydi.”** Sabab hisobingizda: tarifingiz yóq, kredit yetmaydi yoki Ensemus’ni boşqaradigan mutaxassis AI modellaridan foydalanişni yoqmagan. [Tariflar va AI kreditlari](plans-and-credits.md) sahifasiga qarang.
- **“Ma’lumotlarni tekşirib, qayta urinib kóring.”** Biror maydon tóldirilmagan, provayderga mos kelmaydi yoki bu nom band.
