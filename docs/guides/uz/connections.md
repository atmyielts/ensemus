---
title: Boşqa tizimlarni ulaş
---

# Boşqa tizimlarni ulaş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

> **Haqiqiy parol yoki kalitni kiritişdan oldin.** Ensemus’ning bu qismi hali taşqi xavfsizlik tekşiruvidan ótmagan. Ensemus’ni boşqaradigan mutaxassis tekşiruv ótganini aytmagunça, faqat óylab topilgan ma’lumotlar va sinov poçta serveridan foydalaning.

Ulaniş Ensemus’ni taşqi tizim bilan boǵlaydi. U faqat bitta taşkilotniki, xodimlar uni nomiga qarab tanlaydi.

## Nimalarni ulaş mumkin

| Turi | Nima uçun kerak |
|---|---|
| **Óz poçta serveringiz orqali xat yuboriş** | Tasdiqlangan xatni yuboriş uçun. [Ensemus’dan xat yuboriş](sending-email.md) sahifasiga qarang |
| **Óz tizimlaringizdan imzolangan xabarlar** | Tizimlaringizdan biri Ensemus’dan biror narsa sóraşi uçun. [Webhooklar](webhooks.md) sahifasiga qarang |

Google Workspace va Microsoft 365 uçun alohida ruxsat beriş şakllari bor. BYOM yoki Sovereign’da Ensemus’ni boşqaradigan mutaxassis CRM, murojaatlar tizimi va buxgalteriya adapterlarini, uçraşuv qaydlari xizmatini hamda [boşqa tizim vositalarini](mcp-tools.md) sozlab berişi mumkin. Faqat u sozlaganlari kórinadi. Cloud’da bular yóq.

## Buni kim qila oladi

**Ulanişlar** sahifasini taşkilot egalari va administratorlar oçadi, ulaniş qóşadi va bekor qiladi. Buning uçun **Boşqaruv** bólimini, keyin **Ulangan xizmatlar** sahifasini oçing.

Xodimlar óz Google yoki Microsoft hisobini **Mening ulanişlarim** sahifasida ulaydi. Kompaniya ulanişlarini faqat taşkilot egalari va administratorlar boşqaradi. Xat taklif qilganda xodim poçta ulanişini tanlaydi, uning nomini va xat qaysi manzildan ketişini kóradi.

## Ulaniş qóşiş

Ensemus’ni boşqaradigan mutaxassis ulanişlarni yoqmagan bólsa, **Boşqaruv** bólimida **Ulangan xizmatlar** çiqmaydi. Sahifani baribir **Taşqi tizimlardagi amallar** sahifasidagi **Ulanişlar** havolasi orqali oçişingiz mumkin. Unda şunday yozuv turadi: “Kompaniyangizda taşqi xizmatlarni ulaş hali yoqilmagan, şuning uçun bu yerdan heç narsa yuborilmaydi va qabul qilinmaydi. Yoqişni Ensemus’ni boşqaradigan mutaxassisdan sórang. Ungaça heç narsa yuborilmaydi va yuborilgandek ham kórsatilmaydi.” Ulanişlar yoqilmagunça **Ulaniş qóşiş** bólimi çiqmaydi.

1. **Ulanişlar** sahifasida **Ulaniş qóşiş** bólimiga óting.
2. **Ulaniş turi** maydonida nimani ulayotganingizni tanlang.
3. **Nomi** maydoniga xodimlar oson taniydigan nom yozing, masalan, jamoa nomini yoki nima uçun kerakligini.
4. Elektron poçta uçun quyidagi jadvalga qarab **Elektron poçta uçun** va **Elektron poçta va uçraşuv qaydlari uçun** qismlarini tóldiring. Imzolangan xabarlar uçun ikkala qismni ham bóş qoldiring.
5. **Ulaniş qóşiş** tugmasini bosing.

Şunday xabar çiqadi: “Ulaniş qóşildi. Kiritgan parol yoki kalitingiz şifrlangan, uni qayta óqib bólmaydi.”

| Maydon | Nima yoziş kerak | Kerakmi? |
|---|---|---|
| **Yuboruvçi manzili** | Xatlar qaysi manzildan ketişi, masalan, `billing@example.invalid`. Bu ulanişda manzil bitta, xat taklif qilayotgan xodim uni ózgartira olmaydi | Ha, elektron poçta uçun |
| **Yuboruvçi nomi** | Xatni olgan odam manzil yonida kóradigan nom | Yóq |
| **Server sertifikatidagi nom** | Poçta serveringiz sertifikatida yozilgan nom. Ensemus sertifikatni şu nom bilan soliştirib tekşiradi | Quyida yozilgan |
| **Parol yoki kiriş kaliti** | Poçta serveringiz paroli. Ensemus serverga kirişda login sifatida **Yuboruvçi manzili** maydonidagi manzilni işlatadi | Ha, elektron poçta uçun. Imzolangan xabarlar uçun bóş qoldiring |

