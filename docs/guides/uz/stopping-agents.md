---
title: Agentlarni tóxtatiş
---

# Agentlarni tóxtatiş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Siz bitta işga tuşirişni, yordamçining naşr qilingan bitta versiyasini yoki kompaniyangizdagi barça yordamçilarni tóxtata olasiz. Tóxtatiş bundan keyingi işning oldini oladi. U bajarib bólingan işni bekor qilmaydi va yuborib bólingan narsani qaytarib olmaydi.

## Qaysi tóxtatişdan foydalaniş kerak

| Nimani tóxtatmoqçisiz | Qayerda | Kim qila oladi |
|---|---|---|
| Bitta işga tuşirişni | **Yordamçilar** bólimidagi işga tuşiriş sahifasi yoki işdagi **Assistant activity** (yordamçi faoliyati) | Uni boşlagan odam. Taşkilot egalari va administratorlari ham, işni kóra olsa, buni iş sahifasidan qila oladi |
| Jarayonning keyingi qadamlarini | Jarayon ijrosining sahifasi | Uning işi uçun mas’ul odam yoki uni kóra oladigan taşkilot egasi yoxud administratori |
| Yordamçining bitta versiyasini | **AI safety controls** (AI xavfsizligini boşqariş) | Taşkilot egalari va administratorlari |
| Kompaniyadagi barça yordamçilarni | **AI safety controls** | Taşkilot egalari va administratorlari |

## Bitta işga tuşirişni tóxtatiş

**Yordamçilar** bólimida işga tuşiriş yonidagi **Review and stop** (kórib çiqiş va tóxtatiş) havolasini tanlang. **Stop it** (uni tóxtatiş) ostida **Stop this assistant** (bu yordamçini tóxtatiş) bólimini oçing, katakçani belgilang va **Ask it to stop** (tóxtaşini sóraş) tugmasini bosing. Bu róyxatda faqat ózingiz boşlagan işga tuşirişlar kórinadi.

Iş sahifasidan esa **Assistant activity** bólimini oçing va **Stop this run** (bu işga tuşirişni tóxtatiş) tugmasini bosing. U tasdiqlaşni sóramaydi. Keyinroq davom ettirmoqçi bólsangiz, óşa yerda **Pause** (tóxtatib turiş) ham bor.

Sahifa avval tóxtatiş sóralgani yoki qayd etilganini aytadi. Işga tuşiriş faqat holati **Stopped** (tóxtatilgan) bólganda tugagan hisoblanadi. Tóxtatiş yetib borgunça u tugab bólgan bólsa, tugagan holiça qoladi.

Tóxtatilgan işga tuşirişni davom ettirib bólmaydi. Qayta urinib kóriş uçun yangisini boşlang. [Agentlar va işga tuşirişlar](agents-and-runs.md) sahifasiga qarang.

## Jarayonni tóxtatiş

**Işlar** bólimini, keyin **Jarayonlar ijrosi** sahifasini oçing va kerakli ijroni tanlang. **Stop further steps** (keyingi qadamlarni tóxtatiş) ostida katakçani belgilang va **Request stop** (tóxtatişni sóraş) tugmasini bosing. Yangi qadam boşlanmaydi, jarayon işga tuşirgan yordamçidan ham tóxtaş sóraladi. Boşqa tizimga yuborib bólingan amal qaytarib olinmaydi, şuning uçun bajarilayotgan işlarni ózingiz tekşiring. [Tayyor iş jarayonlari va tóplamlar](workflows-and-packs.md) sahifasiga qarang.

## Bitta yordamçini yoki hammasini tóxtatiş

**Boşqaruv** bólimini, keyin **AI safety controls** sahifasini oçing. Sahifaning nomi **Safety** (xavfsizlik).

1. Hammasini tóxtatiş uçun **Stop every agent** (barça agentlarni tóxtatiş) bólimini oçing. Bittasini tóxtatiş uçun **Stop one agent version** (agentning bitta versiyasini tóxtatiş) bólimini oçing va **Agent version** (agent versiyasi) maydonida versiyani tanlang.
2. **Why** (nima uçun) ostida sababni tanlang.
3. Tasdiqlaş uçun katakçani belgilang, keyin **Stop every agent** yoki **Stop this version** (bu versiyani tóxtatiş) tugmasini bosing.

Tóxtatiş **Stops in force** (amaldagi tóxtatişlar) ostida paydo bóladi va kimdir uni bekor qilmaguniça turadi. Uni kim va nima uçun qóygani audit jurnaliga yoziladi.

Bitta versiyani tóxtatsangiz, yordamçining boşqa versiyalari işlayveradi.

Barça agentlar tóxtatilgan paytda:

