---
title: Oçiq API
---

# Oçiq API

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

API orqali vazifalar, tasdiqlar, mijozlar, loyihalar, xodimlar va jamoalarni óqiş va ózgartiriş mumkin. Qoidalar sahifalardagi bilan bir xil. Quyidagi yóllar Ensemus manzilingizdan keyin `/api/v1` bilan boşlanadi. Misollarda manzil órnida `https://localhost:8443` yozilgan.

| Amal | Metod va yól |
|---|---|
| Ózingiz kóra oladigan vazifalar róyxati | `GET /organizations/{organization_id}/work-units` |
| Vazifa yaratiş | `POST /organizations/{organization_id}/work-units` |
| Bitta vazifani óqiş | `GET /organizations/{organization_id}/work-units/{work_unit_id}` |
| Uning nomini, tafsilotlarini yoki muddatini ózgartiriş | `PATCH /organizations/{organization_id}/work-units/{work_unit_id}` |
| Uning holatini jonli kuzatiş | `GET /organizations/{organization_id}/work-units/{work_unit_id}/events` |
| Avval bajarilişi kerak bólgan vazifani qóşiş | `POST /organizations/{organization_id}/work-units/{work_unit_id}/dependencies` |
| Takrorlanuvçi vazifalar róyxati | `GET /organizations/{organization_id}/work-schedules` |
| Takrorlanuvçi vazifani saqlaş | `POST /organizations/{organization_id}/work-schedules` |
| Bitta takrorlanuvçi vazifani va u yaratgan vazifalarni óqiş | `GET /organizations/{organization_id}/work-schedules/{schedule_id}` |
| Uni tóxtatib turiş, davom ettiriş yoki yakunlaş | `POST /organizations/{organization_id}/work-schedules/{schedule_id}/pause`, `.../resume` yoki `.../end` |
| Sizning qaroringizni kutayotgan tasdiq sórovlari róyxati | `GET /organizations/{organization_id}/approvals` |
| Bitta tasdiq sórovini óqiş | `GET /organizations/{organization_id}/approvals/{approval_id}` |
| Tasdiq sórovi bóyiça qaror qiliş | `POST /organizations/{organization_id}/approvals/{approval_id}/decisions` |
| Mijozlar yoki loyihalar róyxati | `GET /organizations/{organization_id}/clients` yoki `.../projects` |
| Mijoz yoki loyihani óqiş | `GET /organizations/{organization_id}/clients/{client_id}` yoki `.../projects/{project_id}` |
| Nomini ózgartiriş, boşqa xodimga topşiriş, kóçiriş yoki arxivlaş | `PATCH /organizations/{organization_id}/clients/{client_id}` yoki `.../projects/{project_id}` |
| Ózgarişdan keyin kim kóra oladigan, kim kóra olmaydigan bólişini bilib oliş | `GET /organizations/{organization_id}/clients/{client_id}/access-change` yoki `.../projects/{project_id}/access-change` |
| Xodim nimalarga mas’ul ekanini óqiş | `GET /organizations/{organization_id}/members/{membership_id}` |
| Xodimning bevosita rahbarini belgilaş | `PUT /organizations/{organization_id}/members/{membership_id}/manager` |
| Jamoani óqiş, nomini ózgartiriş yoki óçiriş | `GET /organizations/{organization_id}/teams/{team_id}`, şuningdek `PATCH` va `DELETE` |

## Tizimga qanday kirasiz

**API kaliti faqat vazifalarga oid bir neçta sórov uçun işlaydi.** Ularning óz manzillari bor: [API kalitlari va webhooklar](api-keys-and-webhooks.md) sahifasiga qarang. Bu sahifadagi sórovlar uçun esa Ensemus’ga kirganingizda oçiladigan seans kerak. Ensemus https orqali işlasa, bu `__Secure-better-auth.session_token` nomli cookie.

Seans bitta xodimniki, şuning uçun sórov faqat şu xodimga ruxsat etilgan amallarni bajaradi. Xodim hisobidan çiqsa yoki muddati tugasa, seans işlamay qoladi. Xodimning kirişi yopilsa, API unga kóra olmaydigan narsasi sóralgandagi kabi javob beradi.

`Authorization` sarlavhasida yuborilgan token 401 bilan rad etiladi. Biror narsani ózgartiradigan har bir sórovda Ensemus manzilingiz yozilgan `Origin` sarlavhasi ham bólişi kerak. Demak, hozirça bu usul Ensemus sahifasining ózida işlaydigan kod uçun mos.

## Vazifa yaratiş

Vazifa yaratiş uçun 8 tadan 128 tagaça belgidan iborat `Idempotency-Key` kerak. Óşa kalit bilan óşa sórovni yana yuborsangiz, birinçi javob qaytadi va heç narsa ikki marta bajarilmaydi. Bajarilmagan sórovdan heç narsa saqlanmaydi, uni takrorlaş mumkin.

```bash
curl -X POST "https://localhost:8443/api/v1/organizations/$ORG/work-units" \
  -H "Cookie: __Secure-better-auth.session_token=$SESSION" \
  -H "Origin: https://localhost:8443" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"title":"The report is sent","objective":"Written for the quarter","completion_criteria":{"artifact_exists":true}}'
```

