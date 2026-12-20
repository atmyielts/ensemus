---
title: Yordamçilar va ularni işga tuşiriş
---

# Yordamçilar va ularni işga tuşiriş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Yordamçining versiyasini e’lon qilib, uni vazifada işga tuşirişingiz mumkin. E’lon qilingan versiya boşqa ózgarmaydi. Yordamçi uni işga tuşirgan xodim kóra oladigan narsalar va óşa versiyaning çegaralaridan çiqmaydi.

## Işga tuşiriş va kuzatib boriş

Vazifaning **Yordamçilar faoliyati** sahifasini oçing (taşkilotingiz manzilidan keyin `/work/{workUnitId}/run`). E’lon qilingan yordamçini tanlang va **Yordamçini işga tuşiriş** tugmasini bosing. Buni faqat taşkilot egalari va administratorlar qila oladi. Foydalanişga tayyor versiya bólmasa, avval taşkilot egasi yoki administrator uni e’lon qilişi kerak. AI modeli ham yoqilgan, şu oyning xarajat çegarasi ham belgilangan bólişi kerak.

Sahifada yordamçining holati, qadamlari, sarfi va tóxtagan bólsa, sababi vaqt tartibida kórinadi. **Tóxtatib turiş**, **Davom ettiriş** va **Yordamçini tóxtatiş** tugmalari ruxsatingiz bólsa va işning holatiga tóǵri kelsa çiqadi. Tóxtatib turiş bajarilgan işni bekor qilmaydi. Qaytadan boşlasangiz, bu yangi iş bóladi. Natijasi noaniq taşqi amalni u sizga aytmasdan takrorlamaydi.

Yordamçi faqat uni işga tuşirgan xodim kóra oladigan narsalarni, hajm çegarasidan çiqmay óqiydi. Óqiganini kórsatma emas, oddiy ma’lumot deb qabul qiliş unga aytib qóyilgan. Yordamçini işga tuşira oliş boşqalarning şaxsiy materiallarini kóriş huquqini bermaydi. Kerakli ma’lumot xavfsiz hajmga yoki byudjetga siǵmasa, yordamçi tóxtaydi va sababi yoziladi.

E’lon qilişdan oldin aynan óşa versiya hozirgi qoidalar bóyiça tekşiruvdan ótgan bólişi kerak. Tekşiruv şu versiyaga tegişli, keyingi har bir javob tóǵri bóladi degani emas. Yordamçi tavsifini ózgartirsangiz, yangi versiya va yangi tekşiruvlar kerak bóladi.

## E’lon qilingan versiya nima

Versiya — yordamçining heç qaçon ózgarmaydigan bitta tavsifi. Uni tahrirlab ham, óçirib ham bólmaydi. Yordamçini ózgartiriş uçun yangi versiya e’lon qilasiz, keyingi safar óşa versiya işlaydi. **Yordamçi versiyalari** sahifasida u **Yangi işga tuşirişlar uçun** deb belgilanadi. Har bir versiyada uning qaçon e’lon qilingani kórsatiladi. **Texnik ma’lumotlar** qismida qoidalar versiyasi va tavsifning SHA-256 qiymati turadi. Bu qiymat tavsif matnini aniq ajratib turadi.

**Avtomatlaştiriş studiyasi** sahifasini, keyin **Yordamçi versiyalari** sahifasini oçing. Uning manzili taşkilotingiz manzilidan keyin `/settings/agents` bilan tugaydi.

## Kim foydalana oladi

Taşkilot egalari va administratorlar róyxatni kóradi va versiyalarni e’lon qila oladi. Qolganlarga **Yordamçi versiyalarini taşkilot egalari va administratorlar boşqaradi. Ózgartiriş kerak bólsa, ularga murojaat qiling.** xabari çiqadi.

## Versiyani e’lon qiliş

