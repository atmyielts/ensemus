---
title: Boşqa tizimlarni ulaş
---

# Boşqa tizimlarni ulaş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

> **Haqiqiy kiriş ma’lumotlarini kiritişdan oldin.** Ensemus’ning bu qismi hali taşqi xavfsizlik tekşiruvidan ótmagan. Ensemus’ni boşqaradigan mutaxassis tekşiruv ótganini aytmaguniça, faqat óylab topilgan qiymatlar va sinov poçta serveridan foydalaning.

Ulaniş — Ensemus’ni taşqi tizim bilan boǵlaydigan yól. U bitta taşkilotga tegişli, xodimlar uni nomiga qarab tanlaydi.

## Nimalarni ulaş mumkin

| Turi | Nima qiliş imkonini beradi |
|---|---|
| **Óz poçta serveringiz orqali xat yuboriş** | Kimdir tasdiqlagan xatni yuboriş. [Ensemus’dan elektron xat yuboriş](sending-email.md) sahifasini óqing |
| **Óz tizimlaringizdan imzolangan xabarlar** | Tizimlaringizdan biri Ensemus’dan biror narsa sóraşi. [Vebhuklar](webhooks.md) sahifasini óqing |

Google Workspace va Microsoft 365 uçun alohida rozilik formalari bor. BYOM yoki Sovereign’da Ensemus’ni boşqaradigan mutaxassis CRM, murojaatlar tizimi va buxgalteriya adapterlarini, uçraşuv qaydlari xizmatini hamda [boşqa tizim vositalarini](mcp-tools.md) taklif qila oladi. Faqat u sozlagan adapterlar kórinadi. Cloud’da ular taklif qilinmaydi.

## Buni kim qila oladi

Taşkilot egalari va administratorlari **Ulanişlar** sahifasini oçişi, ulaniş qóşişi va uni bekor qilişi mumkin. Unga ótiş uçun **Boşqaruv** bólimini, sóng **Ulangan xizmatlar** bandini oçing.

Xodimlar ózining Google yoki Microsoft hisobi uçun **Mening ulanişlarim** sahifasidan foydalanadi. Kompaniya ulanişlarini faqat taşkilot egalari va administratorlari boşqaradi. Xodimlar xat taklif qilganda elektron poçta ulanişini tanlay oladi, uning nomini va xat qaysi manzildan yuborilişini kóradi.

## Ulaniş qóşiş

Ensemus’ni boşqaradigan mutaxassis ulanişlarni yoqmagan bólsa, **Ulangan xizmatlar** bandi **Boşqaruv** bólimida kórinmaydi. Sahifani baribir **Taşqi tizimlardagi amallar** sahifasidagi **Ulanişlar** havolasi orqali oçişingiz mumkin. Unda şunday yozuv turadi: “Kompaniyangizda taşqi xizmatlarni ulaş hali yoqilmagan, şuning uçun bu yerdan heç narsa yuborilmaydi va qabul qilinmaydi. Yoqişni Ensemus’ni boşqaradigan mutaxassisdan sórang. Ungaça heç narsa yuborilmaydi va yuborilgandek kórsatilmaydi.” Ulanişlar yoqilmaguniça **Ulaniş qóşiş** bólimi kórinmaydi.

1. **Ulanişlar** sahifasida **Ulaniş qóşiş** bólimiga óting.
2. **Ulaniş turi** maydonida nimani ulayotganingizni tanlang.
3. **Nomi** maydoniga xodimlarga tanişi oson nom yozing, masalan, jamoa yoki maqsad nomini.
4. Elektron poçta uçun quyidagi jadvalga qarab **Elektron poçta uçun** va **Elektron poçta va uçraşuv qaydlari uçun** qismlarini tóldiring. Imzolangan xabarlar uçun ikkala qismni ham bóş qoldiring.
5. **Ulaniş qóşiş** tugmasini bosing.

Şunday xabar çiqadi: “Ulaniş qóşildi. Kiritgan parol yoki kalitingiz şifrlangan, uni qayta óqib bólmaydi.”

| Maydon | Nima yoziş kerak | Kerakmi? |
|---|---|---|
| **Yuboruvçi manzili** | Bu ulaniş xat yubora oladigan yagona manzil, masalan, `billing@example.invalid`. Xat taklif qilayotgan heç kim uni ózgartira olmaydi | Ha, elektron poçta uçun |
| **Yuboruvçi nomi** | Xatni olganlar şu manzil yonida kóradigan nom | Yóq |
| **Server sertifikatidagi nom** | Poçta serveringiz sertifikatida yozilgan nom. Ensemus sertifikatni şu nom bilan soliştirib tekşiradi | Quyida óqing |
| **Parol yoki kiriş kaliti** | Poçta serveringiz paroli. Ensemus serverga foydalanuvçi nomi sifatida **Yuboruvçi manzili** maydonidagi manzil bilan kiradi | Ha, elektron poçta uçun. Imzolangan xabarlarda u bólmasligi şart |

