---
title: API kalitlari va webhooklar
---

# API kalitlari va webhooklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Egalar va administratorlar boşqa tizimga API kaliti orqali işni óqişga, xohlasalar iş va izoh yaratişga ham ruxsat berişi mumkin. Iş ózgarganda óşa tizimga webhook xabar beradi.

## API kalitini yaratiş

1. **Işlar** sahifasining pastidagi **Automation** (avtomatlaştiriş), keyin **Open API keys and webhooks** (API kalitlari va webhooklarni oçiş) havolasini bosing.
2. **New API key** (yangi API kaliti) ostida unga nom bering. **Reads work as** (işni kim nomidan óqiydi) róyxatidan a’zoni tanlang.
3. **It may also make work and comments, as me** (mening nomimdan iş va izoh ham yarata oladi) bandini faqat tizimga şu kerak bólsa belgilang. Şunda kalit sizning nomingizdan işlaydi, tanlangan a’zo esa hisobga olinmaydi.
4. **Make API key** (API kalitini yaratiş) tugmasini bosing va kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Kalit faqat u nomidan işlayotgan odam hozir qila oladigan işlarni va faqat quyidagi jadvalda borlarini qila oladi. U heç qaçon tasdiqlamaydi, qaror qabul qilmaydi, heç kimni taklif qilmaydi, sozlamani ózgartirmaydi va boşqa kalit yaratmaydi. Kalitni darhol tóxtatiş uçun **Revoke** (bekor qiliş) tugmasini bosing.

**Boşqa odam uçun yaratilgan kalit faqat ikkalangiz ham oça oladigan işlarni kórsatadi.** U sizga yopiq işni heç qaçon kórsatmaydi, hatto óşa a’zoga keyin yuqoriroq rol berilsa ham. Ikkalangizdan biringiz ketsangiz, kalit işlamay qoladi. Óz kalitingiz siz oça oladigan hamma işni kórsatadi.

**Kalit nima qila olişi heç qaçon ózgarmaydi.** Bu róyxatda har bir kalit yonida yozilgan. Uni ózgartiriş uçun boşqa kalit yarating va eskisini bekor qiling. Bu tanlov paydo bólişidan oldin yaratilgan kalitlar faqat óqiydi.

**Kalit bilan yaratilgan iş va izohlar ózingiz yaratgandek kórinadi.** Heç kim boşqa odam nomidan yozadigan kalit yarata olmaydi, şuning uçun kalitni ismi turişi kerak bólgan odamning ózi yaratadi. U ega yoki administrator bólişi kerak. Audit jurnalida kalit kórsatiladi.

## API kalitidan foydalaniş

Boşqa tizim kalitni `Authorization: Bearer ens_…` kórinişida yuboradi. Har bir manzil `/api/v1/key/organizations/<company>/work-units` bilan boşlanadi.

| Nima qiladi | Sórov |
|---|---|
| Işlar róyxatini oladi, yangilari birinçi | Şu manzilga `GET`. Bitta holat uçun `?status=` qóşing. Keyingi sahifa uçun javobdagi `next_cursor` qiymatini `?cursor=` ga yozing |
| Bitta işni óqiydi | `GET …/<work>` |
| Iş yaratadi | Şu manzilga `POST`, `title` va `objective` bilan |
| Işga izoh yozadi | `POST …/<work>/comments`, `body` bilan |

- U işning nomi, holati va sanalarini oladi, boşqa heç narsani emas. Izohga javoban uning identifikatori keladi.
- `POST` uçun iş va izoh yarata oladigan kalit hamda 8 tadan 128 tagaça belgili `Idempotency-Key` sarlavhasi kerak. Tizim sórov yetib borganiga işonçi bólmasa, óşa sórovni óşa sarlavha bilan qayta yuboradi va heç narsa ikki marta yaratilmaydi.
- Kalit kórsatmaydigan iş, bekor qilingan kalit va bunga ruxsati yóq kalit bir xil javob oladi: 404.
- Kompaniya zaxira nusxadan tiklanayotgan paytda javob 503 bóladi. Tizim `Retry-After` dagi soniyalarça kutadi va sórovni qayta yuboradi.

## Webhook qóşiş

1. **New webhook** (yangi webhook) ostida unga nom va https manzil bering, nimalar yuborilişini belgilang: iş yaratilgani, holati ózgargani, egasi ózgargani, unga odam, izoh yoki fayl qóşilgani, tasdiq sóralgani yoki hal qilingani.
2. **Add webhook** (webhook qóşiş) tugmasini bosing va imzolaş uçun maxfiy kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Har bir xabarda nima sodir bólgani va bu qaysi işga tegişli ekani identifikator orqali aytiladi. Unda işning nomi yoki boşqa mazmuni heç qaçon bólmaydi. `X-Ensemus-Signature` sarlavhasini imzolaş uçun maxfiy kalit bilan tekşiring, tafsilotlarni esa API kaliti bilan óqing.

## Heç narsa kelmasa

Xabarlar faqat operatoringiz çiquvçi webhooklarni yoqqanidan keyin yuboriladi. Xabarlari qayta-qayta yetib bormagan webhook tóxtatib qóyiladi va bu haqda yozib qóyiladi.

Agar webhookda imzolaş uçun yangi maxfiy kalit kerakligi yoki uning maxfiy kalitini endi oçib bólmasligi yozilgan bólsa, uni olib taşlang, qaytadan qóşing va yangi maxfiy kalitni boşqa tizimga bering.

Ensemus zaxira nusxadan tiklanganidan keyin barça API kalitlari bekor qilinadi va barça webhooklar tóxtatib qóyiladi. Yangi kalitlar yarating va hali kerak bólgan webhooklarni yoqing.
