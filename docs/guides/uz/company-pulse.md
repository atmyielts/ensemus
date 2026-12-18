---
title: Kompaniya holati
---

# Kompaniya holati

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Kompaniya holati keçikkan, tóxtab qolgan yoki muddati tugay deb qolgan işlarni kórsatadigan bitta sahifadir. U kórsatgan har bir narsa signal deb ataladi. Signal yozuvlaringizdagi fakt bólib, yonida u olingan yozuvga havola turadi.

Menyuda **Boş sahifa** bólimini, keyin **Kompaniya holati** sahifasini oçing. Uni taşkilotdagi hamma oça oladi. U faqat siz kóra oladigan işlarni qamrab oladi, şuning uçun ikki kişi turli signallarni kórişi mumkin. **Boş sahifa** ham **Across the company** (kompaniya bóylab) ostida kópi bilan uçta signalni kórsatadi. [Boş sahifangiz](home.md) sahifasiga qarang.

## Siz nimani kórasiz

Avval tórtta raqam turadi: **Open work** (oçiq işlar), **Overdue** (muddati ótgan), **Approvals waiting** (kutayotgan tasdiqlaşlar) va **Need attention** (e’tibor talab qiladiganlar). **Approvals waiting** boşqa odamlar qaror qilişi kerak bólgan tasdiqlaşlarni ham óz içiga oladi.

Ularning ostida signallar ikki guruhga bólingan.

| Guruh | Unda nima deyiladi | Qaçon paydo bóladi |
|---|---|---|
| **Needs attention** (e’tibor talab qiladi) | **The due date has passed** (muddati ótib ketgan) | Muddat kuni UTC bóyiça tóliq tugaganda |
| **Needs attention** | **Waiting for other work that is not finished** (tugallanmagan boşqa işni kutmoqda) | U siz ham kóra oladigan işga boǵliq va óşa iş hali bajarilmagan bólsa |
| **Needs attention** | **The person accountable for it is no longer active** (unga mas’ul odam endi faol emas) | Egasining kiriş huquqi óçirib qóyilgan bólsa |
| **Needs attention** | **Nobody knows yet whether an email was sent** (xat yuborilgan-yuborilmagani hali noma’lum) | Yuboriş natijasi noma’lum bólsa. Iş bajarilgandan keyin ham şu yerda qoladi |
| **Needs attention** | **An email could not be sent** (xatni yuborib bólmadi) | Yuboriş muvaffaqiyatsiz tugaganda |
| **Needs attention** | **An automation stopped before it finished** (avtomatlaştiriş tugamasdan tóxtadi) | Iş jarayoni ijrosi muvaffaqiyatsiz tugaganda |
| **Needs attention** | **An assistant stopped before it finished** (yordamçi işini tugatmasdan tóxtadi) | Işga tuşiriş muvaffaqiyatsiz tugagan, çegaraga yetgan yoki qoida uni tóxtatgan bólsa. Odam tóxtatgan işga tuşiriş bu yerga kirmaydi |
| **Coming up** (yaqinlaşmoqda) | **Due within two days** (muddatiga ikki kun yoki undan kam qoldi) | Muddat yaqin bólganda |
| **Coming up** | **An approval runs out soon** (tasdiqlaş muddati tez orada tugaydi) | Qaror qilişga bir kundan kam vaqt qolganda |

Xat haqidagi ikki satr Ensemus’dan taşqaridagi boşqa ózgarişlar, masalan, taqvimdagi tadbir uçun ham çiqadi.

Kórsatadigan narsa bólmasa, sahifada **Nothing needs a look right now** (hozir kórib çiqiş kerak bólgan narsa yóq) deb yoziladi. Sahifa faqat Ensemus’da qayd etilganlarni biladi, şuning uçun bu hammasi joyida degani emas.

## Signal ortidan boriş

Işni oçiş uçun sarlavhani tanlang. Yonidagi havola signal tegişli bólgan yozuvni oçadi, masalan, **Open the approval** (tasdiqlaşni oçiş) yoki **Open the email and its receipts** (xatni va uning qaydlarini oçiş). **Also from** (boşqa manbalari) signal ortidagi boşqa yozuvlarni sanab beradi.

Avtomatlaştiriş uçun havola **Open what was recorded** (qayd etilganini oçiş) deb ataladi. U signal nima uçun kórsatilganini va qaçon aniqlanganini aytadi.

Fakt ózgarganda signal yóqoladi. Masalan, işni tugating yoki muddatini kóçiring. Muvaffaqiyatsiz tugagan xat yoki işga tuşiriş, keyingi uriniş muvaffaqiyatli bólsa ham, işi oçiq turganda kórinaveradi. Uni hal qilganingizdan keyin yaşirib qóying.

## Vaqtinça yoki butunlay yaşiriş

Signalda **Snooze or dismiss** (vaqtinça yoki butunlay yaşiriş) bólimini oçing. Bu faqat sizning kórinişingizni ózgartiradi. Boşqalar uni avvalgidek kóradi, iş esa ózgarmaydi.

- **Snooze for me** (men uçun vaqtinça yaşiriş) uni **1 day** (1 kun), **7 days** (7 kun) yoki **30 days** (30 kun) davomida **Snoozed for you** (siz uçun vaqtinça yaşirilgan) guruhiga ótkazadi. Keyin, hali ham tóǵri bólsa, u qaytadi.
- **Dismiss for me** (men uçun yaşiriş) uni tugaş muddatisiz yaşiradi. Keçikkan işni yaşirsangiz, uning muddati kóçirilib, yana ótib ketsa ham, u sizga keçikkan deb qayta kórsatilmaydi.

Şu ikki amaldan istalganini bekor qiliş uçun **Restore for me** (men uçun qaytariş) tugmasini bosing. Yaşirganlaringizni topiş uçun avval pastdagi **Review dismissed signals** (yaşirilgan signallarni kórib çiqiş) havolasini tanlang.

## Nima qila olmaydi

- U odamlarga baho bermaydi va ularni soliştirmaydi, biror narsa nima uçun yuz berganini taxmin ham qilmaydi.
- U xabar yoki eslatma yubormaydi. Ular uçun [Bildirişnomalar va eslatmalar](notifications.md) va [Telegram va telefon ogohlantirişlari](alerts.md) sahifalariga qarang.
- U oçiq turganda yangilanmaydi. Yana tekşiriş uçun sahifani qayta yuklang.
- U bir marta kópi bilan 200 ta işni, muddati eng yaqinlaridan boşlab, hamda çeklangan sondagi tasdiqlaşlar, xatlar va işga tuşirişlarni óqiydi. Yuqoridagi raqamlar faqat óqilganlarini sanaydi.

## Biror narsa yetişmasa yoki rad etilsa

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| **Pulse could not check all of the** (Kompaniya holati quyidagilarning hammasini tekşira olmadi), keyin róyxat | Óqiladigan narsa juda kóp yoki óşa qism mavjud emas edi. Ba’zi signallar yetişmasligi mumkin | **Open Work to check individual records** (yozuvlarni alohida tekşiriş uçun işlarni oçiş) havolasini tanlang |
| We could not find that. It may have been removed, or it is not shared with you. (Buni topa olmadik. U óçirib taşlangan bólişi yoki siz bilan ulaşilmagan bólişi mumkin.) | Signal endi tóǵri emas yoki siz bu işni endi kóra olmaysiz | Kompaniya holati sahifasini qayta yuklang |
| **Page not found** (sahifa topilmadi) | Xuddi şuning ózi, signalning óz sahifasini oçganingizda | Kompaniya holati sahifasiga qayting |
