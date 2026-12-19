---
title: Tayyor jarayonlar va tayyor yeçimlar
---

# Tayyor jarayonlar va tayyor yeçimlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Tayyor yeçimda reyestrlar, yordamçi qoralamalari va jarayon qoralamalari bóladi. U Ensemus versiyasi bilan birga keladi va heç narsa yuklab olinmaydi. Tayyor yeçimni órnatiş uning yordamçilari yoki jarayonlarini işga tuşirmaydi va heç kimga yangi ruxsat bermaydi.

## Tayyor yeçimni kórib çiqiş

Taşkilot egasi yoki administratori **Avtomatlaştiriş studiyasi** bólimini, keyin **Tayyor yeçimlar** sahifasini oçadi. Bu versiyada savdo uçun **Sales operations**, marketing uçun **Marketing operations** va kadrlar bólimi uçun **HR operations** yeçimlari bor, har biri **1.0.0** va **1.1.0** versiyalarida. Moliya va óquv yeçimlari hali işlab çiqilmoqda va taklif qilinmaydi.

1. Kerakli versiyada **Nimalar sóralişini kóriş** tugmasini bosing.
2. **Bu tayyor yeçimga nimalar kerak** bólimini óqing. Har bir sórov nega kerakligi, nimani óqişi va nimani ózgartirişi mumkinligi tuşuntirilgan.
3. Har bir sórov uçun **Qabul qiliş** yoki **Rad etiş** tugmasini tanlang. Hammasini birdaniga qabul qiladigan tugma yóq.
4. **Nimalar yaratiladi** va **Qóşilmaydiganlar** bólimlarini tekşiring. Sórovni rad etsangiz, unga boǵliq narsalar qóşilmaydi. Kerakli vosita bólmasa ham şunday; sórovni qabul qilganingiz bilan vosita yoki ulaniş paydo bólmaydi.
5. Barça sórovlar bóyiça qaror qabul qilgaç, **Bu versiyani órnatiş** bólimini oçing, tasdiq matnini óqib, katakçani belgilang va **Órnatiş** tugmasini bosing. Sóralsa, xavfsizlik tekşiruvidan óting va şu sahifaga qayting.

**Nimalar yaratilgan** bólimida reyestrlar va qoralamalarga havolalar bor. Har bir yordamçi va jarayon işga tuşişidan oldin óz sozlamalari, sinovi, tekşiruvi va e’lon qilinişi kerak. Xarajat çegarasi, ruxsatlar, AI modeli va taşqi ulaniş alohida sozlanadi; tayyor yeçim ularning heç birini siz uçun tanlamaydi.

## Marketing uçun yeçim: Marketing operations

Bu yeçim kampaniyalar uçun **Campaign** va da’volar manbalari uçun **Claim source** reyestrlarini hamda kampaniyani rejalaştiradigan **Campaign planner** va da’volarni tekşiradigan **Claims checker** yordamçilarining qoralamalarini yaratadi. Yordamçilar faqat alohida ruxsat berilgan vazifalar va fayllarni óqiydi, qoralamalar tayyorlaydi va heç kim bilan boǵlanmaydi. Manbasi yóq ma’lumotlar tekşirilmagan holda qoladi, ularni xodim kórib çiqadi.

Taklif qilinadigan **Review a campaign message** jarayoni kampaniya xabarini tekşiriş uçun: avval biriktirilgan da’volar va manbalar tekşiriladi, xodim tasdiqlaydi, şundan keyingina xat taklif qilinadi. Xat uçun baribir óz sozlangan ulanişi va tasdiǵi kerak. **Taşkilotingizdan taşqaridagi amal** sórovini (texnik tafsilotlarida `email.send`) rad etsangiz, bu jarayon qóşilmaydi, lekin reyestrlar va yordamçi qoralamalari baribir yaratilişi mumkin. Bu yeçimda ommaviy yuboriş yóq.

