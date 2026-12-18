---
title: Boşqa tizimlarni ulaş
---

# Boşqa tizimlarni ulaş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

> **Haqiqiy kiriş ma’lumotlarini kiritişdan oldin.** Ensemus’ning bu qismi hali taşqi xavfsizlik tekşiruvidan ótmagan. Operatoringiz tekşiruv ótganini aytmaguniça, faqat óylab topilgan qiymatlar va sinov poçta serveridan foydalaning.

Ulaniş — Ensemus’ning taşqaridagi tizimga çiqiş yóli. U bitta taşkilotga tegişli va odamlar uni nomiga qarab tanlaydi.

## Nimalarni ulaş mumkin

| Turi | Nima qiliş imkonini beradi |
|---|---|
| **Email through your mail server** (poçta serveringiz orqali elektron xat) | Kimdir tasdiqlagan elektron xatni yuboriş. [Ensemus’dan elektron xat yuboriş](sending-email.md) sahifasiga qarang |
| **A signed callback from your own systems** (óz tizimlaringizdan imzolangan qayta çaqiruv) | Tizimlaringizdan biri Ensemus’dan biror narsa sóraşi. [Webhooklar](webhooks.md) sahifasiga qarang |

Google Workspace va Microsoft 365 uçun alohida rozilik şakllari ham bor. BYOM yoki Sovereign órnatmasida operator CRM, murojaatlar (ticketing) va buxgalteriya adapterlarini, uçraşuv qaydlari xizmatini hamda [boşqa tizim vositalarini](mcp-tools.md) taklif qila oladi. Faqat operatoringiz sozlagan adapterlar kórinadi. Cloud órnatmasi ularni taklif qilmaydi.

## Buni kim qila oladi

Taşkilot egalari va administratorlari **Connections** (ulanişlar) sahifasini oçiş, ulaniş qóşiş va ulanişni bekor qiliş huquqiga ega. Unga ótiş uçun **Boşqaruv** bólimini, sóng **Connected tools** (ulangan vositalar) bandini oçing.

A’zolar ózining qóllab-quvvatlanadigan Google yoki Microsoft hisobi uçun **Mening ulanişlarim** sahifasidan foydalanadi. Kompaniya ulanişlarini boşqariş faqat taşkilot egalari va administratorlariga oçiq bólib qoladi. A’zolar elektron xat taklif qilganda baribir elektron poçta ulanişini tanlay oladi hamda uning nomini va xat qaysi manzildan yuborilişini kóradi.

## Ulaniş qóşiş

Operatoringiz konnektorlarni yoqmagan bólsa, **Connected tools** bandi **Boşqaruv** bólimida kórinmaydi. Sahifani baribir **Taşqi amallar** sahifasidagi **Connections** havolasi orqali oçişingiz mumkin, unda şunday yozuv turadi: "Connecting outside services isn’t turned on for your company yet, so nothing here can send or receive anything. Ask whoever set up Ensemus for your company to turn it on. Nothing is sent or pretended in the meantime." (Kompaniyangiz uçun taşqi xizmatlarni ulaş hali yoqilmagan, şuning uçun bu yerda heç narsa yuborilmaydi va qabul qilinmaydi. Uni yoqişni kompaniyangiz uçun Ensemus’ni sozlagan odamdan sórang. Ungaça heç narsa yuborilmaydi va yuborilgandek qilib kórsatilmaydi.) Operator ularni yoqmaguniça **Add a connection** (ulaniş qóşiş) bólimini kórmaysiz.

1. **Connections** sahifasida **Add a connection** bólimiga óting.
2. **Kind** (tur) maydonida nimani ulayotganingizni tanlang.
3. **Name** (nom) maydonida odamlar taniydigan nom bering, masalan, jamoa yoki maqsad nomini.
4. Elektron poçta uçun quyidagi jadvalga qarab **For email** (elektron poçta uçun) va **For email and meeting notes** (elektron poçta va uçraşuv qaydlari uçun) qismlarini tóldiring. Imzolangan qayta çaqiruv uçun ikkala qismni ham bóş qoldiring.
5. **Add connection** (ulanişni qóşiş) tugmasini bosing.

Siz şuni kórasiz: "Connection added. Any credential you gave is sealed, and cannot be read back." (Ulaniş qóşildi. Siz bergan kiriş ma’lumotlari şifrlangan va ularni qayta óqib bólmaydi.)

| Maydon | Nima yoziş kerak | Kerakmi? |
|---|---|---|
| **Sends as** (yuboruvçi manzili) | Bu ulaniş xat yubora oladigan yagona manzil, masalan, `billing@example.invalid`. Elektron xat taklif qilayotgan heç kim uni ózgartira olmaydi | Ha, elektron poçta uçun |
| **Sender name** (yuboruvçi nomi) | Oluvçilar şu manzil yonida kóradigan nom | Yóq |
| **Name on the server certificate** (server sertifikatidagi nom) | Poçta serveringiz sertifikatida yozilgan nom. Ensemus sertifikatni şu nom bilan soliştirib tekşiradi | Quyida óqing |
| **Credential** (kiriş ma’lumotlari) | Poçta serveringiz paroli. Ensemus foydalanuvçi nomi sifatida **Sends as** manzili bilan kiradi | Ha, elektron poçta uçun. Imzolangan qayta çaqiruvda u bólmasligi şart |

