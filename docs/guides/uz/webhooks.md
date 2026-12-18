---
title: Webhooklar
---

# Webhooklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Bu yerda webhook deganda óz tizimlaringizdan biri Ensemus’ga yuboradigan imzolangan sórov tuşuniladi. Ensemus uni qayta çaqiruv (callback) deb ataydi. U bir tomonlama işlaydi: tizimingiz Ensemus’ga murojaat qiladi, Ensemus esa u orqali tizimingizga qaytib murojaat qilmaydi.

**Qayta çaqiruv faqat sóray oladi.** U taklif qilgan xat baribir odam tasdiqlaşini kutadi va qayta çaqiruv kelgani uçungina heç narsa yuborilmaydi.

## Qayta çaqiruv manzilini yaratiş

Buning uçun taşkilot egasi yoki administratori bólişingiz, operatoringiz esa konnektorlarni yoqqan bólişi kerak.

1. **Connections** (ulanişlar) sahifasida **A signed callback from your own systems** (óz tizimlaringizdan imzolangan qayta çaqiruv) turidagi ulanişni qóşing. Unga kiriş ma’lumotlari kerak emas. [Boşqa tizimlarni ulaş](connections.md) sahifasiga qarang.
2. Uning yonidagi **Make a callback address** (qayta çaqiruv manzilini yaratiş) tugmasini bosing.
3. **Callback address** (qayta çaqiruv manzili) va **Signing secret** (imzolaş uçun maxfiy kalit) qiymatlarini nusxalab oling.

"These are shown once, so copy them now and keep them private." (Bular bir marta kórsatiladi, şuning uçun ularni hozir nusxalab oling va sir saqlang.) Ensemus manzilning faqat xeşini va maxfiy kalitning şifrlangan nusxasini saqlaydi, şuning uçun ularni sizga heç kim qayta kórsata olmaydi. Yóqotib qóysangiz, yangi manzil yarating.

Manzilning ózini ham sir deb biling. U kimning qóliga tuşsa, óşa odam sórovlarni imzolay olmasa ham, manzil uçun belgilangan çegaralarni tóldirib qóyadigan sórovlar jónata oladi.

## Sórovni imzolaş

Qayta çaqiruv manziliga quyidagi sarlavhalar bilan `POST` sórovini yuboring.

| Sarlavha | Unga nima yoziladi |
|---|---|
| `x-ensemus-timestamp` | Hozirgi vaqt: 1970-yildan beri ótgan butun soniyalar soni |
| `x-ensemus-event-id` | Bu hodisa uçun óz identifikatoringiz: 255 tagaça harf, raqam, `_`, `:` yoki `-`. Nuqta qóyiş mumkin emas |
| `x-ensemus-signature` | Imzo: 64 ta kiçik harfli ón oltilik belgi |
| `content-type` | `application/json` |

Imzo SHA-256 asosidagi HMAC usulida yaratiladi. Kalit sifatida imzolaş uçun maxfiy kalitning matni olinadi. Imzolanadigan narsa: vaqt belgisi, nuqta, hodisa identifikatori, nuqta va sórov tanasining aynan ózi, baytma-bayt:

```text
{timestamp}.{event id}.{body}
```

Manzil yaratganingizda maxfiy kalit yonida usulning nomi, ya’ni `ensemus_hmac_sha256_v1` kórsatiladi.

## Nimani yuboriş kerak

Sórov tanasi JSON bólib, ikki şakldan birida bóladi. Boşqa har qanday narsa rad etiladi.

Xat taklif qiliş uçun:

```json
{
  "type": "external_action.proposed",
  "work_unit_id": "00000000-0000-4000-8000-000000000001",
  "connection_id": "00000000-0000-4000-8000-000000000002",
  "email": {
    "to": ["client@example.invalid"],
    "subject": "Your order has shipped",
    "text_body": "It left the warehouse this morning."
  }
}
```

`email` içida `cc`, `bcc` va `reply_to` ham bólişi mumkin. Uning çegaralari [Ensemus’dan elektron xat yuboriş](sending-email.md) sahifasidagilar bilan bir xil. Iş ham, ulaniş ham sizning taşkilotingizga tegişli bólişi, ulaniş esa faol elektron poçta ulanişi bólişi kerak. Işning identifikatori uning sahifasi manzilida turadi. Ulanişning identifikatori [Oçiq API](public-api.md) orqali olinadigan ulanişlar róyxatidan topiladi, çunki **Connections** sahifasi uni kórsatmaydi.