**1.1.0** versiyasi Campaign reyestriga izoh yoziş uçun ixtiyoriy **Review note** maydonini qóşadi. Yangi imkoniyat kiritilmaydi.

## Kadrlar bólimi uçun yeçim: HR operations

Bu yeçim xodimlar qólda yuritadigan uçta reyestr yaratadi: yangi xodimlar uçun **Employee onboarding**, mehnat ma’lumotlari uçun **Employment record** va qoidalar bilan tanişganlik uçun **Policy acknowledgement**. Ularning hammasi **Qat’iy maxfiy** darajasida. Órnatiş şaxsiy yozuvlarni qóşimça heç kimga oçmaydi. **Onboarding coordinator** yordamçisi qoralamalarni faqat alohida ruxsat berilgan oçiq va içki vazifalar asosida tayyorlaydi; unga mehnat ma’lumotlari bilan işlaydigan vosita berilmaydi.

Uçta sórovning sarlavhasi **Ma’lumotlarning maxfiylik darajasi** bóladi. Ulardan qat’iy maxfiy reyestrlarga tegişlisini (texnik tafsilotlarida `restricted`) rad etsangiz, şaxsiy yozuvlar uçun uçala reyestr ham qóşilmaydi. Yordamçi va yangi xodim róyxatini tekşiriş uçun **Review an onboarding checklist** jarayonining qoralamalari óz sórovlari qabul qilinsa, baribir yaratilişi mumkin. Ruxsat sórovlari bóyiça qarorni jarayon xodimdan sóraydi; u rol bermaydi va bu qarorlarni avtomatik bajarmaydi.

**1.1.0** versiyasi Employment record reyestriga saqlaş haqida şaxsiy qayd uçun ixtiyoriy **Private custody note** maydonini qóşadi. Oldingi versiyaga qaytilganda kiritilgan qaydlar ham, yozuvlarning qat’iy maxfiyligi ham saqlanib qoladi.

## Yangilaş va oldingi versiyaga qaytiş

**Tayyor yeçimlar** sahifasini oçing va yangiroq versiyani xuddi şunday kórib çiqing. Yangi imkoniyatlar har doim yangi qarorni talab qiladi. Yangiroq versiya órnatilgaç, avval órnatilganining órnini egallaydi.

Órnatilgan versiyada **Oldingi versiyani qaytariş** tugmasi bólsa, şartlarini óqib, tasdiqlang. Şunda oldingi versiya yana faol bóladi, faqat yangiroq versiya yaratgan va hali e’lon qilinmagan qoralamalar esa arxivga olinadi. Kiritilgan yozuvlar va qóşilgan maydonlar qoladi. Taşqi tizimdagi amal bekor bólmaydi va yozuvlardagi ma’lumotlar óçirilmaydi. E’lon qilib bólingan har qanday narsa alohida tekşirilişi kerak, u sizga bildirmasdan eski qoralamaga aylanib qolmaydi.

## Biror narsa mavjud bólmasa

Vositalar róyxatini óqib bólmasa, sahifada bu yoziladi va vositalarga boǵliq narsalar qóşilmaydi. Imkoniyat rad etilgan yoki vosita yetişmayotgan bólsa, **Qóşilmaydiganlar** bólimida sababi kórsatiladi. Órnatilgan yeçimni foydalanişga tayyor deb hisoblaşdan oldin bu natijalarni kórib çiqing.

**Işga tuşirilgan jarayonlar** sahifasidagi havola orqali oçiladigan **Tayyor jarayonlar** boşqaça işlaydi: ulardan birini órnatsangiz, u darhol e’lon qilinadi. Har birida nima kerakligi yozilgan, masalan, uçraşuv qaydlari yoki buxgalteriya ulanişi. Kerakli narsa yonida **Bu yerda mavjud emas** deb yozilgan bólsa, jarayon undan foydalanadigan qadamga yetganda óşa qadam tóxtaydi.
