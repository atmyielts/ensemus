---
title: Yagona kiriş
---

# Yagona kiriş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Yagona kiriş yoqilgan bólsa, xodimlar Ensemus’ga kompaniyangizning óz kiriş xizmati orqali kiradi. Ensemus’da bu **Korporativ hisob orqali kiriş** deb ataladi. Buning uçun kiriş xizmatingiz SAML bilan işlaşi kerak.

Uni bir ózingiz yoqa olmaysiz. Avval Ensemus’ni boşqaradigan mutaxassis elektron poçta domeningiz va kiriş xizmatingizni tekşirişi kerak.

## Kim nima qila oladi

| | Administrator | Egasi |
|---|---|---|
| Ulanişni qóşiş, yoqiş, óçiriş va ózgartiriş | Ha | Ha |
| SCIM kalitini yaratiş va bekor qiliş | Ha | Ha |
| Korporativ hisob orqali kirişni majburiy qiliş | Yóq | Ha |

Bu ózgarişlar uçun autentifikator ilovangizdagi yangi kod sóraladi. [Ikki bosqiçli kiriş](mfa.md) sahifasiga qarang.

## Kiriş xizmatingizni ulaş

1. **Boşqaruv** bólimini, keyin **Xavfsizlik va kiriş**, sóngra **Korporativ kirişni boşqariş** sahifasini oçing.
2. **Kiriş xizmatini qóşiş** ostida **Ulaniş nomi** va **Kompaniya elektron poçtasi domeni** maydonlarini tóldiring.
3. Kiriş xizmatingiz bergan SAML metadata faylini **Kiriş xizmatining metadata fayli (IdP metadata, XML)** maydoniga qóying.
4. **Saqlab, tekşiruvga yuboriş** tugmasini bosing. Ulaniş holati **Domen tekşiruvini kutmoqda** bóladi.
5. **Kiriş xizmati uçun ma’lumotlar** bólimini oçing va undagi qiymatlarni kiriş xizmatingizga kóçiring.
6. Ensemus’ni boşqaradigan mutaxassisdan domenni tekşirişni sórang. Unga **Ulaniş kodi** va **Sozlamalar nazorat kodi, domen tekşiruvi uçun** qiymatlarini bering.
7. Holat **Yoqişga tayyor** bólganda **Ulaniş holati** ostida **Faol** qiymatini tanlang va **Ulanişni saqlaş** tugmasini bosing.

**Tasdiqlangan domendagi xodimlar taşkilotga ózi qóşila olsin** katakçasi belgilangan bólsa, yangi xodim birinçi marta kirganda taşkilotga ózi qóşiladi. Belgilanmagan bólsa, unda **Taşkilotga qóşiliş uçun taklif sórang** deb çiqadi va [taklif](members-and-invitations.md) kerak bóladi. Taşkilotdan çiqarilgan odam şunçaki kirib, qayta qóşila olmaydi.

**Kiriş xizmati metadata faylini almaştiriş** paytida ulaniş óçadi va u orqali heç kim kira olmaydi. Sozlamalar ózgargan bólsa, qayta yoqişdan oldin ularni yana tekşiriş kerak.

## Kompaniyangiz orqali kiriş

1. Kiriş sahifasida **Korporativ hisob orqali kiriş** havolasini bosing.
2. **Iş poçtasi** maydonini tóldiring va **Davom etiş** tugmasini bosing.
3. Kompaniyangizning óz sahifasida kiring. Şundan keyin Ensemus’ga qaytasiz.

Ensemus’da autentifikator ilovasini sozlagan bólsangiz, óşa kod ham sóraladi.

### Ensemus’da parolingiz bor bólsa

Hisobingizni korporativ hisobga bir marta ulang:

1. Parolingiz bilan kiring, keyin **Korporativ hisob orqali kiriş** sahifasini yana oçing.
2. **Bu hisobga korporativ kirişni ulaş** ostida parolingizni kiriting va katakçani belgilang.
3. **Korporativ kirişni ulaş** tugmasini bosing, keyin kompaniyangiz sahifasida óşa elektron poçta manzili bilan kiring.

## Majburiy qiliş

