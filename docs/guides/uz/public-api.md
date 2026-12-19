---
title: Oçiq API
---

# Oçiq API

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

API işlar, tasdiqlaşlar, mijozlar, loyihalar, odamlar va jamoalarni sahifalardagi bilan bir xil qoidalar asosida óqiydi va ózgartiradi. Quyidagi har bir yól sizning órnatmangiz manzilida `/api/v1` bilan boşlanadi. Misollarda uning órnida `https://localhost:8443` işlatilgan.

| Nima | Metod va yól |
|---|---|
| Ózingiz kóra oladigan işlar róyxati | `GET /organizations/{organization_id}/work-units` |
| Iş yaratiş | `POST /organizations/{organization_id}/work-units` |
| Bitta işni óqiş | `GET /organizations/{organization_id}/work-units/{work_unit_id}` |
| Uning nomini, maqsadini yoki muddatini ózgartiriş | `PATCH /organizations/{organization_id}/work-units/{work_unit_id}` |
| Uni jonli kuzatiş | `GET /organizations/{organization_id}/work-units/{work_unit_id}/events` |
| U boǵliq bólgan işni qóşiş | `POST /organizations/{organization_id}/work-units/{work_unit_id}/dependencies` |
| Takrorlanuvçi işlar róyxati | `GET /organizations/{organization_id}/work-schedules` |
| Takrorlanuvçi iş saqlaş | `POST /organizations/{organization_id}/work-schedules` |
| Bittasini va nima qilganini óqiş | `GET /organizations/{organization_id}/work-schedules/{schedule_id}` |
| Bittasini tóxtatib turiş, davom ettiriş yoki tugatiş | `POST /organizations/{organization_id}/work-schedules/{schedule_id}/pause`, `.../resume` yoki `.../end` |
| Sizni kutayotgan tasdiqlaşlar róyxati | `GET /organizations/{organization_id}/approvals` |
| Bitta tasdiqni óqiş | `GET /organizations/{organization_id}/approvals/{approval_id}` |
| Tasdiq bóyiça qaror qiliş | `POST /organizations/{organization_id}/approvals/{approval_id}/decisions` |
| Mijozlar yoki loyihalar róyxati | `GET /organizations/{organization_id}/clients` yoki `.../projects` |
| Mijoz yoki loyihani óqiş | `GET /organizations/{organization_id}/clients/{client_id}` yoki `.../projects/{project_id}` |
| Uning nomini ózgartiriş, uni boşqaga topşiriş, kóçiriş yoki arxivlaş | `PATCH /organizations/{organization_id}/clients/{client_id}` yoki `.../projects/{project_id}` |
| Ózgariş kimga kiriş huquqi berişini yoki kimni undan mahrum qilişini kóriş | `GET /organizations/{organization_id}/clients/{client_id}/access-change` yoki `.../projects/{project_id}/access-change` |
| Biror kişining mas’uliyatlarini óqiş | `GET /organizations/{organization_id}/members/{membership_id}` |
| Biror kişi kimga hisobot berişini belgilaş | `PUT /organizations/{organization_id}/members/{membership_id}/manager` |
| Jamoani óqiş, nomini ózgartiriş yoki óçiriş | `GET /organizations/{organization_id}/teams/{team_id}`, şuningdek `PATCH` va `DELETE` |

## Tizimga qanday kirasiz

**API kaliti faqat iş haqidagi bir neçta sórov uçun işlaydi.** Ularning óz manzillari bor: [API kalitlari va webhooklar](api-keys-and-webhooks.md) sahifasiga qarang. Bu sahifadagi hamma narsa Ensemus’ga kirganingizda oçiladigan seansni qabul qiladi. https orqali işlaydigan órnatmada bu `__Secure-better-auth.session_token` nomli cookie’dir.

Seans bitta odamga tegişli, şuning uçun sórov şu odam qila oladigan işlarni qila oladi. Odam tizimdan çiqsa yoki seans muddati tugasa, seans işlamay qoladi. Odamning hisobi óçirib qóyilganda esa API u kóra olmaydigan har qanday narsadagi kabi javob beradi.

`Authorization` sarlavhasidagi token 401 bilan rad etiladi. Ózgartiriş, ya’ni óqişdan boşqa har qanday sórov, sizning órnatmangizni kórsatadigan `Origin` sarlavhasiga ham ega bólişi kerak. Demak, hozirça bu usul órnatmaning ózidagi sahifada işlaydigan kodga mos keladi.

## Iş yaratiş

Yaratiş uçun 8 tadan 128 tagaça belgidan iborat `Idempotency-Key` kerak. Xuddi şu kalit va xuddi şu sórovni yana yuborsangiz, birinçi javobni qaytarib olasiz va heç narsa ikki marta bajarilmaydi. Muvaffaqiyatsiz sórov heç narsani saqlamaydi, şuning uçun uni takrorlaş mumkin.

```bash
curl -X POST "https://localhost:8443/api/v1/organizations/$ORG/work-units" \
  -H "Cookie: __Secure-better-auth.session_token=$SESSION" \
  -H "Origin: https://localhost:8443" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"title":"The report is sent","objective":"Written for the quarter","completion_criteria":{"artifact_exists":true}}'
```

