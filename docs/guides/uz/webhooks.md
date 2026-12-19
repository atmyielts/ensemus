---
title: Webhooklar
---

# Webhooklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Bu yerda webhook deganda óz tizimlaringizdan biri Ensemus’ga yuboradigan imzolangan sórov tuşuniladi. Ensemus’da u kiruvçi xabar deb ataladi. Aloqa bir tomonlama: tizimingiz Ensemus’ga murojaat qiladi, Ensemus esa u orqali tizimingizga qaytib murojaat qilmaydi.

**Kiruvçi xabar faqat sóray oladi.** U taklif qilgan xat baribir xodim tasdiqlaşini kutadi, kiruvçi xabar kelgani uçungina heç narsa yuborilmaydi.

## Kiruvçi xabarlar manzilini yaratiş

Buning uçun siz taşkilot egasi yoki administratori bólişingiz, Ensemus’ni boşqaradigan mutaxassis esa ulanişlarni yoqqan bólişi kerak.

1. **Ulanişlar** sahifasida **Óz tizimlaringizdan imzolangan xabarlar** turidagi ulanişni qóşing. Unga kiriş ma’lumotlari kerak emas. [Boşqa tizimlarni ulaş](connections.md) sahifasiga qarang.
2. Uning yonidagi **Kiruvçi xabarlar manzilini yaratiş** tugmasini bosing.
3. **Kiruvçi xabarlar manzili (vebhuk)** va **Imzo uçun maxfiy kalit** qiymatlaridan nusxa oling.

“Bular faqat bir marta kórsatiladi, şuning uçun hozir nusxalab oling va heç kimga bermang.” Ensemus manzilning ózini emas, uning izini, kalitning esa şifrlangan nusxasini saqlaydi, şuning uçun ularni sizga heç kim qayta kórsata olmaydi. Yóqotib qóysangiz, yangi manzil yarating.

Manzilning ózini ham sir saqlang. U qóliga tuşgan odam sórovlarni imzolay olmasa ham, manzil çegaralarini tóldirib qóyadigan sórovlar yuboraverişi mumkin.

## Sórovni imzolaş

Kiruvçi xabarlar manziliga quyidagi sarlavhalar bilan `POST` sórovini yuboring.

| Sarlavha | Unga nima yoziladi |
|---|---|
| `x-ensemus-timestamp` | Hozirgi vaqt: 1970-yildan beri ótgan butun soniyalar soni |
| `x-ensemus-event-id` | Bu hodisa uçun óz identifikatoringiz: 255 tagaça harf, raqam, `_`, `:` yoki `-`. Nuqta qóyiş mumkin emas |
| `x-ensemus-signature` | Imzo: kiçik harflar bilan yozilgan 64 ta ón oltilik belgi |
| `content-type` | `application/json` |

Imzo SHA-256 asosidagi HMAC usulida yaratiladi. Kalit sifatida imzo uçun maxfiy kalit matni olinadi. Quyidagilar imzolanadi: vaqt, nuqta, hodisa identifikatori, nuqta va sórov mazmunining aynan ózi, baytma-bayt:

```text
{timestamp}.{event id}.{body}
```

Manzil yaratganingizda maxfiy kalit yonida usulning nomi ham kórsatiladi: `ensemus_hmac_sha256_v1`.

## Nimani yuboriş kerak

Sórov mazmuni JSON kórinişida bóladi va ikki şakldan biriga mos kelişi kerak. Boşqa har qanday mazmun rad etiladi.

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

`email` içida `cc`, `bcc` va `reply_to` ham bólişi mumkin. Uning çegaralari [Ensemus’dan elektron xat yuboriş](sending-email.md) sahifasida yozilganlar bilan bir xil. Vazifa ham, ulaniş ham sizning taşkilotingizga tegişli bólişi, ulaniş esa faol elektron poçta ulanişi bólişi kerak. Vazifa identifikatori uning sahifasi manzilida turadi. Ulaniş identifikatori [Oçiq API](public-api.md) orqali olinadigan ulanişlar róyxatidan topiladi, çunki **Ulanişlar** sahifasida u kórsatilmaydi.