**Sertifikat nomini albatta yozing.** Şakl ulanişni bu nomsiz ham qabul qiladi, lekin şifrlaş talab qilinsa, undan xat ketmaydi. Mutaxassis boşqaça aytmagan bólsa, sizda ham şifrlaş talab qilinadi. Unda har bir xat **Yuborilmadi** holatiga ótadi va “Buni yubora oladigan xizmat topilmadi.” deb yoziladi.

Poçta serveri manzili uçun maydon yóq. Qaysi serverga ulanişni faqat Ensemus’ni boşqaradigan mutaxassis belgilaydi, taşkilotdagi heç kim boşqasini tanlay olmaydi.

## Biznes tizimi uçun ulaniş qóşiş

Ensemus’ni boşqaradigan mutaxassis adapterni sozlagan bólsa, uning **Ulaş: CRM (adapter)**, **Ulaş: Murojaatlar tizimi (adapter)** yoki **Ulaş: Buxgalteriya (adapter)** bólimi çiqadi. Bu şakllar faqat kompaniyangizda órnatilgan adapterni sozlaydi. Ular biror xizmatga nomi bóyiça ulanmaydi va tarmoq manzilini tanlamaydi.

1. Sóralsa, **Bu ulanişni sozlaş uçun şaxsingizni tasdiqlang** tugmasini bosing. Administratorlardan ikki bosqiçli kiriş yoki yagona kiriş (SSO) talab qilinadimi, bu kompaniyangizning xavfsizlik qoidalariga boǵliq.
2. **Ulanişni sozlaş** bólimini oçing va nom kiriting.
3. **Import qilinadigan yozuvlar** qismida Ensemus’da saqlanadigan yozuv guruhlarini tanlang. Heç birini tanlamasangiz, heç narsa óqilmaydi va import qilinmaydi.
4. Ulaniş faqat óqiş uçun kerak bólsa, **Tekşiruvdan ótadigan ózgarişlarni taklif qilişga ruxsat** bandini belgilamang. Uni belgilasangiz, xodimlar şu ulaniş orqali ózgariş taklif qila oladi. Bunda ham har bir ózgarişga tasdiq kerak, manba tizimning ózi ham ruxsat berişi şart. Buxgalteriya ulanişi qoralama yaratadi va izohlarni tahrirlaydi, lekin tólov qilmaydi va pul ótkazmaydi.
5. Ensemus’ni boşqaradigan mutaxassis bergan **Adapter sertifikatidagi nom** va **Parol yoki kiriş kaliti** maydonlarini tóldiring, keyin **Ulaniş qóşiş** tugmasini bosing.

Parol yoki kalit şifrlanadi va qayta kórsatilmaydi. Şakl qabul qilinmasa, boşqa tanlovlaringiz joyida qoladi, parol yoki kalitni esa qayta yozasiz. Şaxsingizni tasdiqlab, óşa oynaga qaytganingizda ham tanlovlar qisqa vaqt saqlanib turişi mumkin (brauzerda JavaScript yoqilgan bólsa). Parol yoki kalit bunda saqlanmaydi. Sahifani yangilasangiz yoki hisobdan çiqsangiz, tanlovlar óçadi.

Ulaniş qóşilgaç, Ensemus tanlangan yozuvlarni fonda óqiydi. Ulaniş róyxatda turgani manba bilan aloqa bor yoki import ruxsat etilgan degani emas. Yozuvlar **Boşqa dasturlardagi yozuvlar** sahifasida faqat muvaffaqiyatli yuklangandan keyin va faqat manbaning ózida ruxsati bor xodimlarga kórinadi. Administrator bólişning ózi ularni kóriş huquqini bermaydi. **Faol** holati ulaniş yoqilganini bildiradi, xizmat bilan aloqa tekşirilganini emas.

## Róyxatda nima kórinadi

Har bir ulanişning nomi, turi va holati turadi.

