---
title: Foydalaniş va byudjetlar
---

# Foydalaniş va byudjetlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Yordamçilar qança sarflaşi mumkin, qança sarflagan va ba’zilari nega tóxtatilgan — hammasi **Byudjet va foydalaniş** sahifasida kórinadi. Byudjet belgilanmasa, heç bir yordamçi iş boşlamaydi. Byudjet ózi paydo bólmaydi, uni siz belgilaysiz.

Sahifa manzili taşkilotingiz manzilidan keyin `/settings/budgets` bilan tugaydi. Oçiş uçun **Boşqaruv** bólimini, keyin **Byudjet va foydalaniş** sahifasini oçing.

## Kim foydalana oladi

Sahifani taşkilot egalari va administratorlar kóradi, byudjetlarni ham ular belgilaydi. Boşqalarda **Sahifa topilmadi** deb çiqadi, xuddi bunday sahifa umuman yóqdagi kabi.

## Byudjet belgilaş

1. **Oy** ostida oyni tanlang va **Oyni kórsatiş** tugmasini bosing. Oylar UTC vaqti bóyiça hisoblanadi, sahifa oçilganda şu oy kórinadi.
2. Nomi **Byudjet:** bilan boşlanadigan óşa oy bólimida **Kimga taalluqli** maydonini tóldiring: **Butun kompaniya** yoki yordamçining e’lon qilingan bitta versiyasi.
3. **Çegara, AQŞ dollarida (masalan, 50.25)** maydonini tóldiring va **Byudjetni belgilaş** tugmasini bosing.

Byudjet bir oyga amal qiladi, şuning uçun har oy yangi byudjet kerak. Qayta belgilasangiz, faqat çegara ózgaradi, sarflangan va band qilingan summalar óz holiça qoladi. Çegarani sarflangan summadan past qóysa ham bóladi: modelga yangi murojaatlar tóxtaydi, lekin sarflangan pul qaytmaydi.

Yordamçi versiyasining byudjeti taşkilot byudjeti içida turadi. Modelga har bir murojaat ikkalasiga ham siǵişi kerak.

## Foydalaniş kórsatkiçlarini óqiş

| Ekrandagi yozuv | Bu nima degani |
|---|---|
| **Xarajat** yoki **Taxminiy xarajat** | Óşa oyda modelga murojaatlar narxi. Uning biror qismi taxminiy bólsa, **Taxminiy xarajat** deb yoziladi |
| **Bajarilayotgan işlar uçun band qilingan** | Hali tugamagan murojaatlarga ajratib qóyilgan summa. Şunda ikkita murojaat byudjetning oxirgi qoldiǵini bir vaqtda sarflab yubormaydi |
| **Kompaniya çegarasi** | Taşkilotning óşa oydagi byudjeti yoki **Belgilanmagan** |
| **Yuborilgan va olingan tokenlar** | Modelga yuborilgan va undan olingan tokenlarning ólçangan soni |

**Taxminiy summalar haqiqiy hisobdan yuqori bólişi mumkin.** Ular siz kiritgan narxlar jadvalidan hisoblanadi, javobi kelmagan murojaat esa eng yuqori narxda hisoblanadi. Şuning uçun summa provayder hisob-fakturasidagidan kóp çiqişi mumkin. Bu ataylab şunday: byudjet ortiqça hisoblasa ham mayli, lekin birorta murojaatni ótkazib yubormasligi kerak.

Óşa oyda modelga birinçi murojaat bólmagunça xarajat va tokenlar soni nolda turadi. [Yordamçilar va ularni işga tuşiriş](agents-and-runs.md) sahifasiga qarang.

## Rejimlar órtasidagi farqlar

| | Ensemus Cloud | Óz AI provayderingiz yoki óz serveringizdagi Ensemus |
|---|---|---|
| **Tarifingizga nimalar kiradi** | Tarifingizga biror narsa qóşilmagunça heç narsa. **Hali heç narsa kirmagan** deb yoziladi va yordamçilar iş boşlay olmaydi | Óz serveringizda **Yordamçilarni işga tuşiriş** va **AI modelidan foydalaniş**. Ensemus Cloud’da óz AI provayderingiz bilan işlasangiz, tarifingizga nima kirsa, óşa |
| **Raqamlar** | **Xarajat**, uning biror qismi taxminiy bólmasa | Har doim taxminiy va şu qator bilan: **Buning uçun Ensemus pul olmaydi: hisobni AI modelingiz provayderi çiqaradi.** |

