---
title: Foydalaniş va byudjetlar
---

# Foydalaniş va byudjetlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

**Budgets and usage** (byudjetlar va foydalaniş) sahifasi agentlar qança sarflaşi mumkinligini, qança sarflaganini va ba’zilari nima uçun tóxtatilganini kórsatadi. Byudjet belgilanmagan bólsa, heç bir agent işga tuşa olmaydi. Byudjet óz-ózidan belgilanmaydi, uni sizning órningizga heç narsa belgilab bermaydi.

Sahifa taşkilotingiz manzili ostidagi `/settings/budgets` yólida joylaşgan. Unga ótiş uçun **Boşqaruv** bólimini, keyin **Budgets and usage** sahifasini oçing.

## Kim foydalana oladi

Sahifani taşkilot egalari va administratorlari kóra oladi va byudjetlarni ham ular belgilaydi. Boşqa har qanday odam mavjud bólmagan sahifa uçun çiqadigan **Page not found** (sahifa topilmadi) javobining ózini oladi.

## Byudjet belgilaş

1. **Month** (oy) ostida oyni tanlang va **Show month** (oyni kórsatiş) tugmasini bosing. Oylar UTC vaqti bóyiça hisoblanadi va sahifa joriy oy bilan oçiladi.
2. Óşa oyning **Budgets for** (şu oy uçun byudjetlar) bólimida byudjet nimaga tegişli ekanini **Applies to** (nimaga tegişli) maydonida tanlang: **The whole company** (butun kompaniya) yoki agentning naşr qilingan bitta versiyasi.
3. **Limit in US dollars** (AQŞ dollaridagi çegara) maydonini tóldiring va **Set budget** (byudjetni belgilaş) tugmasini bosing.

Byudjet bir oyga amal qiladi, şuning uçun yangi oyga yangisi kerak. Uni qayta belgilasangiz, çegara almaşadi, allaqaçon sarflangan va band qilingan summalar esa óz holiça qoladi. Çegarani sarflangan summadan past qilib belgilaş ham mumkin: bu modelga qilinadigan yangi murojaatlarni tóxtatadi, lekin heç narsani qaytarib olmaydi.

Agent versiyasining byudjeti taşkilot byudjeti içida turadi. Modelga har bir murojaat ikkalasiga ham siǵişi kerak.

## Foydalaniş kórsatkiçlarini óqiş

| Siz kórasiz | Bu nimani anglatadi |
|---|---|
| **Spend** (sarflangan) yoki **Estimated spend** (taxminiy sarf) | Óşa oydagi murojaatlar qançaga tuşgani. Uning biror qismi taxminiy bólsa, **Estimated spend** deb yoziladi |
| **Held for work in progress** (bajarilayotgan iş uçun band qilingan) | Hali tugamagan murojaatlar uçun ajratib qóyilgan summa. Şu sabab ikki murojaat byudjetning oxirgi qoldiǵini baravar ola olmaydi |
| **Company limit** (kompaniya çegarasi) | Taşkilotning óşa oydagi byudjeti yoki **Not set** (belgilanmagan) |
| **Tokens sent and received** (yuborilgan va olingan tokenlar) | Har bir yónaliş bóyiça ólçangan tokenlar |

**Taxminiy summalar haqiqiy hisobdan yuqori bólişi mumkin.** Ular narxlar jadvallaringizdan olinadi, javobi yóqolgan murojaat esa u turişi mumkin bólgan eng yuqori narxda hisoblanadi. Şuning uçun kórsatilgan summa provayderingiz hisob-fakturasidagidan yuqori bólişi mumkin. Bu ataylab şunday qilingan: byudjet murojaatni ortiqça hisoblaşi mumkin, lekin birortasini unutib qoldirmasligi kerak.

Óşa oyda modelga birinçi murojaat qilinmaguniça sarf va token kórsatkiçlari nolda turadi. [Agentlar va işga tuşirişlar](agents-and-runs.md) sahifasiga qarang.

## Rejimlar órtasidagi farqlar

| | Ensemus Cloud | Óz model provayderingiz yoki óz órnatmangiz |
|---|---|---|
| **What your plan includes** (tarifingizga nimalar kiradi) | Tarifingizga kiritilmaguniça heç narsa. Siz **Nothing included yet** (hali heç narsa kiritilmagan) yozuvini kórasiz va agentlar işga tuşa olmaydi | Óz órnatmangizda **Running assistants** (yordamçilarni işga tuşiriş) va **Calling a model** (modelga murojaat qiliş). Ensemus Cloud’da óz model provayderingiz bilan işlasangiz, tarifingizga nima kirsa, óşa |
| **Raqamlar** | **Spend**, uning biror qismi taxminiy bólmasa | Har doim taxminiy va şu qator bilan: **Ensemus does not bill for this usage: the company behind your AI model does.** (Ensemus bu foydalaniş uçun hisob yozmaydi: buni AI modelingizni taqdim etuvçi kompaniya qiladi.) |