300 tagaça belgili `title` va 10 000 tagaça belgili `objective` majburiy. `project_id` va `due_at` ixtiyoriy. `completion_criteria` ham ixtiyoriy va `artifact_exists`, `reviewer_approved` hamda `external_receipt` qiymatlarini qabul qiladi. Taşkilotingizda Ensemus’dan taşqariga biror narsa yubora oladigan yoki u yerda biror narsani ózgartira oladigan faol ulaniş bólmasa, oxirgisi rad etiladi. Şu tarzda yaratilgan iş **Internal** (içki) darajasida bóladi va uning mas’ul egasi siz bólasiz.

Javob 201 bóladi: unda iş va uning versiyasi yozilgan `ETag` sarlavhasi keladi.

## Işni óqiş

Róyxat `items` va `next_cursor` qaytaradi, bir martada 50 tagaça. Keyingi sahifa uçun `next_cursor` qiymatini `?cursor=` kórinişida qaytarib yuboring. Boşqa iş qolmaganda u `null` bóladi. Filtrlaş uçun `?status=` dan foydalaning.

| `status` | Ekranda |
|---|---|
| `queued` | Waiting to start (boşlanişini kutmoqda) |
| `ready` | Ready (tayyor) |
| `running` | In progress (bajarilmoqda) |
| `blocked` | Blocked (tósilgan) |
| `awaiting_approval` | Waiting for approval (tasdiq kutilmoqda) |
| `verifying` | Checking (tekşirilmoqda) |
| `completed` | Done (bajarildi) |
| `failed` | Failed (bajarilmadi) |
| `cancelled` | Stopped (tóxtatildi) |

Bitta yakunlangan işni óqiganda `completion` ham qaytadi. Uning `basis` qiymati `evidence`, `owner_confirmed` yoki `not_recorded` bóladi.

## Işni ózgartiriş

Oxirgi marta óqigan versiyangizni `If-Match` da yuboring.

```bash
curl -X PATCH "https://localhost:8443/api/v1/organizations/$ORG/work-units/$WORK" \
  -H "Cookie: __Secure-better-auth.session_token=$SESSION" \
  -H "Origin: https://localhost:8443" \
  -H "Content-Type: application/json" \
  -H 'If-Match: "3"' \
  -d '{"due_at":null}'
```

`title`, `objective` va `due_at` dan kamida bittasini yuboring. Agar kimdir işni sizdan oldin ózgartirgan bólsa, 409 `VERSION_CONFLICT` olasiz va óşa odam kiritgan ózgariş kuçda qoladi. Işni qayta óqing, keyin qaror qiling. Tóxtatib turilgan yoki yakunlangan işni ózgartirib bólmaydi.

## Boǵliqlik qóşiş

`{ "prerequisite_id": "..." }` yuboring. Javob tanasiz 201 bóladi va xuddi şu boǵliqlikni yana qóşiş xato hisoblanmaydi. [Işlar órtasidagi boǵliqliklar](dependencies.md) sahifasiga qarang.

## Takrorlanuvçi iş saqlaş

Saqlaş uçun iş yaratişdagi kabi `Idempotency-Key` kerak. `rule` qaçonligini bildiradi: masalan, `"frequency": "weekly"`, `"weekdays": [1]`, `"at": "09:00"` va `time_zone`. U yaratadigan iş sizniki bóladi. Bittasini tóxtatib turiş, davom ettiriş yoki tugatiş uçun oxirgi óqigan versiyangizni `If-Match` da, tanasiz yuboring. Uning mazmunini bu yerda ózgartirib bólmaydi, şuning uçun uni tugatib, yangisini saqlang yoki uning sahifasidagi **Copy and change** (nusxalab ózgartiriş) tugmasidan foydalaning. [Takrorlanuvçi işlar](repeating-work.md) sahifasiga qarang.

## Tasdiq bóyiça qaror qiliş

Avval tasdiqni óqing va `action` ga qarang: siz aynan şu haqda qaror qilasiz. Uning `action_hash` qiymatini qaroringiz bilan birga qaytarib yuboring.

```json
{ "decision": "deny", "action_hash": "<the action_hash you read>", "reason": "The figures are from last year" }
```

`reason` 2 000 tagaça belgidan iborat bólişi mumkin. Işni tóxtatib turgan tasdiqni rad etiş uçun u majburiy, çunki bu işni butunlay tóxtatadi. Javob tanasiz 200 bóladi. [Tasdiqlaşlar](approvals.md) sahifasiga qarang.

## Işni jonli kuzatiş

`GET .../events` — bu server-sent events oqimi. `status` nomli hodisa joriy versiyani ham ma’lumot, ham ID sifatida olib keladi. Hodisalar orasida ulanişni oçiq tutiş uçun izohlar keladi. `?include=evidence` bilan işning fayllari yoki kórib çiqişlari ózgarganda `evidence` nomli hodisani ham olasiz. Uning ma’lumoti faqat soliştiriş uçun qiymat bólib, ular haqida heç narsa aytmaydi.

