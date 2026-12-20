---
title: Tayyor jarayonlar va tayyor yeçimlar
---

# Tayyor jarayonlar va tayyor yeçimlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Tayyor yeçimda reyestrlar, yordamçi qoralamalari va jarayon qoralamalari bóladi. U Ensemus bilan birga keladi, heç narsa yuklab olinmaydi. Tayyor yeçimni órnatganingiz bilan uning yordamçilari yoki jarayonlari işga tuşmaydi va heç kim yangi ruxsat olmaydi.

## Tayyor yeçimni kórib çiqiş

Taşkilot egasi yoki administrator **Avtomatlaştiriş studiyasi** bólimini, keyin **Tayyor yeçimlar** sahifasini oçadi. Bu versiyada savdo uçun **Sales operations**, marketing uçun **Marketing operations** va kadrlar bólimi uçun **HR operations** yeçimlari bor, har biri **1.0.0** va **1.1.0** versiyalarida. Moliya va óqitiş yeçimlari hali tayyorlanmoqda, ular hozirça yóq.

1. Kerakli versiyada **Nimalar sóralişini kóriş** tugmasini bosing.
2. **Bu tayyor yeçimga nimalar kerak** bólimini óqing. Unda har bir sórov nega kerakligi, nimani óqişi va nimani ózgartirişi yozilgan.
3. Har bir sórov uçun **Qabul qiliş** yoki **Rad etiş** tugmasini tanlang. Hammasini birdaniga qabul qiladigan tugma yóq.
4. **Nimalar yaratiladi** va **Qóşilmaydiganlar** bólimlarini tekşiring. Sórovni rad etsangiz, unga boǵliq narsalar qóşilmaydi. Kerakli vosita bólmasa ham şunday: sórovni qabul qilganingiz bilan vosita yoki ulaniş paydo bólib qolmaydi.
5. Hamma sórovlar bóyiça qaror qilgaç, **Bu versiyani órnatiş** bólimini oçing, tasdiq matnini óqib, katakçani belgilang va **Órnatiş** tugmasini bosing. Sóralsa, xavfsizlik tekşiruvidan óting va şu sahifaga qayting.

**Nimalar yaratilgan** bólimida reyestrlar va qoralamalarga havolalar bor. Har bir yordamçi va jarayonni işga tuşirişdan oldin sozlaş, sinaş, tekşiriş va e’lon qiliş kerak. Xarajat çegarasi, ruxsatlar, AI modeli va taşqi ulaniş alohida sozlanadi, tayyor yeçim ularni siz uçun tanlamaydi.

## Marketing uçun yeçim: Marketing operations

Bu yeçim ikkita reyestr va ikkita yordamçi qoralamasini yaratadi. Reyestrlar: kampaniyalar uçun **Campaign** va reklamadagi gaplarning manbalari uçun **Claim source**. Yordamçilar: kampaniyani rejalaştiradigan **Campaign planner** va reklamadagi gaplarni tekşiradigan **Claims checker**. Yordamçilar faqat alohida ruxsat berilgan vazifalar va fayllarni óqiydi, qoralama tayyorlaydi va heç kimga yozmaydi. Manbasi yóq gaplar tekşirilmagan holiça qoladi, ularni xodim kórib çiqadi.

Taklif qilinadigan **Review a campaign message** jarayoni kampaniya xabarini tekşiriş uçun: avval biriktirilgan gaplar va manbalar tekşiriladi, xodim tasdiqlaydi, şundan keyingina xat taklif qilinadi. Xat uçun poçta ulangan bólişi va alohida tasdiq berilişi baribir kerak. **Taşkilotingizdan taşqaridagi amal** sórovini (texnik tafsilotlarida `email.send`) rad etsangiz, bu jarayon qóşilmaydi, lekin reyestrlar va yordamçi qoralamalari baribir yaratilişi mumkin. Bu yeçim xatni bir vaqtda kópçilikka yubormaydi.