**Sertifikat nomini tóldiring.** Forma ulanişni bu nomsiz ham qabul qiladi, lekin şifrlaş talab qilinadigan tizim bunday ulaniş orqali xat yubora olmaydi. Ensemus’ni boşqaradigan mutaxassis boşqaça aytmagan bólsa, tizimingiz şifrlaşni talab qiladi. Bunday ulaniş orqali yuborilmoqçi bólgan har bir xat **Yuborilmadi** holatida va şu izoh bilan tugaydi: “Buni yubora oladigan xizmat topilmadi.”

Poçta serveringiz manzili uçun maydon yóq. Ensemus’ingiz ulana oladigan yagona serverni uni boşqaradigan mutaxassis belgilaydi, taşkilotdagi heç kim boşqasini kórsata olmaydi.

## Biznes tizimi uçun ulaniş qóşiş

Ensemus’ni boşqaradigan mutaxassis adapterni sozlagan bólsa, uning **Ulaş: CRM (adapter)**, **Ulaş: Murojaatlar tizimi (adapter)** yoki **Ulaş: Buxgalteriya (adapter)** bólimi paydo bóladi. Bu formalar Ensemus’ingizdagi adapterni sozlaydi. Ular yetkazib beruvçiga nomi bóyiça ulanmaydi va tarmoqdagi manzilni tanlamaydi.

1. Sóralsa, **Bu ulanişni sozlaş uçun şaxsingizni tasdiqlang** tugmasini bosing. Administratorlardan ikki bosqiçli kiriş yoki yagona kiriş (SSO) talab qilinişi kompaniyangizning amaldagi xavfsizlik qoidalariga boǵliq.
2. **Ulanişni sozlaş** bólimini oçing va nom kiriting.
3. **Import qilinadigan yozuvlar** qismida saqlanadigan yozuv guruhlarini tanlang. Heç biri tanlanmasa, heç narsa import qilinmaydi va manbadan heç narsa óqilmaydi.
4. Faqat óqiş uçun ulaniş kerak bólsa, **Tekşiruvdan ótadigan ózgarişlarni taklif qilişga ruxsat beriş** bandini belgilamang. Uni belgilasangiz, xodimlar şu ulaniş orqali ózgariş taklif qila oladi. Manba tizimning ózi ham har bir sórovga ruxsat berişi kerak va har bir taklif qilingan ózgarişga baribir tasdiq kerak. Buxgalteriya ulanişi qoralama yaratişi va izohlarni tahrirlaşi mumkin, lekin tólov qilmaydi va pul ótkazmaydi.
5. Ensemus’ni boşqaradigan mutaxassis bergan **Adapter sertifikatidagi nom** va **Parol yoki kiriş kaliti** maydonlarini tóldiring, sóng **Ulaniş qóşiş** tugmasini bosing.

Kiriş ma’lumotlari şifrlanadi va heç qaçon qayta kórsatilmaydi. Forma rad etilsa, boşqa tanlovlaringiz saqlanib qoladi, kiriş ma’lumotlarini esa qayta kiritişingiz kerak bóladi. JavaScript yoqilgan bólsa, şaxsingizni tasdiqlaşga ótib, óşa oynaga qaytib kelganingizda ham bu tanlovlar qisqa vaqt saqlanib turişi mumkin. Kiriş ma’lumotlari heç qaçon saqlab qolinmaydi. Sahifani qayta yuklaş yoki hisobdan çiqiş bu tanlovlarni óçiradi.

Ulaniş qóşilganda tanlovlaringiz saqlanadi, keyin Ensemus tanlangan yozuvlarni fonda óqiydi. Ulaniş róyxatda turgani manba bilan aloqa borligini ham, manba importga ruxsat berişini ham kórsatmaydi. Tanlangan yozuvlar **Taşqi tizim yozuvlari** sahifasida faqat ma’lumotlar muvaffaqiyatli yuklangandan keyin va faqat manbaning ózida ruxsati bor xodimlarga kórinadi. Kompaniya administratori bólişning ózi ularning mazmunini kóriş huquqini bermaydi. **Faol** holati ulaniş yoqilganini bildiradi, xizmat bilan sinov muvaffaqiyatli ótganini emas.

## Róyxatda nima kórinadi

Har bir ulanişning nomi, turi va holati kórsatiladi.