| Ekrandagi yozuv | Bu nima degani |
|---|---|
| **Faol** | Undan foydalaniş mumkin |
| **Óçirilgan** | Undan foydalanib bólmaydi. Uni şu sahifada óçirib ham, qayta yoqib ham bólmaydi |
| **Bekor qilingan** | U butunlay yopilgan |
| “Kiriş ma’lumotlari saqlangan.” | Bu ulanişning paroli yoki kaliti şifrlangan holda saqlanadi. Uni heç kim, siz ham, qayta óqiy olmaydi |
| “Kiriş ma’lumotlari saqlanmagan.” | Bu turga parol yoki kalit kerak, lekin u yóq. Şuning uçun xat yuborib bólmaydi |
| “Kiriş ma’lumotlari kerak emas.” | Bu tur parol yoki kalitsiz işlaydi |
| “Oxirgi foydalanişda xatolik yuz berdi.” va sababi | Oxirgi marta işlatilganda muammo çiqqan. Buni faqat şu sahifani oça oladigan xodimlar kóradi |

Ulanişni tahrirlab bólmaydi. Manzili yoki paroli ózgarsa, yangi ulaniş qóşing va eskisini bekor qiling.

## Ulanişni bekor qiliş

1. **Ulanişlar** sahifasida ulaniş yonidagi **Ulanişni bekor qiliş** tugmasini bosing.
2. Yozuvni óqing: “Hali yuborilmagan narsalar u orqali ketmaydi. Bu ulanişdan tasdiq kutayotgan vazifalarga boşqa ulaniş kerak bóladi.”
3. **Butunlay bekor qiliş** tugmasini bosing.

Şu paytdan boşlab:

- Ensemus hali yuborişga urinmagan xat ketmaydi. U **Bekor qilingan, yuborilmagan** holatiga ótadi, sababi ham yoziladi: “Yuboriş uçun tanlangan ulaniş endi faol emas.”
- Poçta serveringizga topşirilgan xatni qaytarib olib bólmaydi. Ulanişni bekor qiliş óşa xat bilan nima bólganini kórsatmaydi.
- Şu ulanişdagi barça kiruvçi xabar manzillari yopiladi va umuman bólmagan manzildek javob beradi.
- Keyin şifrlangan parol yoki kalit ham yóq qilinadi.

Buni qaytarib bólmaydi. Ulaniş róyxatda **Bekor qilingan** holatida qoladi, şunda u bólgani bilinib turadi.

## Amal bajarilmasa

| Ekrandagi yozuv | Bu nima degani | Nima qiliş kerak |
|---|---|---|
| **Sahifa topilmadi** | Siz taşkilot egasi yoki administrator emassiz. Yoki bunday sahifa yóq | Taşkilot egasiga yoki administratorga murojaat qiling |
| “Bu amal uçun ruxsatingiz yóq.” | Rolingiz ulanişlarni boşqarişga imkon bermaydi | Taşkilot egasiga yoki administratorga murojaat qiling |
| “Bu xizmatni ulaş imkoniyati yoqilmagan. Ensemus’ni boşqaradigan mutaxassisdan uni yoqişni sórang.” | Ulanişlar óçirilgan, şuning uçun yangi ulaniş qóşib bólmaydi | Ensemus’ni boşqaradigan mutaxassisga murojaat qiling |
| “Ma’lumotlarni tekşirib, qayta urinib kóring.” | Şaklda nimadir xato. Elektron poçta uçun **Yuboruvçi manzili** ham, **Parol yoki kiriş kaliti** ham kerak. Imzolangan xabarlar uçun parol yoki kalit yozilmaydi. Sertifikat nomi oddiy server nomi bólişi kerak | Xatoni tuzating va parol yoki kalitni qayta yozing, çunki u şaklda saqlanmaydi |
| “Bu ulaniş hozir işlamayapti. Uni qaytadan ulang va yana urinib kóring.” | U bekor qilingan | Yangisini qóşing |
| “Buni sizdan oldin boşqa xodim ózgartirdi. Eng yangi variantini kóring va qayta urinib kóring.” | Sahifa oçiq turganda kimdir ulanişni bekor qilgan | Sahifani yangilang |

## Boşqalar nimani kóradi

- **Boşqa taşkilot** ulanişlaringizni, ularning nomini, parol va kalitlarini, kiruvçi xabarlar manzillarini kóra olmaydi. Oçmoqçi bólsa, umuman yóq narsadagi kabi javob oladi.
- **Taşkilotingiz xodimlari** xat taklif qilganda poçta ulanişining nomini va yuboruvçi manzilini kóradi. Parol yoki kalitni ham, oxirgi muammoni ham kórmaydi.
- **Xatni tasdiqlaydigan xodim** xat qaysi manzildan ketişini kóradi.
- **Heç kim** parol yoki kalitni qayta óqiy olmaydi: siz ham, taşkilot egasi ham, Ensemus’dan foydalanadigan boşqa xodim ham.
