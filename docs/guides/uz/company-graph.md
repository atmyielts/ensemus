---
title: Kompaniya grafi
---

# Kompaniya grafi

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Kompaniya grafi yozuvlar bir-biri bilan qanday boǵlanganini kórsatadi: iş qaysi loyihaga tegişli, unga kim mas’ul va u qaysi jamoada. Mahsulotda u **Related records** (boǵliq yozuvlar) deb ataladi. Bu çizma emas, róyxat.

## Nimalar boǵlanganini kóriş

Uni taşkilotdagi hamma oça oladi.

1. **Bilimlar** bólimini, keyin **Related records** sahifasini oçing.
2. **Start from** (qayerdan boşlaş) ostida hujjat, iş, odam yoki jamoani tanlang.
3. **Show related records** (boǵliq yozuvlarni kórsatiş) tugmasini bosing.

**Connected records** (boǵlangan yozuvlar) ostida siz boşlagan joydan kópi bilan uç qadamgaça boradigan róyxat çiqadi. Har bir yozuvda uning turi, masalan **Client** (mijoz), **Project** (loyiha), **Person** (odam), **Team** (jamoa), **Work** (iş) yoki **Source** (manba), hamda u neça qadam narida ekani kórsatiladi.

Har bir boǵlanişni sóz bilan óqiş uçun **How they are connected** (ular qanday boǵlangan) bólimini yoying.

Róyxatdagi yozuvni tanlasangiz, endi óşandan boşlanadi. Bu yozuvning ózini oçmaydi. Uni oçiş uçun óz sahifasiga óting yoki [Kompaniyangiz bóylab qidiruv](search.md) sahifasidan foydalaning.

## Mijoz yoki loyihadan boşlaş

**Start from** ostida mijozlar va loyihalar taklif qilinmaydi. Loyihaga tegişli işni tanlang. Şunda loyiha va uning mijozi róyxatda paydo bóladi va ulardan istalganini tanlay olasiz.

Katta taşkilotda **Start from** róyxatiga hamma narsa siǵmaydi. U hujjatlaringiz va işlaringizning faqat birinçi sahifasini taklif qiladi. Kerakli narsa unda bólmasa, unga yaqin narsadan, masalan mas’ul odamdan boşlang.

## Boǵlanişlar qayerdan olinadi

Ularni siz çizmaysiz. Ular odamlar allaqaçon kiritgan ma’lumotlardan kelib çiqadi:

- Loyiha tegişli bólgan mijoz va iş tegişli bólgan loyiha.
- Boşqa işning qismi bólgan iş.
- Işga mas’ul odam va iş kimga topşirilgan bólsa, óşa odam.
- Odamlar a’zo bólgan jamoalar va boşqa jamoalar içidagi jamoalar.

Ulardan biri ózgarsa, boǵlanişlar ham u bilan birga ózgaradi. Boǵlanişni tuzatiş uçun u kelib çiqqan yozuvni tuzating. [Mijozlar va loyihalar](clients-and-projects.md), [Odamlar va jamoalar](people-and-teams.md) va [Işlar (Work Units)](work-units.md) sahifalariga qarang.

Boşqa boǵlanişlarni, masalan hujjatdan mijozga boǵlanişni, faqat [oçiq API](public-api.md) orqali ega yoki administrator qóşa oladi. Buni qiladigan sahifa yóq. Şuning uçun siz yuklagan hujjat, hatto matnida mijoz nomi bólsa ham, boşida heç narsaga boǵlanmagan bóladi.

## Siz nimani kóra olasiz

Siz faqat oçişga ruxsatingiz bor yozuvlarni kórasiz. Kóra olmaydigan yozuvingiz va faqat u orqali yetib boriladigan hamma narsa tuşirib qoldiriladi. Sahifa nimadir tuşirib qoldirilganini aytmaydi, şuning uçun bitta yozuvdan boşlagan ikki odam har xil róyxat olişi mumkin.

## Buning órniga nimani kórişingiz mumkin

| Siz kórasiz | Bu nimani anglatadi |
|---|---|
| **Nothing connected yet** (hali heç narsa boǵlanmagan) | Siz kóra oladigan heç narsa bu yozuvga boǵlanmagan |
| There are more connections than fit here, so only the closest ones are shown. (Boǵlanişlar bu yerga siǵadiganidan kóp, şuning uçun faqat eng yaqinlari kórsatilgan.) | Uç qadamdan yoki 200 ta yozuvdan narida yana boǵlanişlar bor. Kerakli narsaga yaqinroq yozuvni tanlang va óşandan boşlang |
| We could not find that. It may have been removed, or it is not shared with you. (Buni topa olmadik. U óçirib taşlangan bólişi yoki siz bilan ulaşilmagan bólişi mumkin.) | Yozuv yóq bólib ketgan yoki siz uni endi kóra olmaysiz |

## Nima qila olmaydi

- U boǵlanişlarni topiş uçun hujjatlaringizni óqimaydi.
- U yozuvlar ótmişda qanday boǵlanganini kórsatmaydi.
- Turi bóyiça filtrlaş, uç qadamdan nariga ótiş, róyxatni saqlaş yoki yuklab oliş mumkin emas.
- Undan foydalanganingizda AI modeliga heç narsa yuborilmaydi.
