---
title: Işlar (Work Units)
---

# Işlar (Work Units)

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Iş (Work Unit) natijani, u uçun kim javob berişini, uning bajarilganini qanday bilişingizni va u bilan nimalar bólganini qayd etadi. Ekranda u oddiygina iş (work) deb ataladi.

## Iş yaratiş

**New work** (yangi iş) tugmasini bosing. Iş yaratilganda faqat natija yozib qóyiladi, mas’ul ega esa siz bólasiz. Kimdir boşlamaguniça heç narsa işga tuşmaydi.

| Maydon | Nima yoziş kerak |
|---|---|
| **What should be true when this is done?** (Bu iş bajarilganda nima amalga oşgan bólişi kerak?) | Natija. Majburiy, kópi bilan 300 ta belgi |
| **Details** (tafsilotlar) | Ixtiyoriy. Işni yaxşi bajariş uçun kerak bóladigan har qanday tafsilot |
| **Due date** (muddat) | Ixtiyoriy. Óşa kun tóliq hisobga olinadi, UTC bóyiça |
| **Project** (loyiha) | Ixtiyoriy. Loyihalar bólganda kórsatiladi |
| **Who can see this** (buni kim kóra oladi) | Bu iş va uning fayllarining maxfiylik darajasi, u quyida tuşuntirilgan. **Uni keyin ózgartirib bólmaydi** |
| **Done when** (qaçon bajarilgan hisoblanadi) | **Someone attaches a file** (kimdir fayl biriktiradi), **A reviewer approves** (kórib çiquvçi tasdiqlaydi) yoki heç biri. [Dalillar va işni yakunlaş](evidence-and-completion.md) sahifasiga qarang |
| **How it gets done** (qanday bajariladi) | Xohlasangiz, **Ensemus runs the checklist plan** (Ensemus tekşiruv róyxati rejasini bajaradi) |

**Create work** (iş yaratiş) tugmasini bosing. Rad etilsa, yozganlaringiz şaklda qoladi va xato maydonning nomi aytiladi.

## Uni kim kóra oladi

| Maxfiylik darajasi | Uni kim kóra oladi |
|---|---|
| **Public** (ommaviy) | Bu taşkilotdagi hamma. Unda sir yóq |
| **Internal** (içki) | Bu taşkilotdagi hamma |
| **Confidential** (maxfiy) | Bu işda qatnaşayotganlar, şuningdek taşkilot egalari va administratorlari |
| **Restricted** (çeklangan) | Faqat bu işda qatnaşayotganlar. Taşkilot egalari va administratorlari ózlari işda qatnaşmasa, uni kóra olmaydi |

**Public** taşkilotingizdan taşqarida ham oçiq degani emas. Fayllarning maxfiylik darajasi óz işiniki bilan bir xil. Mijoz uçun yuritiladigan loyihadagi iş óşa mijozni kóra olmaydigan odamlardan ham yaşiriladi.

## Kim nima qila oladi

- **Mas’ul ega** iş uçun javob beradi. U har doim aynan bitta bóladi.
- **Bu işda qatnaşayotganlar** **Also on this work** (bu işda yana kimlar bor) ostida kórsatiladi. Ular iş ustida işlaşi, uni keyingi holatga ótkazişi, fayl biriktirişi va kórib çiqişni sóraşi mumkin. Ular ózlarini işdan çiqara oladi.
- **Işni kóra oladigan taşkilot egalari va administratorlari** mas’ul ega qiladigan işlarni qila oladi, **Confirm this is done** (bajarilganini tasdiqlaş) bundan mustasno.
- **Uni kóra oladigan boşqa har kim** uni faqat óqiy oladi va unga izoh yoza oladi, **Next step** (keyingi qadam) bólimini esa kórmaydi.

**Hand over to** (kimga topşiriş), **Add someone** (odam qóşiş), **Remove** (olib taşlaş) va **Stop this work** (bu işni tóxtatiş) imkoniyatlaridan faqat mas’ul ega yoki işni kóra oladigan taşkilot egasi yoxud administratori foydalana oladi. Işni yaratgan kişi unda qatnaşadi va u ham boşqalar kabi olib taşlanadi.

## Holatlar

