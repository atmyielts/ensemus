---
title: Maxsus yozuvlar
---

# Maxsus yozuvlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Ensemus’da óz róyxatlaringizni, masalan, yetkazib beruvçilar yoki jihozlar róyxatini ózingiz tanlagan maydonlar bilan yuritişingiz mumkin. Ekranda ular **Maxsus yozuvlar** deb ataladi. Yozuv turi qanday maydonlar borligini belgilaydi. Yozuv esa bitta qayd, masalan, bitta yetkazib beruvçi.

Yozuv turlarini taşkilot egalari va administratorlari yaratadi va ózgartiradi. Yozuvlarni hamma qóşa oladi.

## Yozuvni kim kóra oladi

| Daraja | Kim kóra oladi |
|---|---|
| **Public** (ommaviy) | Kompaniyadagi hamma; undan taşqarida ham ulaşiş mumkin |
| **Internal** (içki) | Kompaniyadagi hamma |
| **Confidential** (maxfiy) | Yozuv egasi hamda taşkilot egalari va administratorlari |
| **Restricted** (çeklangan) | Faqat yozuv egasi. Taşkilot egalari va administratorlari uni kóra olmaydi |

Yozuvni yaratgan kişi uning egasi bóladi. Uni óşa kişi va uni kóra oladigan taşkilot egasi yoki administratori ózgartira oladi.

Daraja turni emas, yozuvlarni himoya qiladi. Turning nomini va maydonlari nomlarini taşkilotdagi hamma kóra oladi.

## Yozuv turini yaratiş

1. **Maxsus yozuvlar** sahifasini oçing va **Create record type** (yozuv turini yaratiş) tugmasini bosing.
2. **Type name** (tur nomi) maydonini tóldiring. Uni keyin ózgartira olmaysiz.
3. **Who can see its records** (uning yozuvlarini kim kóra oladi) ostida darajani tanlang. Har bir yozuv kamida şu darajada yopiq bóladi va keyin turni faqat yopiqroq qilişingiz mumkin. **Restricted** oldindan tanlangan. Jamoa birga foydalanadigan róyxat uçun boşqa darajani tanlang.
4. Har bir maydon uçun **Label** (nomi) ni kiriting va **Field type** (maydon turi) ni tanlang, masalan, **Short text** (qisqa matn), **Number** (son), **Date** (sana) yoki **Choice** (tanlov). Kerak bólsa, **Required** (majburiy) yoki **Allow filtering by this field** (şu maydon bóyiça filtrlaşga ruxsat beriş) katakçasini belgilang. Yana maydon qóşiş uçun **Add another field** (yana maydon qóşiş) tugmasini bosing.
5. Yozuvlarni boşqa turdagi yozuvlarga boǵlaş uçun **Add a connection** (boǵlaniş qóşiş) tugmasini bosing va **Related type** (boǵliq tur) ni tanlang.
6. **Create record type** tugmasini bosing.

Bir turda 64 ta maydon va 16 ta boǵlaniş bólişi mumkin. Filtrlaş uçun kópi bilan 8 ta maydondan foydalaniş mumkin. Tóplam ham tur qóşişi mumkin. [Tayyor iş jarayonlari va tóplamlar](workflows-and-packs.md) sahifasiga qarang.

## Yozuv qóşiş va topiş

Turni oçing va **Create record** (yozuv yaratiş) tugmasini bosing. **Record name** (yozuv nomi) va maydonlarni tóldiring, **Who can see this** (buni kim kóra oladi) ostida darajani tanlang va **Create record** tugmasini bosing. Bu yerda ham **Restricted** tanlangan, şuning uçun yozuvni boşqalar kórişi kerak bólsa, uni ózgartiring.

Róyxatni qisqartiriş uçun **Filter by** (filtrlaş maydoni) ostida maydonni tanlang, **Equals** (teng) ostida qiymatni tóliq yozing va **Filter records** (yozuvlarni filtrlaş) tugmasini bosing. Ha yoki yóq turidagi maydon uçun `true` yoki `false` deb yozing. Sanani `2026-03-31` kórinişida yozing. [Kompaniyangiz bóylab qidiruv](search.md) ham yozuvlarni nomi bóyiça topadi.

## Yozuvni ózgartiriş, boǵlaş yoki olib taşlaş