**Sertifikat nomini tóldiring.** Şakl ulanişni usiz ham qabul qiladi, lekin şifrlaşni talab qiladigan órnatma (operatoringiz boşqaça aytmagan bólsa, órnatma aynan şunday işlaydi) bunday ulaniş orqali xat yubora olmaydi. U orqali yuborilmoqçi bólgan har bir xat **Not sent** (yuborilmagan) holatida va şu izoh bilan tugaydi: "Nothing here was able to send it." (Bu yerda uni yubora oladigan heç narsa topilmadi.)

Poçta serveringiz manzili uçun maydon yóq. Bu órnatma ulana oladigan yagona serverni operatoringiz belgilaydi va taşkilotdagi heç kim boşqasini kórsata olmaydi.

## Biznes ulanişini qóşiş

Operatoringiz adapterni sozlagan bólsa, uning **Connect CRM (adapter)** (CRM ulaş), **Connect Ticketing (adapter)** (murojaatlar tizimini ulaş) yoki **Connect Accounting (adapter)** (buxgalteriyani ulaş) bólimi paydo bóladi. Bu şakllar şu órnatmadagi adapterni sozlaydi; ular yetkazib beruvçiga nomi bóyiça ulanmaydi va tarmoqdagi manzilni tanlamaydi.

1. Sóralsa, **Verify your identity to set up this connection** (bu ulanişni sozlaş uçun şaxsingizni tasdiqlang) tugmasini bosing. Administratorlar uçun MFA va SSO kompaniyangizning amaldagi xavfsizlik qoidalariga boǵliq.
2. **Set up connection** (ulanişni sozlaş) bandini oçing va nom kiriting.
3. **Records to import** (import qilinadigan yozuvlar) qismida saqlanadigan yozuv guruhlarini tanlang. Heç biri tanlanmasa, konnektor heç narsani import qilmaydi va manbadan heç narsani óqimaydi.
4. Faqat óqiş uçun ulaniş kerak bólsa, **Allow proposals for reviewed changes** (kórib çiqiladigan ózgarişlarni taklif qilişga ruxsat) bandini belgilamang. Uni belgilasangiz, odamlar şu ulaniş orqali ózgariş taklif qila oladi. Manba tizimning ózi ham har bir sórovga ruxsat berişi kerak va har bir taklif qilingan ózgariş baribir tasdiqni talab qiladi. Buxgalteriya ulanişi qoralama yaratişi va izohlarni tahrirlaşi mumkin, lekin tólov qilmaydi va pul ótkazmaydi.
5. Operatoringiz bergan **Adapter certificate name** (adapter sertifikatidagi nom) va **Credential** maydonlarini tóldiring, sóng **Add connection** tugmasini bosing.

Kiriş ma’lumotlari şifrlanadi va heç qaçon qaytarib kórsatilmaydi. Şakl rad etilsa, boşqa tanlovlaringiz saqlanib qoladi, kiriş ma’lumotlarini esa qayta kiritişingiz kerak bóladi. JavaScript yoqilgan bólsa, şaxsingizni tasdiqlaşga ótib, óşa varaqning ózida qaytib kelganingizda ham bu tanlovlar qisqa vaqt saqlanib turişi mumkin. Kiriş ma’lumotlari heç qaçon saqlab qolinmaydi. Sahifani qayta yuklaş yoki tizimdan çiqiş bu tanlovlarni óçiradi.

Ulaniş qóşilganda tanlovlaringiz saqlanadi, keyin Ensemus tanlangan yozuvlarni fonda óqiydi. Ulanişning róyxatda turişi manba bilan aloqa borligini ham, manba importga ruxsat berişini ham kórsatmaydi. Tanlangan yozuvlar **Manba yozuvlari** sahifasida faqat sinxronlaş muvaffaqiyatli ótgandan keyin va faqat manbaning ózi kiriş huquqi bergan odamlarga kórinadi. Kompaniya administratori bólişning ózi ularning mazmuniga kiriş huquqini bermaydi. **Active** (faol) holati ulaniş yoqilganini bildiradi, provayder sinovi muvaffaqiyatli ótganini emas.

## Róyxatda nima kórinadi

Har bir ulanişning nomi, turi va holati kórsatiladi.

