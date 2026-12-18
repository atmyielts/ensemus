---
title: Agentlar va işga tuşirişlar
---

# Agentlar va işga tuşirişlar

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Siz agentning ózgarmas versiyasini naşr qilişingiz va iş (Work Unit) ustida uni işga tuşirişingiz mumkin. Işga tuşirilgan agent uni boşlagan odamning kiriş huquqlari va naşr qilingan versiyasining çegaralari doirasida işlaydi. Bu qóllanma hozirgi kodni tasvirlaydi; uni reliz-nomzodda işlatib kóriş hali bajarilişi kerak bólgan qabul tekşiruvidir.

## Işga tuşiriş va kuzatib boriş

Işning **Assistant activity** (yordamçi faoliyati) sahifasini oçing (taşkilotingiz manzili ostida `/work/{workUnitId}/run`). Naşr qilingan mavjud yordamçini tanlang va **Start a run** (işga tuşiriş) tugmasini bosing. Agar birorta versiya mavjud bólmasa, taşkilot egasi yoki administratoridan versiyani naşr qilişni va mos model yónalişini sozlaşni sórang.

Vaqt çiziǵida işga tuşirişning holati, qadamlari, sarfi va tóxtagan bólsa, sababi kórinadi. **Pause** (tóxtatib turiş), **Resume** (davom ettiriş) va **Stop this run** (bu işga tuşirişni tóxtatiş) tugmalari kiriş huquqingiz va işga tuşirişning holati bunga yól qóyganda çiqadi. Tóxtatib turiş bajarilgan işni bekor qilmaydi. Qaytadan boşlaş yangi işga tuşiriş yaratadi; u natijasi noaniq taşqi amalni bildirmasdan takrorlamaydi.

Kontekst yiǵuvçi qism işga tuşirgan odam nomidan óqiydi, manbalarga oid ruxsatlarni va hajm çegaralarini qóllaydi hamda dalillarni kórsatmalardan alohida saqlaydi. Işga tuşiriş ruxsati boşqa odamlarning şaxsiy materiallariga kiriş huquqini bermaydi. Xavfsiz kontekstga siǵmaydigan yoki byudjetiga tóǵri kelmaydigan işga tuşiriş sababi kórsatilgan holda tóxtaydi.

Naşr qiliş uçun manifestning aynan óşa digestiga (nazorat qiymatiga) va qoidalar (siyosat) versiyasiga boǵlangan, muvaffaqiyatli ótgan baholaş talab qilinadi. Baholaş faqat óşa versiya uçun dalil bóladi, kelajakdagi har bir javob uçun emas. Ta’rifni ózgartiriş yangi versiyani va unga mos baholaşni talab qiladi.

## Naşr qilingan versiya nima

Versiya — bu agentning endi heç qaçon ózgarmaydigan bitta ta’rifi. Uni tahrirlab ham, óçirib ham bólmaydi. Agentni ózgartiriş uçun yangi versiyani naşr qilasiz va yangi işga tuşirişlar óşa versiyadan foydalanadi. **Agents** (agentlar) sahifasi uni **Used for new runs** (yangi işga tuşirişlar uçun işlatiladi) deb belgilaydi. Har bir versiyada uning qaçon va qaysi qoidalar versiyasi asosida naşr qilingani hamda aynan mazmunini aniqlaydigan SHA-256 qiymati kórsatiladi.

Sahifa taşkilotingiz manzili ostida `/settings/agents` yólida joylaşgan. Naşr qilingan versiyalarni boşqariş uçun agentlar sozlamalari sahifasini oçing.

## Kim foydalana oladi

Taşkilot egalari va administratorlari róyxatni kóradi va naşr qila oladi. Qolganlar **Owners and admins manage agents here. Ask one of them if you need a change.** (Agentlarni bu yerda taşkilot egalari va administratorlari boşqaradi. Ózgariş kerak bólsa, ulardan biriga murojaat qiling.) xabarini kóradi.

## Versiyani naşr qiliş

Naşr qiliş uçun ikki narsa kerak, har biri JSON kórinişida **Publish a version** (versiyani naşr qiliş) bólimiga qóyiladi:

- **Agent manifest:** (agent manifesti) agentning ta’rifi.
- **Evaluation report:** (baholaş hisoboti) aynan şu manifest uçun muvaffaqiyatli ótgan hisobot. Unda manifestning SHA-256 qiymati va sahifa sizga kórsatadigan qoidalar versiyasi kórsatilgan bólişi kerak. Manifest ózgarsa, yangi hisobot kerak.

Mahsulot bu hisobotni hozirça siz uçun tayyorlamaydi. **Publish this version** (bu versiyani naşr qiliş) tugmasini bosing. Muvaffaqiyatli bólsa, versiyangiz raqami bilan **Version 1 is published, and new runs will use it. Runs already going keep the version they started on.** (1-versiya naşr qilindi va yangi işga tuşirişlar undan foydalanadi. Davom etayotgan işga tuşirişlar boşlangan versiyasida qoladi.) xabarini kórasiz.

### Manifestda nima bor