Ulanişlar taxminan 15 daqiqadan keyin yopiladi. Brauzerdagi `EventSource` ózi qayta ulanadi va `Last-Event-ID` yuboradi, şuning uçun óşa joydan davom etasiz. Kiriş huquqi yóqolganda yoki seans tugaganda oqim ham tugaydi. [Jonli holat va qayta ulaniş](live-status.md) sahifasiga qarang.

## Nima qilmaydi

- Unda holatni ózgartiriş, işni tóxtatiş yoki qayta oçiş, fayl biriktiriş yoki óçiriş, boǵliqlikni olib taşlaş yóli yóq. Buning uçun işning sahifasidan foydalaning.
- Jadvaldagi sórovlarda işning maxfiylik darajasini yoki rejasini belgilaş, mijoz, loyiha yoki jamoa yaratiş, odamlarni taklif qiliş yoki ularning rolini ózgartiriş, Xabarlar sahifasini boşqariş yóli ham yóq.
- Bu sahifada faqat yuqoridagi jadvalda keltirilgan sórovlar tasvirlangan. API’da boşqalari ham bor, masalan ulanişlar, taşqi amallar va uçraşuvlar uçun.

## Rad etganda

Har bir rad javobi bir xil kórinişga ega. Xabarlar ózgarmas matn bólib, siz yuborgan narsani heç qaçon takrorlamaydi. `details.fields` maydonlarning nomini aytadi, qiymatini esa heç qaçon aytmaydi. Administratoringizga `request_id` ni ayting, u `X-Request-Id` sarlavhasida ham bor.

```json
{
  "code": "VERSION_CONFLICT",
  "message": "Someone else changed this first. Reload to see the latest version.",
  "request_id": "00000000-0000-4000-8000-000000000000",
  "retryable": false
}
```

| Holat kodi | `code` | Bu nimani anglatadi |
|---|---|---|
| 400 | `INVALID_INPUT` | Yól, sórov parametri, sarlavha yoki sórov tanasi notóǵri tuzilgan, yoxud `Idempotency-Key` yóq yoki juda qisqa |
| 400 | `REASON_REQUIRED` | Tóxtatib turilgan iş bóyiça rad etiş uçun sabab kerak |
| 401 | `UNAUTHENTICATED` | Yaroqli seans yóq |
| 403 | `ORIGIN_NOT_ALLOWED` | Ózgartiriş sórovida `Origin` sizning órnatmangizni kórsatmagan |
| 403 | `FORBIDDEN` | Siz buni kóra olasiz, lekin ózgartira olmaysiz |
| 403 | `APPROVAL_WRONG_APPROVER`, `APPROVAL_SELF_APPROVAL` | Bu haqda qaror qila oladigan odam siz emassiz |
| 404 | `NOT_FOUND` | U mavjud emas yoki uni kórişga ruxsatingiz yóq. Ikkala holatda ham javob bir xil |
| 409 | `VERSION_CONFLICT` | Kimdir buni sizdan oldin ózgartirgan |
| 409 | `IDEMPOTENCY_KEY_REUSED` | Bu kalit boşqa sórov bilan işlatilgan. Heç narsa bajarilmadi |
| 409 | `DEPENDENCY_CYCLE` | Bu yopiq halqa hosil qilardi |
| 409 | `INVALID_STATE` | Iş şu holatda turganda mumkin emas |
| 409 | `APPROVAL_NOT_PENDING`, `APPROVAL_EXPIRED`, `APPROVAL_HASH_MISMATCH`, `APPROVAL_STALE` | Bu tasdiq bóyiça endi siz sóragandek qaror qilib bólmaydi. Uni qayta óqing |
| 413 | `PAYLOAD_TOO_LARGE` | Sórov tanasi 256 KB dan katta |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | `application/json` yuboring |
| 428 | `PRECONDITION_REQUIRED` | `If-Match` yóq |
| 500 | `INTERNAL_ERROR` | Bizning tomonimizda xato yuz berdi. Takrorlaş xavfsiz deb hisoblamang |
| 503 | `RESTORE_PENDING`, `TENANT_BUSY` | Taşkilot ma’lumotlari tiklanmoqda yoki taşkilot boşqa ózgariş bilan band. Heç narsa bajarilmadi. `retryable` qiymati faqat şu kodlarda `true` bóladi. `Retry-After` dagi soniyalarça kuting va óşa sórovni qayta yuboring |

## Boşqa taşkilot nimani kóradi

Heç narsani. Boşqa taşkilotni yoki uning işlari va tasdiqlaşlarini sórasangiz, mavjud bólmagan narsadagi kabi 404 `NOT_FOUND` javobi keladi va heç narsa ózgarmaydi. `Idempotency-Key` kalitlari bitta taşkilotdagi bitta odamga tegişli, şuning uçun ikki kişi bir xil kalitdan foydalana oladi. Siz qatnaşmaydigan çeklangan iş ham xuddi şunday 404 qaytaradi va róyxatda kórinmaydi.