| Ekranda | Bu nimani anglatadi |
|---|---|
| **Faol** | Undan foydalaniş mumkin |
| **Óçirilgan** | Undan foydalanib bólmaydi. Bu holatni şu sahifada yoqib ham, olib taşlab ham bólmaydi |
| **Bekor qilingan** | U butunlay yopilgan |
| “Kiriş ma’lumotlari saqlangan.” | Ensemus’da bu ulaniş uçun şifrlangan kiriş ma’lumotlari bor. Ularni heç kim, jumladan siz ham, qayta óqiy olmaydi |
| “Kiriş ma’lumotlari saqlanmagan.” | Bu turga kiriş ma’lumotlari kerak, lekin ular yóq, şuning uçun u xat yubora olmaydi |
| “Kiriş ma’lumotlari kerak emas.” | Bu turda kiriş ma’lumotlaridan foydalanilmaydi |
| “Oxirgi foydalanişda xatolik yuz berdi.” va sababi | Undan oxirgi foydalanişda muammo çiqqan. Buni faqat şu sahifani oça oladigan xodimlar kóradi |

Ulanişni tahrirlab bólmaydi. Uning manzilini yoki kiriş ma’lumotlarini almaştiriş uçun yangi ulaniş qóşing va eskisini bekor qiling.

## Ulanişni bekor qiliş

1. **Ulanişlar** sahifasida ulaniş yonidagi **Ulanişni bekor qiliş** tugmasini bosing.
2. Yozuvni óqing: “Hali yuborilmagan narsalar u orqali yuborilmaydi, uning tasdiǵini talab qiladigan vazifalar uçun esa boşqa ulaniş kerak bóladi.”
3. **Butunlay bekor qiliş** tugmasini bosing.

Şu paytdan boşlab:

- Hali yuborişga urinilmagan xat ketmaydi. U **Bekor qilingan, yuborilmagan** holatida va şu izoh bilan tugaydi: “Yuboriş uçun tanlangan ulaniş endi faol emas.”
- Poçta serveringizga topşirib bólingan xat qaytarib olinmaydi. Ulaniş bekor qilingani óşa xat bilan nima bólganini bildirmaydi.
- Şu ulanişdagi har bir kiruvçi xabarlar manzili yopiladi va góyo heç qaçon bólmagandek javob beradi.
- Şundan keyin şifrlangan kiriş ma’lumotlari ham bekor qilinadi.

Buni ortga qaytarib bólmaydi. Ulaniş róyxatda **Bekor qilingan** holatida qoladi, şuning uçun u bólganini kórib turasiz.

## Rad etilsa

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| **Sahifa topilmadi** | Siz bu taşkilotning egasi yoki administratori emassiz yoki manzil uning sahifalaridan biri emas | Taşkilot egasiga yoki administratoriga murojaat qiling |
| “Bu amal uçun ruxsatingiz yóq.” | Rolingiz ulanişlarni boşqarişga imkon bermaydi | Taşkilot egasiga yoki administratoriga murojaat qiling |
| “Bu xizmatni ulaş imkoniyati yoqilmagan. Ensemus’ni boşqaradigan mutaxassisdan uni yoqişni sórang.” | Ulanişlar óçirilgan, şuning uçun yangi ulaniş qóşib bólmaydi | Ensemus’ni boşqaradigan mutaxassisga murojaat qiling |
| “Kiritilgan ma’lumotlarni tekşiring va qayta urinib kóring.” | Formadagi nimadir mos kelmadi. Elektron poçta uçun **Yuboruvçi manzili** va **Parol yoki kiriş kaliti** maydonlarining ikkalasi ham kerak. Imzolangan xabarlarda kiriş ma’lumotlari rad etiladi. Sertifikat nomi oddiy server nomi bólişi kerak | Maydonni tuzating va kiriş ma’lumotlarini qayta yozing, çunki ular formaga heç qaçon qaytarib qóyilmaydi |
| “Bu ulaniş hozir işlamayapti. Uni qaytadan ulang va yana urinib kóring.” | U bekor qilingan | Yangisini qóşing |
| “Sizdan oldin boşqa xodim ózgariş kiritdi. Eng sónggi versiyani kórib çiqing va qayta urinib kóring.” | Sahifa sizda oçiq turganda kimdir ulanişni bekor qilgan | Sahifani qayta yuklang |

## Boşqalar nimani kóradi

- **Boşqa taşkilot** ulanişlaringizni, ularning nomlarini, kiriş ma’lumotlarini va kiruvçi xabarlar manzillarini kóra olmaydi. Ulardan birini sórasa, mavjud bólmagan narsani sóragandagi javobni oladi.
- **Taşkilotingiz xodimlari** xat taklif qilganda elektron poçta ulanişining nomini va yuboruvçi manzilini kóradi. Ular kiriş ma’lumotlarini ham, oxirgi muammoni ham kórmaydi.
- **Xatni tasdiqlaydigan xodim** xat qaysi manzildan ketişini kóradi.
- **Heç kim** kiriş ma’lumotlarini qayta óqiy olmaydi: na siz, na taşkilot egasi, na Ensemus’dan foydalanuvçi boşqa xodim.
