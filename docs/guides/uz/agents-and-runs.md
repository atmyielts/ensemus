---
title: Yordamçilar va ularni işga tuşiriş
---

# Yordamçilar va ularni işga tuşiriş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Yordamçining ózgarmas versiyasini e’lon qilişingiz va uni vazifa ustida işga tuşirişingiz mumkin. Yordamçi uni işga tuşirgan xodimning kiriş huquqlari va e’lon qilingan versiyasining çegaralari doirasida işlaydi.

## Işga tuşiriş va kuzatib boriş

Vazifaning **Yordamçilar faoliyati** sahifasini oçing (taşkilotingiz manzili ostida `/work/{workUnitId}/run`). E’lon qilingan yordamçini tanlang va **Yordamçini işga tuşiriş** tugmasini bosing. Buni faqat taşkilot egalari va administratorlari qila oladi. Foydalanişga tayyor versiya bólmasa, avval taşkilot egasi yoki administratori uni e’lon qilişi kerak. Bundan taşqari, AI modeli yoqilgan va şu oy uçun xarajat çegarasi belgilangan bólişi kerak.

Sahifada yordamçi işining holati, qadamlari, sarfi va tóxtagan bólsa, sababi vaqt tartibida kórinadi. **Tóxtatib turiş**, **Davom ettiriş** va **Yordamçini tóxtatiş** tugmalari kiriş huquqingiz va işning holati bunga yól qóyganda çiqadi. Tóxtatib turiş bajarilgan işni bekor qilmaydi. Qaytadan boşlasangiz, yangi işga tuşiriş yaratiladi. U natijasi noaniq taşqi amalni sizga bildirmasdan takrorlamaydi.

Yordamçi ma’lumotlarni uni işga tuşirgan xodimning kiriş huquqlari bilan va hajm çegaralari doirasida óqiydi. Óqigan narsasini kórsatma deb emas, ma’lumot deb qabul qilişi unga aytib qóyilgan. Yordamçini işga tuşiriş ruxsati boşqalarning şaxsiy materiallariga kiriş huquqini bermaydi. Kerakli ma’lumot xavfsiz hajmga siǵmasa yoki byudjetga tóǵri kelmasa, yordamçi işi sababi kórsatilgan holda tóxtaydi.

E’lon qiliş uçun aynan óşa versiya hozir amaldagi qoidalar bóyiça tekşiruvlardan ótgan bólişi kerak. Bu natija faqat óşa versiya haqida, kelajakdagi har bir javob haqida emas. Yordamçi tavsifini ózgartirsangiz, yangi versiya va yangi tekşiruvlar kerak bóladi.

## E’lon qilingan versiya nima

Versiya — yordamçining endi heç qaçon ózgarmaydigan bitta tavsifi. Uni tahrirlab ham, óçirib ham bólmaydi. Yordamçini ózgartiriş uçun yangi versiyani e’lon qilasiz va yangi işga tuşirişlarda óşa versiya işlaydi. **Yordamçi versiyalari** sahifasida u **Yangi işga tuşirişlar uçun** deb belgilanadi. Har bir versiyada uning qaçon e’lon qilingani kórsatiladi. **Texnik ma’lumotlar** qismida qoidalar versiyasi va tavsifning aynan mazmunini aniqlaydigan SHA-256 qiymati turadi.

**Avtomatlaştiriş studiyasi** sahifasini, keyin **Yordamçi versiyalari** sahifasini oçing. Uning manzili taşkilotingiz manzili ostida: `/settings/agents`.

## Kim foydalana oladi

Taşkilot egalari va administratorlari róyxatni kóradi va versiyalarni e’lon qila oladi. Qolganlarga **Yordamçi versiyalarini taşkilot egalari va administratorlar boşqaradi. Ózgartiriş kerak bólsa, ularga murojaat qiling.** xabari çiqadi.

## Versiyani e’lon qiliş

