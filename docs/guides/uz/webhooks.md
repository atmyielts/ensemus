---
title: Webhooklar
---

# Webhooklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Bu yerda webhook — óz tizimingiz Ensemus’ga yuboradigan imzolangan sórov. Ensemus’da u kiruvçi xabar deyiladi. Aloqa bir tomonlama: tizimingiz Ensemus’ga murojaat qiladi, Ensemus esa tizimingizga murojaat qilmaydi.

**Kiruvçi xabar faqat sóray oladi.** U taklif qilgan xatni baribir xodim tasdiqlaşi kerak. Kiruvçi xabarning ózi bilan heç narsa yuborilmaydi.

## Kiruvçi xabarlar manzilini yaratiş

Buni taşkilot egasi yoki administrator qiladi. Ensemus’ni boşqaradigan mutaxassis ulanişlarni yoqqan bólişi kerak.

1. **Ulanişlar** sahifasida **Óz tizimlaringizdan imzolangan xabarlar** turidagi ulanişni qóşing. Unga parol yoki kalit kerak emas. [Boşqa tizimlarni ulaş](connections.md) sahifasiga qarang.
2. Uning yonidagi **Kiruvçi xabarlar manzilini yaratiş** tugmasini bosing.
3. **Kiruvçi xabarlar manzili (webhook)** va **Imzo uçun maxfiy kalit** qiymatlarini nusxalab oling.

“Bular faqat bir marta kórsatiladi. Hozir nusxalab oling va heç kimga bermang.” Ensemus’da manzilning faqat izi (hash), kalitning esa şifrlangan nusxasi qoladi, şuning uçun ularni heç kim qayta kórsata olmaydi. Yóqotib qóysangiz, yangi manzil yarating.

Manzilning ózini ham sir saqlang. Uni bilgan odam sórovni imzolay olmaydi, lekin kóp sórov yuborib, manzilning çegarasini tóldirib qóyişi mumkin.

## Sórovni imzolaş

Kiruvçi xabarlar manziliga quyidagi sarlavhalar bilan `POST` sórovini yuboring.

| Sarlavha | Unga nima yoziladi |
|---|---|
| `x-ensemus-timestamp` | Hozirgi vaqt: 1970-yildan beri ótgan butun soniyalar soni |
| `x-ensemus-event-id` | Hodisaga ózingiz bergan ID raqami: 255 tagaça harf, raqam, `_`, `:` yoki `-`. Nuqta bólmasin |
| `x-ensemus-signature` | Imzo: 64 ta ón oltilik belgi (hex), kiçik harflar bilan |
| `content-type` | `application/json` |

Imzo HMAC SHA-256 usulida yaratiladi. Kalit — imzo uçun maxfiy kalit matni. Imzolanadigan qator: vaqt, nuqta, hodisa kodi, nuqta va sórov mazmuni, baytma-bayt ózgarişsiz:

```text
{timestamp}.{event id}.{body}
```

Manzil yaratganingizda maxfiy kalit yonida usul nomi ham yoziladi: `ensemus_hmac_sha256_v1`.

## Nimani yuboriş kerak

Sórov mazmuni JSON bóladi va quyidagi ikki kórinişdan biriga mos kelişi kerak. Boşqasi rad etiladi.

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

`email` içida `cc`, `bcc` va `reply_to` ham bólişi mumkin. Çegaralari [Ensemus’dan xat yuboriş](sending-email.md) sahifasidagi bilan bir xil. Vazifa ham, ulaniş ham óz taşkilotingizniki bólişi kerak. Ulaniş faol poçta ulanişi bólsin. Vazifa kodi (ID) uning sahifasi manzilida turadi. Ulaniş kodini [Oçiq API](public-api.md) orqali ulanişlar róyxatidan olasiz, **Ulanişlar** sahifasida u yozilmagan.

Xat **Taşqi tizimlardagi amallar** sahifasida **Tasdiq kutilmoqda** holatida çiqadi va tasdiq vazifaga mas’ul xodimdan sóraladi. Yuboruvçi manzili ulanişdan olinadi, uni sórovda belgilab bólmaydi.

Ma’lumotlarni yangilaşni sóraş uçun:

```json
{ "type": "connector.sync_requested" }
```

Bu turdagi ulanişda óqiladigan narsa yóq, şuning uçun heç narsa ózgarmaydi.

## Qanday javob olasiz

Barça javoblarning mazmuni bóş bóladi.

| Javob | Bu nima degani | Tizimingiz nima qilişi kerak |
|---|---|---|
| `202` | Saqlandi. **Bu imzo tóǵri edi degani emas** | Heç narsa |
| `404` | Bunday oçiq manzil yóq yoki ulanişlar óçirilgan | Manzilni tekşiring. Qayta yuboravermang |
| `413` | Mazmun hajmi juda katta. Çegara 256 KiB | Kamroq yuboring |
| `429` | Sórovlar juda kóp. Çegara har bir manzil uçun daqiqasiga 120 ta, ma’lumot hajmiga ham çegara bor | `Retry-After` içida kórsatilgan vaqtni kuting, keyin qayta yuboring |
| `503` | Hozir qabul qilib bólmaydi | `Retry-After` içida kórsatilgan vaqtni kuting, keyin qayta yuboring |

Imzosi notóǵri sórovga ham `202` javobi keladi, şunda begona odam javobdan heç narsa bilib ololmaydi. Lekin tizimingiz ham tóǵri imzolayotganini bu javobdan bilolmaydi.

## Natijasini kóriş

Imzo tóǵri ekani faqat **Ulanişlar** sahifasidagi **Oxirgi kiruvçi xabarlar** bólimida kórinadi. Unda oxirgi 20 ta xabar turadi, mazmuni yozilmaydi.