Bu sahifada narxlar kórsatilmaydi. **Tarifingizga nimalar kiradi** ostida **Qolgan kreditlar**, **Har bir davr uçun kreditlar** va **Faol xodimlarning eng kóp soni** kórsatiladi. Raqamni aniqlab bólmasa, **Ma’lumot yóq** deb yoziladi.

## Amal bajarilmasa

- **“Bu oy uçun byudjet belgilanmagan”.** Byudjetlar róyxati bóş. Şu oyga byudjet belgilang.
- **“Ma’lumotlarni tekşirib, qayta urinib kóring.”** Çegara oddiy son bólişi, kasr qismi kópi bilan olti xonali bólişi va valyuta belgisisiz yozilişi kerak. Yordamçi versiyasi boşqa taşkilotga tegişli bólsa ham şuni kórasiz: byudjetni faqat óz yordamçingizga belgilay olasiz.
- **“Sahifa topilmadi”.** Siz taşkilot egasi yoki administrator emassiz yoki rolingiz ózgargan. Ulardan biriga murojaat qiling.

Yordamçi byudjetni heç qaçon belgilay ham, oşira ham olmaydi. Buni faqat inson qiladi.

## Yordamçilar nega tóxtatilgan

Bu bólimda óşa oyda yordamçilar neça marta va nima sababdan tóxtatilgani kórinadi, vazifaning mazmuni kórinmaydi. Uç xil sabab alohida turadi, çunki har biri boşqa joyda hal qilinadi:

| Ekrandagi yozuv | Uning ostidagi qator | Nima qiliş kerak |
|---|---|---|
| **Taşkilotingiz uçun bu imkoniyat yoqilmagan. Sabab qoidalaringizda emas, hisobingizda.** | “Bu sizning tarifingizga kirmaydi.” | Hisobingizni tekşiring. Ensemus Cloud’da óz AI provayderingizsiz işlasangiz, modelga keyingi murojaat uçun kredit yetmay qolganda ham şu yozuv çiqadi, şuning uçun **Qolgan kreditlar** qiymatini ham kóring. Bunga qoidalaringiz sabab emas |
| **Xarajat çegarasi sababli yoki AI modeli narxlari kiritilmagani uçun tóxtatildi.** | “Xarajat çegarasiga yetildi.”, “Xarajat çegarasi hali belgilanmagan.”, “AI modelining narxi kiritilmagan, şuning uçun xarajatni hisoblab bólmasdi.” yoki “Bunga ruxsat bor-yóqligi aniq bólmadi, şuning uçun heç narsa yuborilmadi.” | Byudjetni oşiring yoki belgilang yoki model uçun narxlar jadvalini kiriting |
| **Taşkilotingizning óz qoidasi bóyiça tóxtatildi. Hisobingiz bunga ruxsat bergan bólardi.** | “Bunga ruxsat bor-yóqligi aniq bólmadi, şuning uçun heç narsa yuborilmadi.” yoki “Qaror qilinayotganda AI modelining sozlamalari ózgarib qoldi.” | Óz qoidalaringiz va AI modeli sozlamalarini tekşiring |

Tarif murojaatni faqat tóxtatişi mumkin. Qoidalaringiz taqiqlagan narsaga u heç qaçon ruxsat bermaydi.

## Oçiq API orqali

Xuddi şu ma’lumotlarni `GET /api/v1/organizations/<id>/usage?period=2026-01`, `GET /api/v1/organizations/<id>/entitlements` va `POST /api/v1/organizations/<id>/budgets` sórovlari ham beradi, ruxsatlar ham xuddi şunday tekşiriladi. Boşqa taşkilot ma’lumotlari sóralsa, ulardan heç narsa kórsatilmaydi.
