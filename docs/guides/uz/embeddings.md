---
title: Hujjatlar qanday indekslanadi
---

# Hujjatlar qanday indekslanadi

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

[Bilimlar](knowledge-and-citations.md) bólimiga qóşgan hujjatingiz kópi bilan ikki bosqiçda indekslanadi. Birinçi bosqiç uni sóz bóyiça qidiruvga tayyorlaydi va AI modeliga heç narsa yubormaydi. Ikkinçi bosqiç uni ma’no bóyiça qidiruvga tayyorlaydi. U hujjat matnini modelga yuboradi va faqat ega yoki administrator ruxsat berganidan keyin bajariladi.

## 1-bosqiç: hujjatni óqiş

Bu siz fayl qóşganingizda ózi boşlanadi. Ensemus matnni ajratib oladi, uni bir-birini qisman takrorlaydigan qisqa parçalarga bóladi va qidiriladigan qiladi. Hujjatni oçing va **Reading** (óqiş) qatoriga qarang.

| Siz kórasiz | Bu nimani anglatadi |
|---|---|
| **Saved, waiting to process** (saqlandi, qayta işlaş kutilmoqda) | Fayl saqlangan, navbati hali kelmagan |
| **Processing document** (hujjat qayta işlanmoqda) | U óqilmoqda |
| **Available in search** (qidiruvda mavjud) | Uni óqişi mumkin bólgan odamlar parçalarini topa oladi |
| **Rejected** (rad etildi) | Bu versiyani óqib bólmaydi. Sahifada sababi aytiladi |
| **Failed** (bajarilmadi) | Óqiş oxiriga yetmadi. Ensemus ózi qayta urinadi |

Matnda parol yoki kalit borga óxşasa, hujjat **Restricted** (çeklangan) darajasiga kótariladi. Unga jamoa orqali yoki hamma uçun berilgan ruxsat orqali kirgan odamlar endi uni óqiy olmaydi.

Órnatmangizda zararli dasturlar skaneri bólmasligi mumkin. Unda **Malware check** (zararli dastur tekşiruvi) qatorida **Not scanned** (skanlanmagan) deb yoziladi, fayl esa baribir óqiladi. Skaner bólsa, u xavfli deb topgan fayl **Rejected** holatiga ótadi, heç qaçon óqilmaydi va qidiruvda çiqmaydi. Bunday fayl uçun **Malware check** qatorida **Unsafe: malware found** (xavfli: zararli dastur topildi) deb yoziladi va uni heç kim yuklab ola olmaydi. Unda **The check did not finish** (tekşiruv tugamadi) deb yozilgan bólsa, fayl xavfsizligi hali noma’lum.

## Nima óqiladi va nima óqilmaydi

| Fayl | Nima óqilmaydi |
|---|---|
| PDF | Faqat rasmdan iborat sahifalar. Tanlab bóladigan matni yóq yoki himoyalangan fayl rad etiladi |
| Word | Yuqori va quyi kolontitullar, izohlar va kuzatuv rejimida óçirilgan matn |
| PowerPoint | Ma’ruzaçi izohlari |
| Matn, Markdown, CSV, HTML va JSON | UTF-8 da saqlanmagan fayllar rad etiladi |

Rasmlar heç qaçon óqilmaydi. Fayl juda uzun bólsa, butunlay rad etiladi: 5 000 dan ortiq PDF sahifasi, 2 000 dan ortiq slayd yoki varaq yoxud 20 000 dan ortiq parça. U siǵsin deb heç qaçon qisqartirilmaydi.

Rad etilgan versiya qayta óqilmaydi. Faylni tuzating va uni yangi versiya sifatida yuklang.

## 2-bosqiç: ma’no bóyiça qidiruv

Sóz bóyiça qidiruv siz yozgan sózlarni topadi. Ma’no bóyiça qidiruv esa xuddi şu fikrni boşqa sózlar bilan aytgan parçani ham topa oladi. Bunga tayyorlaniş uçun Ensemus **hujjatdagi har bir parçaning matnini** AI modeliga yuboradi, model esa ma’noni ifodalaydigan sonlarni qaytaradi. Ensemus bu sonlarni hujjat bilan birga saqlaydi.

Quyidagilarning hammasi bajarilmaguniça bu bosqiçda heç narsa yuborilmaydi:

- Ega yoki administrator aynan óşa bitta hujjat yoki bitta ulaniş uçun **Index documents** (hujjatlarni indekslaş) ruxsatini qayd etgan. Butun taşkilot uçun berilgan ruxsat indekslaşni qamrab olmaydi.
- Ruxsatning muddati tugamagan, u bekor qilinmagan va hujjatning maxfiylik darajasiga yól qóyadi.
- Ruxsatni bergan odam hujjatni óqiy oladi.
- Model sinovdan ótgan va faol, kompaniya byudjeti ham bu murojaatga yetadi.

Parçalar guruh-guruh yuborilayotganda bular qayta tekşiriladi. Yarim yólda ulardan biri bajarilmay qolsa, qolgani yuborilmaydi. Yuborib bólinganini qaytarib olib bólmaydi.

## Ruxsat beriş

1. **Boşqaruv** bólimini, keyin **Models** (modellar), keyin **Knowledge workload approvals** (bilimlar ustidagi işlarga ruxsatlar) sahifasini oçing. Buni faqat egalar va administratorlar qila oladi.
2. **Workload** (iş turi) ostida **Index documents** bandini tanlang. **Scope** (qamrov) ostida bitta manba yoki bitta ulanişni tanlang.
3. **Source reference** (manba identifikatori) maydoniga hujjat sahifasi manzilining oxirgi qismini yozing yoki ulaniş uçun **Connection reference** (ulaniş identifikatori) maydonini tóldiring.
4. **Semantic indexing** (ma’no bóyiça indekslaş) bandini va sinovdan ótgan modelni belgilang. **Highest permitted classification** (ruxsat etilgan eng yuqori maxfiylik darajasi), çegaralar va amal qiliş muddatini tanlang.
5. **Approve workload** (işga ruxsat beriş) tugmasini bosing. Autentifikator ilovangizdan yangi kod kerak bóladi.

Allaqaçon qóşilgan hujjatlarni darhol emas, keyinroq davriy tekşiruv olib işlaydi. Indekslaş muvaffaqiyatsiz tugasa, sahifada **Search by meaning could not be set up; word search still works.** (Ma’no bóyiça qidiruvni sozlab bólmadi; sóz bóyiça qidiruv işlayapti.) deb yoziladi. Óşa ruxsat bóyiça qayta urinilmaydi. Uni bekor qiling va yangisini qayd eting.

**Revoke approval** (ruxsatni bekor qiliş) yangi murojaatlarni tóxtatadi. U allaqaçon indekslangan narsalarni olib taşlamaydi.

## U hozirça nima qilmaydi

- **Ruxsat bólmasa, hujjat faqat sózlari bóyiça qidiriladi.** Uning sahifasida **Search by meaning is off for this document, because no AI model is approved to prepare it.** (Bu hujjat uçun ma’no bóyiça qidiruv óçirilgan, çunki uni tayyorlaşga heç bir AI modeliga ruxsat berilmagan.) deb yoziladi. Heç narsa yuborilmagan.
- **Find a passage** (parçani topiş) va [kompaniya bóylab qidiruv](search.md) faqat sózlardan foydalanadi, hatto ma’no bóyiça indekslangan hujjat uçun ham.

## Matn modelga yana qaçon yuboriladi

Indekslaş yagona yól emas, qolgan yóllar uçun esa **Index documents** ruxsati kerak emas.

- **Yordamçilar.** Yordamçining sozlamalarida hujjat belgilangan bólsa, işga tuşiriş paytida undagi parçalar yordamçi foydalanadigan modelga yuborilişi mumkin. U kim uçun işlayotgan bólsa, óşa odamning kiriş huquqi va kompaniyangizning ma’lumot qoidalari baribir amal qiladi.
- **Savollar.** Kimdir **Bilimlar** sahifasida savol bersa yoki dastur [oçiq API](public-api.md) orqali savol bersa, savol va parçalar **Answer a question** (savolga javob beriş) ruxsati bor modelga yuboriladi. [Bilimlar va manbali javoblar](knowledge-and-citations.md) sahifasiga qarang.

[Ma’lumot sinflari va nima taşqariga çiqadi](data-classes-and-egress.md) sahifasiga qarang.