- Bajarilayotgan işga tuşirişlar **Stopped** holati bilan tugaydi. Yangisini sóraş hali ham mumkin, lekin u ham heç narsa qilmasdan xuddi şunday tugaydi.
- Yordamçi taklif qilgan amal yuborilmaydi, uni kimdir tasdiqlagan bólsa ham.
- Yordamçi naşr qilinişidan oldin ótişi kerak bólgan tekşiruvlar ótkazilmaydi.
- Kompaniyangiz bilimlari ustidagi AI işlari va uçraşuvlarning AI tuzadigan yangi xulosalari rad etiladi.
- Odamlarning óz işi davom etadi.

## U qançalik tez kuçga kiradi

Tóxtatiş modelga har bir murojaatdan va har bir amaldan oldin tekşiriladi, u modelga ketayotgan murojaatni ham uzib qóyadi. Tizim band bólsa, bu uzoqroq çózilişi mumkin. Tóxtatib turilgan yoki tasdiq kutayotgan işga tuşiriş buni taxminan yarim daqiqada sezişi mumkin.

Ensemus tóxtatiş amalda yoki yóqligini óqiy olmasa, yordamçini tóxtatilgan deb hisoblaydi. Uzib qóyilgan murojaat uçun provayder baribir haq olişi mumkin.

## Tóxtatişni bekor qiliş

Kompaniyangiz qóygan tóxtatişni istalgan taşkilot egasi yoki administratori bekor qila oladi. **Stops in force** ostida **Lift this stop** (bu tóxtatişni bekor qiliş) bólimini oçing va tasdiqlang. Tóxtatiş tugatgan işga tuşirişlar tugaganiça qoladi, şuning uçun hali kerak bólganlarini yangidan boşlang.

Ikki xil tóxtatişni siz bekor qila olmaysiz:

- **Set by whoever runs Ensemus for your company. Only they can lift it.** (Buni kompaniyangiz uçun Ensemus’ni yurituvçi odam qóygan. Uni faqat óşa odam bekor qila oladi.) U órnatmadagi barça yordamçilarni yoki bitta model provayderidan foydalanadigan barça yordamçilarni tóxtata oladi.
- Sababi **TENANT_STANDING** (hisob holati) yoki **TENANT_OFFBOARDING** (hisobni yopiş) bólgan tóxtatiş. Birinçisi hisobingiz faqat óqiş holatida yoki tóxtatib qóyilganini, ikkinçisi u yopilayotganini bildiradi. Sahifada **Lift this stop** kórinişi mumkin, lekin bekor qiliş muvaffaqiyatsiz tugaydi. Avval hisob masalasini hal qiling.

## Yordamçilarni tóxtatadigan boşqa narsalar

- Model óçirib qóyilsa, undan foydalanayotgan işga tuşirişlar keyingi qadamida tóxtaydi. [Model provayderlari va yónaltiriş](model-providers.md) sahifasiga qarang.
- Işda **Stop this work** (bu işni tóxtatiş) tanlansa, undagi işga tuşiriş ham tugaydi. Işning ózi butunlay tóxtatiladi. [Işlar (Work Units)](work-units.md) sahifasiga qarang.
- Işga tuşirişni boşlagan odam taşkilotga kiriş huquqini yóqotsa, işga tuşiriş tóxtaydi.

## Nimani kórişingiz mumkin

- **"This assistant has already finished, so it can no longer be paused or stopped."** (Bu yordamçi işini tugatib bólgan, şuning uçun uni endi tóxtatib turiş ham, tóxtatiş ham mumkin emas.) Tóxtatadigan narsa qolmagan.
- **"Assistants were switched off here by someone responsible for them."** (Bu yerda yordamçilarni ular uçun mas’ul odam óçirib qóygan.) yoki **"Agents were stopped on this deployment."** (Bu órnatmada agentlar tóxtatilgan.) Bu işga tuşirişni tóxtatiş tugatgan. Taşkilot egasi yoki administratori **AI safety controls** sahifasini kórib çiqişi mumkin.
- **"Assistants are paused right now, so the checks stopped. Run them again once assistants are back on."** (Yordamçilar hozir tóxtatib turilgan, şuning uçun tekşiruvlar tóxtadi. Yordamçilar yana yoqilgaç, ularni qayta ótkazing.) Tekşiruvlarni ótkazganingizda tóxtatiş amalda edi.
- **Only owners and administrators can see and change emergency stops.** (Favqulodda tóxtatişlarni faqat taşkilot egalari va administratorlari kóra oladi va ózgartira oladi.) Ózingiz boşlagan işga tuşirişni baribir tóxtata olasiz.
