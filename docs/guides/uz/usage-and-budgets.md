---
title: Foydalaniş va byudjetlar
---

# Foydalaniş va byudjetlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

**Budgets and usage** (byudjetlar va foydalaniş) sahifasi agentlar qança sarflaşi mumkinligini, qança sarflaganini va ba’zilari nima uçun tóxtatilganini kórsatadi. Byudjet belgilanmagan bólsa, heç bir agent işga tuşa olmaydi. Byudjet óz-ózidan belgilanmaydi, uni sizning órningizga heç narsa belgilab bermaydi.

Sahifa taşkilotingiz manzili ostidagi `/settings/budgets` yólida joylaşgan. Asosiy menyuda unga hali havola yóq.

## Kim foydalana oladi

Sahifani taşkilot egalari va administratorlari kóra oladi va byudjetlarni ham ular belgilaydi. Boşqa har qanday odam mavjud bólmagan sahifa uçun çiqadigan **Not found** (topilmadi) javobining ózini oladi.

## Byudjet belgilaş

1. **Month** (oy) ostida oyni tanlang va **Show** (kórsatiş) tugmasini bosing. Oylar UTC vaqti bóyiça hisoblanadi va sahifa joriy oy bilan oçiladi.
2. Óşa oyning **Budgets for** (şu oy uçun byudjetlar) bólimida byudjet nimaga tegişli ekanini **Applies to** (nimaga tegişli) maydonida tanlang: **This organization** (şu taşkilot) yoki agentning naşr qilingan bitta versiyasi.
3. **Limit in US dollars** (AQŞ dollaridagi çegara) maydonini tóldiring va **Set budget** (byudjetni belgilaş) tugmasini bosing.

Byudjet bir oyga amal qiladi, şuning uçun yangi oyga yangisi kerak. Uni qayta belgilasangiz, çegara almaşadi, allaqaçon sarflangan va band qilingan summalar esa óz holiça qoladi. Çegarani sarflangan summadan past qilib belgilaş ham mumkin: bu modelga qilinadigan yangi murojaatlarni tóxtatadi, lekin heç narsani qaytarib olmaydi.

Agent versiyasining byudjeti taşkilot byudjeti içida turadi. Modelga har bir murojaat ikkalasiga ham siǵişi kerak.

## Foydalaniş kórsatkiçlarini óqiş

| Siz kórasiz | Bu nimani anglatadi |
|---|---|
| **Spend** (sarflangan) yoki **Estimated spend** (taxminiy sarf) | Óşa oydagi murojaatlar qançaga tuşgani. Uning biror qismi taxminiy bólsa, **Estimated spend** deb yoziladi |
| **Held for calls in progress** (davom etayotgan murojaatlar uçun band qilingan) | Hali tugamagan murojaatlar uçun ajratib qóyilgan summa. Şu sabab ikki murojaat byudjetning oxirgi qoldiǵini baravar ola olmaydi |
| **Organization limit** (taşkilot çegarasi) | Taşkilotning óşa oydagi byudjeti yoki **Not set** (belgilanmagan) |
| **Tokens sent and received** (yuborilgan va olingan tokenlar) | Har bir yónaliş bóyiça ólçangan tokenlar |

**Taxminiy summalar haqiqiy hisobdan yuqori bólişi mumkin.** Ular narxlar jadvallaringizdan olinadi, javobi yóqolgan murojaat esa u turişi mumkin bólgan eng yuqori narxda hisoblanadi. Şuning uçun kórsatilgan summa provayderingiz hisob-fakturasidagidan yuqori bólişi mumkin. Bu ataylab şunday qilingan: byudjet murojaatni ortiqça hisoblaşi mumkin, lekin birortasini unutib qoldirmasligi kerak.

Hozirça heç bir agent işga tuşa olmaydi, şuning uçun işga tuşirişlar paydo bólguniça bu raqamlar nolda turadi. [Agentlar va işga tuşirişlar](agents-and-runs.md) sahifasiga qarang.

## Rejimlar órtasidagi farqlar