Bu sahifada narxlar kórsatilmaydi. **What your plan includes** ostida **Credits left** (qolgan kreditlar), **Credits included each period** (har bir davrga beriladigan kreditlar) va **Active member limit** (faol a’zolar çegarasi) kórsatiladi, óqiladigan raqam bólmasa, **Unavailable** (mavjud emas) deb yoziladi.

## Rad etganda

- **"No budget for this month".** (Bu oy uçun byudjet yóq.) Bu byudjetlar róyxati bóş ekanini bildiradi. Óşa oy uçun byudjet belgilang.
- **"Please check the details and try again."** (Ma’lumotlarni tekşirib, qayta urinib kóring.) Çegara oddiy son bólişi, kasr qismi kópi bilan olti xonali bólişi va valyuta belgisisiz yozilişi kerak. Agent versiyasi boşqa taşkilotga tegişli bólsa ham şuni kórasiz: byudjetni faqat óz agentingizga belgilay olasiz.
- **"Page not found".** (Sahifa topilmadi.) Siz taşkilot egasi yoki administratori emassiz yoxud rolingiz ózgargan. Ulardan biriga murojaat qiling.

Agent heç qaçon byudjet belgilay olmaydi yoki uni oşira olmaydi. Buni faqat odam qila oladi.

## Yordamçilar nima uçun tóxtatilgan (Why assistants were stopped)

Bu bólimda óşa oydagi tóxtatişlar sababi va işga tuşirişlar soni bilan kórsatiladi, işning mazmuni esa kórsatilmaydi. Unda uç xil javob bir-biridan ajratilgan, çunki ularning har birida boşqa joyga murojaat qilasiz:

| Siz kórasiz | Uning ostidagi satr | Nima qiliş kerak |
|---|---|---|
| **Not included for this organization. This is about the account, not your rules.** (Bu taşkilot uçun kiritilmagan. Gap qoidalaringizda emas, hisobda.) | "Your plan does not include this." (Tarifingizga bu kirmaydi.) | Hisobingizni tekşiring. Ensemus Cloud’da óz model provayderingizsiz işlasangiz, modelga keyingi murojaat uçun kredit yetmay qolganda ham şuni kórasiz, şuning uçun **Credits left** qiymatini ham tekşiring. Bunga qoidalaringiz sabab bólmagan |
| **Stopped by a spending limit, or by an AI model with no prices set.** (Xarajat çegarasi yoki narxlari belgilanmagan AI modeli sababli tóxtatilgan.) | "The spending limit has been reached." (Xarajat çegarasiga yetildi.), "No spending limit has been set yet." (Xarajat çegarasi hali belgilanmagan.), "The AI model has no prices set, so its cost could not be tracked." (AI modelining narxlari belgilanmagan, şuning uçun uning xarajatini hisoblab bólmadi.) yoki "It could not be confirmed as allowed, so nothing was sent." (Bunga ruxsat borligini tasdiqlab bólmadi, şuning uçun heç narsa yuborilmadi.) | Byudjetni oşiring yoki belgilang yoxud modelga narxlar jadvalini kiriting |
| **Stopped by your organization’s own policy. The account would have allowed it.** (Taşkilotingizning óz qoidalari tóxtatgan. Hisob bunga yól qóygan bólardi.) | "It could not be confirmed as allowed, so nothing was sent." (Bunga ruxsat borligini tasdiqlab bólmadi, şuning uçun heç narsa yuborilmadi.) yoki "The AI model’s settings changed while this was being decided." (Bu hal qilinayotganda AI modelining sozlamalari ózgardi.) | Óz qoidalaringiz va model profilingizni tekşiring |

Hisobga berilgan huquq murojaatni faqat tóxtata oladi. U qoidalaringiz taqiqlagan narsaga heç qaçon ruxsat bera olmaydi.

## Oçiq API orqali

Xuddi şu javoblarni `GET /api/v1/organizations/<id>/usage?period=2026-01`, `GET /api/v1/organizations/<id>/entitlements` va `POST /api/v1/organizations/<id>/budgets` ham beradi, ruxsat tekşiruvlari ham bir xil. Boşqa taşkilot ma’lumotlari sóralsa, ulardan heç narsa kórsatilmaydi.