**1.1.0** versiyasi Campaign reyestriga izoh yoziş uçun ixtiyoriy **Review note** maydonini qóşadi. Boşqa yangi imkoniyat yóq.

## Kadrlar bólimi uçun yeçim: HR operations

Bu yeçim xodimlar qólda yuritadigan uçta reyestr yaratadi: yangi xodimlar uçun **Employee onboarding**, mehnat ma’lumotlari uçun **Employment record** va xodim qoidalar bilan tanişgani haqida **Policy acknowledgement**. Ularning hammasi **Qat’iy maxfiy** darajasida. Yeçimni órnatiş şaxsiy yozuvlarni yana kimgadir oçib qóymaydi. **Onboarding coordinator** yordamçisi qoralamalarni faqat alohida ruxsat berilgan oçiq va içki vazifalar asosida tayyorlaydi. Unga mehnat ma’lumotlari bilan işlaydigan vosita berilmaydi.

Uçta sórovning sarlavhasi **Ma’lumotlarning maxfiylik darajasi** bóladi. Ulardan qat’iy maxfiy reyestrlarga tegişlisini (texnik tafsilotlarida `restricted`) rad etsangiz, şaxsiy yozuvlar uçun uçala reyestr ham qóşilmaydi. Yordamçi va yangi xodim róyxatini tekşiriş uçun **Review an onboarding checklist** jarayonining qoralamalari óz sórovlari qabul qilinsa, baribir yaratilişi mumkin. Ruxsat sórovlari bóyiça jarayon qarorni xodimdan sóraydi. Jarayonning ózi rol bermaydi va bu qarorlarni avtomatik bajarmaydi.

**1.1.0** versiyasi Employment record reyestriga saqlaş haqida şaxsiy qayd uçun ixtiyoriy **Private custody note** maydonini qóşadi. Oldingi versiyaga qaytilganda kiritilgan qaydlar ham, yozuvlarning qat’iy maxfiyligi ham saqlanib qoladi.

## Yangilaş va oldingi versiyaga qaytiş

**Tayyor yeçimlar** sahifasini oçing va yangiroq versiyani xuddi şunday kórib çiqing. Yangi imkoniyatlar bóyiça har doim qaytadan qaror qilasiz. Yangiroq versiya órnatilgaç, avval órnatilganining órnini egallaydi.

Órnatilgan versiyada **Oldingi versiyani qaytariş** tugmasi bólsa, şartlarini óqib, tasdiqlang. Şunda oldingi versiya yana faol bóladi, faqat yangiroq versiyada yaratilgan va hali e’lon qilinmagan qoralamalar esa arxivga ótadi. Kiritilgan yozuvlar va qóşilgan maydonlar qoladi. Boşqa tizimda bajarilgan amal bekor bólmaydi, yozuvlardagi ma’lumotlar óçmaydi. E’lon qilib bólingan narsalarni alohida tekşiring: ular sizga bildirmay eski qoralamaga aylanib qolmaydi.

## Biror narsa yetişmasa

Vositalar róyxati oçilmasa, sahifada şunday yoziladi va vositalarga boǵliq narsalar qóşilmaydi. Imkoniyat rad etilgan yoki vosita yetişmayotgan bólsa, **Qóşilmaydiganlar** bólimida sababi kórsatiladi. Yeçimni işga tayyor deyişdan oldin şularni kórib çiqing.

**Işga tuşirilgan jarayonlar** sahifasidagi havola orqali oçiladigan **Tayyor jarayonlar** boşqaça işlaydi: ulardan birini órnatsangiz, u darhol e’lon qilinadi. Har birida nima kerakligi yozilgan, masalan, uçraşuv qaydlari yoki buxgalteriya ulanişi. Kerakli narsa yonida **Bu yerda mavjud emas** deb yozilgan bólsa, jarayon undan foydalanadigan qadamga yetganda óşa qadam tóxtaydi.
