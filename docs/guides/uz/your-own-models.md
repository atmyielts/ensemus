---
title: Óz modellaringizdan foydalaniş
---

# Óz modellaringizdan foydalaniş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Ensemus’ni kompaniyangiz allaqaçon pul tólayotgan AI modeliga yoki óz tarmoǵida yuritayotgan modelga ulaşingiz mumkin. Buni taşkilot egalari va administratorlari **Boşqaruv** bólimida, **AI modellari** sahifasida qiladi. Model qóşişdan uni sinaşgaça bólgan qadamlar [Model provayderlari va yónaltiriş](model-providers.md) sahifasida yozilgan.

## Model ulaşning ikki yóli

| | Provayderdagi hisobingiz | Óz tarmoǵingizdagi model |
|---|---|---|
| **Nimani tanlaysiz** | OpenAI, Anthropic, Google Gemini, Azure OpenAI, Amazon Bedrock yoki **Internetda işlaydigan boşqa provayder** | **Kompaniyangiz tarmoǵidagi model** |
| **Kalit** | Har doim kerak | Faqat modelingiz sórasa |
| **Matningiz qayerga boradi** | Óşa provayderga | Siz kórsatgan manzilga |
| **Qat’iy maxfiy ma’lumot** | Rad etiladi | Mumkin, agar **Bu model óz serverlarimizda işlaydi** va **Qat’iy maxfiy** katakçalarini belgilasangiz |

**Internetda işlaydigan boşqa provayder** va **Kompaniyangiz tarmoǵidagi model** OpenAI bilan bir xil sórov formatida işlaşi kerak. Ulaniş sinovi sizning modelingiz mos kelişini kórsatadi.

## Avval nimalar yoqilgan bólişi kerak

Ba’zi sozlamalar Ensemus’ni boşqaradigan mutaxassis qólida, ularni sahifada ózingiz ózgartira olmaysiz:

- **Taşqi provayderlar kalitlarini saqlaş.** Mutaxassis yoqmaguniça bu imkoniyat óçiq turadi. Ungaça sahifada **Bu model uçun hozirça kalit saqlab bólmaydi** deb yoziladi va kalit maydoni kórinmaydi. Kalitsiz modelni sinab ham, işlatib ham bólmaydi.
- **Içki manzilingiz.** Óz tarmoǵingizdagi modelni faqat mutaxassis ruxsat bergan manzil bilan qóşiş mumkin.
- **Taşqariga yól.** Ensemus provayderga ulana olişi kerak. Yól yóqligi ma’lum bólsa, bu sahifada yoziladi.

## Kalitni saqlaş

1. **Tasdiqlangan modellar** róyxatidan modelni oçing.
2. **Kalit** maydoniga kalitni qóying va **Kalitni saqlaş** tugmasini bosing.
3. **Modelni sinaş** tugmasini bosing. Autentifikator ilovangizdan yaqinda olingan kod kerak bóladi.

Kalit saqlanganda şifrlanadi. Sahifada u boşqa kórsatilmaydi, faqat kalit borligi yoziladi. Ensemus undan faqat şu manzildagi şu modelga murojaat qiliş uçun foydalanadi. Ensemus uçun alohida kalit yarating, şunda uni provayderda bekor qilsangiz, boşqa heç narsa buzilmaydi.

Kalitni almaştiriş uçun yangisini saqlang. Model yangi sinovdan ótmaguniça undan foydalanib bólmaydi.

## Biror narsani ózgartirsangiz, nima bóladi

| Nimani ózgartirasiz | Nima bóladi |
|---|---|
| Manzilni | Saqlangan kalit olib taşlanadi. Uni qayta qóşing va modelni qayta sinang |
| Kalitni yoki model nomini | Model **Hali sinalmagan** holatiga qaytadi |
| Modelning imkoniyatlari, hududi, çegaralarini yoki unga nimalar yuborilişi va u nima uçun işlatilişi mumkinligini | Model faol qoladi, lekin undan foydalanayotgan işga tuşirişlar tóxtaydi. Bilimlar bazasi bóyiça sinovlari endi hisobga olinmaydi |
| Narxlarni | Yangi murojaatlar yangi narxda hisoblanadi |
| Faqat xodimlarga kórinadigan nomni | Boşqa heç narsa ózgarmaydi |

## Kim tólaydi

Provayderingiz óz modellari uçun hisobni tóǵridan-tóǵri kompaniyangizga, siz bilan kelişilgan narxlarda yuboradi. Ensemus bu hisobni kórmaydi.

Narxlarni **Narxi** ostidagi **Sórovdagi 1 million token narxi, $ (masalan, 2.50)** va **Javobdagi 1 million token narxi, $ (masalan, 10.00)** maydonlariga kiriting. Ensemus ular asosida xarajatni taxminan hisoblaydi va byudjetingizga amal qiladi. Narxlar kiritilmasa, yordamçilar modeldan foydalana olmaydi. Provayderingiz narxlarini ózgartirsa, ularni bu yerda ózingiz yangilang.

**Óz modelingiz tarif órnini bosmaydi.** Kompaniyangiz Ensemus’ni ózi yuritmasa, yordamçilar işlaşi uçun amaldagi tarif kerak. Usiz ular AI modelidan, hatto óz modelingizdan ham foydalana olmaydi. Kreditli tarifda óz kalitingiz bilan işlasangiz ham, har bir murojaatdan oldin bir miqdor boş kredit band qilinadi. [Tariflar va AI kreditlari](plans-and-credits.md) va [Foydalaniş va byudjetlar](usage-and-budgets.md) sahifalariga qarang.

## Bu nimani qilmaydi

- Bulutdagi Ensemus xizmatida óz modelingizdan foydalaniş ma’lumotlaringizni Ensemus’dan yaşirmaydi. Vazifalaringiz, fayllaringiz va xabarlaringiz baribir óşa yerda saqlanadi, modelga yuboriladigan matnni ham Ensemus tayyorlaydi.
- Óz kalitingiz matningizni provayderdan yaşirmaydi. Modelga yuborilgan narsani provayder oladi va u bilan ózaro şartnomangizga muvofiq işlaydi.
- Ensemus óz tarmoǵingizdagi modelni joylaştirmaydi, yangilamaydi va nazorat qilmaydi.

## Rad etilganda

- **“Bu manzilni AI modeli uçun işlatib bólmaydi. Ensemus’ni boşqaradigan mutaxassis ruxsat bergan manzilni kiriting.”** Nomi róyxatda bor provayder uçun uning óz manzilini kiriting. Boşqa provayder manzili internetda oçiq bólişi va https bilan boşlanişi kerak. Óz tarmoǵingizdagi manzilga ruxsat berilişini sórang. Kalitni heç qaçon manzilga yozmang.
- **“Bulutdagi AI modellarini hozirça óz kalitingiz bilan ulab bólmaydi. Bu imkoniyatni Ensemus’ni boşqaradigan mutaxassis yoqişi mumkin.”** Óşa mutaxassisga murojaat qiling. Heç narsa saqlanmadi.