Kópçilik yordamçilar [Avtomatlaştiriş studiyasi](agent-studio.md) orqali e’lon qilinadi. Tavsif fayli kórinişida yozilgan yordamçi uçun **Tavsif fayli orqali e’lon qiliş (mutaxassislar uçun)** bólimi bor. Unga JSON kórinişidagi ikki matnni qóyasiz. Şaxsingizni tasdiqlaş sóralsa, tasdiqlang va ikkalasini qaytadan qóying:

- **Yordamçi tavsifi:** yordamçi qanday işlaşini belgilaydigan matn.
- **Tekşiruv hisoboti:** aynan şu tavsif tekşiruvdan ótgani haqidagi hisobot. Unda tavsifning SHA-256 qiymati va sahifa sizga kórsatadigan qoidalar versiyasi kórsatilişi kerak. Tavsif ózgarsa, yangi hisobot kerak. Tavsifda kónikmalar kórsatilgan bólsa, hisobot ham ularni `skills` ostida, óşa tartibda, har birini `version_id` va `digest` bilan sanab berişi kerak.

Qólda qóyilgan tavsifga Ensemus bu hisobotni tayyorlab bermaydi. Uni Ensemus’ingiz işonadigan baholaş tizimi imzolagan bólişi kerak. Avtomatlaştiriş studiyasida tuzilgan yordamçi uçun tekşiruvlarni Ensemus ózi ótkazadi. **Bu versiyani e’lon qiliş** tugmasini bosing. Hammasi joyida bólsa, versiyangiz raqami bilan **1-versiya e’lon qilindi, yangi işlar şu versiyada boşlanadi. Boşlanganlari óz versiyasida davom etadi.** xabari çiqadi.

### Tavsif faylida nima bor

| Qism | Nimani bildiradi |
|---|---|
| `api_version` | Har doim `ensemus.ai/v1` |
| `id` | Kiçik harflar, raqamlar va çiziqçalardan iborat qisqa nom. `id` bir xil bólsa, bu şu yordamçining yangi versiyasi bóladi |
| `version` | Butun son, bu yordamçining eng yangi versiyasidan katta |
| `objective`, `instructions` | Yordamçi nima uçun kerak va unga qanday kórsatmalar beriladi. Bu yerga heç qanday maxfiy kalit yozmang |
| `model` | Unga kerakli imkoniyatlar, sifat darajasi va zaxira modeldan foydalana olişi yoki olmasligi |
| `context` | U nimani óqiy oladi. `memory_write_policy` qiymati `none` yoki `propose_only` bóladi |
| `tools` | U foydalana oladigan (`allow`) va foydalana olmaydigan (`deny`) vositalar. [Yordamçi nima qila oladi va tasdiqlaş](agent-tools-and-approvals.md) sahifasini óqing |
| `execution` | Uning çegaralari: modelga murojaatlar, vositalardan foydalaniş, token soni, AQŞ dollaridagi xarajat, iş vaqti (soniyada) va vazifani neça bosqiçgaça boşqa yordamçilarga topşira olişi |
| `output` | Natija qanday şaklda bólişi va qaysi tekşiruvlardan ótişi kerakligi |
| `evaluation` | Tekşiruvlar tóplami va undan ótiş uçun kerakli uluş |

## Amal bajarilmasa

Bunda heç narsa yaratilmaydi, yozganlaringiz esa tuzatişingiz uçun sahifada qoladi. Tarixga faqat rad etiş kodi yoziladi, tavsif yoki hisobotning mazmuni yozilmaydi.

**“Yordamçi sozlamalarida xato bor.”** xabari odatda sababi bilan birga çiqadi:

