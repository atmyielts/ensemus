---
title: Yagona kiriş
---

# Yagona kiriş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Yagona kiriş yoqilgan bólsa, xodimlar Ensemus’ga kompaniyangizning óz kiriş xizmati orqali kiradi. Ensemus’da bu **Korporativ kiriş** deb ataladi. U SAML’ni qóllaydigan xizmatlar bilan işlaydi.

Uni bir ózingiz yoqa olmaysiz. Avval Ensemus’ni boşqaradigan mutaxassis elektron poçta domeningiz va kiriş xizmatingizni tekşirişi kerak.

## Kim nima qila oladi

| | Administrator | Egasi |
|---|---|---|
| Ulanişni qóşiş, yoqiş, óçiriş va ózgartiriş | Ha | Ha |
| SCIM kalitini yaratiş va bekor qiliş | Ha | Ha |
| Korporativ kirişni majburiy qiliş | Yóq | Ha |

Bu ózgarişlar uçun autentifikator ilovangizdan yaqinda olingan kod sóraladi. [Muhim amallar uçun kóp bosqiçli kiriş](mfa.md) sahifasiga qarang.

## Kiriş xizmatingizni ulaş

1. **Boşqaruv** bólimini, keyin **Xavfsizlik va kiriş**, sóngra **Korporativ kirişni boşqariş** sahifasini oçing.
2. **Kiriş xizmatini qóşiş** ostida **Ulaniş nomi** va **Kompaniya elektron poçtasi domeni** maydonlarini tóldiring.
3. Kiriş xizmatingiz bergan SAML metadata faylini **Kiriş xizmatining metadata fayli (IdP metadata, XML)** maydoniga qóying.
4. **Saqlab, tekşiruvga yuboriş** tugmasini bosing. Ulaniş holati **Domen tekşiruvini kutmoqda** bóladi.
5. **Kiriş xizmati uçun ma’lumotlar** bólimini oçing va undagi qiymatlarni kiriş xizmatingizga kóçiring.
6. Ensemus’ni boşqaradigan mutaxassisdan domenni tekşirişni sórang. Unga **Ulaniş kodi** va **Sozlamalar nazorat kodi, domen tekşiruvi uçun** qiymatlarini bering.
7. Holat **Yoqişga tayyor** bólganda **Ulaniş holati** ostida **Faol** qiymatini tanlang va **Ulanişni saqlaş** tugmasini bosing.

**Tasdiqlangan domendagi xodimlar taşkilotga ózi qóşila olsin** katakçasi yangi xodim bilan nima bólişini belgilaydi. Katakça belgilangan bólsa, u birinçi marta kirganda taşkilotga qóşiladi. Belgilanmagan bólsa, u **Taşkilotga qóşiliş uçun taklif sórang** yozuvini kóradi va unga [taklif](members-and-invitations.md) kerak bóladi. Taşkilotdan çiqarilgan odam şunçaki kiriş orqali qayta qóşila olmaydi.

**Kiriş xizmati metadata faylini almaştiriş** ulanişni óçiradi, şundan keyin u orqali heç kim kira olmaydi. Sozlamalar ózgargan bólsa, ulanişni qayta yoqişdan oldin ular yana tekşirilişi kerak.

## Kompaniyangiz orqali kiriş

1. Kiriş sahifasida **Korporativ hisob orqali kiriş** havolasini bosing.
2. **Iş elektron poçtasi** maydonini tóldiring va **Davom etiş** tugmasini bosing.
3. Kompaniyangizning óz sahifasida kiring. Şundan keyin Ensemus’ga qaytasiz.

Ensemus’da autentifikator ilovasini sozlagan bólsangiz, óşa kod ham sóraladi.

### Agar Ensemus’da parolingiz allaqaçon bólsa

Hisobingizni korporativ kirişga bir marta ulang:

1. Parolingiz bilan kiring, keyin **Korporativ hisob orqali kiriş** sahifasini yana oçing.
2. **Bu hisobga korporativ kirişni ulaş** ostida parolingizni kiriting va katakçani belgilang.
3. **Korporativ kirişni ulaş** tugmasini bosing, keyin kompaniyangiz sahifasida óşa elektron poçta manzili bilan kiring.

