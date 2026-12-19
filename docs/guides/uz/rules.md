---
title: Qoidalar
---

# Qoidalar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Qoida iş ustida ózi amal bajaradi. Qoidalarni egalar va administratorlar yaratadi. Qoida uni saqlagan odam nomidan va óşa paytdagi huquqlari doirasida işlaydi.

## Qoida yaratiş

1. **Işlar** sahifasining pastidagi **Automation** (avtomatlaştiriş), keyin **Open rules** (qoidalarni oçiş) havolasini bosing.
2. **New rule** (yangi qoida) ostida nima bólişi kerakligini ingliz tilida yozing, masalan "If overdue 2 days, reassign to Aziz and alert" (muddati 2 kun ótsa, Azizga topşir va ogohlantir).
3. **Draft the rule** (qoida qoralamasini tuziş) tugmasini bosing, qoralamani tekşiring va **Save rule** (qoidani saqlaş) tugmasini bosing.

Qoidalar sahifasi tuşunadigan boşqa gaplar:

- "When due in 3 days, alert the owner" (muddatiga 3 kun qolganda egasini ogohlantir)
- "When status changes to blocked, alert me" (holati "bloklangan"ga ózgarsa, meni ogohlantir)
- "When an email arrives, create work and notify me" (xat kelganda iş yarat va menga xabar ber)
- "When a webhook arrives, create work" (webhook kelganda iş yarat)

Ism bitta a’zoning tóliq ismiga aynan mos kelişi kerak. Faqat bitta odamda şunday ism bólsa, ismning ózi ham yetadi.

## Qoidalar nima qila oladi

- Işni kimgadir topşiradi, kimnidir ogohlantiradi, izoh qóşadi yoki muddatni keyinroqqa suradi.
- Xat va webhook qoidalari bitta iş yaratadi va ogohlantira oladi.
- Biror narsa har safar sodir bólganda qoida bir marta işlaydi. Muddat surilsa, muddati ótgan işlar haqidagi qoida yana işlaşga tayyor bóladi.
- Qoidalar faqat ommaviy va içki işlarni hamda faqat qoida egasi kóra oladigan işlarni tekşiradi.
- Qoida qilgan ózgariş boşqa qoidalarni işga tuşirmaydi.

## Qoidaning veb-manzili

Webhook qoidasi óz manzilini bir marta, uni saqlaganingizda kórsatadi. Uni sir saqlang. Unga tanasi JSON bólgan POST sórovini yuboring. `title` va `from` maydonlari yangi işning nomini tóldiradi.

## Qoidani ózgartiriş

Saqlangan qoida óz holiça qoladi. Uni ózgartiriş uçun órniga ózgartirilgan nusxasini qóying.

1. Qoidalar sahifasida qoida yonidagi **Copy and change** (nusxalab ózgartiriş) tugmasini bosing. Şakl avvalgisidan tóldirilgan bóladi.
2. Kerakli joylarini ózgartiring va **Save and end the old one** (saqlaş va avvalgisini tugatiş) tugmasini bosing.

Bitta qadamda yangi qoida boşlanadi va avvalgisi olib taşlanadi. Şundan keyin u sizning nomingizdan harakat qiladi va avvalgisi tóxtatib turilgan bólsa ham yoqilgan bóladi. Qoidani veb-manzil işga tuşirar ekan, manzil ózgarmaydi. U avvalgisi nima qilganining róyxatini saqlab qoladi, şuning uçun óşa muddat yoki voqea bóyiça iş ustida yana harakat qilmaydi. Uni nima işga tuşirişini ózgartirsangiz, u boşidan boşlaydi.

## Qoidani tóxtatib turiş yoki olib taşlaş

Qoidalar sahifasida **Pause** (tóxtatib turiş) yoki **Remove** (olib taşlaş) tugmasini bosing. Egasi kompaniyadan ketgan qoida tóxtatib qóyiladi va bu haqda yozib qóyiladi.
