---
title: Foydalaniş va byudjetlar
---

# Foydalaniş va byudjetlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

**Byudjet va foydalaniş** sahifasida yordamçilar qança sarflaşi mumkinligi, qança sarflagani va ba’zilari nima uçun tóxtatilgani kórinadi. Byudjet belgilanmagan bólsa, heç bir yordamçi işga tuşa olmaydi. Byudjet óz-ózidan paydo bólmaydi, uni ózingiz belgilaysiz.

Sahifa taşkilotingiz manzilidagi `/settings/budgets` yólida joylaşgan. Unga ótiş uçun **Boşqaruv** bólimini, keyin **Byudjet va foydalaniş** sahifasini oçing.

## Kim foydalana oladi

Sahifani taşkilot egalari va administratorlari kóradi, byudjetlarni ham ular belgilaydi. Boşqalar uçun mavjud bólmagan sahifadagi kabi **Sahifa topilmadi** javobi çiqadi.

## Byudjet belgilaş

1. **Oy** ostida oyni tanlang va **Oyni kórsatiş** tugmasini bosing. Oylar UTC vaqti bóyiça hisoblanadi, sahifa joriy oy bilan oçiladi.
2. **Byudjet:** sózi va óşa oy kórsatilgan bólimda **Kimga taalluqli** maydonini tóldiring: **Butun kompaniya** yoki yordamçining e’lon qilingan bitta versiyasi.
3. **Çegara, AQŞ dollarida (masalan, 50.25)** maydonini tóldiring va **Byudjetni belgilaş** tugmasini bosing.

Byudjet bir oyga amal qiladi, şuning uçun har bir yangi oyga alohida byudjet kerak. Qayta belgilasangiz, çegara almaşadi, allaqaçon sarflangan va band qilingan summalar esa óz holiça qoladi. Çegarani sarflangan summadan past qilib belgilaş ham mumkin: bunda modelga yangi murojaatlar tóxtaydi, lekin sarflangan pul qaytmaydi.

Yordamçi versiyasining byudjeti taşkilot byudjeti içida turadi. Modelga har bir murojaat ikkalasiga ham siǵişi kerak.

## Foydalaniş kórsatkiçlarini óqiş

| Siz kórasiz | Bu nimani anglatadi |
|---|---|
| **Xarajat** yoki **Taxminiy xarajat** | Óşa oyda modelga qilingan murojaatlar narxi. Uning biror qismi taxminiy bólsa, **Taxminiy xarajat** deb yoziladi |
| **Bajarilayotgan işlar uçun band qilingan** | Hali tugamagan murojaatlar uçun ajratib qóyilgan summa. Şu tufayli ikkita murojaat byudjetning oxirgi qoldiǵini bir vaqtda ola olmaydi |
| **Kompaniya çegarasi** | Taşkilotning óşa oydagi byudjeti yoki **Belgilanmagan** |
| **Yuborilgan va olingan tokenlar** | Har bir yónaliş bóyiça ólçangan tokenlar soni |

**Taxminiy summalar haqiqiy hisobdan yuqori bólişi mumkin.** Ular siz kiritgan narxlar jadvalidan hisoblanadi, javobi yetib kelmagan murojaat esa eng yuqori narxda hisobga olinadi. Şuning uçun kórsatilgan summa provayderingiz hisob-fakturasidagidan kóp bólişi mumkin. Bu ataylab şunday qilingan: byudjet murojaatni ortiqça hisoblaşi mumkin, lekin birortasini ham qoldirib ketmasligi kerak.

Óşa oyda modelga birinçi murojaat qilinmaguniça xarajat va tokenlar soni nolda turadi. [Yordamçilar va ularni işga tuşiriş](agents-and-runs.md) sahifasiga qarang.

## Rejimlar órtasidagi farqlar

