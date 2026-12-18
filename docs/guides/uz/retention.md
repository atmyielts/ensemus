---
title: Saqlaş muddatlari
---

# Saqlaş muddatlari

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Saqlaş qoidasi Ensemus biror narsani óçirişdan oldin uni neça kun saqlaşini belgilaydi. Qoida bólmasa, heç narsa eskirgani uçun óçirilmaydi. Ensemus kunlar sonini taklif qilmaydi, çunki buni óz tartib-qoidalaringiz belgilaydi.

**Hozir qoida faqat işlardagi fayllar va izohlarni óçiradi.** Boşqa turdagi ma’lumotlar uçun ham qoida saqlaşingiz mumkin, lekin ular hozirça heç narsaga ta’sir qilmaydi.

Qoidalarni egalar va administratorlar kóra oladi va belgilay oladi. A’zolar buni qila olmaydi.

## Qoida belgilaş

**Oldindan kóriş ham, tasdiqlaş bosqiçi ham, ortga qaytariş ham yóq.** Qisqa muddatli qoidani saqlasangiz, eski fayllar butunlay óçirilişi mumkin. Birinçi tekşiruv taxminan keyingi olti soat içida istalgan paytda boşlanişi mumkin, şuning uçun xatoni tuzatişga vaqt bóladi deb óylamang. Saqlaşdan oldin sonni va uni kim tasdiqlaganini tekşiring. Ba’zi yozuvlar saqlanişi şart bólsa, avval egadan [huquqiy saqlaş talabi](legal-hold.md) qóyişni sórang.

1. **Hisob va yordam** sahifasini, keyin **Data retention** (ma’lumotlarni saqlaş muddatlari) bólimini oçing.
2. **Set a rule** (qoida belgilaş) ostida **Data category** (ma’lumot turi) maydonida **files and comments on work** (işlardagi fayllar va izohlar) bandini tanlang.
3. **Classification** (maxfiylik darajasi) ni tanlang. **All classifications without their own rule** (óz qoidasi yóq barça darajalar) óz qoidasi bólmagan har bir darajani qamrab oladi.
4. **Retention period in days** (saqlaş muddati, kunlarda) maydoniga 1 dan 36500 gaça son kiriting. Hammasini saqlab qoliş uçun uni bóş qoldiring.
5. **Sign-off reference** (tasdiq belgisi) maydonida şu muddatni tasdiqlagan qoida yoki kelişuvni kórsating. Matnini emas, belgisini yozing.
6. **Save retention rule** (saqlaş qoidasini saqlaş) tugmasini bosing.

Yangi qoida óşa tur va daraja uçun avvalgisining órnini egallaydi. U **Current rules** (joriy qoidalar) ostida kórinadi, u yerda fayllar va izohlar **raw files** (dastlabki fayllar) deb ataladi.

Bitta daraja uçun qoida umumiy qoidadan ustun turadi. Şuning uçun kópçilik fayllarni belgilangan vaqtdan keyin óçirib, **confidential** (maxfiy) fayllarga sonsiz óz qoidasini berib, ularni saqlab qolişingiz mumkin.

Qoidani óçiradigan tugma yóq. Uni tóxtatiş uçun óşa tur va daraja bóyiça qoidani kunlar sonini bóş qoldirib, yana saqlang.

## Keyin nima bóladi

Qoida saqlagan bólsangiz, Ensemus taxminan har olti soatda tekşiradi. Bunday tekşiruv ekranda sweep deb ataladi.

- Kunlar iş tugagan paytdan emas, fayl qóşilgan yoki izoh yozilgan paytdan sanaladi.
- Faylga óz maxfiylik darajasi bóyiça qaraladi. Izohga uning işi darajasi bóyiça qaraladi.
- Işning holati ahamiyatsiz. Tugagan işdagi fayllar ham óçiriladi.
- Óçirilgan fayl hamma uçun darhol yóqoladi, ombordagi mazmuni esa keyinroq tozalanadi. Şundan keyin odamlar nimani kórişi [Óçirilgan kontent bilan nima bóladi](deleted-content.md) sahifasida tuşuntirilgan.
- Bitta tekşiruv 100 tagaça fayl va izohni kórib çiqadi, şuning uçun kóp yiǵilib qolgan bólsa, kóp tekşiruv kerak bóladi.
- Huquqiy saqlaş talabi har doim ustun turadi. Talab ostidagi fayllar va izohlar ótkazib yuboriladi va sanaladi.

## Oxirgi tekşiruvlarni óqiş

**Recent sweeps** (oxirgi tekşiruvlar) oxirgi 20 ta natijani, neçta yozuv olib taşlangani va neçtasi talab tufayli saqlangani bilan kórsatadi.

| Siz kórasiz | Bu nimani anglatadi |
|---|---|
| **Page completed** (qism tugadi) | Tekşiruv óz ulişini bajardi. Olib taşlaydigan narsa bólmagan bólişi ham mumkin |
| **Held records preserved** (talab ostidagi yozuvlar saqlandi) | Ba’zi yozuvlarning muddati kelgan, lekin huquqiy saqlaş talabi ularni saqlab qolgan |
| **Retained indefinitely** (muddatsiz saqlanadi) | Qoidada kunlar soni yóq, şuning uçun heç narsa olib taşlanmadi |
| **Source is not connected** (manba ulanmagan) | Bu turdagi ma’lumotlarni hali heç narsa óçirmaydi, şuning uçun qoidaning ta’siri yóq |
| **Retained by another mechanism** (boşqa yól bilan saqlanadi) | Audit jurnallari va operatsiya yozuvlari bu qoidalar bilan óçirilmaydi |
| **Sweep needs attention** (tekşiruv e’tibor talab qiladi) | Nimanidir olib taşlab bólmadi. Keyingi tekşiruvlar qayta urinadi. Bu takrorlanaversa, [yordam](support.md) sórang |

## Nima qila olmaydi

- **U boşqa turdagi ma’lumotlarni óçirmaydi.** **work unit history** (iş tarixi), **search indexes** (qidiruv indekslari), **derived embeddings** (hosil qilingan embeddinglar), **model outputs** (model natijalari), **operational traces** (işlaş izlari) va **temporary debug captures** (vaqtinçalik nosozlik yozuvlari) uçun qoidalarni saqlaş mumkin, lekin hozir ular heç narsani óçirmaydi.
- **U işning ózini óçirmaydi,** mijozlar, loyihalar, odamlar, uçraşuvlar, maxsus yozuvlar yoki bilim manbalarini ham óçirmaydi.
- **U Ensemus’dan taşqariga ta’sir qilmaydi.** Odamlar yuklab olgan nusxalar va ulangan vositalaringizdagi yozuvlar qoladi.
- **U zaxira nusxalar qança turişini hal qilmaydi.** Órnatmangizni yurituvçi odamdan sórang.

## Rad etganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| Please check the details and try again. (Ma’lumotlarni tekşirib, qayta urinib kóring.) | Son 1 dan 36500 gaça bólgan butun son emas yoki siz **audit logs** (audit jurnallari) yoxud **transaction records** (operatsiya yozuvlari) uçun son kiritgansiz | Uni tuzating yoki sonni bóş qoldiring |
| A retention period needs to say who approved it. (Saqlaş muddatida uni kim tasdiqlagani aytilişi kerak.) | **Sign-off reference** maydonida heç qanday sóz yóq | Belgini qóşing |
| **Page not found** (sahifa topilmadi) | Siz bu yerda ega ham, administrator ham emassiz | Egadan yoki administratordan sórang |