| Qism | Nimani bildiradi |
|---|---|
| `api_version` | Har doim `ensemus.ai/v1` |
| `id` | Kiçik harflar, raqamlar va çiziqçalardan iborat qisqa nom. Bir xil `id` şu agentning yangi versiyasini anglatadi |
| `version` | Butun son, bu agentning eng yangi versiyasidan katta |
| `objective`, `instructions` | Agent nima uçun kerakligi va unga nima deyilişi. Bu yerga heç qanday maxfiy kalit yozmang |
| `model` | Unga kerakli imkoniyatlar, sifat darajasi va zaxira modeldan foydalana olişi yoki olmasligi |
| `context` | Nimani óqiy olişi. `memory_write_policy` qiymati `none` yoki `propose_only` bóladi |
| `tools` | U foydalana oladigan (`allow`) va foydalana olmaydigan (`deny`) vositalar. [Agentlar nima qila oladi va tasdiqlaşlar](agent-tools-and-approvals.md) sahifasiga qarang |
| `execution` | Uning çegaralari: modelga murojaatlar, vosita çaqiruvlari, tokenlar, AQŞ dollaridagi xarajat, faol soniyalar va işni qança bosqiçgaça boşqa agentlarga topşira olişi |
| `output` | Natijasi qanday şaklda bólişi va qaysi tekşiruvlardan ótişi kerakligi |
| `evaluation` | Baholaş tóplami va unda talab qilinadigan ótiş ulişi |

## Rad etganda

Rad etilgan naşr heç narsa yaratmaydi, şakl esa tuzatişingiz uçun yozganlaringizni saqlab qoladi. Rad etilgan manifest yoki hisobot rad etiş kodi bilan qayd etiladi, mazmuni esa umuman yozilmaydi.

**"This agent definition is not valid."** (Bu agent ta’rifi yaroqsiz.) xabari sababi bilan birga çiqadi:

| Siz kórasiz | Nima qiliş kerak |
|---|---|
| **It allows a tool that does not exist.** (Unda mavjud bólmagan vositaga ruxsat berilgan.) | Uni `allow` róyxatidan olib taşlang |
| **It allows a tool no agent may have, such as one that reads secrets or changes a model, budget, policy or grant.** (Unda heç bir agentga berilmaydigan vositaga ruxsat berilgan, masalan, maxfiy kalitlarni óqiydigan yoki model, byudjet, qoidalar yoxud ruxsatni ózgartiradigan vosita.) | Uni olib taşlang. Heç bir sozlama bunday vositalarga ruxsat bermaydi |
| **It both allows and denies the same tool.** (Unda bitta vosita ham ruxsat etilgan, ham taqiqlangan.) | Uni bitta róyxatda qoldiring |
| **A limit is higher than this organization allows. Without a policy that says otherwise, an agent cannot delegate.** (Çegara bu taşkilot ruxsat berganidan yuqori. Boşqaça belgilaydigan qoidalar bólmasa, agent işni boşqaga topşira olmaydi.) | Çegarani pasaytiring. Qoidalar bólmasa, `max_delegation_depth` 0 bólişi kerak |
| **Its skills must be up to five published skill version IDs, each named once.** (Uning kónikmalari kópi bilan beşta naşr qilingan kónikma versiyasi ID’sidan iborat bólişi va har biri bir marta kórsatilişi kerak.) | `skills` qismini tuzating: kópi bilan beşta versiya ID’si, takrorlarsiz |
| **Check these fields:** (Bu maydonlarni tekşiring:) va róyxat | Bu maydonlar yóq yoki notóǵri turda. Ortiqça maydonlar ham rad etiladi |
| **Part of it could not be read.** (Uning bir qismini óqib bólmadi.) | JSON’ni tekşiring |

Boşqa javoblar:

- **"This agent version needs a passing evaluation before it can be published."** (Bu agent versiyasini naşr qilişdan oldin u baholaşdan muvaffaqiyatli ótişi kerak.) Hisobot yóq, muvaffaqiyatli ótmagan, manifestdagi ótiş ulişidan past yoki unda boşqa manifest, baholaş tóplami yoxud qoidalar versiyasi kórsatilgan. Hisobot boşqa holatga kóçmaydi, şuning uçun qoidalar ózgargan bólsa, yangi hisobot kerak.
- **"Someone else changed this first. Check the latest version and try again."** (Buni sizdan oldin boşqa odam ózgartirdi. Eng sónggi versiyani tekşirib, qayta urinib kóring.) `version` qiymatingiz eng yangisidan katta emas yoki kimdir aynan óşa paytda naşr qilgan. Kattaroq raqamdan foydalaning.
- **"Your organization’s policy does not allow this."** (Taşkilotingiz qoidalari bunga ruxsat bermaydi.) Taşkilotingizning agentlarga oid qoidalarini óqib bólmadi, şuning uçun ular asosida heç narsani naşr qilib bólmaydi. Bu qoidalarni boşqaradigan odamga murojaat qiling.
- **"You do not have permission to do that."** (Buni qilişga ruxsatingiz yóq.) Siz taşkilot egasi yoki administratori emassiz. Agentni kim işga tuşirgan bólmasin, agentning ózi naşr qila olmaydi.

Boşqa taşkilotning agentlari bu yerda heç qaçon kórinmaydi, ularni ID orqali sóraganda esa xuddi mavjud bólmagan ID kabi **Not found** (topilmadi) javobi qaytadi.

## Oçiq API orqali

`GET` va `POST /api/v1/organizations/<id>/agent-versions` versiyalar róyxatini beradi va naşr qiladi, `/agent-versions/<version id>` manziliga `GET` esa bitta versiyani óqiydi. Rad etilgan manifestga javobda qoida kodlari va maydon nomlari beriladi, siz yuborgan narsaning heç biri takrorlanmaydi.
