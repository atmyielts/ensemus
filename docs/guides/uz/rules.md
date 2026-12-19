---
title: Qoidalar
---

# Qoidalar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Qoida vazifalar bóyiça kerakli amalni ózi bajaradi. Qoidalarni taşkilot egalari va administratorlari yaratadi. Qoida uni saqlagan xodim nomidan va uning şu paytdagi huquqlari doirasida işlaydi.

## Qoida yaratiş

1. **Vazifalar** sahifasi pastidagi **Avtomatlaştiriş** havolasini, keyin **Qoidalarni oçiş** havolasini bosing.
2. **Yangi qoida** ostida nima bólişi kerakligini ingliz tilida yozing, masalan, “If overdue 2 days, reassign to Aziz and alert” (muddatidan 2 kun ótsa, vazifa Azizga topşirilsin va bildirişnoma yuborilsin).
3. **Qoida qoralamasini tayyorlaş** tugmasini bosing, qoralamani tekşiring va **Qoidani saqlaş** tugmasini bosing.

Qoidalar sahifasi quyidagi gaplarni ham tuşunadi:

- “When due in 3 days, alert the owner” (muddatiga 3 kun qolganda mas’ul xodimga bildirişnoma yuborilsin)
- “When status changes to blocked, alert me” (vazifa holati “Tósiq bor”ga ózgarsa, menga bildirişnoma yuborilsin)
- “When an email arrives, create work and notify me” (xat kelganda vazifa yaratilsin va menga xabar berilsin)
- “When a webhook arrives, create work” (vebhuk kelganda vazifa yaratilsin)

Ism bitta xodimning tóliq ismiga aynan mos kelişi kerak. Bunday ismli xodim bitta bólsa, ismining ózi yetarli.

## Qoidalar nimalarni qila oladi

- Vazifani xodimga topşiradi, kimgadir bildirişnoma yuboradi, izoh qóşadi yoki muddatni keyinroqqa suradi.
- Xat yoki vebhuk bilan işga tuşadigan qoidalar bitta vazifa yaratadi va bildirişnoma yuborişi mumkin.
- Qoida har bir hodisa uçun bir marta işlaydi. Muddat surilsa, muddati ótgan vazifalar haqidagi qoida yana işga tayyor bóladi.
- Qoidalar faqat “Oçiq” va “Içki” darajadagi hamda qoidani saqlagan xodim kóra oladigan vazifalarga qóllanadi.
- Qoida kiritgan ózgariş boşqa qoidalarni işga tuşirmaydi.

## Qoidaning veb-manzili

Vebhuk bilan işga tuşadigan qoidaning manzili faqat bir marta, uni saqlaganingizda kórsatiladi. Uni sir saqlang. Bu manzilga tanasi JSON bólgan POST sórovini yuboring. `title` va `from` qiymatlaridan yangi vazifaning nomi tuziladi.

## Qoidani ózgartiriş

Saqlangan qoidaning ózi ózgarmaydi. Uni ózgartiriş uçun órniga ózgartirilgan nusxasini qóying.

1. Qoidalar sahifasida qoida yonidagi **Nusxalab ózgartiriş** tugmasini bosing. Şakl eski qoida ma’lumotlari bilan tóldirilgan bóladi.
2. Kerakli joylarini ózgartiring va **Saqlaş va eskisini tóxtatiş** tugmasini bosing.

Yangi qoida boşlanişi va eskisi olib taşlanişi bir vaqtda sodir bóladi. Şundan keyin qoida sizning nomingizdan işlaydi va eskisi tóxtatib turilgan bólsa ham yoqilgan bóladi. Qoida veb-manzil orqali işga tuşadigan bólib qolsa, manzil ózgarmaydi. Eski qoida nimalar qilgani róyxati saqlanadi, şuning uçun yangisi óşa muddat yoki hodisa bóyiça vazifaga qayta qóllanmaydi. Qoidani nima işga tuşirişini ózgartirsangiz, u yangidan boşlaydi.

## Qoidani tóxtatib turiş yoki olib taşlaş

Qoidalar sahifasida **Tóxtatib turiş** yoki **Olib taşlaş** tugmasini bosing. Qoidani saqlagan xodim ketsa, qoida tóxtatib turiladi va bu haqda yozib qóyiladi.
