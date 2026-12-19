---
title: Óz modellaringizdan foydalaniş
---

# Óz modellaringizdan foydalaniş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Ensemus’ni kompaniyangiz allaqaçon haq tólayotgan modelga yoki óz tarmoǵida yuritayotgan modelga ulaşingiz mumkin. Buni taşkilot egalari va administratorlari **Boşqaruv** bólimida, keyin **Models** (modellar) sahifasida qiladi. Model qóşişdan uni sinaşgaça bólgan qadamlar [Model provayderlari va yónaltiriş](model-providers.md) sahifasida berilgan.

## Model ulaşning ikki yóli

| | Provayderdagi hisobingiz | Óz tarmoǵingizdagi model |
|---|---|---|
| **Nimani tanlaysiz** | OpenAI, Anthropic, Google Gemini, Azure OpenAI, Amazon Bedrock yoki **Another provider, on a public address** (oçiq manzildagi boşqa provayder) | **A model on your own network** (óz tarmoǵingizdagi model) |
| **Kalit** | Har doim kerak | Faqat modelingiz sórasa |
| **Matningiz qayerga boradi** | Óşa provayderga | Siz kórsatgan manzilga |
| **Çeklangan ma’lumot** | Rad etiladi | Mumkin, agar modelni **We run this model ourselves** (bu modelni ózimiz yuritamiz) deb belgilab, **Restricted** (çeklangan) katakçasini ham belgilasangiz |

**Another provider** va **A model on your own network** OpenAI bilan bir xil sórov formatida işlaşi kerak. Ulaniş sinovi sizniki şunday ekan-emasligini kórsatadi.

## Avval nima yoqilgan bólişi kerak

Ba’zi sozlamalar Ensemus’ni yurituvçi odamning qólida, siz ularni sahifada ózgartira olmaysiz:

- **Taşqi provayderlar kalitlarini saqlaş.** U yoqmaguniça bu óçirilgan holda turadi. Ungaça sahifada **You cannot save a key for this model yet** (bu model uçun hozirça kalit saqlay olmaysiz) deb yoziladi va kalit maydoni kórinmaydi. Kalitsiz modelni sinab ham, işlatib ham bólmaydi.
- **Içki manzilingiz.** Óz tarmoǵingizdagi modelni faqat u ruxsat bergan manzilda qóşiş mumkin.
- **Taşqariga yól.** Ensemus provayderga yeta olişi kerak. Yól yóqligi sahifaga ma’lum bólsa, u buni aytadi.

## Kalitni saqlaş

1. **Approved models** (tasdiqlangan modellar) róyxatidan modelni oçing.
2. **Key** (kalit) ostiga kalitni qóying va **Save key** (kalitni saqlaş) tugmasini bosing.
3. **Test this model** (bu modelni sinaş) tugmasini bosing. Autentifikator ilovangizdan yaqinda olingan kod kerak bóladi.

Kalit saqlaganingizda şifrlanadi. Sahifa uni boşqa kórsatmaydi, faqat kalit saqlanganini bildiradi. Ensemus undan faqat şu modelga şu manzilda murojaat qiliş uçun foydalanadi. Ensemus uçun alohida yaratilgan kalitdan foydalaning, şunda boşqa heç narsani buzmasdan uni provayderda bekor qila olasiz.

Kalitni almaştiriş uçun yangisini saqlang. Model yangi sinovdan ótmaguniça undan yana foydalanib bólmaydi.

## Biror narsani ózgartirsangiz nima bóladi

| Siz ózgartirasiz | Nima bóladi |
|---|---|
| Manzilni | Saqlangan kalit olib taşlanadi. Uni qayta qóşing va qayta sinang |
| Kalitni yoki model nomini | Model **Not tested yet** (hali sinalmagan) holatiga qaytadi |
| U nima qila olişini, hududini, çegaralarini yoki unga nima yuborilişi yoxud u nima uçun işlatilişi mumkinligini | U faol qoladi, lekin undan foydalanayotgan işga tuşirişlar tóxtaydi. Uning bilimlar bóyiça sinovlari endi hisobga olinmaydi |
| Narxlarni | Yangi murojaatlarda yangi narxlar işlatiladi |
| Faqat odamlar kóradigan nomni | Boşqa heç narsa ózgarmaydi |

## Kim tólaydi

Provayderingiz modellari uçun hisobni tóǵridan-tóǵri kompaniyangizga, siz uçun amaldagi narxlar bóyiça yozadi. Ensemus bu hisobni kórmaydi.

Narxlarni **What it costs** (u qança turadi) ostida **Dollars per million input tokens** (bir million kiruvçi token uçun dollar) va **Dollars per million output tokens** (bir million çiquvçi token uçun dollar) maydonlariga kiriting. Ensemus ular asosida sarfni taxminan hisoblaydi va byudjetingizni qóllaydi. Narxlarsiz yordamçilar modeldan foydalana olmaydi. Provayderingiz narxlarini ózgartirsa, ularni bu yerda ózingiz yangilang.

**Óz modelingiz tarif órnini bosmaydi.** Kompaniyangiz Ensemus’ni ózi yuritmasa, yordamçilarga amaldagi tarif kerak. Usiz ular AI modelidan, hatto óz modelingizdan ham, foydalana olmaydi. Kreditli tarifda óz kalitingiz bilan işlasangiz ham, har bir murojaatdan oldin bir miqdor boş kredit ajratib qóyiladi. [Tariflar va AI kreditlari](plans-and-credits.md) va [Foydalaniş va byudjetlar](usage-and-budgets.md) sahifalariga qarang.

## Bu nimani qilmaydi

- Bulutdagi Ensemus xizmatida óz modelingizdan foydalaniş ma’lumotlaringizni Ensemus’dan yaşirmaydi. Işlaringiz, fayllaringiz va xabarlaringiz baribir óşa yerda saqlanadi, yuboriladigan narsani ham baribir Ensemus tayyorlaydi.
- Óz kalitingiz matningizni provayderdan yaşirmaydi. Modelga yuborilgan narsani provayder oladi va u bilan ózaro kelişuvingizga muvofiq işlaydi.
- Ensemus óz tarmoǵingizdagi modelni joylaştirmaydi, yangilamaydi va kuzatib turmaydi.

## Rad etganda

- **"That address cannot be used for a model here. Use an address that whoever runs Ensemus for you has allowed."** (Bu manzildan bu yerda model uçun foydalanib bólmaydi. Ensemus’ni siz uçun yurituvçi odam ruxsat bergan manzildan foydalaning.) Nomi kórsatilgan provayder uçun uning óz manzilidan foydalaning. Boşqa provayder manzili oçiq bólişi va https bilan boşlanişi kerak. Óz tarmoǵingiz uçun manzilga ruxsat berilişini sórang. Kalitni heç qaçon manzilga yozmang.
- **"Your own keys for hosted AI models cannot be used here yet. Whoever runs Ensemus for you can turn this on."** (Taşqi AI modellari uçun óz kalitlaringizdan bu yerda hozirça foydalanib bólmaydi. Buni Ensemus’ni siz uçun yurituvçi odam yoqa oladi.) Undan sórang. Heç narsa saqlanmadi.