| | Ensemus Cloud | Óz AI provayderingiz yoki óz serveringizdagi Ensemus |
|---|---|---|
| **Tarifingizga nimalar kiradi** | Tarifingizga kiritilmaguniça heç narsa. Siz **Hali heç narsa kirmagan** yozuvini kórasiz va yordamçilar işga tuşa olmaydi | Óz serveringizda **Yordamçilarni işga tuşiriş** va **AI modelidan foydalaniş**. Ensemus Cloud’da óz AI provayderingiz bilan işlasangiz, tarifingizga nima kirsa, óşa |
| **Raqamlar** | **Xarajat**, uning biror qismi taxminiy bólmasa | Har doim taxminiy va şu qator bilan: **Buning uçun Ensemus pul olmaydi: hisobni AI modelingiz provayderi çiqaradi.** |

Bu sahifada narxlar kórsatilmaydi. **Tarifingizga nimalar kiradi** ostida **Qolgan kreditlar**, **Har bir davr uçun kreditlar** va **Faol xodimlarning eng kóp soni** kórsatiladi. Raqamni aniqlab bólmasa, **Ma’lumot yóq** deb yoziladi.

## Rad etilganda

- **“Bu oy uçun byudjet belgilanmagan”.** Byudjetlar róyxati bóş. Óşa oy uçun byudjet belgilang.
- **“Kiritilgan ma’lumotlarni tekşiring va qayta urinib kóring.”** Çegara oddiy son bólişi, kasr qismi kópi bilan olti xonali bólişi va valyuta belgisisiz yozilişi kerak. Yordamçi versiyasi boşqa taşkilotga tegişli bólsa ham şuni kórasiz: byudjetni faqat óz yordamçingizga belgilay olasiz.
- **“Sahifa topilmadi”.** Siz taşkilot egasi yoki administratori emassiz yoxud rolingiz ózgargan. Ulardan biriga murojaat qiling.

Yordamçi heç qaçon byudjet belgilay olmaydi va uni oşira olmaydi. Buni faqat inson qila oladi.

## Yordamçilar nega tóxtatilgan

Bu bólimda óşa oydagi tóxtatişlar sababi va işga tuşirişlar soni bilan kórsatiladi, vazifaning mazmuni esa kórsatilmaydi. Uç xil sabab bir-biridan ajratilgan, çunki har birini boşqa joyda hal qiliş kerak:

| Siz kórasiz | Uning ostidagi qator | Nima qiliş kerak |
|---|---|---|
| **Taşkilotingiz uçun bu imkoniyat yoqilmagan. Sabab qoidalaringizda emas, hisobingizda.** | “Bu sizning tarifingizga kirmaydi.” | Hisobingizni tekşiring. Ensemus Cloud’da óz AI provayderingizsiz işlasangiz, modelga keyingi murojaat uçun kredit yetmay qolganda ham şuni kórasiz, şuning uçun **Qolgan kreditlar** qiymatini ham tekşiring. Bunga qoidalaringiz sabab bólmagan |
| **Xarajat çegarasi yoki AI modeli narxlari kiritilmagani sababli tóxtatildi.** | “Xarajat çegarasiga yetildi.”, “Xarajat çegarasi hali belgilanmagan.”, “AI modeli uçun narxlar kiritilmagan, şuning uçun xarajatni hisoblab bólmas edi.” yoki “Ruxsat borligini tasdiqlab bólmadi, şuning uçun heç narsa yuborilmadi.” | Byudjetni oşiring yoki belgilang yoxud model uçun narxlar jadvalini kiriting |
| **Taşkilotingizning óz qoidasi bóyiça tóxtatildi. Hisobingiz bunga ruxsat bergan bólardi.** | “Ruxsat borligini tasdiqlab bólmadi, şuning uçun heç narsa yuborilmadi.” yoki “Qaror qabul qilinayotgan paytda AI modelining sozlamalari ózgardi.” | Óz qoidalaringiz va AI modeli sozlamalarini tekşiring |

Tarifdagi huquq murojaatni faqat tóxtata oladi. U qoidalaringiz taqiqlagan narsaga heç qaçon ruxsat bera olmaydi.

## Oçiq API orqali

Xuddi şu ma’lumotlarni `GET /api/v1/organizations/<id>/usage?period=2026-01`, `GET /api/v1/organizations/<id>/entitlements` va `POST /api/v1/organizations/<id>/budgets` sórovlari ham beradi, ruxsatlar ham xuddi şunday tekşiriladi. Boşqa taşkilot ma’lumotlari sóralsa, ulardan heç narsa kórsatilmaydi.