## Majburiy qiliş

**Kimlar korporativ hisob orqali kirişi şart** ostida taşkilot egasi **Xodimlar va administratorlar uçun majburiy** qiymatini tanlaydi va **Kiriş talabini saqlaş** tugmasini bosadi.

Kompaniyangiz orqali kirmagan xodimlar va administratorlar keyingi bosişdayoq korporativ kiriş sahifasiga ótkaziladi. Paroli borlar avval hisobini ulaşi kerak, şuning uçun xodimlarni oldindan ogohlantiring.

Kiriş xizmati işlamay qolganda hamma taşqarida qolib ketmasligi uçun bu talab egalarga tegişli emas. Birorta ham ulaniş **Faol** bólmasa, talab qóllanmaydi.

## Kirişni óz kiriş xizmatingiz orqali yopiş

SCIM (provisioning) yordamida kiriş xizmatingiz şu ulanişga boǵlangan xodimlar róyxatini kóradi, ularning kirişini yopadi yoki qayta oçadi.

1. Ulaniş **Faol** bólganda **SCIM kalitini yaratiş** tugmasini bosing. Kalitdan darhol nusxa oling, çunki u faqat bir marta kórsatiladi.
2. Kalitni va **SCIM manzili (base URL)** qiymatini kiriş xizmatingizga kiriting.

Kirişi yopilgan xodim keyingi bosişdayoq, xuddi uni administrator óçirib qóygandek, kiriş huquqini yóqotadi. U yuborgan takliflar işlamay qoladi. Xizmatingiz egasining kirişini ham yopa oladi, lekin yagona faol egasinikini yopa olmaydi. U faqat ózi yopgan kirişni qayta oça oladi, egasi yoki administrator Ensemus’da yopganini emas. Kirişi qayta oçilgan xodim tizimga qaytadan kiradi, uning nomidan işlaydigan narsalar esa óçiq qoladi: API kalitlari bekor qilinadi, yordamçilarining tugamagan işga tuşirişlari tóxtaydi, qoidalari, umumiy poçta qutilari va takrorlanuvçi vazifalari tóxtatib turiladi.

SCIM’ni tóxtatiş uçun **Kalitni bekor qiliş** tugmasini bosing yoki ulanişni óçiring.

**SCIM nimalarni qila olmaydi:**

- Yangi xodim qóşa olmaydi, xodimlarning ismi yoki rolini ózgartira olmaydi va guruhlarni boşqara olmaydi. Bunga uringan xizmat xato oladi.
- Şu ulaniş orqali biror marta ham kirmagan xodimlarni bilmaydi. Ularning kirişini [Xodimlar va jamoalar](people-and-teams.md) sahifasida yoping.

## Nimalarni qilib bólmaydi

- Kirişni kiriş xizmatingizning óz ilovalar róyxatidan boşlab bólmaydi.
- Xodim faqat bitta ulanişga boǵlanişi mumkin va uni boşqasiga ótkazadigan tugma yóq.
- Ulanişni óçirib taşlaydigan tugma yóq. Uning holatini **Óçirilgan** qilib qóying.

## Rad etilganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| “Korporativ hisob orqali kirib bólmadi. Iş elektron poçtangizni tekşiring yoki kompaniya administratoriga murojaat qiling.” | Domen ulanmagan, ulaniş óçirilgan yoki mavjud hisobingiz ulanmagan | Manzilni tekşiring, hisobingizni yuqorida yozilganidek ulang yoki administratordan sórang |
| “Korporativ hisob orqali kirib bólmadi” sarlavhasi | Kirişingiz yopilgan yoki ulaniş ózgargan | Administratordan sórang |
| “Bu metadata faylidan foydalanib bólmadi.” | Fayl tóliq emas yoki juda katta, uning sertifikati eskirgan yoki undagi manzil himoyalanmagan | Kiriş xizmatingizdan yangi fayl yuklab oling |
| “Yoqişdan oldin Ensemus’ni kompaniyangizda sozlagan mutaxassis domeningiz va kiriş xizmatingizni tekşirişi kerak.” | Tekşiruv ótkazilmagan yoki undan keyin sozlamalar ózgargan | Ensemus’ni boşqaradigan mutaxassisdan sórang |