Xat **Taşqi amallar** sahifasida **Waiting for approval** (tasdiq kutilmoqda) holatida paydo bóladi va uni tasdiqlaş işning mas’ul egasidan sóraladi. Yuboruvçi manzili ulanişdan olinadi va sórov tanasidagi heç narsa uni belgilay olmaydi.

Sinxronlaşni sóraş uçun:

```json
{ "type": "connector.sync_requested" }
```

Bu turdagi ulanişda óqiladigan narsa yóq, şuning uçun bu siz kóradigan natija bermaydi.

## Qanday javob olasiz

Har bir javobning tanasi bóş bóladi.

| Javob | Bu nimani anglatadi | Tizimingiz nima qilişi kerak |
|---|---|---|
| `202` | Saqlandi. **Bu imzo tóǵri edi degani emas** | Heç narsa |
| `404` | Bu oçiq manzil emas yoki konnektorlar óçirilgan | Manzilni tekşiring. Yuborişda davom etmang |
| `413` | Sórov tanasi juda katta. Çegara 256 KiB | Kamroq yuboring |
| `429` | Sórovlar juda kóp. Çegara har bir manzil uçun daqiqasiga 120 ta, baytlar soniga ham çegara bor | `Retry-After` içida kórsatilgan vaqtça kuting, keyin qayta yuboring |
| `503` | Hozir emas | `Retry-After` içida kórsatilgan vaqtça kuting, keyin qayta yuboring |

Imzosi notóǵri sórov ham tóǵri sórov kabi `202` javobini oladi, şuning uçun javobdan heç kim heç narsa bilib ololmaydi. Demak, tizimingiz sórovni tóǵri imzolayotgan-imzolamayotganini bu yerdan bila olmaydi.

## Natijasini kóriş

Imzo tekşiruvdan ótganini kórsatadigan yagona joy **Connections** sahifasidagi **Recent callbacks** (sónggi qayta çaqiruvlar) qismidir. Unda oxirgi 20 tasi kórsatiladi, mazmuni esa kórsatilmaydi.

| Ekranda | Bu nimani anglatadi |
|---|---|
| **Waiting to be checked** (tekşiruvni kutmoqda) | Saqlangan, lekin uni hali heç narsa tekşirmagan |
| **Signature good, and acted on** (imzo tóǵri, bajarildi) | U tekşiruvdan ótdi va sóralgan narsa bajarildi |
| **Signature good, and already seen** (imzo tóǵri, avval kórilgan) | Bu hodisa identifikatori şu manzilda allaqaçon işlatilgan, şuning uçun u heç narsa qilmadi |
| **Refused** (rad etilgan) | Ostida yozilgan sababga kóra u heç narsa qilmadi |
| **Could not be processed** (qayta işlab bólmadi) | Uni qayta işlaş vaqtida nimadir notóǵri ketdi |

| **Refused** ostidagi sabab | Nima qiliş kerak |
|---|---|
| "The signature did not match." (Imzo mos kelmadi.) | Maxfiy kalitni hamda yuborayotgan baytlaringizning aynan ózini imzolayotganingizni tekşiring |
| "It had no signature." (Unda imzo yóq edi.) | `x-ensemus-signature` sarlavhasini qóşing |
| "It had no time on it." (Unda vaqt kórsatilmagan edi.) | `x-ensemus-timestamp` sarlavhasini butun soniyalarda qóşing |
| "Its time was too far from now, as an old request replayed would be." (Uning vaqti hozirgi vaqtdan juda uzoq edi, xuddi qayta yuborilgan eski sórovdagi kabi.) | Vaqt sórov yetib kelgan paytdan beş daqiqadan ortiq farq qilmasligi kerak. Tizimingiz soatini tekşiring |
| "The signature was good, and the body was not something Ensemus understands." (Imzo tóǵri edi, lekin sórov tanasini Ensemus tuşunmadi.) | Sórov tanasini yuqoridagi şakllarga soliştiring. Sórov tanasini qoidalar rad etganda ham şu sabab kórsatiladi: taşkilotingizga tegişli bólmagan iş yoki ulaniş, çeklangan iş, tugagan iş yoki allaqaçon oçiq tasdiq sórovi bor iş |
| "The address had been turned off." (Manzil óçirilgan edi.) | Sórov tekşirilmasidan oldin ulaniş bekor qilingan |
| "Ensemus could not open the signing secret, which is not the sender’s fault." (Ensemus imzolaş uçun maxfiy kalitni oça olmadi, bunda yuboruvçining aybi yóq.) | Operatoringizga ayting |
| "Nothing checked it in time, so it was dropped." (Uni heç narsa óz vaqtida tekşirmadi, şuning uçun u taşlab yuborildi.) | Uni 24 soat içida heç narsa tekşirmagan. Operatoringizga ayting va sórovni qayta yuboring |

