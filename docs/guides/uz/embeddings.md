---
title: Hujjatlar qidiruvga qanday tayyorlanadi
---

# Hujjatlar qidiruvga qanday tayyorlanadi

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

[Bilimlar bazasi](knowledge-and-citations.md) bólimiga qóşgan hujjatingiz kópi bilan ikki bosqiçda qidiruvga tayyorlanadi. Birinçi bosqiçda sózlar bóyiça qidiruvga tayyorlanadi va AI modeliga heç narsa yuborilmaydi. Ikkinçi bosqiçda ma’no bóyiça qidiruvga tayyorlanadi. Bunda hujjat matni modelga yuboriladi va bu faqat taşkilot egasi yoki administrator ruxsat bergandan keyin bajariladi.

## 1-bosqiç: hujjatni óqiş

Fayl qóşganingizda bu óz-ózidan boşlanadi. Ensemus matnni ajratib oladi, uni bir-birini qisman takrorlaydigan qisqa parçalarga bóladi va parçalarni qidiruvga qóşadi. Hujjatni oçib, **Hujjatni qayta işlaş** qatoriga qarang.

| Ekranda | Bu nimani anglatadi |
|---|---|
| **Saqlandi, qayta işlaş navbatida** | Fayl saqlangan, navbati hali kelmagan |
| **Hujjat qayta işlanmoqda** | Hujjat óqilmoqda |
| **Qidiruvda topiladi** | Hujjatni óqişga ruxsati bor xodimlar uning parçalarini topa oladi |
| **Rad etilgan** | Bu versiyani óqib bólmaydi. Sababi sahifada yoziladi |
| **Bajarilmadi** | Óqiş oxiriga yetmadi. Ensemus ózi qayta urinadi |

Matnda parol yoki kalit borga óxşasa, hujjatning darajasi **Qat’iy maxfiy** darajasiga kótariladi. Şunda uni jamoa orqali yoki hammaga berilgan ruxsat orqali óqiyotgan xodimlar endi óqiy olmaydi.

Ensemus’ingizda virusga tekşiruv sozlanmagan bólişi mumkin. Bunda **Virusga tekşiruv** qatorida **Tekşirilmagan** deb yoziladi, fayl esa baribir óqiladi. Tekşiruv sozlangan bólsa, xavfli deb topilgan fayl **Rad etilgan** holatiga ótadi, heç qaçon óqilmaydi va qidiruvda çiqmaydi. Bunday faylning **Virusga tekşiruv** qatorida **Xavfli: virus topildi** deb yoziladi va uni heç kim yuklab ola olmaydi. **Tekşiruv oxiriga yetmadi** deb yozilgan bólsa, fayl xavfsiz ekani hali noma’lum.

## Nima óqiladi va nima óqilmaydi

| Fayl | Nima óqilmaydi |
|---|---|
| PDF | Faqat rasmdan iborat sahifalar. Tanlab bóladigan matni yóq yoki himoyalangan fayl rad etiladi |
| Word | Yuqori va quyi kolontitullar, izohlar va ózgarişlarni kuzatiş rejimida óçirilgan matn |
| PowerPoint | Ma’ruzaçi izohlari |
| Matn, Markdown, CSV, HTML va JSON | UTF-8 formatida saqlanmagan fayllar rad etiladi |

Rasmlar heç qaçon óqilmaydi. Juda uzun fayl butunlay rad etiladi: PDF’da 5 000 dan ortiq sahifa, 2 000 dan ortiq slayd yoki varaq, 20 000 dan ortiq parça bólsa. Fayl siǵişi uçun heç qaçon qisqartirilmaydi.

Rad etilgan versiyani óqişga qayta urinilmaydi. Faylni tuzating va yangi versiya sifatida yuklang.

## 2-bosqiç: ma’no bóyiça qidiruv

Sózlar bóyiça qidiruv siz yozgan sózlarni topadi. Ma’no bóyiça qidiruv esa şu fikr boşqa sózlar bilan aytilgan parçani ham topişi mumkin. Bunga tayyorlaş uçun Ensemus **hujjatdagi har bir parçaning matnini** AI modeliga yuboradi, model esa ma’noni bildiradigan sonlarni qaytaradi. Ensemus bu sonlarni hujjat bilan birga saqlaydi.