| Ekrandagi yozuv | Nima qiliş kerak |
|---|---|
| **Tavsifda mavjud bólmagan vositaga ruxsat berilgan.** | Uni `allow` róyxatidan olib taşlang |
| **Tavsifda heç bir yordamçiga berib bólmaydigan vosita bor. Masalan, maxfiy kalitlarni óqiydigan yoki AI modelini, byudjetni, qoidalarni yoki huquqlarni ózgartiradigan vosita.** | Uni olib taşlang. Heç bir sozlama bunday vositalarga ruxsat bermaydi |
| **Tavsifda bir vositaga ham ruxsat berilgan, ham taqiq qóyilgan.** | Uni bitta róyxatda qoldiring |
| **Çegaralardan biri taşkilot ruxsat berganidan yuqori. Alohida qoida bólmasa, yordamçi işni boşqasiga topşira olmaydi.** | Çegarani pasaytiring yoki taşkilot egasidan [kompaniya çegaralarini](agent-studio.md) ózgartirişni sórang. Çegara belgilanmagan bólsa, `max_delegation_depth` 0 bólişi kerak |
| **E’lon qilingan kónikma versiyalarining kodlarini kiriting: kópi bilan beşta, har birini bir martadan.** | `skills` qismini tuzating: kópi bilan beşta versiya kodi, takrorlarsiz |
| **Quyidagi maydonlarni tekşiring:** va róyxat | Bu maydonlar yóq yoki notóǵri turda. Ortiqça maydonlar ham rad etiladi |
| Heç qanday sabab yozilmagan | Kópinça tavsif JSON qoidasiga tóǵri kelmaydi yoki uning eng yuqori darajasida ortiqça maydon bor. Ikkalasini ham tekşiring |

Boşqa javoblar:

- **“Yordamçi e’lon qilinişidan oldin tekşiruvdan ótişi kerak. Uning tekşiruv sahifasida tekşiruvni işga tuşiring, keyin qayta e’lon qiling.”** Hisobotga kóra versiya tekşiruvdan ótmagan, natijasi tavsifda kórsatilgan uluşdan past yoki unda boşqa tavsif, tekşiruvlar tóplami yoki qoidalar versiyasi kórsatilgan. Hisobot faqat bitta versiyaga yaraydi, şuning uçun qoidalar ózgargan bólsa, yangi hisobot kerak. Hisobot yóq yoki imzolanmagan bólsa, şunday xabar çiqadi: **“Natijaning haqiqiyligini tasdiqlab bólmadi, şuning uçun heç narsa e’lon qilinmadi. Tekşiruv sahifasida tekşiruvni qayta işga tuşiring.”**
- **“Buni sizdan oldin boşqa xodim ózgartirdi. Eng yangi variantini kóring va qayta urinib kóring.”** `version` qiymatingiz eng yangisidan katta emas yoki kimdir aynan óşa paytda versiya e’lon qilgan. Kattaroq raqam yozing.
- **“Taşkilotingiz qoidalari bunga ruxsat bermaydi. Ruxsat kerak bólsa, administratorga murojaat qiling.”** Taşkilotingizning yordamçilar haqidagi qoidalari oçilmadi, şuning uçun hozir heç narsani e’lon qilib bólmaydi. Bu qoidalarni boşqaradigan xodimga murojaat qiling.
- **“Bu amal uçun ruxsatingiz yóq.”** Siz taşkilot egasi yoki administrator emassiz. Yordamçini kim işga tuşirgan bólmasin, u ózi versiya e’lon qila olmaydi.

Boşqa taşkilotning yordamçilari bu yerda heç qaçon kórinmaydi. Ularni ID raqami bilan sórasangiz ham, **Topilmadi** deb javob keladi, xuddi bunday raqam umuman yóqdagi kabi.

## Oçiq API orqali

`GET` va `POST /api/v1/organizations/<id>/agent-versions` versiyalar róyxatini beradi va versiyani e’lon qiladi, `/agent-versions/<version id>` manziliga `GET` esa bitta versiyani óqiydi. Tavsif rad etilsa, javobda faqat qoida kodlari va maydon nomlari keladi, yuborgan matningiz takrorlanmaydi.
