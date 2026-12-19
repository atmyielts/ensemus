---
title: API kalitlari va vebhuklar
---

# API kalitlari va vebhuklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Taşkilot egalari va administratorlari API kaliti orqali boşqa tizimga vazifalarni óqişga, xohlasalar, vazifa va izoh yaratişga ham ruxsat berişi mumkin. Vazifa ózgarganda vebhuk (webhook) óşa tizimga xabar beradi.

## API kalitini yaratiş

1. **Vazifalar** sahifasining pastidagi **Avtomatlaştiriş**, keyin **API kalitlari va vebhuklarni oçiş** havolasini bosing.
2. **Yangi API kaliti** bólimida kalitga nom bering. **Vazifalarni kim nomidan óqiydi** róyxatidan xodimni tanlang.
3. **Mening nomimdan vazifa yaratişi va izoh yozişi ham mumkin** bandini faqat boşqa tizimga bu kerak bólsa belgilang. Şunda kalit sizning nomingizdan işlaydi, tanlangan xodim esa hisobga olinmaydi.
4. **API kalitini yaratiş** tugmasini bosing va kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Kalit faqat u nomidan işlayotgan xodim hozir qila oladigan amallarni va faqat quyidagi jadvaldagilarni bajara oladi. U heç qaçon tasdiqlamaydi, qaror qabul qilmaydi, heç kimni taklif qilmaydi, sozlamani ózgartirmaydi va boşqa kalit yaratmaydi. Kalitni darhol tóxtatiş uçun **Bekor qiliş** tugmasini bosing.

**Boşqa xodim nomiga yaratilgan kalit faqat ikkalangiz ham oça oladigan vazifalarni kórsatadi.** U sizga yopiq vazifani heç qaçon kórsatmaydi, hatto óşa xodimga keyin yuqoriroq rol berilsa ham. Ikkalangizdan biringiz taşkilotdan ketsangiz, kalit işlamay qoladi. Óz nomingizga yaratilgan kalit siz oça oladigan hamma vazifani kórsatadi.

**Kalitga berilgan ruxsat heç qaçon ózgarmaydi.** Róyxatda u har bir kalit yonida yozilgan. Uni ózgartiriş uçun boşqa kalit yarating va eskisini bekor qiling. Bu tanlov paydo bólişidan oldin yaratilgan kalitlar faqat óqiydi.

**Kalit bilan yaratilgan vazifa va izohlar ózingiz yaratgandek kórinadi.** Heç kim boşqa xodim nomidan yozadigan kalit yarata olmaydi, şuning uçun kalitni vazifa va izohlarda ismi turişi kerak bólgan xodimning ózi yaratadi. U taşkilot egasi yoki administratori bólişi kerak. Amallar tarixida kalit nomi kórsatiladi.

## API kalitidan foydalaniş

Boşqa tizim kalitni `Authorization: Bearer ens_…` kórinişida yuboradi. Har bir manzil `/api/v1/key/organizations/<company>/work-units` bilan boşlanadi.

| Nima qiladi | Sórov |
|---|---|
| Vazifalar róyxatini oladi, yangilari birinçi | Şu manzilga `GET`. Bitta holat uçun `?status=` qóşing. Keyingi sahifa uçun javobdagi `next_cursor` qiymatini `?cursor=` ga yozing |
| Bitta vazifani óqiydi | `GET …/<work>` |
| Vazifa yaratadi | Şu manzilga `POST`, `title` va `objective` bilan |
| Vazifaga izoh yozadi | `POST …/<work>/comments`, `body` bilan |

- Tizim vazifaning nomi, holati va sanalarini oladi, boşqa heç narsani emas. Izoh yuborilganda javobda uning kodi (ID) qaytadi.
- `POST` uçun vazifa va izoh yarata oladigan kalit hamda 8 tadan 128 tagaça belgili `Idempotency-Key` sarlavhasi kerak. Tizim sórov yetib borganiga işonçi bólmasa, óşa sórovni óşa sarlavha bilan qayta yuboradi va heç narsa ikki marta yaratilmaydi.
- Kalitga kórinmaydigan vazifa, bekor qilingan kalit va bunga ruxsati yóq kalit uçun javob bir xil: 404.
- Kompaniya ma’lumotlari zaxira nusxadan tiklanayotgan paytda javob 503 bóladi. Tizim `Retry-After` sarlavhasidagi soniyalarça kutadi va sórovni qayta yuboradi.

## Vebhuk qóşiş

1. **Yangi vebhuk** bólimida unga nom va https manzil bering, nimalar haqida xabar yuborilişini belgilang: vazifa yaratilgani, holati ózgargani, mas’ul xodimi belgilangani, unga iştirokçi, izoh yoki fayl qóşilgani, tasdiq sóralgani yoki u bóyiça qaror qilingani.
2. **Vebhuk qóşiş** tugmasini bosing va imzo uçun maxfiy kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Har bir xabarda nima sodir bólgani va bu qaysi vazifaga tegişli ekani vazifa kodi (ID) orqali aytiladi. Unda vazifaning nomi yoki boşqa mazmuni heç qaçon bólmaydi. `X-Ensemus-Signature` sarlavhasini imzo uçun maxfiy kalit bilan tekşiring, tafsilotlarni esa API kaliti bilan óqing.

## Heç narsa kelmasa

Xabarlar faqat Ensemus’ni boşqaradigan mutaxassis çiquvçi vebhuklarni yoqqanidan keyin yuboriladi. Xabarlari qayta-qayta yetib bormagan vebhuk tóxtatib turiladi va bu haqda yozuv çiqadi.

Vebhukda imzo uçun yangi maxfiy kalit kerakligi yoki uning maxfiy kalitini endi oçib bólmasligi yozilgan bólsa, uni olib taşlang, qaytadan qóşing va yangi maxfiy kalitni boşqa tizimga kiriting.

Ensemus zaxira nusxadan tiklanganidan keyin barça API kalitlari bekor qilinadi va barça vebhuklar tóxtatib turiladi. Yangi kalitlar yarating va hali kerak bólgan vebhuklarni yoqing.