Bu bosqiçda quyidagi şartlarning hammasi bajarilmaguniça heç narsa yuborilmaydi:

- Taşkilot egasi yoki administrator aynan şu hujjat yoki şu ulaniş uçun **Hujjatlarni qidiruvga tayyorlaş** ruxsatini bergan. Butun taşkilot uçun berilgan ruxsat hujjatlarni qidiruvga tayyorlaşga tegişli emas.
- Ruxsatning muddati tugamagan, u bekor qilinmagan va hujjatning maxfiylik darajasiga tóǵri keladi.
- Ruxsatni bergan xodim hujjatni óqiy oladi.
- Model sinovdan ótgan va yoqilgan, kompaniya byudjeti ham bu murojaatga yetadi.

Parçalar guruh-guruh yuboriladi va har safar bu şartlar qayta tekşiriladi. Yarim yólda ulardan biri bajarilmay qolsa, qolgan parçalar yuborilmaydi. Yuborib bólingan matnni qaytarib olib bólmaydi.

## Ruxsat beriş

1. **Boşqaruv** bólimini, keyin **AI modellari**, keyin **Bilimlar bazasi uçun AI ruxsatlari** sahifasini oçing. Buni faqat taşkilot egasi va administratorlar qila oladi.
2. **Iş turi** maydonida **Hujjatlarni qidiruvga tayyorlaş** variantini tanlang. **Qamrovi** maydonida bitta manba yoki bitta ulanişni tanlang.
3. **Manba kodi** maydoniga hujjat sahifasi manzilining oxirgi qismini yozing. Ulaniş tanlangan bólsa, **Ulaniş kodi** maydonini tóldiring.
4. **Ma’no bóyiça qidiruvga tayyorlaş** bandini va sinovdan ótgan modelni belgilang. **Ruxsat etilgan eng yuqori maxfiylik darajasi**, çegaralar va amal qiliş muddatini tanlang.
5. **Ruxsat beriş** tugmasini bosing. Autentifikator ilovasidan yangi kod kerak bóladi.

Avvaldan qóşilgan hujjatlar darhol emas, keyinroq, davriy tekşiruvda qidiruvga tayyorlanadi. Bu bajarilmasa, sahifada **Ma’no bóyiça qidiruvni sozlab bólmadi. Sózlar bóyiça qidiruv işlayveradi.** deb yoziladi. Óşa ruxsat bilan qayta urinilmaydi. Uni bekor qiling va yangisini bering.

**Ruxsatni bekor qiliş** yangi murojaatlarni tóxtatadi. Qidiruvga tayyorlab bólingan ma’lumotlar óçirilmaydi.

## Hozirça nimalar işlamaydi

- **Ruxsat berilmagan hujjat faqat sózlari bóyiça qidiriladi.** Uning sahifasida **Bu hujjat uçun ma’no bóyiça qidiruv óçiq, çunki uni tayyorlaşga heç qaysi AI modeliga ruxsat berilmagan.** deb yoziladi. Heç narsa yuborilmagan bóladi.
- **Hujjatlardan parça topiş** va [kompaniya bóylab qidiruv](search.md) faqat sózlardan foydalanadi. Ma’no bóyiça qidiruvga tayyorlangan hujjat uçun ham şunday.

## Matn modelga yana qaçon yuboriladi

Matn boşqa hollarda ham modelga yuborilişi mumkin, ular uçun **Hujjatlarni qidiruvga tayyorlaş** ruxsati kerak emas.

- **Yordamçilar.** Yordamçining sozlamalarida hujjat belgilangan bólsa, işga tuşiriş paytida uning parçalari yordamçi foydalanadigan modelga yuborilişi mumkin. Bunda yordamçi kim uçun işlayotgan bólsa, óşa xodimning ruxsatlari va kompaniyangizning ma’lumotlarga oid qoidalari amal qiladi.
- **Savollar.** Kimdir **Bilimlar bazasi** sahifasida yoki biror dastur [oçiq API](public-api.md) orqali savol bersa, savol va parçalar **Savolga javob beriş** ruxsati bor modelga yuboriladi. [Bilimlar bazasi va manbali javoblar](knowledge-and-citations.md) sahifasiga qarang.

[Maxfiylik darajalari va qaysi ma’lumotlar taşqariga çiqadi](data-classes-and-egress.md) sahifasiga qarang.