| Ekranda | Bu nimani anglatadi |
|---|---|
| **Active** | Undan foydalaniş mumkin |
| **Disabled** (óçirib qóyilgan) | Undan foydalanib bólmaydi. Bu sahifadagi heç narsa bu holatni órnatmaydi ham, olib taşlamaydi ham |
| **Revoked** (bekor qilingan) | U butunlay yopilgan |
| "A credential is on file." (Kiriş ma’lumotlari saqlangan.) | Ensemus’da u uçun şifrlangan kiriş ma’lumotlari bor. Ularni heç kim, jumladan siz ham, qayta óqiy olmaydi |
| "No credential is on file." (Kiriş ma’lumotlari yóq.) | Bu turga kiriş ma’lumotlari kerak, lekin ular yóq, şuning uçun u xat yubora olmaydi |
| "It needs no credential." (Kiriş ma’lumotlari kerak emas.) | Bu turga kiriş ma’lumotlarining keragi yóq |
| "Something went wrong the last time it was used." (Oxirgi marta işlatilganda nimadir notóǵri ketdi.) va sababi | Undan oxirgi foydalanişda muammo çiqqan. Buni faqat şu sahifani oça oladigan odamlar kóradi |

Ulanişni tahrirlab bólmaydi. Uning manzilini yoki kiriş ma’lumotlarini almaştiriş uçun yangi ulaniş qóşing va eskisini bekor qiling.

## Ulanişni bekor qiliş

1. **Connections** sahifasida ulaniş yonidagi **Revoke** (bekor qiliş) tugmasini bosing.
2. Yozuvni óqing: "Anything not yet attempted will not go out through it, and any work asking for its receipt will need another connection." (Hali urinib kórilmagan heç narsa u orqali çiqmaydi, uning tasdiqnomasini talab qiladigan har qanday işga esa boşqa ulaniş kerak bóladi.)
3. **Revoke for good** (butunlay bekor qiliş) tugmasini bosing.

Şu paytdan boşlab:

- Hali yuborişga urinilmagan elektron xat ketmaydi. U **Cancelled, so not sent** (bekor qilingan, şuning uçun yuborilmagan) holatida va şu izoh bilan tugaydi: "The connection it would go through is no longer active." (Xat yuborilişi kerak bólgan ulaniş endi faol emas.)
- Poçta serveringizga allaqaçon topşirilgan xat qaytarib olinmaydi. Bekor qiliş u bilan nima bólgani haqida heç narsa aytmaydi.
- Şu ulanişdagi har bir qayta çaqiruv manzili yopiladi va góyo heç qaçon bólmagandek javob beradi.
- Şundan keyin şifrlangan kiriş ma’lumotlari ham bekor qilinadi.

Buni ortga qaytarib bólmaydi. Ulaniş róyxatda **Revoked** holatida qoladi, şuning uçun u bólganini kórib turasiz.

## Rad etganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| **Page not found** (sahifa topilmadi) | Siz bu taşkilotning egasi yoki administratori emassiz yoki manzil uning sahifalaridan biri emas | Taşkilot egasiga yoki administratoriga murojaat qiling |
| "You do not have permission to do that." (Buni qilişga ruxsatingiz yóq.) | Rolingiz ulanişlarni boşqarişga imkon bermaydi | Taşkilot egasiga yoki administratoriga murojaat qiling |
| "That service cannot be connected here. Ask whoever runs Ensemus for you to turn it on." (Bu xizmatni bu yerda ulab bólmaydi. Uni yoqişni siz uçun Ensemus’ni yurituvçi odamdan sórang.) | Konnektorlar óçirilgan, şuning uçun ulaniş qóşib bólmaydi | Operatoringizga murojaat qiling |
| "Please check the details and try again." (Ma’lumotlarni tekşirib, qayta urinib kóring.) | Şakldagi nimadir mos kelmadi. Elektron poçta uçun **Sends as** va **Credential** maydonlarining ikkalasi ham kerak. Imzolangan qayta çaqiruvda kiriş ma’lumotlari rad etiladi. Sertifikat nomi oddiy host nomi bólişi kerak | Maydonni tuzating va kiriş ma’lumotlarini qayta yozing, çunki ular şaklga heç qaçon qaytarib qóyilmaydi |
| "This connection is not working right now. Reconnect it, then try again." (Bu ulaniş hozir işlamayapti. Uni qayta ulang, keyin yana urinib kóring.) | U bekor qilingan | Yangisini qóşing |
| "Someone else changed this first. Check the latest version and try again." (Buni sizdan oldin boşqa odam ózgartirdi. Eng sónggi versiyani tekşirib, qayta urinib kóring.) | Sahifa sizda oçiq turganda kimdir uni bekor qilgan | Sahifani qayta yuklang |

## Boşqalar nimani kóradi

- **Boşqa taşkilot** ulanişlaringizni, ularning nomlarini, kiriş ma’lumotlarini va qayta çaqiruvlarini kóra olmaydi. Ulardan birini sórasa, mavjud bólmagan narsani sóragandagi bilan bir xil javob oladi.
- **Taşkilotingiz a’zolari** elektron xat taklif qilganda elektron poçta ulanişining nomini va yuboruvçi manzilini kóradi. Ular kiriş ma’lumotlarini ham, oxirgi muammoni ham kórmaydi.
- **Elektron xatni tasdiqlaydigan odam** xat qaysi manzildan ketişini kóradi.
- **Heç kim** kiriş ma’lumotlarini qayta óqiy olmaydi: na siz, na taşkilot egasi, na mahsulotdan foydalanuvçi boşqa odam.
