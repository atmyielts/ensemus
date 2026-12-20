---
title: Qoidalar
---

# Qoidalar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Qoida vazifalarda takrorlanadigan mayda işlarni ózi bajaradi. Qoidalarni taşkilot egalari va administratorlar yaratadi. Qoida uni saqlagan xodim nomidan, óşa xodimning huquqlari bilan işlaydi.

## Qoida yaratiş

1. **Vazifalar** sahifasi pastidagi **Avtomatlaştiriş** havolasini, keyin **Qoidalarni oçiş** havolasini bosing.
2. **Yangi qoida** bólimida nom yozing. **Qaçon** ostida qoidani nima işga tuşirişini tanlang.
3. **Nima qilinsin** ostida kópi bilan beşta qadam tanlang.
4. **Avval mendan sóralsin** ostida **Ha, avval mendan sóralsin** bandini tanlasangiz, qoida tóxtatilgan holda saqlanadi. Darhol işlaşi uçun **Yóq, hozir işga tuşsin** bandini tanlang.
5. **Qoidani saqlaş** tugmasini bosing. Qoida tóxtab turgan bólsa, uni **Kompaniyangiz qoidalari** bólimida óqib çiqing va **Yoqiş** tugmasini bosing.

**Avval mendan sóralsin** qoidani işga tuşirişga tegişli. Yoqilgandan keyin qoida har safar sóramaydi. Har safar xabar oliş uçun ózingizga bildirişnoma yuboradigan qadam qóşing.

**Yoki bir gap bilan yozing** bólimini oçib, qoidani inglizça bitta gap bilan ham yozsa bóladi. **Qoida qoralamasini tayyorlaş** tugmasini bosing, tekşiring va **Qoidani saqlaş** tugmasini bosing. Bunday qoida darhol işlay boşlaydi. Mana şunday gaplarni yoziş mumkin:

- “If overdue 2 days, reassign to Aziz and alert” (muddatidan 2 kun ótsa, vazifa Azizga topşirilsin va bildirişnoma yuborilsin)

- “When due in 3 days, alert the owner” (muddatiga 3 kun qolganda mas’ul xodimga bildirişnoma yuborilsin)
- “When status changes to blocked, alert me” (vazifa holati “Tósiq bor”ga ózgarsa, menga bildirişnoma yuborilsin)
- “When an email arrives, create work and notify me” (xat kelganda vazifa yaratilsin va menga xabar berilsin)
- “When a webhook arrives, create work” (webhook orqali xabar kelganda vazifa yaratilsin)

Xodimning tóliq ismini aynan yozing. Şu ismli xodim bitta bólsa, familiyasiz ham bóladi.

## Qoidalar nimalarni qila oladi

- Vazifani xodimga topşiradi, kimgadir bildirişnoma yuboradi, izoh qóşadi yoki muddatni keyinroqqa suradi.
- Xat yoki webhook bilan işga tuşadigan qoidalar bitta vazifa yaratadi va bildirişnoma yuborişi mumkin.
- Qoida har bir hodisa uçun bir marta işlaydi. Vazifa muddati surilsa, keçikiş haqidagi qoida yana işlaşi mumkin.
- Qoidalar faqat “Oçiq” va “Içki” vazifalarda, qoidani saqlagan xodim kóra oladigan bólsa işlaydi.
- Bir qoida qilgan ózgariş boşqa qoidani işga tuşirmaydi.

## Qoidaning veb-manzili

Webhook bilan işga tuşadigan qoidaning manzili faqat bir marta, uni saqlaganingizda kórsatiladi. Uni sir saqlang. Bu manzilga JSON bilan POST sórovini yuboring. `title` va `from` qiymatlaridan yangi vazifaning nomi tuziladi.

## Qoidani ózgartiriş

Saqlangan qoidani tóǵridan-tóǵri tahrirlab bólmaydi. Nusxasini olib ózgartirasiz va eskisining órniga qóyasiz.

1. Qoidalar sahifasida qoida yonidagi **Nusxalab ózgartiriş** tugmasini bosing. Şakl eski qoida ma’lumotlari bilan tóldirilgan bóladi.
2. Kerakli joylarini ózgartiring va **Saqlaş va eskisini tóxtatiş** tugmasini bosing.

Yangi qoida işga tuşişi bilan eskisi olib taşlanadi. Endi qoida sizning nomingizdan işlaydi. Eskisi tóxtatib turilgan bólsa ham, yangisi yoqilgan bóladi. Qoida avvalgidek veb-manzil orqali işga tuşsa, manzil ózgarmaydi. Eski qoida nimalar qilgani saqlanadi, şuning uçun yangisi óşa muddat yoki hodisa uçun ikkinçi marta işlamaydi. Qoidani nima işga tuşirişini ózgartirsangiz, u yangidan boşlaydi.

## Qoidani tóxtatib turiş yoki olib taşlaş

Qoidalar sahifasida **Tóxtatib turiş** yoki **Olib taşlaş** tugmasini bosing. Qoidani saqlagan xodim işdan ketsa, qoida tóxtab turadi va sababi yozib qóyiladi.