| Holat | Bu nimani anglatadi | Nimani bosişingiz mumkin |
|---|---|---|
| **Waiting to start** (boşlanişini kutmoqda) | Boşlanmagan | **Mark ready** (tayyor deb belgilaş), **Stop this work** |
| **Ready** (tayyor) | Tayyor, kimdir boşlamaguniça heç narsa işga tuşmaydi | **Start** (boşlaş) yoki, rejasi bólsa, uning órniga **Run the plan** (rejani bajariş) va **Start by hand** (qólda boşlaş); **Stop this work** |
| **In progress** (bajarilmoqda) | Uning ustida işlanmoqda | **Send for checking** (tekşiruvga yuboriş), **Mark blocked** (tósilgan deb belgilaş), **Mark failed** (bajarilmagan deb belgilaş), **Stop this work** |
| **Blocked** (tósilgan) | Kimdir yólni oçmaguniça tósilgan | **Mark ready**, **Stop this work** |
| **Waiting for approval** (tasdiq kutilmoqda) | Kórib çiqiş uçun tóxtatib turilgan | Işning davom etişiga faqat kórib çiquvçining qarori yól oçadi. **Stop this work** baribir işlaydi |
| **Checking** (tekşirilmoqda) | Tekşirilmoqda | **Mark done** (bajarilgan deb belgilaş), **Back to in progress** (bajarişga qaytariş) |
| **Done** (bajarildi) | Tugatilgan | **Reopen** (qayta oçiş), sababini kórsatib |
| **Failed** (bajarilmadi) | Oxiriga yetmagan | **Try again** (qayta uriniş), sababini kórsatib |
| **Stopped** (tóxtatildi) | Butunlay tóxtatilgan | Heç narsani. Uni tahrirlab ham, qayta boşlab ham bólmaydi |

Holatdagi har bir ózgariş **History** (tarix) ostida kórinadi: uni kim, qaçon qilgani va sababi bólsa, sababi bilan.

## Tafsilotlarni tahrirlaş

**Edit the details** (tafsilotlarni tahrirlaş) bólimini oçing, **Title** (nomi), **Details** yoki **Due date** maydonini ózgartiring va **Save changes** (ózgarişlarni saqlaş) tugmasini bosing. Iş tóxtatib turilgan, **Done** yoki **Stopped** holatida bólsa, uni tahrirlab bólmaydi. Nomi yoki tafsilotlari ózgartirilsa, işning har qanday kórib çiqilişini qaytadan sóraş kerak bóladi. [Tasdiqlaşlar](approvals.md) sahifasiga qarang.

Siz yozayotganingizda kimdir işni ózgartirsa, matningiz saqlanib qoladi va **This changed while you were editing. Your text is still below. Saving replaces what is there now:** (Siz tahrirlayotganingizda bu ózgardi. Matningiz hali ham quyida turibdi. Saqlasangiz, hozir u yerda turgan matn órniga yoziladi:) degan yozuvni va hozir u yerda nima borligini kórasiz. Agar taklif qilinsa, **Keep my text** (matnimni qoldiriş) tugmasini bosing, keyin saqlaş yoki saqlamaslikni hal qiling.

## Boşqaga topşiriş

**Hand over to someone else** (boşqa odamga topşiriş) bólimini oçing, **Hand over to** ostida kişini tanlang va **Change owner** (egani ózgartiriş) tugmasini bosing. Unga **Xabarlar** sahifasida xabar beriladi. Bu tugatilgan işda ham işlaydi, şuning uçun ketgan odamning zimmasida heç narsa qolmaydi. Işni endi kóra olmaydigan kişining kórib çiqişi yopiladi.

## Tóxtatiş

**Stop this work** bólimini oçing, **Why is this being stopped?** (Bu nima uçun tóxtatilmoqda?) ostida sababini yozing, katakçani belgilang va **Stop this work** tugmasini bosing. Iş butunlay tóxtatiladi. Uni qayta boşlab bólmaydi, bajarilayotgan reja va oçiq kórib çiqiş ham tugaydi.

**Checking** va **Failed** holatidagi işni tóǵridan-tóǵri tóxtatib bólmaydi. **Checking** holatida avval **Back to in progress** tugmasini bosing. **Failed** holatida avval **Try again** tugmasini bosing.

## Rejani bajariş

**Ensemus runs the checklist plan** katakçasini belgilagan bólsangiz, iş **Ready** holatiga ótgandan keyin **Run the plan** tugmasi paydo bóladi. Işga kórib çiquvçi kerak bólsa, uni şu yerda tanlaysiz. Ózingizni tanlay olmaysiz.

Reja tekşiruv róyxati faylini qóşadi, kerak bólsa kórib çiqişni sóraydi va işni tekşiruvga yuboradi. U işning ózini bajarmaydi va uni bajarilgan deb belgilamaydi. Buni dalillar joyida bólgandan keyin odam qiladi.

Holat reja haqiqatan boşlanganda ózgaradi. Bir neça daqiqadan keyin ham uni heç narsa qabul qilib olmagan bólsa, Ensemus davriy tekşiruvida, taxminan har 15 daqiqada, qayta sóraydi. Buning órniga işni qólda boşlasangiz, bu sórov bekor qilinadi va uni sóragan kişiga xabar beriladi.

## Iş topiş

**Işlar** sahifasi kiriş huquqingiz bor hamma işni kórsatadi: eng yangisi birinçi, **Status** (holat), **Done when** va **Due** (muddat) ustunlari bilan. Ega işning nomi ostida turadi, maxfiylik darajasi ham şu yerda yoziladi, faqat **Internal** bólsa yozilmaydi. Róyxatni qisqartiriş uçun **Status** qiymatini tanlang va **Filter** (filtrlaş) tugmasini bosing. **Next page** (keyingi sahifa) davomini kórsatadi.

