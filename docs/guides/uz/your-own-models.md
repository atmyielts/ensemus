---
title: Óz modellaringizdan foydalaniş
---

# Óz modellaringizdan foydalaniş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Ensemus’ni kompaniyangiz allaqaçon pul tólayotgan AI modeliga yoki óz tarmoǵida yuritayotgan modelga ulaşingiz mumkin. Buni taşkilot egalari va administratorlar **Boşqaruv** bólimida, **AI modellari** sahifasida qiladi. Modelni qanday qóşiş va sinaş [AI modellarini qóşiş va tanlaş](model-providers.md) sahifasida yozilgan.

## Model ulaşning ikki yóli

| | Provayderdagi hisobingiz | Óz tarmoǵingizdagi model |
|---|---|---|
| **Nimani tanlaysiz** | OpenAI, Anthropic, Google Gemini, Azure OpenAI, Amazon Bedrock yoki **Internetda işlaydigan boşqa provayder** | **Kompaniyangiz tarmoǵidagi model** |
| **Kalit** | Har doim kerak | Modelingiz sórasagina |
| **Matningiz qayerga boradi** | Óşa provayderga | Siz kórsatgan manzilga |
| **Qat’iy maxfiy ma’lumot** | Rad etiladi | Mumkin, agar **Bu model óz serverlarimizda işlaydi** va **Qat’iy maxfiy** katakçalarini belgilasangiz |

**Internetda işlaydigan boşqa provayder** va **Kompaniyangiz tarmoǵidagi model** sórovlarni OpenAI bilan bir xil formatda qabul qilişi kerak. Modelingiz mos keladimi, buni ulaniş sinovi kórsatadi.

## Avval nimalar yoqilgan bólişi kerak

Ayrim sozlamalarni faqat Ensemus’ni boşqaradigan mutaxassis ózgartiradi, sahifada ular yóq:

- **Taşqi provayderlar kalitlarini saqlaş.** Mutaxassis yoqmagunça bu imkoniyat óçiq turadi. Ungaça sahifada **Bu model uçun hozirça kalit saqlab bólmaydi** deb yoziladi va kalit maydoni kórinmaydi. Kalitsiz modelni sinab ham, işlatib ham bólmaydi.
- **Içki manzilingiz.** Óz tarmoǵingizdagi modelni faqat mutaxassis ruxsat bergan manzil bilan qóşiş mumkin.
- **Internetga çiqiş.** Ensemus provayderga ulana olişi kerak. Ulaniş yóli yóqligi ma’lum bólsa, sahifada şunday yoziladi.

## Kalitni saqlaş

1. **Tasdiqlangan modellar** róyxatidan modelni oçing.
2. **Kalit** maydoniga kalitni qóying va **Kalitni saqlaş** tugmasini bosing.
3. **Modelni sinaş** tugmasini bosing. Autentifikator ilovangizdagi yangi kod kerak bóladi.

Kalit şifrlangan holda saqlanadi. U boşqa kórsatilmaydi, sahifada faqat kalit borligi yoziladi. Ensemus uni faqat şu manzildagi şu modelga murojaat qilganda işlatadi. Ensemus’ga alohida kalit oçing, şunda uni provayderda bekor qilsangiz, boşqa heç narsa buzilmaydi.

Kalitni almaştiriş uçun yangisini saqlang. Model yangi sinovdan ótmagunça undan foydalanib bólmaydi.

## Biror narsani ózgartirsangiz, nima bóladi

| Nimani ózgartirasiz | Nima bóladi |
|---|---|
| Manzilni | Saqlangan kalit olib taşlanadi. Uni qayta qóşing va modelni qayta sinang |
| Kalitni yoki model nomini | Model **Hali sinalmagan** holatiga qaytadi |
| Modelning imkoniyatlari, hududi yoki çegaralarini, unga nima yuboriş yoki uni nima uçun işlatiş mumkinligini | Model faol qoladi, lekin u bilan işlayotgan yordamçilar tóxtaydi. Bilimlar bazasi uçun ótgan sinovlari hisobga olinmaydi |
| Narxlarni | Yangi murojaatlar yangi narxda hisoblanadi |
| Faqat xodimlarga kórinadigan nomni | Boşqa heç narsa ózgarmaydi |

## Kim tólaydi

Provayder hisobni tóǵridan-tóǵri kompaniyangizga, siz bilan kelişgan narxlarda yuboradi. Ensemus bu hisobni kórmaydi.

Narxlarni **Narxi** ostidagi **Sórovdagi 1 million token narxi, $ (masalan, 2.50)** va **Javobdagi 1 million token narxi, $ (masalan, 10.00)** maydonlariga kiriting. Ensemus şular asosida xarajatni taxminan hisoblaydi va byudjetdan çiqmaydi. Narxlar kiritilmasa, yordamçilar modeldan foydalana olmaydi. Provayderingiz narxlarini ózgartirsa, ularni bu yerda ózingiz yangilang.

**Óz modelingiz tarif órnini bosmaydi.** Kompaniyangiz Ensemus’ni óz serverida yuritmasa, yordamçilar işlaşi uçun faol tarif kerak. Usiz ular AI modelidan, hatto óz modelingizdan ham foydalana olmaydi. Kreditli tarifda óz kalitingiz bilan işlasangiz ham, har bir murojaatdan oldin bóş kreditning bir qismi band qilib turiladi. [Tariflar va AI kreditlari](plans-and-credits.md) va [Foydalaniş va byudjetlar](usage-and-budgets.md) sahifalariga qarang.

## Bu nimalarni bermaydi

- Bulutdagi Ensemus xizmatida óz modelingizdan foydalaniş ma’lumotlaringizni Ensemus’dan yaşirmaydi. Vazifalaringiz, fayllaringiz va xabarlaringiz baribir óşa yerda saqlanadi, modelga yuboriladigan matnni ham Ensemus tayyorlaydi.
- Óz kalitingiz ham matningizni provayderdan yaşirmaydi. Modelga yuborilgan narsa provayderga boradi va u siz bilan tuzgan şartnomaga qarab iş tutadi.
- Ensemus óz tarmoǵingizdagi modelni órnatmaydi, yangilamaydi va kuzatib turmaydi.

## Amal bajarilmasa

- **“Bu manzilni AI modeli uçun işlatib bólmaydi. Ensemus’ni boşqaradigan mutaxassis ruxsat bergan manzilni kiriting.”** Provayder róyxatda nomi bilan bor bólsa, uning óz manzilini kiriting. Boşqa provayderning manzili internetda oçiq bólişi va https bilan boşlanişi kerak. Óz tarmoǵingizdagi manzilga ruxsat berilişini sórang. Kalitni heç qaçon manzilga yozmang.
- **“Bulutdagi AI modellarini hozirça óz kalitingiz bilan ulab bólmaydi. Bu imkoniyatni Ensemus’ni boşqaradigan mutaxassis yoqişi mumkin.”** Óşa mutaxassisga murojaat qiling. Heç narsa saqlanmagan.