Xat **Taşqi tizimlardagi amallar** sahifasida **Tasdiq kutilmoqda** holatida paydo bóladi va uni tasdiqlaş vazifaga mas’ul xodimdan sóraladi. Yuboruvçi manzili ulanişdan olinadi, uni sórov mazmunida belgilab bólmaydi.

Ma’lumotlarni yangilaşni sóraş uçun:

```json
{ "type": "connector.sync_requested" }
```

Bu turdagi ulanişda óqiladigan narsa yóq, şuning uçun sezilarli natija bólmaydi.

## Qanday javob olasiz

Barça javoblarning mazmuni bóş bóladi.

| Javob | Bu nimani anglatadi | Tizimingiz nima qilişi kerak |
|---|---|---|
| `202` | Saqlandi. **Bu imzo tóǵri edi degani emas** | Heç narsa |
| `404` | Bunday oçiq manzil yóq yoki ulanişlar óçirilgan | Manzilni tekşiring. Yuborişda davom etmang |
| `413` | Mazmun hajmi juda katta. Çegara 256 KiB | Kamroq yuboring |
| `429` | Sórovlar juda kóp. Çegara har bir manzil uçun daqiqasiga 120 ta, ma’lumot hajmiga ham çegara bor | `Retry-After` içida kórsatilgan vaqtni kuting, keyin qayta yuboring |
| `503` | Hozir qabul qilib bólmaydi | `Retry-After` içida kórsatilgan vaqtni kuting, keyin qayta yuboring |

Imzosi notóǵri sórov ham tóǵri sórov kabi `202` javobini oladi, şuning uçun javobdan heç kim heç narsa bilib ololmaydi. Demak, tizimingiz tóǵri imzolayotgan-imzolamayotganini bu javobdan bila olmaydi.

## Natijasini kóriş

Imzo tekşiruvdan ótganini faqat **Ulanişlar** sahifasidagi **Oxirgi kiruvçi xabarlar** bólimida kóriş mumkin. Unda oxirgi 20 ta xabar kórsatiladi, mazmuni esa kórsatilmaydi.

| Ekranda | Bu nimani anglatadi |
|---|---|
| **Tekşirişni kutmoqda** | Xabar saqlangan, lekin hali tekşirilmagan |
| **Imzo tóǵri, xabar qabul qilindi** | Xabar tekşiruvdan ótdi va sóralgan narsa bajarildi |
| **Imzo tóǵri, xabar avval ham kelgan** | Bu hodisa identifikatori şu manzilda avval işlatilgan, şuning uçun heç narsa qilinmadi |
| **Rad etilgan** | Ostida yozilgan sababga kóra heç narsa qilinmadi |
| **Qayta işlab bólmadi** | Xabarni qayta işlaş paytida xatolik yuz berdi |

| **Rad etilgan** ostidagi sabab | Nima qiliş kerak |
|---|---|
| “Imzo mos kelmadi.” | Maxfiy kalitni tekşiring va aynan yuborayotgan baytlaringizni imzolayotganingizga işonç hosil qiling |
| “Xabarda imzo yóq edi.” | `x-ensemus-signature` sarlavhasini qóşing |
| “Xabarda vaqt kórsatilmagan edi.” | `x-ensemus-timestamp` sarlavhasini qóşing, vaqtni butun soniyalarda yozing |
| “Xabarning vaqti hozirgi vaqtdan juda uzoq edi. Eski sórov qayta yuborilganda şunday bóladi.” | Vaqt xabar yetib kelgan paytdan kópi bilan beş daqiqa farq qilişi mumkin. Tizimingiz soatini tekşiring |
| “Imzo tóǵri, lekin xabar mazmunini Ensemus tuşuna olmadi.” | Mazmunni yuqoridagi şakllar bilan soliştiring. Mazmun qoidalarga kóra rad etilganda ham şu sabab kórsatiladi: vazifa yoki ulaniş taşkilotingizga tegişli emas, vazifa qat’iy maxfiy, yakunlangan yoki unda allaqaçon oçiq tasdiq sórovi bor |
| “Bu manzil óçirib qóyilgan edi.” | Xabar tekşirilişidan oldin ulaniş bekor qilingan |
| “Ensemus imzo uçun maxfiy kalitni oça olmadi. Bunda yuboruvçining aybi yóq.” | Ensemus’ni boşqaradigan mutaxassisga ayting |
| “Xabar óz vaqtida tekşirilmadi, şuning uçun olib taşlandi.” | Xabar 24 soat içida tekşirilmagan. Ensemus’ni boşqaradigan mutaxassisga ayting va xabarni qayta yuboring |