## Nima qilmaydi

- Iş bajarilganini u hal qilmaydi. Buni odam hal qiladi.
- Unda işni óçiriş yóli yóq. Buning órniga işni tóxtating. [Óçirilgan kontent bilan nima bóladi](deleted-content.md) sahifasiga qarang.
- Iş yaratilgandan keyin uning maxfiylik darajasini, loyihasini yoki qanday tekşirilişini ózgartira olmaysiz.
- Tugatilgan işga odam qóşa olmaysiz. Undan odamni olib taşlay olasiz.
- Siz bu sahifada taklif qilgan elektron xatni boşqa kişi tasdiqlamaguniça yubormaydi.

## Rad etganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| Someone else changed this first. Check the latest version and try again. (Buni sizdan oldin boşqa odam ózgartirdi. Eng sónggi versiyani tekşirib, qayta urinib kóring.) | Sahifa eskirgan edi. Sizning ózgarişingiz kiritilmadi, óşa odam kiritgan ózgariş esa kuçda qoldi | Sahifani qayta kórib çiqing, keyin ózgarişni qaytadan kiriting |
| That status change is not allowed from where this work is now. Reload to see its current status. (Işning hozirgi holatidan bunday holatga ótişga ruxsat yóq. Joriy holatini kóriş uçun sahifani qayta yuklang.) | Hozirgi holatdan óşa holatga ótib bólmaydi | Sahifa taklif qilgan tugmalardan foydalaning |
| That cannot be done while the work has this status. Reload to see where it stands. (Iş şu holatda turganda buni qilib bólmaydi. Hozirgi holatini kóriş uçun sahifani qayta yuklang.) | Masalan, iş tóxtatib turilgan yoki tugatilgan | Qarorni kuting yoki işni qayta oçing |
| You do not have permission to do that. (Buni qilişga ruxsatingiz yóq.) | Bu işni kóra olasiz, lekin uni bu tarzda ózgartira olmaysiz | Işning mas’ul egasiga, taşkilot egasiga yoki administratoriga murojaat qiling |
| We could not find that. It may have been removed, or it is not shared with you. (Buni topa olmadik. U óçirib taşlangan bólişi yoki siz bilan ulaşilmagan bólişi mumkin.) | U mavjud emas yoki uni kórişga ruxsatingiz yóq. Ikkala holatda ham javob bir xil | Uni kóra oladigan kişidan sórang |
| Page not found. This page does not exist, or you do not have access to it. (Sahifa topilmadi. Bu sahifa mavjud emas yoki sizda unga kiriş huquqi yóq.) | Xuddi şu javob, butun sahifa uçun | Uni kóra oladigan kişidan sórang |
| Please give a reason, so others know why. (Boşqalar sababini bilişi uçun sabab yozing.) | Tóxtatiş, qayta oçiş va qayta urinişning har biri uçun sabab kerak | Sababini yozing |
| Please check the details and try again. (Ma’lumotlarni tekşirib, qayta urinib kóring.) | Maydon yaroqsiz yoki sahifa havolasi notóǵri. **Işlar** sahifasida róyxat yana boşidan boşlanadi | Şaklni tekşiring |
| Someone already asked for this plan to run. That request still stands, so there is nothing more to do. (Kimdir bu rejani bajarişni allaqaçon sóragan. Bu sórov hali ham kuçda, şuning uçun boşqa heç narsa qiliş kerak emas.) | Tugma ikki marta yoki ikki kişi tomonidan bosilgan | Holat ózgarişini kuting |
| You cannot approve your own request. Someone else needs to decide it. (Óz sórovingizni tasdiqlay olmaysiz. U bóyiça boşqa odam qaror qilişi kerak.) | Rejaning kórib çiquvçisi sifatida ózingizni kórsatgansiz | Boşqa odamni tanlang |
| Write what should be true when this is done. It cannot be only spaces. (Bu iş bajarilganda nima amalga oşgan bólişi kerakligini yozing. U faqat bóş joylardan iborat bóla olmaydi.) | Natija bóş | Uni yozing |
| That is not a date. (Bu sana emas.) | Muddatni óqib bólmayapti | Sanani tanlang |

## Boşqa taşkilot nimani kóradi

Heç narsani. Boşqa taşkilot a’zolari sizning işingiz uçun ham, mavjud bólmagan narsa uçun ham bir xil **Page not found** (sahifa topilmadi) javobini oladi, ikki taşkilot esa bir-birini kórmagan holda bir xil nomlardan foydalanişi mumkin. Çeklangan iş óz taşkilotingiz içida unda qatnaşmayotgan odamlardan ham xuddi şu tarzda yaşiriladi.