- **Edit record** (yozuvni tahrirlaş) bólimini oçing, ózgarişlarni kiriting va **Save record** (yozuvni saqlaş) tugmasini bosing. Yozuvni oçiqroq qilişni faqat uni kóra oladigan taşkilot egasi yoki administratori qila oladi va avval autentifikator ilovasi bilan ózini tasdiqlaydi.
- Turda boǵlanişlar bólsa, **Related records** (boǵliq yozuvlar) ostida **Add** (qóşiş) sózi va boǵlaniş nomi yozilgan bólimni oçing, yozuvni tanlang va **Link record** (yozuvni boǵlaş) tugmasini bosing. Havola boşqa yozuvda emas, şu yozuvda kórinadi. **Unlink** (boǵlanişni uziş) uni olib taşlaydi.
- **Remove this record** (bu yozuvni olib taşlaş) bólimini oçing va **Remove record** (yozuvni olib taşlaş) tugmasini bosing. Yozuv róyxatlardan va qidiruvdan darhol yóqoladi va uni qaytara olmaysiz. Ensemus uning olib taşlangani haqida belgi saqlaydi.

## Turning maydonlarini ózgartiriş

Taşkilot egalari va administratorlari **Edit type fields** (tur maydonlarini tahrirlaş), keyin **Save a new version** (yangi versiyani saqlaş) tugmasini bosadi. Ixtiyoriy maydonlar va boǵlanişlar qóşiş, tanlov variantlarini qóşiş, maydon nomini ózgartiriş va majburiy maydonni ixtiyoriy qiliş mumkin.

Mavjud yozuvlar fonda yangilanadi. **Updates to existing records** (mavjud yozuvlardagi yangilanişlar) neçta yozuv yangilanganini kórsatadi. Yangilab bólmagan yozuv avvalgi versiyasida qoladi. Egasi uni tuzatgaç, **Retry remaining records** (qolgan yozuvlarni qayta yangilaş) tugmasini bosing.

**Make records of this type more private** (bu turdagi yozuvlarni yopiqroq qiliş) yangi darajadan past bólgan har bir yozuvni şu darajaga kótaradi. Endi mos kelmaydigan odamlar kiriş huquqini yóqotadi va buni ortga qaytara olmaysiz.

## Nima qila olmaysiz

- Maydonni olib taşlay olmaysiz, uning turini ózgartira olmaysiz, tur yaratilgandan keyin uni majburiy qila olmaysiz, tanlov variantini olib taşlay olmaysiz va matn uzunligi çegarasini qisqartira olmaysiz. Boǵlanişni ózgartirib ham, olib taşlab ham bólmaydi.
- Yozuv turining nomini ózgartira olmaysiz, uni arxivlay yoki óçira olmaysiz.
- Yozuvni boşqa egaga bera olmaysiz. **Restricted** yozuv egasi ketsa, uni boşqa heç kim oça olmaydi.
- Róyxatni fayldan yuklay olmaysiz va yozuvlarni saralay olmaysiz.

## Rad etganda

Xabarlarda "what is marked" (belgilangan joy) deyiladi, lekin şakl maydonni belgilamaydi.

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| That set of fields is not allowed. Fix what is marked and try again. (Bunday maydonlar tóplamiga ruxsat yóq. Belgilangan joyni tuzatib, qayta urinib kóring.) | Maydon yuqoridagi qoidani buzadi yoki **Choice** maydonida variantlar yóq | Har bir maydonni tekşiring |
| That does not fit this kind of record. Fix what is marked and try again. (Bu şu turdagi yozuvga mos kelmaydi. Belgilangan joyni tuzatib, qayta urinib kóring.) | Qiymat notóǵri kórinişda, juda uzun yoki kiritilmagan | Har bir qiymatni tekşiring. Veb-manzil `http://` yoki `https://` bilan boşlanadi |
| Someone else changed this first. Check the latest version and try again. (Buni sizdan oldin boşqa odam ózgartirdi. Eng sónggi versiyani tekşirib, qayta urinib kóring.) | Boşqa ózgariş oldinroq saqlangan, maydonlardagi avvalgi ózgarişlar hali qóllanmoqda yoki **One record** (bitta yozuv) deb sozlangan boǵlanişda allaqaçon yozuv bor | Sahifani qayta yuklang, yangilaniş tugaşini kuting yoki birinçi yozuv boǵlanişini uzing |
| Confirm it is you with your authenticator app, then try again. (Autentifikator ilovangiz bilan ózingizni tasdiqlang, keyin qayta urinib kóring.) | Siz yozuvni oçiqroq qilyapsiz | **Verify identity in another tab** (boşqa varaqda şaxsni tasdiqlaş) tugmasini tanlang, keyin qaytib, saqlang |
