---
title: Audit jurnalini eksport qiliş
---

# Audit jurnalini eksport qiliş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Egalar va administratorlar auditorga beriş uçun kompaniya audit jurnalining ma’lum davrini bitta fayl qilib yuklab olişi mumkin.

## Yuklab oliş

1. **Işlar** sahifasining pastidagi **Automation** (avtomatlaştiriş), keyin **Open audit export** (audit jurnali eksportini oçiş) havolasini bosing.
2. Birinçi va oxirgi kunni tanlang, oraliq kópi bilan bir yil bóladi.
3. **Download** (yuklab oliş) tugmasini bosing.

## Faylda nima bor

- CSV kórinişidagi yozuvlar: qaçon, kim, nima qilgani yoki qilişga uringani, nimaga nisbatan va bunga ruxsat berilgani yoki berilmagani. Buni API kaliti qilgan bólsa, oxirgi ustunda kalit identifikatori turadi.
- Davr, yozuvlar soni, faylni kim va qaçon tayyorlagani hamda CSV faylining SHA-256 qiymati yozilgan manifest. SHA-256 qiymatini istalgan odam qayta hisoblab, CSV ózgartirilmaganini tekşira oladi.

50 000 dan ortiq yozuvi bor davr rad etiladi; kamroq kun tanlang. Faylni tayyorlaşning ózi ham audit jurnaliga yoziladi.
