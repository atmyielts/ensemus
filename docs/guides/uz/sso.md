---
title: Yagona kiriş
---

# Yagona kiriş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Yagona kiriş yoqilganda odamlar kompaniyangizning óz kiriş xizmati orqali kiradi. Ensemus buni **Company sign-in** (kompaniya orqali kiriş) deb ataydi. U SAML işlatadigan xizmatlar bilan işlaydi.

Uni yolǵiz ózingiz yoqa olmaysiz. Ensemus’ni siz uçun yurituvçi odam avval elektron poçta domeningizni va kiriş xizmatingizni tekşirişi kerak.

## Kim nima qila oladi

| | Administrator | Ega |
|---|---|---|
| Ulanişni qóşiş, yoqiş yoki óçiriş va ózgartiriş | Ha | Ha |
| Provisioning tokenini yaratiş va bekor qiliş | Ha | Ha |
| Kompaniya orqali kirişni majburiy qiliş | Yóq | Ha |

Bu ózgarişlar autentifikator ilovangizdan yaqinda kiritilgan kodni sóraydi. [Muhim amallar uçun kóp bosqiçli kiriş](mfa.md) sahifasiga qarang.

## Kiriş xizmatingizni ulaş

1. **Boşqaruv** sahifasini, keyin **Security and sign-in** (xavfsizlik va kiriş), sóngra **Manage company sign-in** (kompaniya orqali kirişni boşqariş) bólimini oçing.
2. **Add an identity provider** (kiriş xizmatini qóşiş) ostida **Connection name** (ulaniş nomi) va **Company email domain** (kompaniya elektron poçta domeni) maydonlarini tóldiring.
3. Kiriş xizmatingiz bergan SAML metama’lumotlar faylini **Identity provider metadata (XML)** (kiriş xizmati metama’lumotlari) maydoniga qóying.
4. **Save connection for review** (ulanişni tekşiruv uçun saqlaş) tugmasini bosing. Ulaniş **Waiting for a domain check** (domen tekşiruvi kutilmoqda) deb kórinadi.
5. **Provider setup details** (xizmatni sozlaş ma’lumotlari) bólimini oçing va undagi qiymatlarni kiriş xizmatingizga kóçiring.
6. Ensemus’ni yurituvçi odamdan domenni tekşirişni sórang. Unga **Connection reference** (ulaniş belgisi) va **Configuration fingerprint, for the domain check** (domen tekşiruvi uçun sozlama izi) qiymatlarini bering.
7. Ulaniş **Ready to activate** (yoqişga tayyor) deb kóringanda, **Connection status** (ulaniş holati) ostida **Active** (faol) qiymatini tanlang va **Save connection** (ulanişni saqlaş) tugmasini bosing.

**Let people in this verified domain join as members** (şu tasdiqlangan domendagi odamlar a’zo bólib qóşilsin) bandi yangi odam bilan nima bólişini belgilaydi. U belgilangan bólsa, odam birinçi marta kirganda a’zo bóladi. Belgilanmagan bólsa, u **Ask to join your company** (kompaniyangizga qóşilişni sórang) yozuvini kóradi va unga [taklif](members-and-invitations.md) kerak bóladi. Olib taşlangan odam kiriş orqali qayta qóşila olmaydi.

**Replace provider metadata** (xizmat metama’lumotlarini almaştiriş) ulanişni óçiradi, şuning uçun u orqali heç kim kira olmaydi. Sozlamalar ózgargan bólsa, uni qayta yoqişdan oldin ular yana tekşirilişi kerak.

## Kompaniyangiz orqali kiriş

1. Kiriş sahifasida **Sign in through your company** (kompaniyangiz orqali kiriş) havolasini tanlang.
2. **Work email** (iş elektron poçtasi) maydonini tóldiring va **Continue with company sign-in** (kompaniya orqali kirişni davom ettiriş) tugmasini bosing.
3. Kompaniyangizning óz sahifasida kiring. U sizni qaytarib olib keladi.

Ensemus’da autentifikator ilovasini sozlagan bólsangiz, u óşa kodni ham sóraydi.

### Agar Ensemus’da parolingiz allaqaçon bólsa

Hisobingizni kompaniya orqali kirişga bir marta ulang:

1. Parolingiz bilan kiring, keyin **Sign in through your company** sahifasini yana oçing.
2. **Connect company sign-in to this account** (kompaniya orqali kirişni şu hisobga ulaş) ostida parolingizni kiriting va katakçani belgilang.
3. **Connect company sign-in** (kompaniya orqali kirişni ulaş) tugmasini bosing, keyin kompaniyangiz sahifasida óşa elektron poçta manzili bilan kiring.

