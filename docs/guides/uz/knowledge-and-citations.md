---
title: Bilimlar va manbali javoblar
---

# Bilimlar va manbali javoblar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Menyudagi **Bilimlar** bólimi kompaniyangizning hujjatlar kutubxonasidir. Unga hujjat qóşişingiz, uni kim óqişini tanlaşingiz va ózingiz izlayotgan sózlar uçragan aniq parçani topişingiz mumkin. Ega yoki administrator buning uçun AI modeliga ruxsat bergan bólsa, savol berib, şu hujjatlar asosida yozilgan javobni ham olişingiz mumkin.

## Hujjat qóşiş

Istalgan a’zo, administrator yoki ega hujjat qóşa oladi. **Bilimlar** bólimini oçing va **Add a source** (manba qóşiş) tugmasini bosing.

1. **Document** (hujjat) ostida faylni tanlang.
2. **Source name** (manba nomi) maydonini tóldiring.
3. **Who can see this** (buni kim kóra oladi) ostida hujjat qançalik maxfiy ekanini tanlang. Boşida eng maxfiy daraja — **Restricted** (çeklangan) tanlangan bóladi.
4. **Share with** (kim bilan ulaşiş) ostida uni kim óqişi mumkinligini tanlang. Ózingiz qóşgan hujjatni har doim óqiy olasiz.
5. **Add source** (manbani qóşiş) tugmasini bosing.

| Daraja | Kim bilan ulaşa olasiz |
|---|---|
| **Restricted** | Nomi kórsatilgan odamlar |
| **Confidential** (maxfiy) | Nomi kórsatilgan odamlar va jamoalar |
| **Internal** (içki) yoki **Public** (ommaviy) | Nomi kórsatilgan odamlar, jamoalar yoki **Everyone in this organization** (şu taşkilotdagi hamma) |

Bu yerdagi **Public** darajasi taşkilotingizdan taşqarida heç narsani e’lon qilmaydi.

PDF, Word, PowerPoint, Excel, oddiy matn, Markdown, CSV, HTML va JSON fayllarini qóşişingiz mumkin, har biri kópi bilan 25 MB. Eski formatdagi Word, PowerPoint va Excel fayllarini avval hozirgi formatda saqlang. [Hujjatlar qanday indekslanadi](embeddings.md) sahifasida har bir fayldan nima óqilişi va fayl nima uçun rad etilişi mumkinligi aytilgan.

Fayllar ulangan hisobdan ham kelişi mumkin. [Google Workspace](google-workspace.md) va [Microsoft 365](microsoft-365.md) sahifalariga qarang.

## Hujjatni boşqariş

Hujjatning holatini kóriş va **Download source file** (manba faylini yuklab oliş) tugmasini bosiş uçun uni tanlang. Uni qóşgan odam, egalar va administratorlar yana quyidagilarni qila oladi:

- **Source access** (manbaga kiriş huquqi) ostida odam yoki jamoa uçun **Add access** (kiriş huquqi qóşiş) yoki **Remove access for** (kiriş huquqini olib taşlaş) tugmasini bosiş.
- **Make this source more private** (bu manbani maxfiyroq qiliş) amalini tanlaş. Keyin uning maxfiyligini qaytadan pasaytirib bólmaydi.
- Hujjatni óqiy olsa, **Source versions** (manba versiyalari) ostida uning yangiroq nusxasini yuklaş. Yangisi óqib bólinmaguniça odamlar avvalgi versiyadan qidiraveradi. Keyingi nusxani faqat oxirgisi óqib bólingaç yuklaş mumkin.
- Uni olib taşlaş. [Manbaga kiriş huquqini olib taşlaş](removing-access.md) sahifasiga qarang.

**Rad etilgan fayl ham, hatto virus tekşiruvi xavfli deb topgan fayl ham saqlanib turadi.** Xavfli faylni heç kim qidira olmaydi va yuklab ola olmaydi, uning sahifasida **Download source file** tugmasi ham bólmaydi. Toza nusxasini yuklang yoki manbani olib taşlang. **Malware check** (zararli dastur tekşiruvi) qatorida **The check did not finish** (tekşiruv tugamadi) deb yozilgan bólsa, faylni hali ham yuklab oliş mumkin, şuning uçun u bilan ehtiyot bóling.

Ulangan hisobdan kelgan faylni kim óqiy olişini bu yerda emas, óşa xizmatning ózida ózgartirasiz.

Egalar va administratorlar har bir hujjat mavjudligini kóradi. Ular bilan ulaşilmagan hujjat **Source with limited access** (kiriş huquqi çeklangan manba) deb kórinadi va ular uni óqiy olmaydi.

## Parçani topiş

**Find a passage** (parçani topiş) sahifasini oçing, **Words to look for** (qidiriladigan sózlar) maydoniga yozing va **Find passages** (parçalarni topiş) tugmasini bosing. Siz kópi bilan 10 ta parça olasiz, har birida hujjatiga havola bóladi.

- Hamma sózlaringiz bitta parçada bólişi kerak, şuning uçun kamroq sóz yozsangiz, kóproq natija çiqadi.
- U inglizça sózlarning qóşimçalarini biladi, masalan "invoice" va "invoices". Boşqa tillarda sózni hujjatda qanday yozilgan bólsa, şunday yozing.
- U ózingiz óqiy oladigan hujjatlarning joriy versiyasidan qidiradi, boşqa heç qayerdan emas. Nimadir tuşirib qoldirilgan bólsa, buni aytmaydi.
- Yozganlaringiz AI modeliga yuborilmaydi.

