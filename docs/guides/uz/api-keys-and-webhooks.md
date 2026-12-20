---
title: API kalitlari va webhooklar
---

# API kalitlari va webhooklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Taşkilot egalari va administratorlar boşqa tizimga API kaliti berib, vazifalarni óqişga ruxsat beradi. Xohlasa, vazifa yaratiş va izoh yozişga ham. Vazifa ózgarganda Ensemus óşa tizimga ózi xabar yuboradi, bu webhook deb ataladi.

## API kalitini yaratiş

1. **Vazifalar** sahifasining pastidagi **Avtomatlaştiriş**, keyin **API kalitlari va webhooklarni oçiş** havolasini bosing.
2. **Yangi API kaliti** bólimida kalitga nom bering. **Vazifalarni kim nomidan óqiydi** róyxatidan xodimni tanlang.
3. **Mening nomimdan vazifa yaratişi va izoh yozişi ham mumkin** bandini faqat boşqa tizimga şu kerak bólsa belgilang. Şunda kalit sizning nomingizdan işlaydi, tanlangan xodim esa hisobga olinmaydi.
4. **API kalitini yaratiş** tugmasini bosing va kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Kalit faqat quyidagi jadvaldagi amallarni bajaradi, u ham xodimning hozirgi huquqlari yetsa. Kalit bilan tasdiqlab, qaror qilib, xodim taklif qilib, sozlamani ózgartirib yoki boşqa kalit yaratib bólmaydi. Kalitni darhol tóxtatiş uçun **Bekor qiliş** tugmasini bosing.

**Boşqa xodim nomiga yaratilgan kalit faqat ikkalangiz ham oça oladigan vazifalarni kórsatadi.** Sizga yopiq vazifa kórinmaydi, óşa xodimga keyin yuqoriroq rol berilsa ham. Ikkalangizdan biringiz ketsangiz, kalit işlamay qoladi. Óz nomingizga yaratilgan kalit siz oça oladigan hamma vazifani kórsatadi.

**Kalitga berilgan ruxsat heç qaçon ózgarmaydi.** Róyxatda u har bir kalit yonida yozilgan. Boşqa ruxsat kerak bólsa, yangi kalit yarating va eskisini bekor qiling. Bu tanlov qóşilişidan oldin yaratilgan kalitlar faqat óqiydi.

**Kalit bilan yaratilgan vazifa va izohlar ózingiz yaratgandek kórinadi.** Boşqa xodim nomidan yozadigan kalit yaratib bólmaydi. Vazifa va izohlarda kimning ismi turişi kerak bólsa, kalitni óşa xodim yaratadi. U taşkilot egasi yoki administrator bólişi kerak. Amallar tarixida kalit nomi yoziladi.

## API kalitidan foydalaniş

Boşqa tizim kalitni `Authorization: Bearer ens_…` kórinişida yuboradi. Har bir manzil `/api/v1/key/organizations/<company>/work-units` bilan boşlanadi.

| Nima qiladi | Sórov |
|---|---|
| Vazifalar róyxatini oladi, yangilari birinçi | Şu manzilga `GET`. Bitta holat uçun `?status=` qóşing. Keyingi sahifa uçun javobdagi `next_cursor` qiymatini `?cursor=` ga yozing |
| Bitta vazifani óqiydi | `GET …/<work>` |
| Vazifa yaratadi | Şu manzilga `POST`, `title` va `objective` bilan |
| Vazifaga izoh yozadi | `POST …/<work>/comments`, `body` bilan |

- Tizim vazifaning faqat nomi, holati va sanalarini oladi. Izoh yuborilganda javobda uning ID raqami keladi.
- `POST` uçun vazifa va izoh yarata oladigan kalit hamda 8 tadan 128 tagaça belgili `Idempotency-Key` sarlavhasi kerak. Sórov yetib borgani aniq bólmasa, tizim uni óşa sarlavha bilan qayta yuboradi, heç narsa ikki marta yaratilmaydi.
- Kalit kóra olmaydigan vazifa uçun ham, bekor qilingan yoki ruxsati yetmaydigan kalit uçun ham javob bir xil: 404.
- Kompaniya ma’lumotlari zaxira nusxadan tiklanayotgan paytda javob 503 bóladi. Tizim `Retry-After` sarlavhasida yozilgan soniyaça kutib, sórovni qayta yuboradi.

## Webhook qóşiş

1. **Yangi webhook** bólimida nom va https manzilni yozing, nimalar haqida xabar yuborilişini belgilang: vazifa yaratilgani, holati ózgargani, mas’ul xodimi belgilangani, unga iştirokçi, izoh yoki fayl qóşilgani, tasdiq sóralgani yoki u bóyiça qaror qilingani.
2. **Webhook qóşiş** tugmasini bosing va imzo uçun maxfiy kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Har bir xabarda nima bólgani va vazifaning ID raqami yoziladi. Vazifaning nomi yoki mazmuni heç qaçon yozilmaydi. `X-Ensemus-Signature` sarlavhasini imzo uçun maxfiy kalit bilan tekşiring, tafsilotlarni esa API kaliti bilan óqing.

## Heç narsa kelmasa

Xabarlar Ensemus’ni boşqaradigan mutaxassis webhooklarni yoqqanidan keyingina yuboriladi. Xabarlari qayta-qayta yetib bormasa, webhook tóxtatib turiladi va bu yonida yoziladi.

Webhookda imzo uçun yangi maxfiy kalit kerakligi yoki uning maxfiy kalitini endi oçib bólmasligi yozilgan bólsa, uni olib taşlang, qaytadan qóşing va yangi maxfiy kalitni boşqa tizimga kiriting.

Ensemus zaxira nusxadan tiklanganidan keyin barça API kalitlari bekor qilinadi va barça webhooklar tóxtatib turiladi. Yangi kalitlar yarating va hali kerak bólgan webhooklarni yoqing.
