---
title: API kalitlari va webhooklar
---

# API kalitlari va webhooklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Egalar va administratorlar boşqa tizimga API kaliti orqali işni óqişga ruxsat berişi va iş ózgarganda unga webhook orqali xabar yuborişi mumkin.

## API kalitini yaratiş

1. **Işlar** sahifasining pastidagi **Automation** (avtomatlaştiriş), keyin **Open API keys and webhooks** (API kalitlari va webhooklarni oçiş) havolasini bosing.
2. **New API key** (yangi API kaliti) ostida unga nom bering, u işlarni qaysi a’zo nomidan óqişini tanlang va **Make API key** (API kalitini yaratiş) tugmasini bosing.
3. Kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Boşqa tizim uni `Authorization: Bearer ens_…` kórinişida `/api/v1/key/organizations/<company>/work-units/<work>` manziliga yuboradi. U óşa a’zo óqiy oladigan işning nomi, holati va sanalarini oladi, boşqa heç narsani emas. Kalitni darhol tóxtatiş uçun **Revoke** (bekor qiliş) tugmasini bosing.

## Webhook qóşiş

1. **New webhook** (yangi webhook) ostida unga nom va https manzil bering, nimalar yuborilişini belgilang.
2. **Add webhook** (webhook qóşiş) tugmasini bosing va imzolaş uçun maxfiy kalitdan nusxa oling. U faqat bir marta kórsatiladi.

Har bir xabarda nima sodir bólgani va bu qaysi işga tegişli ekani identifikator orqali aytiladi. Unda işning nomi yoki boşqa mazmuni heç qaçon bólmaydi. `X-Ensemus-Signature` sarlavhasini imzolaş uçun maxfiy kalit bilan tekşiring, tafsilotlarni esa API kaliti bilan óqing.

## Heç narsa kelmasa

Xabarlar faqat operatoringiz çiquvçi webhooklarni yoqqanidan keyin yuboriladi. Xabarlari qayta-qayta yetib bormagan webhook tóxtatib qóyiladi va bu haqda yozib qóyiladi.

Agar webhookda imzolaş uçun yangi maxfiy kalit kerakligi yoki uning maxfiy kalitini endi oçib bólmasligi yozilgan bólsa, uni olib taşlang, qaytadan qóşing va yangi maxfiy kalitni boşqa tizimga bering.

Ensemus zaxira nusxadan tiklanganidan keyin barça API kalitlari bekor qilinadi va barça webhooklar tóxtatib qóyiladi. Yangi kalitlar yarating va hali kerak bólgan webhooklarni yoqing.