Kiruvçi xabar bilan iş tugagaç, uning mazmuni óçiriladi. Yozuvning qolgan qismi taxminan bir haftadan keyin óçadi.

## Takroriy yuborişlar

- **Aynan óşa mazmun yana kelsa,** u bir marta saqlanadi va `202` javobini oladi.
- **Avval işlatilgan hodisa identifikatori bilan kelgan yangi sórov** **Imzo tóǵri, xabar avval ham kelgan** holati bilan yakunlanadi. Aynan hodisa identifikatori qayta yuborişni xavfsiz qiladi, şuning uçun hodisani qayta yuborganda óşa identifikatorning ózini işlating.
- **Keyinroq qayta yuborilgan haqiqiy sórov** undagi vaqt yetib kelgan paytdan beş daqiqadan kóp farq qilsa, rad etiladi.

Tizimning tekşiruvçi qismi işlamay turgani uçun tóǵri xabar eskirib qolmaydi: vaqt xabar tekşirilgan payt bilan emas, u yetib kelgan payt bilan soliştiriladi.

## Manzil yoki maxfiy kalit oşkor bólsa

Sahifada bitta manzilni yopadigan yoki maxfiy kalitni almaştiradigan imkoniyat yóq. **Yangi manzil yaratiş eskisini yopmaydi.** Manzilni yopişning yagona yóli uning ulanişini bekor qilişdir, bunda óşa ulanişdagi barça manzillar yopiladi:

1. Xuddi şu turdagi yangi ulaniş qóşing va unda manzil yarating.
2. Tizimingizni yangi manzil va maxfiy kalitga ótkazing.
3. Eski ulanişni bekor qiling.

## Rad etilganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| **Kiruvçi xabarlar manzilini yaratiş** tugmasi yóq | Ulanişlar óçirilgan, bu ulaniş faol emas yoki uning turi kiruvçi xabarlarni qabul qilmaydi, masalan, elektron poçta ulanişi | Ulanişning turi va holatini tekşiring |
| “Bu amal uçun ruxsatingiz yóq.” | Manzilni faqat taşkilot egalari va administratorlari yarata oladi | Ulardan biriga murojaat qiling |
| “Bu ulaniş hozir işlamayapti. Uni qaytadan ulang va yana urinib kóring.” | Ulaniş bekor qilingan | Yangisini qóşing |
| “Bu xizmatni ulaş imkoniyati yoqilmagan. Ensemus’ni boşqaradigan mutaxassisdan uni yoqişni sórang.” | Ulanişlar óçirilgan | Ensemus’ni boşqaradigan mutaxassisga murojaat qiling |

## Boşqalar nimani kóradi

- **Boşqa taşkilot** manzilingizdan foydalana olmaydi va unga kelgan xabarlardan heç birini kórmaydi. Sizning manzilingizga kelgan xabarda óşa taşkilotning vazifasi yoki ulanişi kórsatilgan bólsa, u qançalik tóǵri imzolangan bólmasin, heç narsa qilmaydi va sahifangizda rad etilgan bólib kórinadi. Bundan siz ularda nima borligini bila olmaysiz.
- **Maxfiy kaliti yóq begona odam** har qanday imzoga bir xil javob oladi. Yopiq manzil esa heç qaçon mavjud bólmagan manzil bilan bir xil javob beradi.
- **Taşkilotingiz:** **Oxirgi kiruvçi xabarlar** bólimini faqat taşkilot egalari va administratorlari kóradi.