| | Ensemus Cloud | Óz model provayderingiz yoki óz órnatmangiz |
|---|---|---|
| **What this organization has** (bu taşkilotda nima bor) | Hisobingizga kiritilmaguniça heç narsa. Siz **Nothing is included yet, so agents cannot run.** (Hali heç narsa kiritilmagan, şuning uçun agentlar işga tuşa olmaydi.) yozuvini kórasiz | **Running agents** (agentlarni işga tuşiriş) va **Calling a model** (modelga murojaat qiliş), çunki modellaringiz uçun ózingiz tólaysiz |
| **Raqamlar** | **Spend**, uning biror qismi taxminiy bólmasa | Har doim taxminiy va şu qator bilan: **Ensemus does not bill for this usage: your model provider does.** (Ensemus bu foydalaniş uçun hisob yozmaydi: buni model provayderingiz qiladi.) |

Bu sahifada narxlar ham, beriladigan miqdorlar ham kórsatilmaydi.

## Rad etganda

- **"No budget is set for this month, so agents cannot run in it."** (Bu oy uçun byudjet belgilanmagan, şuning uçun bu oyda agentlar işga tuşa olmaydi.) Bu byudjetlar róyxati bóş ekanini bildiradi. Óşa oy uçun byudjet belgilang.
- **"Please check the details and try again."** (Ma’lumotlarni tekşirib, qayta urinib kóring.) Çegara oddiy son bólişi, kasr qismi kópi bilan olti xonali bólişi va valyuta belgisisiz yozilişi kerak. Agent versiyasi boşqa taşkilotga tegişli bólsa ham şuni kórasiz: byudjetni faqat óz agentingizga belgilay olasiz.
- **"You do not have permission to do that."** (Buni qilişga ruxsatingiz yóq.) Siz taşkilot egasi yoki administratori emassiz yoxud rolingiz ózgargan. Ulardan biriga murojaat qiling.

Agent heç qaçon byudjet belgilay olmaydi yoki uni oşira olmaydi. Buni faqat odam qila oladi.

## Agentlar nima uçun tóxtatilgan

Bu bólimda óşa oydagi tóxtatişlar kodi va işga tuşirişlar soni bilan kórsatiladi, işning mazmuni esa kórsatilmaydi. Unda uç xil javob bir-biridan ajratilgan, çunki ularning har birida boşqa joyga murojaat qilasiz:

| Siz kórasiz | Kod | Nima qiliş kerak |
|---|---|---|
| **Not included for this organization. This is about the account, not your rules.** (Bu taşkilot uçun kiritilmagan. Gap qoidalaringizda emas, hisobda.) | `ENTITLEMENT_DENIED` | Hisobingizni tekşiring. Bunga qoidalaringiz sabab bólmagan |
| **Stopped by a spending limit, or by a model with no rate card.** (Xarajat çegarasi yoki narxlar jadvali yóq model sababli tóxtatilgan.) | `BUDGET_EXHAUSTED`, `BUDGET_NOT_CONFIGURED`, `RATE_CARD_MISSING`, `COST_LIMIT` | Byudjetni oşiring yoki belgilang yoxud modelga narxlar jadvalini kiriting |
| **Stopped by your organization’s own policy. The account would have allowed it.** (Taşkilotingizning óz qoidalari tóxtatgan. Hisob bunga yól qóygan bólardi.) | `POLICY_DENIED`, `PROFILE_CHANGED` | Óz qoidalaringiz va model profilingizni tekşiring |

Hisobga berilgan huquq murojaatni faqat tóxtata oladi. U qoidalaringiz taqiqlagan narsaga heç qaçon ruxsat bera olmaydi.

## Oçiq API orqali

Xuddi şu javoblarni `GET /api/v1/organizations/<id>/usage?period=2026-01`, `GET /api/v1/organizations/<id>/entitlements` va `POST /api/v1/organizations/<id>/budgets` ham beradi, ruxsat tekşiruvlari ham bir xil. Boşqa taşkilot ma’lumotlari sóralsa, ulardan heç narsa kórsatilmaydi.