## Majburiy qiliş

**Who must use company sign-in** (kim kompaniya orqali kirişi kerak) ostida ega **Required for members and administrators** (a’zolar va administratorlar uçun majburiy) qiymatini tanlaydi va **Save sign-in requirement** (kiriş talabini saqlaş) tugmasini bosadi.

Keyingi bosişdayoq kompaniyangiz orqali kirmagan a’zolar va administratorlar kompaniya orqali kiriş sahifasiga ótkaziladi. Paroli bor har kim avval hisobini ulaşi kerak, şuning uçun odamlarga oldindan ayting.

Buzilgan kiriş xizmati hammani taşqarida qoldirmasligi uçun talab egalarga tegişli emas. Birorta ham ulaniş **Active** bólmasa, talab qóllanmaydi.

## Kiriş xizmatingizdan turib huquqni olib taşlaş

Provisioning (SCIM) orqali kiriş xizmatingiz şu ulanişga boǵlangan odamlar róyxatini oladi va ularning kiriş huquqini óçiradi yoki qayta yoqadi.

1. Ulaniş **Active** bólganda **Create provisioning token** (provisioning tokenini yaratiş) tugmasini bosing. Tokendan hozir nusxa oling, çunki u faqat bir marta kórsatiladi.
2. Uni va **Provisioning base address** (provisioning asosiy manzili) qiymatini kiriş xizmatingizga qóying.

Óçirilgan odam keyingi bosişidayoq, administrator uni óçirib qóygandek, kiriş huquqini yóqotadi. U yaratgan takliflar işlamay qoladi. Xizmatingiz buni egaga nisbatan ham qila oladi, lekin yagona faol egaga nisbatan emas. U faqat ózi óçirgan odamni qayta yoqa oladi, ega yoki administrator Ensemus’da óçirib qóygan odamni emas. Qayta yoqilgan odam tizimga qaytadan kiradi va uning nomidan harakat qila oladigan narsalar óçiq qoladi: API kalitlari bekor qilinadi, yordamçilarining tugamagan işlari tóxtaydi, qoidalari, umumiy poçta qutilari va takrorlanuvçi işlari tóxtatib turiladi.

Provisioning’ni tóxtatiş uçun **Revoke token** (tokenni bekor qiliş) tugmasini bosing yoki ulanişni óçiring.

**Provisioning nima qila olmaydi:**

- U odamlarni yarata olmaydi, ularning ismi yoki rolini ózgartira olmaydi va guruhlarni boşqara olmaydi. Bunga uringan xizmat xato oladi.
- U şu ulaniş orqali biror marta ham kirmagan odamlarni bilmaydi. Ularni [Odamlar va jamoalar](people-and-teams.md) sahifasida óçirib qóying.

## Nima qila olmaydi

- Kirişni kiriş xizmatingizning óz ilovalar róyxatidan boşlab bólmaydi.
- Odam faqat bitta ulanişga boǵlanişi mumkin va uni boşqasiga kóçiradigan tugma yóq.
- Ulanişni óçirib taşlaydigan tugma yóq. Uni **Disabled** (óçirilgan) holatiga qóying.

## Rad etganda

| Siz kórasiz | Bu nimani anglatadi | Nima qiliş kerak |
|---|---|---|
| Company sign-in could not be completed. Check your work email, or ask your company administrator for help. (Kompaniya orqali kirişni yakunlab bólmadi. Iş elektron poçtangizni tekşiring yoki kompaniyangiz administratoridan yordam sórang.) | Domen ulanmagan, ulaniş óçirilgan yoki mavjud hisobingiz ulanmagan | Manzilni tekşiring, hisobingizni yuqoridagidek ulang yoki administratordan sórang |
| Company sign-in needs attention (Kompaniya orqali kiriş e’tibor talab qiladi) | Kiriş huquqingiz óçirilgan yoki ulaniş ózgargan | Administratordan sórang |
| This metadata could not be used. (Bu metama’lumotlardan foydalanib bólmadi.) | Fayl tóliq emas yoki juda katta, uning raqamli kaliti eskirgan yoki undagi manzil xavfsiz emas | Kiriş xizmatingizdan yangi fayl yuklab oling |
| Before this can be turned on, whoever set up Ensemus for your company needs to check your domain and sign-in service. (Buni yoqişdan oldin kompaniyangiz uçun Ensemus’ni sozlagan odam domeningizni va kiriş xizmatingizni tekşirişi kerak.) | Tekşiruv ótkazilmagan yoki şundan beri sozlamalar ózgargan | Ensemus’ni yurituvçi odamdan sórang |
