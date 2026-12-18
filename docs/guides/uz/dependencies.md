---
title: Işlar órtasidagi boǵliqliklar
---

# Işlar órtasidagi boǵliqliklar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Boǵliqlik bir iş davom etişi uçun avval boşqa iş tugaşi kerakligini bildiradi. U iş sahifasidagi **Waits for** (nimani kutmoqda) bólimida turadi.

- **Waits for** bu iş nimani kutayotganini kórsatadi.
- **Waiting on this** (şuni kutmoqda) şu işni kutayotgan boşqa işlarni kórsatadi.

## Boǵliqlik qóşiş

1. Kutib turişi kerak bólgan işni oçing.
2. **Waits for** bólimida, **Add work it waits for** (bu iş kutadigan işni qóşiş) ostidan işni tanlang.
3. **Add dependency** (boǵliqlik qóşiş) tugmasini bosing.

Boǵliqlikni faqat iş **Waiting to start** (boşlanişini kutmoqda) yoki **Blocked** (tósilgan) holatida bólganda va faqat siz bu işni ózgartira olsangiz qóşa olasiz. Róyxatda siz kóra oladigan işlar, eng kópi bilan eng oxirgi 50 tasi çiqadi. **Stopped** (tóxtatildi) holatidagi işlar róyxatga kirmaydi, çunki ular heç qaçon tugamaydi. Agar róyxat qisqartirilgan bólsa, unda **Showing only your 50 most recent items.** (Faqat eng oxirgi 50 ta işingiz kórsatilmoqda.) deb yoziladi.

## Nima qiladi

Iş boǵliq bólgan işlarning hammasi **Done** (bajarildi) holatiga ótmaguniça, bu işni tayyor deb belgilab bólmaydi. Siz **This cannot be marked ready until what it depends on is done.** (U boǵliq bólgan işlar bajarilmaguniça, buni tayyor deb belgilab bólmaydi.) degan xabarni kórasiz va **Mark ready** (tayyor deb belgilaş) tugmasi çiqmaydi.

Oxirgi iş tugagaç, **Waiting to start** holatidagi iş óz-ózidan **Ready** (tayyor) holatiga ótadi. **Blocked** holatidagi iş esa kimdir **Mark ready** tugmasini bosmaguniça **Blocked** holatida qoladi.

Tugagan işni qayta oçiş allaqaçon davom etib ketgan işni ortga qaytarmaydi.

## Kutişni tóxtatiş

Iş yonidagi **Stop waiting** (kutişni tóxtatiş) tugmasini bosing. Buning uçun siz işni ózgartira olişingiz kerak va iş tugallanmagan bólişi kerak. Agar bu iş boǵliq bólgan işlardan biri **Stopped** holatida bólsa, şunday qiling: u heç qaçon tugay olmaydi va işingiz uni abadiy kutib qoladi.

## Siz kóra olmaydigan işlar

Iş sizda kóriş ruxsati bólmagan boşqa işga boǵliq bólişi mumkin. Ensemus bunday işlar neçtaligini aytadi, lekin ular nima ekanini heç qaçon aytmaydi.

- **This is also waiting on one piece of work you do not have access to.** (Bu iş siz kiriş huquqiga ega bólmagan yana bitta işni ham kutmoqda.) Uni kóra oladigan kişi sizga batafsil aytib bera oladi.
- Iş kutayotgan narsalarning hammasi sizdan yaşirin bólsa, **Waits for** ostida **Nothing you can see.** (Siz kóra oladigan heç narsa yóq.) deb çiqadi.
- **One of these was stopped, so it can never finish.** (Ulardan biri tóxtatilgan, şuning uçun u heç qaçon tugamaydi.) Agar bu işni ózgartira olsangiz, **Stop waiting on stopped work** (tóxtatilgan işni kutişni bas qiliş) tugmasini bosing. Bu óşa iş qanday iş bólganini sizga kórsatmaydi va uni ózgartirmaydi.

Hali tugaşi mumkin bólgan yaşirin iş işingizni uşlab turaveradi. Uni kóra oladigan kişidan yoki işning mas’ul egasidan sórang.

## Nima qilmaydi

- Iş ózini ózi yoki oxir-oqibat yana óziga olib keladigan işni kutişiga yól qóymaydi.
- Avval tugaşi kerak bólgan iş tugaganda siz uçun heç narsani boşlab yubormaydi. **Ready** holati avvalgidek şuni bildiradi: kimdir boşlamaguniça heç narsa işlamaydi.
- Iş **Ready**, **In progress** (bajarilmoqda) yoki undan keyingi holatga ótgaç, boǵliqlik qóşişga yól qóymaydi. Siz **What it waits for can only change before it is ready, or while it is blocked.** (Iş nimani kutişini faqat u tayyor bólişidan oldin yoki tósilgan paytda ózgartiriş mumkin.) degan xabarni kórasiz.
- Boǵliqlik heç kimga boşqa işga kiriş huquqini bermaydi.

## Rad etganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| That would make these pieces of work wait for each other forever, so it was not added. (Bunda bu işlar bir-birini abadiy kutib qolardi, şuning uçun u qóşilmadi.) | Bunda iş bevosita yoki boşqa işlar orqali ózini ózi kutib qolardi. Heç narsa qóşilmadi | Halqani yopayotgan boǵliqlikni olib taşlang yoki boşqa iş tanlang |
| This work waits for other work that is not done yet. Finish that first, then try again. (Bu iş hali bajarilmagan boşqa işni kutmoqda. Avval óşani tugating, keyin yana urinib kóring.) | U boǵliq bólgan işlardan biri **Done** holatida emas, ehtimol uni siz kóra olmaysiz | Óşa işni tugating yoki uni kutişni tóxtating |
| That cannot be done while the work has this status. Reload to see where it stands. (Iş şu holatda turganda buni qilib bólmaydi. Hozirgi holatini kóriş uçun sahifani qayta yuklang.) | Iş boǵliqlik qóşiş mumkin bólgan bosqiçdan ótib ketgan yoki tugagan | Iş **In progress** holatida bólsa, avval uni tósilgan deb belgilang yoki şundayligiça qoldiring |
| You do not have permission to do that. (Buni qilişga ruxsatingiz yóq.) | Siz bu işni kóra olasiz, lekin ózgartira olmaysiz | Işning mas’ul egasiga, taşkilot egasiga yoki administratoriga murojaat qiling |
| We could not find that. It may have been removed, or it is not shared with you. (Buni topa olmadik. U óçirib taşlangan bólişi yoki siz bilan ulaşilmagan bólişi mumkin.) | Boşqa iş mavjud emas yoki siz uni kóra olmaysiz. Heç narsa ózgarmadi | Uni kóra oladigan kişidan sórang |

## Boşqa taşkilot nimani kóradi

Heç narsani. Boşqa taşkilotning işi taklif qilinmaydi, uni identifikatori bóyiça sóraganda esa mavjud bólmagan narsa uçun beriladigan javobning ózi qaytadi. Boǵliqlik faqat bitta taşkilot içidagi ikki işni boǵlay oladi.