| Ekrandagi yozuv | Bu nima degani |
|---|---|
| **Tekşirişni kutmoqda** | Xabar saqlangan, lekin hali tekşirilmagan |
| **Imzo tóǵri, xabar qabul qilindi** | Xabar tekşiruvdan ótdi va sóralgan narsa bajarildi |
| **Imzo tóǵri, xabar avval ham kelgan** | Şu kodli hodisa bu manzilga avval kelgan, şuning uçun heç narsa qilinmadi |
| **Rad etilgan** | Heç narsa qilinmadi, sababi ostida yozilgan |
| **Qayta işlab bólmadi** | Xabarni bajarişda xatolik yuz berdi |

| **Rad etilgan** ostidagi sabab | Nima qiliş kerak |
|---|---|
| “Imzo mos kelmadi.” | Maxfiy kalitni tekşiring. Yuborilayotgan baytlarning aynan ózi imzolangan bólsin |
| “Xabarda imzo yóq edi.” | `x-ensemus-signature` sarlavhasini qóşing |
| “Xabarda vaqt kórsatilmagan edi.” | `x-ensemus-timestamp` sarlavhasini qóşing, vaqtni butun soniyalarda yozing |
| “Xabar vaqti hozirgi vaqtdan juda uzoq edi. Eski sórov qayta yuborilganda şunday bóladi.” | Xabar yetib kelgan paytdan farq beş daqiqadan oşmasligi kerak. Tizimingiz soatini tekşiring |
| “Imzo tóǵri, lekin xabar mazmunini Ensemus tuşuna olmadi.” | Mazmunni yuqoridagi namunalar bilan soliştiring. Qoidaga tóǵri kelmagan mazmun uçun ham şunday yoziladi: vazifa yoki ulaniş taşkilotingizniki emas, vazifa qat’iy maxfiy, yakunlangan yoki unda oçiq tasdiq sórovi bor |
| “Bu manzil óçirib qóyilgan edi.” | Xabar tekşirilişidan oldin ulaniş bekor qilingan |
| “Ensemus imzo uçun maxfiy kalitni oça olmadi. Bu yuboruvçining aybi emas.” | Ensemus’ni boşqaradigan mutaxassisga ayting |
| “Xabar óz vaqtida tekşirilmadi, şuning uçun óçirildi.” | Xabar 24 soat içida tekşirilmagan. Ensemus’ni boşqaradigan mutaxassisga ayting va xabarni qayta yuboring |

Xabar bilan iş tugagaç, mazmuni óçiriladi. Qolgan yozuv taxminan bir haftadan keyin óçadi.

## Takroriy yuborişlar

- **Aynan óşa sórov yana kelsa,** u bir marta saqlanadi va `202` javobi keladi.
- **Avval işlatilgan hodisa kodi bilan yangi sórov kelsa,** holati **Imzo tóǵri, xabar avval ham kelgan** bóladi. Hodisani qayta yuborganda óşa kodni işlating: şunda amal ikki marta bajarilmaydi.
- **Haqiqiy sórov keyinroq qayta yuborilsa** va undagi vaqt yetib kelgan paytdan beş daqiqadan kóp farq qilsa, u rad etiladi.

Ensemus xabarni keç tekşirsa ham, tóǵri xabar eskirib qolmaydi: vaqt xabar yetib kelgan payt bilan soliştiriladi, tekşirilgan payt bilan emas.

## Manzil yoki maxfiy kalit begonaga ma’lum bólib qolsa

Bitta manzilni alohida yopib yoki maxfiy kalitni almaştirib bólmaydi. **Yangi manzil yaratiş eskisini yopmaydi.** Manzilni yopiş uçun ulanişini bekor qiliş kerak, bunda óşa ulanişdagi barça manzillar yopiladi:

1. Xuddi şu turdagi yangi ulaniş qóşing va unda manzil yarating.
2. Tizimingizni yangi manzil va maxfiy kalitga ótkazing.
3. Eski ulanişni bekor qiling.

## Amal bajarilmasa

| Ekrandagi yozuv | Bu nima degani | Nima qiliş kerak |
|---|---|---|
| **Kiruvçi xabarlar manzilini yaratiş** tugmasi yóq | Ulanişlar óçirilgan, bu ulaniş faol emas yoki kiruvçi xabar qabul qilmaydigan turda, masalan, poçta ulanişi | Ulanişning turi va holatini tekşiring |
| “Bu amal uçun ruxsatingiz yóq.” | Manzilni faqat taşkilot egalari va administratorlar yarata oladi | Ulardan biriga murojaat qiling |
| “Bu ulaniş hozir işlamayapti. Uni qaytadan ulang va yana urinib kóring.” | Ulaniş bekor qilingan | Yangisini qóşing |
| “Bu xizmatni ulaş imkoniyati yoqilmagan. Ensemus’ni boşqaradigan mutaxassisdan uni yoqişni sórang.” | Ulanişlar óçirilgan | Ensemus’ni boşqaradigan mutaxassisga murojaat qiling |

## Boşqalar nimani kóradi

- **Boşqa taşkilot** manzilingizdan foydalana olmaydi va unga kelgan xabarlardan heç birini kórmaydi. Sizning manzilingizga kelgan xabarda boşqa taşkilotning vazifasi yoki ulanişi yozilgan bólsa, imzosi tóǵri bólsa ham heç narsa qilinmaydi va sahifangizda rad etilgan deb turadi. Bundan ularda nima borligini bilib bólmaydi.
- **Maxfiy kalitni bilmaydigan begona odamga** har qanday imzo uçun bir xil javob keladi. Yopiq manzil umuman bólmagan manzildek javob beradi.
- **Taşkilotingiz:** **Oxirgi kiruvçi xabarlar** bólimini faqat taşkilot egalari va administratorlar kóradi.