Qayta çaqiruv bilan iş tugagaç, uning tanasi óçiriladi. Yozuvning qolgan qismi taxminan bir haftadan keyin óçadi.

## Takroriy yuborişlar

- **Aynan óşa baytlar yana kelsa,** ular bir marta saqlanadi va `202` javobini oladi.
- **Allaqaçon işlatilgan hodisa identifikatori bilan yangi sórov** **Signature good, and already seen** holati bilan yakunlanadi. Qayta yuborişni xavfsiz qiladigan narsa hodisa identifikatoringizdir, şuning uçun hodisani qayta yuborganda óşa identifikatorning ózini işlating.
- **Keyinroq qayta yuborilgan haqiqiy sórov** undagi vaqt yetib kelgan paytdan beş daqiqadan kópga farq qilsa, rad etiladi.

Fon xizmatining (worker) tóxtab qolgani tóǵri qayta çaqiruvni eskirgan qilib qóymaydi: vaqt sórov tekşirilgan payt bilan emas, u yetib kelgan payt bilan soliştiriladi.

## Manzil yoki maxfiy kalit oşkor bólsa

Sahifada alohida bir manzilni yopadigan yoki maxfiy kalitni almaştiradigan imkoniyat yóq. **Yangi manzil yaratiş eskisini yopmaydi.** Manzilni yopişning yagona yóli uning ulanişini bekor qilişdir, bu esa óşa ulanişdagi barça manzillarni yopadi:

1. Xuddi şu turdagi yangi ulaniş qóşing va unda manzil yarating.
2. Tizimingizni yangi manzil va maxfiy kalitga ótkazing.
3. Eski ulanişni bekor qiling.

## Rad etganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| **Make a callback address** tugmasi yóq | Konnektorlar óçirilgan, ulaniş faol emas yoki uning turi qayta çaqiruvlarni qabul qilmaydi, masalan elektron poçta ulanişi | Ulanişning turi va holatini tekşiring |
| "You do not have permission to do that." (Buni qilişga ruxsatingiz yóq.) | Manzilni faqat taşkilot egalari va administratorlari yarata oladi | Ulardan biriga murojaat qiling |
| "This connection is not working right now. Reconnect it, then try again." (Bu ulaniş hozir işlamayapti. Uni qayta ulang, keyin yana urinib kóring.) | U bekor qilingan | Yangisini qóşing |
| "That service cannot be connected here. Ask whoever runs Ensemus for you to turn it on." (Bu xizmatni bu yerda ulab bólmaydi. Uni yoqişni siz uçun Ensemus’ni yurituvçi odamdan sórang.) | Konnektorlar óçirilgan | Operatoringizga murojaat qiling |

## Boşqalar nimani kóradi

- **Boşqa taşkilot** manzilingiz bilan heç narsa qila olmaydi va unga kelgan narsalardan heç birini kórmaydi. Sizning manzilingizga kelgan, ammo ularning işi yoki ulanişini kórsatgan qayta çaqiruv qançalik tóǵri imzolangan bólmasin, heç narsa qilmaydi va sizning sahifangizda rad etilgan bólib kórinadi. U sizga ularda nima borligi haqida heç narsa aytmaydi.
- **Maxfiy kaliti yóq begona odam** har qanday imzoga bir xil javob oladi, oçiq bólmagan manzil esa heç qaçon mavjud bólmagan manzil bilan bir xil javob beradi.
- **Taşkilotingiz:** **Recent callbacks** qismini faqat taşkilot egalari va administratorlari kóra oladi.