300 tagaça belgili `title` va 10 000 tagaça belgili `objective` majburiy. `project_id` va `due_at` ixtiyoriy. `completion_criteria` ham ixtiyoriy va `artifact_exists`, `reviewer_approved` hamda `external_receipt` qiymatlarini qabul qiladi. Oxirgisi faqat taşkilotingizda taşqi tizimga biror narsa yuboradigan yoki u yerda ózgariş qiladigan faol ulaniş bólsa qabul qilinadi, bólmasa rad etiladi. Yaratilgan vazifaning darajasi **Içki** bóladi, mas’uli esa ózingiz.

Javob 201: vazifa va versiyasi yozilgan `ETag` sarlavhasi keladi.

## Vazifani óqiş

Róyxat sórovi `items` va `next_cursor` qaytaradi, bir martada 50 tagaça. Keyingi qismni oliş uçun `next_cursor` qiymatini `?cursor=` parametrida yuboring. Boşqa vazifa qolmaganda u `null` bóladi. Holat bóyiça saralaş uçun `?status=` parametridan foydalaning.

| `status` | Ekranda |
|---|---|
| `queued` | Navbatda |
| `ready` | Boşlaşga tayyor |
| `running` | Bajarilmoqda |
| `blocked` | Tósiq bor |
| `awaiting_approval` | Tasdiq kutilmoqda |
| `verifying` | Tekşirilmoqda |
| `completed` | Bajarildi |
| `failed` | Bajarilmadi |
| `cancelled` | Tóxtatilgan |

Bitta yakunlangan vazifani óqiganda `completion` ham qaytadi. Uning `basis` qiymati `evidence`, `owner_confirmed` yoki `not_recorded` bóladi.

## Vazifani ózgartiriş

Oxirgi óqigan versiyangizni `If-Match` sarlavhasida yuboring.

```bash
curl -X PATCH "https://localhost:8443/api/v1/organizations/$ORG/work-units/$WORK" \
  -H "Cookie: __Secure-better-auth.session_token=$SESSION" \
  -H "Origin: https://localhost:8443" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "3"' \
  -d '{"due_at":null}'
```

`title`, `objective` va `due_at` maydonlaridan kamida bittasini yuboring. Vazifani sizdan oldin boşqa kişi ózgartirgan bólsa, 409 `VERSION_CONFLICT` javobi keladi va uning ózgarişi saqlanib qoladi. Vazifani qayta óqing, keyin qaror qiling. Tóxtatib turilgan yoki yakunlangan vazifani ózgartirib bólmaydi.

## Avval bajarilişi kerak bólgan vazifani qóşiş

`{ "prerequisite_id": "..." }` yuboring. Javob 201, matni bólmaydi. Óşa vazifani yana qóşiş xato hisoblanmaydi. [Avval bajarilişi kerak bólgan vazifalar](dependencies.md) sahifasiga qarang.

## Takrorlanuvçi vazifani saqlaş

Bunda ham vazifa yaratişdagi kabi `Idempotency-Key` kerak. `rule` vazifa qaçon yaratilişini bildiradi: masalan, `"frequency": "weekly"`, `"weekdays": [1]`, `"at": "09:00"` va `time_zone`. Yaratilgan vazifalarga ózingiz mas’ul bólasiz. Takrorlanişni tóxtatib turiş, davom ettiriş yoki yakunlaş uçun oxirgi óqigan versiyangizni `If-Match` sarlavhasida, matnsiz yuboring. Mazmunini bu yerda ózgartirib bólmaydi: yakunlab, yangisini saqlang yoki sahifasidagi **Nusxalab ózgartiriş** tugmasidan foydalaning. [Takrorlanuvçi vazifalar](repeating-work.md) sahifasiga qarang.

## Tasdiq sórovi bóyiça qaror qiliş

Avval sórovni óqing va `action` maydoniga qarang: siz aynan şu amalga qaror qilasiz. Sórovdagi `action_hash` qiymatini qaroringiz bilan birga yuboring.

```json
{ "decision": "deny", "action_hash": "<the action_hash you read>", "reason": "The figures are from last year" }
```

`reason` kópi bilan 2 000 belgi. Vazifa şu tasdiqni kutib turgan bólsa, rad etiş uçun sabab yoziş şart, çunki rad javobi vazifani butunlay tóxtatadi. Javob 200, matni bólmaydi. [Tasdiqlaş](approvals.md) sahifasiga qarang.

## Vazifa holatini jonli kuzatiş

`GET .../events` — hodisalar oqimi (server-sent events). `status` nomli hodisada joriy versiya keladi, u ham ma’lumot, ham ID. Hodisalar orasida ulaniş uzilmasligi uçun izohlar yuboriladi. `?include=evidence` qóşsangiz, vazifaning fayllari yoki tekşiruvlari ózgarganda `evidence` nomli hodisa ham keladi. Undagi qiymat faqat soliştiriş uçun kerak, fayl va tekşiruvlarning ózi haqida heç narsa aytmaydi.