**Kimlar korporativ hisob orqali kirişi şart** ostida taşkilot egasi **Xodimlar va administratorlar uçun majburiy** qiymatini tanlaydi va **Kiriş talabini saqlaş** tugmasini bosadi.

Korporativ hisob orqali kirmagan xodimlar va administratorlarda keyingi bosişdayoq korporativ kiriş sahifasi oçiladi. Paroli borlar avval hisobini ulaşi kerak, şuning uçun xodimlarni oldindan ogohlantiring.

Bu talab taşkilot egalariga tegişli emas: kiriş xizmati işlamay qolsa, hamma taşqarida qolib ketmasin. Birorta ham ulaniş **Faol** bólmasa, talab işlamaydi.

## Xodim kirişini óz kiriş xizmatingizdan yopiş

SCIM (provisioning) yoqilsa, kiriş xizmatingiz şu ulanişdagi xodimlar róyxatini kóradi, ularning kirişini yopadi yoki qayta oçadi.

1. Ulaniş **Faol** bólganda **SCIM kalitini yaratiş** tugmasini bosing. Kalitdan darhol nusxa oling, çunki u faqat bir marta kórsatiladi.
2. Kalitni va **SCIM manzili (base URL)** qiymatini kiriş xizmatingizga kiriting.

Kirişi yopilgan xodim keyingi bosişdayoq taşqarida qoladi, xuddi uni administrator yopgandek. U yuborgan takliflar işlamay qoladi. Xizmatingiz taşkilot egasining kirişini ham yopişi mumkin, lekin yagona faol eganikini emas. U faqat ózi yopgan kirişni qayta oçadi, Ensemus’da taşkilot egasi yoki administrator yopganini oça olmaydi. Kirişi qayta oçilgan xodim tizimga qaytadan kiradi. Uning nomidan işlagan narsalar esa óçiq qoladi: API kalitlari bekor qilinadi, yordamçilarining tugamagan işlari tóxtaydi, qoidalari, umumiy poçta qutilari va takrorlanuvçi vazifalari tóxtatib turiladi.

SCIM’ni tóxtatiş uçun **Kalitni bekor qiliş** tugmasini bosing yoki ulanişni óçiring.

**SCIM nimalarni qila olmaydi:**

- Yangi xodim qóşa olmaydi, xodimlarning ismi yoki rolini ózgartira olmaydi va guruhlarni boşqara olmaydi. Xizmatingiz bunga urinsa, xato qaytadi.
- Şu ulaniş orqali biror marta ham kirmagan xodimlarni bilmaydi. Ularning kirişini [Xodimlar va jamoalar](people-and-teams.md) sahifasida yoping.

## Nimalarni qilib bólmaydi

- Ensemus’ga kiriş xizmatingizdagi ilovalar róyxatidan kirib bólmaydi.
- Xodim faqat bitta ulanişga boǵlanişi mumkin va uni boşqasiga ótkazadigan tugma yóq.
- Ulanişni butunlay olib taşlaydigan tugma yóq. Uning holatini **Óçirilgan** qilib qóying.

## Amal bajarilmasa

| Ekrandagi yozuv | Bu nima degani | Nima qiliş kerak |
|---|---|---|
| “Korporativ hisob orqali kirib bólmadi. Iş poçtangizni tekşiring yoki kompaniya administratoriga murojaat qiling.” | Domen ulanmagan, ulaniş óçirilgan yoki hisobingiz hali ulanmagan | Manzilni tekşiring, hisobingizni yuqorida yozilganidek ulang yoki administratordan sórang |
| “Korporativ hisob orqali kirib bólmadi” sarlavhasi | Kirişingiz yopilgan yoki ulaniş ózgargan | Administratordan sórang |
| “Bu metadata fayli tóǵri kelmadi.” | Fayl tóliq emas yoki juda katta, uning sertifikati eskirgan yoki undagi manzil himoyalanmagan | Kiriş xizmatingizdan yangi fayl yuklab oling |
| “Yoqişdan oldin kompaniyangizda Ensemus’ni sozlagan mutaxassis domeningiz va kiriş xizmatingizni tekşirişi kerak.” | Hali tekşirilmagan yoki tekşiruvdan keyin sozlamalar ózgargan | Ensemus’ni boşqaradigan mutaxassisdan sórang |