Kópçilik yordamçilar [Avtomatlaştiriş studiyasi](agent-studio.md) orqali e’lon qilinadi. Tavsif fayli kórinişida yozilgan yordamçi uçun **Tavsif fayli orqali e’lon qiliş (mutaxassislar uçun)** bólimi bor. Unga ikki narsa JSON kórinişida joylaştiriladi. Şaxsingizni tasdiqlaş sóralsa, tasdiqlang va ikkalasini qaytadan joylaştiring:

- **Yordamçi tavsifi:** yordamçi qanday işlaşini belgilaydigan matn.
- **Tekşiruv hisoboti:** aynan şu tavsif uçun muvaffaqiyatli ótgan tekşiruv hisoboti. Unda tavsifning SHA-256 qiymati va sahifa sizga kórsatadigan qoidalar versiyasi kórsatilişi kerak. Tavsif ózgarsa, yangi hisobot kerak. Tavsifda kónikmalar kórsatilgan bólsa, hisobot ham ularni `skills` ostida, óşa tartibda, har birini `version_id` va `digest` bilan sanab berişi kerak.

Ensemus joylaştirilgan tavsif uçun bu hisobotni tayyorlamaydi. Uni Ensemus’ingiz işonadigan baholaş tizimi imzolagan bólişi kerak. Avtomatlaştiriş studiyasida tuzilgan yordamçi uçun tekşiruvlarni Ensemus ózi ótkazadi. **Bu versiyani e’lon qiliş** tugmasini bosing. Hammasi joyida bólsa, versiyangiz raqami bilan **1-versiya e’lon qilindi, yangi işga tuşirişlar şu versiyada bóladi. Boşlanganlari óz versiyasida davom etadi.** xabari çiqadi.

### Tavsif faylida nima bor

| Qism | Nimani bildiradi |
|---|---|
| `api_version` | Har doim `ensemus.ai/v1` |
| `id` | Kiçik harflar, raqamlar va çiziqçalardan iborat qisqa nom. Bir xil `id` şu yordamçining yangi versiyasini anglatadi |
| `version` | Butun son, bu yordamçining eng yangi versiyasidan katta |
| `objective`, `instructions` | Yordamçi nima uçun kerakligi va unga beriladigan kórsatmalar. Bu yerga heç qanday maxfiy kalit yozmang |
| `model` | Unga kerakli imkoniyatlar, sifat darajasi va zaxira modeldan foydalana olişi yoki olmasligi |
| `context` | Nimani óqiy olişi. `memory_write_policy` qiymati `none` yoki `propose_only` bóladi |
| `tools` | U foydalana oladigan (`allow`) va foydalana olmaydigan (`deny`) vositalar. [Yordamçi nima qila oladi va tasdiqlaş](agent-tools-and-approvals.md) sahifasini óqing |
| `execution` | Uning çegaralari: modelga murojaatlar, vositalardan foydalaniş, token soni, AQŞ dollaridagi xarajat, iş vaqti (soniyada) va vazifani neça bosqiçgaça boşqa yordamçilarga topşira olişi |
| `output` | Natija qanday şaklda bólişi va qaysi tekşiruvlardan ótişi kerakligi |
| `evaluation` | Tekşiruvlar tóplami va undan ótiş uçun kerakli uluş |

## Rad etilsa

Rad etilganda heç narsa yaratilmaydi, tuzatişingiz uçun yozganlaringiz formada saqlanib qoladi. Rad etilgan tavsif yoki hisobotning faqat rad etiş kodi qayd etiladi, mazmuni yozilmaydi.

**“Yordamçi sozlamalarida xato bor.”** xabari odatda sababi bilan birga çiqadi:

| Siz kórasiz | Nima qiliş kerak |
|---|---|
| **Tavsifda mavjud bólmagan vositaga ruxsat berilgan.** | Uni `allow` róyxatidan olib taşlang |
| **Tavsifda heç bir yordamçiga berib bólmaydigan vositaga ruxsat berilgan. Masalan, maxfiy kalitlarni óqiydigan yoki AI modeli, byudjet, qoidalar yoxud huquqlarni ózgartiradigan vosita.** | Uni olib taşlang. Heç bir sozlama bunday vositalarga ruxsat bermaydi |
| **Tavsifda bir vositaga ham ruxsat berilgan, ham taqiq qóyilgan.** | Uni bitta róyxatda qoldiring |
| **Çegaralardan biri taşkilot ruxsat berganidan yuqori. Alohida qoida bólmasa, yordamçi işni boşqasiga topşira olmaydi.** | Çegarani pasaytiring yoki taşkilot egasidan [kompaniya çegaralarini](agent-studio.md) ózgartirişni sórang. Çegara belgilanmagan bólsa, `max_delegation_depth` 0 bólişi kerak |
| **Kónikmalar sifatida kópi bilan beşta e’lon qilingan kónikma versiyasi kodini kórsating, har birini bir marta.** | `skills` qismini tuzating: kópi bilan beşta versiya kodi, takrorlarsiz |
| **Quyidagi maydonlarni tekşiring:** va róyxat | Bu maydonlar yóq yoki notóǵri turda. Ortiqça maydonlar ham rad etiladi |
| Heç qanday sabab yozilmagan | Kópinça tavsif yaroqli JSON emas yoki uning eng yuqori darajasida ortiqça maydon bor. Ikkalasini ham tekşiring |

Boşqa javoblar:

- **“Yordamçini e’lon qilişdan oldin u tekşiruvlardan ótişi kerak. Yordamçining tekşiruv sahifasida tekşiruvlarni işga tuşiring, keyin uni qayta e’lon qiling.”** Hisobotdagi tekşiruv muvaffaqiyatsiz tugagan, natijasi tavsifda kórsatilgan uluşdan past yoki unda boşqa tavsif, tekşiruvlar tóplami yoxud qoidalar versiyasi kórsatilgan. Hisobot boşqa versiyaga ótmaydi, şuning uçun qoidalar ózgargan bólsa, yangi hisobot kerak. Hisobot yóq yoki imzolanmagan bólsa, şunday xabar çiqadi: **“Tekşiruv natijasining haqiqiyligini tasdiqlab bólmadi, şuning uçun heç narsa e’lon qilinmadi. Tekşiruv sahifasida tekşiruvlarni qayta işga tuşiring.”**
- **“Sizdan oldin boşqa xodim ózgariş kiritdi. Eng sónggi versiyani kórib çiqing va qayta urinib kóring.”** `version` qiymatingiz eng yangisidan katta emas yoki kimdir aynan óşa paytda versiya e’lon qilgan. Kattaroq raqam yozing.
- **“Taşkilotingiz qoidalari bunga ruxsat bermaydi. Ruxsat kerak deb hisoblasangiz, administratorga murojaat qiling.”** Taşkilotingizning yordamçilarga oid qoidalarini óqib bólmadi, şuning uçun ular bóyiça heç narsani e’lon qilib bólmaydi. Bu qoidalarni boşqaradigan xodimga murojaat qiling.
- **“Bu amal uçun ruxsatingiz yóq.”** Siz taşkilot egasi yoki administratori emassiz. Yordamçini kim işga tuşirgan bólmasin, u ózi versiya e’lon qila olmaydi.

Boşqa taşkilotning yordamçilari bu yerda heç qaçon kórinmaydi. Ularni kodi bóyiça sórasangiz ham, kod umuman mavjud bólmagandagi kabi **Topilmadi** javobi qaytadi.

## Oçiq API orqali

`GET` va `POST /api/v1/organizations/<id>/agent-versions` versiyalar róyxatini beradi va versiyani e’lon qiladi, `/agent-versions/<version id>` manziliga `GET` esa bitta versiyani óqiydi. Rad etilgan tavsifga javobda qoida kodlari va maydon nomlari beriladi, siz yuborgan narsaning heç biri takrorlanmaydi.