Işlar, odamlar va mijozlar orasidan ham qidiriş uçun [Kompaniyangiz bóylab qidiruv](search.md) sahifasiga qarang.

## Savol beriş

Savol beriş uçun ega yoki administrator javoblar uçun ruxsat bergan AI modeli kerak. [Model provayderlari va yónaltiriş](model-providers.md) sahifasiga qarang. Bunday model bólmasa, sahifada **No AI model is approved to answer questions right now** (Hozir savollarga javob beriş uçun heç bir AI modeliga ruxsat berilmagan) deb yoziladi. **Find a passage** (parça topiş) baribir işlaydi.

1. **Ask a question** (savol beriş) sahifasini oçing va **Your question** (savolingiz) maydoniga savolni yozing.
2. **How private is your question?** (Savolingiz qançalik maxfiy?) ostida undagi eng maxfiy tafsilotning darajasini tanlang. Boşida **Restricted** tanlangan bóladi. Sahifada ruxsat berilgan modeli bor eng maxfiy daraja aytilgan bólsa, undan yuqori darajadagi savol saqlanmaydi va yuborilmaydi.
3. Kompaniyangiz bir neçta modelga ruxsat bergan bólsa, **Which AI model should answer?** (Qaysi AI modeli javob bersin?) ostida bittasini tanlang. Model bitta bólsa, heç narsa tanlanmaydi.
4. **Ask question** (savol beriş) tugmasini bosing. Javob oçilgan sahifada paydo bóladi va **My answers** (mening javoblarim) ostida saqlanadi.

Javob siz óqiy oladigan hujjatlar asosida yoziladi. Savolingiz va topilgan parçalar ruxsat berilgan modelga yuboriladi. **Where this answer comes from** (bu javob qayerdan olingan) ostida javobda foydalanilgan parçalarni kórasiz. Javobga tayanişdan oldin ularni óqing, çunki model xato qilişi mumkin.

Ensemus savolingizdagi asosiy sózlarning hammasi bitta parçada uçraydigan joylarni qidiradi. Hujjatdagi sózlar bilan yozilgan qisqa savol uzun savoldan kóproq narsa topadi.

| Siz kórasiz | Bu nimani bildiradi |
|---|---|
| **No supporting passages** (tasdiqlovçi parçalar yóq) | Siz óqiy oladigan hujjatlarda bu sózlar bor parça yóq, şuning uçun javob yozilmadi. Kamroq yoki boşqa sózlar bilan sórang |
| **Could not answer** (javob berib bólmadi) | Savol tóxtatildi va sahifada sababi aytiladi. Unda javoblar uçun ruxsat tilga olingan bólsa, ega yoki administratordan uni tekşirişni sórang |
| **Failed** (bajarilmadi) | Model işni tugatmadi, çegaraga yetildi yoki biror parça ruxsat yól qóygandan kóra maxfiyroq edi. Qayta sóraşdan oldin ega yoki administratorga murojaat qiling |

Savol va javoblaringizni faqat ózingiz kóra olasiz. Javobda foydalanilgan hujjatga kiriş huquqini yóqotsangiz, javob ham yóqoladi.

## Rad etganda

| Siz kórasiz | Nima qiliş kerak |
|---|---|
| That file is larger than 25 MB, so it was not added. Attach a smaller one. (Bu fayl 25 MB dan katta, şuning uçun qóşilmadi. Kiçikroǵini biriktiring.) | Faylni bólaklarga ajrating yoki kiçraytiring |
| That kind of file cannot be added to company knowledge. (Bunday turdagi faylni kompaniya bilimlariga qóşib bólmaydi.) | Uni yuqorida sanalgan turlardan birida saqlang |
| This source is too sensitive to share that widely. Choose fewer people. (Bu manba bunçalik keng ulaşiş uçun juda maxfiy. Kamroq odam tanlang.) | Nomi kórsatilgan odamlar bilan, daraja **Confidential** bólsa, jamoa bilan ham ulaşing |
| Who can see this comes from where it is stored. Change it there. (Buni kim kóra olişi u saqlanadigan joyda belgilanadi. Uni óşa yerda ózgartiring.) | Uni ulangan xizmatda ózgartiring |
| No AI model is approved to answer a question this private, so it was not saved or sent. If nothing in it is that private, choose a lower level. Otherwise, ask an owner or admin to approve a model for answers. (Bunçalik maxfiy savolga javob beriş uçun heç bir AI modeliga ruxsat berilmagan, şuning uçun u saqlanmadi va yuborilmadi. Unda bunçalik maxfiy narsa bólmasa, pastroq darajani tanlang. Aks holda ega yoki administratordan javoblar uçun modelga ruxsat berişni sórang.) | Aytilganini qiling. Savolingiz şaklda saqlanib turadi |
| Choose an AI model that is approved for a question this private, then ask again. If you see no models to choose from, reload the page first. (Şunçalik maxfiy savol uçun ruxsat berilgan AI modelini tanlang va qayta sórang. Tanlaş uçun modellar kórinmasa, avval sahifani qayta yuklang.) | Boşqa modelni tanlang yoki savolingizga mos kelsa, pastroq darajani tanlang |
| Someone else changed this first. Check the latest version and try again. (Buni sizdan oldin boşqa odam ózgartirdi. Eng sónggi versiyani tekşirib, qayta urinib kóring.) | Sahifani qayta yuklang va ózgarişingizni qaytadan kiriting |