Ulanişlar taxminan 15 daqiqadan keyin yopiladi. Brauzerdagi `EventSource` ózi qayta ulanadi va `Last-Event-ID` yuboradi, şuning uçun oqim qolgan joyidan davom etadi. Kiriş huquqi olib qóyilsa yoki seans tugasa, oqim ham tugaydi. [Sahifaning óz-ózidan yangilanişi va qayta ulaniş](live-status.md) sahifasiga qarang.

## API orqali nimalarni qilib bólmaydi

- Vazifa holatini ózgartiriş, uni tóxtatiş yoki qayta oçiş, fayl biriktiriş yoki óçiriş, avval bajarilişi kerak bólgan vazifani olib taşlaş. Buning uçun vazifaning sahifasidan foydalaning.
- Jadvaldagi sórovlar bilan bularni ham qilib bólmaydi: vazifaning maxfiylik darajasi yoki rejasini belgilaş, mijoz, loyiha yoki jamoa yaratiş, xodim taklif qiliş yoki rolini ózgartiriş, xabarlarni boşqariş.
- Bu sahifada faqat yuqoridagi jadvaldagi sórovlar tasvirlangan. API’da boşqalari ham bor, masalan, ulanişlar, taşqi tizimlardagi amallar va uçraşuvlar uçun.

## Amal bajarilmasa

Har bir rad javobining tuzilişi bir xil. Xabarlar matni doimiy, siz yuborgan ma’lumot unda heç qaçon takrorlanmaydi. `details.fields` faqat maydonlar nomini kórsatadi, qiymatini emas. Administratoringizga `request_id` qiymatini ayting, u `X-Request-Id` sarlavhasida ham bor.

```json
{
  "code": "VERSION_CONFLICT",
  "message": "Someone else changed this first. Reload to see the latest version.",
  "request_id": "00000000-0000-4000-8000-000000000000",
  "retryable": false
}
```

| Holat kodi | `code` | Bu nima degani |
|---|---|---|
| 400 | `INVALID_INPUT` | Yól, parametr, sarlavha yoki sórov matni notóǵri tuzilgan. Yoki `Idempotency-Key` yóq yoki juda qisqa |
| 400 | `REASON_REQUIRED` | Tóxtatib turilgan vazifani rad etiş uçun sabab kerak |
| 401 | `UNAUTHENTICATED` | Amaldagi seans yóq |
| 403 | `ORIGIN_NOT_ALLOWED` | Ózgartiriş sórovining `Origin` sarlavhasida Ensemus manzilingiz yozilmagan |
| 403 | `FORBIDDEN` | Siz uni kóra olasiz, lekin ózgartira olmaysiz |
| 403 | `APPROVAL_WRONG_APPROVER`, `APPROVAL_SELF_APPROVAL` | Bu qarorni siz qabul qila olmaysiz |
| 404 | `NOT_FOUND` | Bunday narsa yóq yoki uni kórişga ruxsatingiz yóq. Ikkala holatda ham javob bir xil |
| 409 | `VERSION_CONFLICT` | Uni sizdan oldin boşqa kişi ózgartirgan |
| 409 | `IDEMPOTENCY_KEY_REUSED` | Bu kalit boşqa sórovda işlatilgan. Heç narsa bajarilmadi |
| 409 | `DEPENDENCY_CYCLE` | Aks holda vazifalar bir-birini kutib qoladi |
| 409 | `INVALID_STATE` | Vazifaning hozirgi holatida buni qilib bólmaydi |
| 409 | `APPROVAL_NOT_PENDING`, `APPROVAL_EXPIRED`, `APPROVAL_HASH_MISMATCH`, `APPROVAL_STALE` | Bu tasdiq sórovi bóyiça endi bunday qaror qilib bólmaydi. Uni qayta óqing |
| 413 | `PAYLOAD_TOO_LARGE` | Sórov matni 256 KB dan katta |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | `application/json` yuboring |
| 428 | `PRECONDITION_REQUIRED` | `If-Match` yóq |
| 500 | `INTERNAL_ERROR` | Xatolik biz tomonda yuz berdi. Takrorlaş xavfsiz deb óylamang |
| 503 | `RESTORE_PENDING`, `TENANT_BUSY` | Taşkilot ma’lumotlari tiklanmoqda yoki taşkilot boşqa ózgariş bilan band. Heç narsa bajarilmadi. Faqat şu kodlarda `retryable` qiymati `true` bóladi. `Retry-After` sarlavhasida yozilgan soniyaça kuting va óşa sórovni qayta yuboring |

## Boşqa taşkilot nimani kóradi

Heç narsani. Boşqa taşkilotni yoki uning vazifalari va tasdiq sórovlarini sórasangiz, yóq narsani sóragandagi kabi 404 `NOT_FOUND` javobi keladi va heç narsa ózgarmaydi. `Idempotency-Key` bitta taşkilotdagi bitta xodimga tegişli, şuning uçun ikki xodimning kaliti bir xil bólib qolsa ham muammo yóq. Siz iştirokçi bólmagan qat’iy maxfiy vazifa ham xuddi şunday 404 qaytaradi va róyxatda kórinmaydi.
