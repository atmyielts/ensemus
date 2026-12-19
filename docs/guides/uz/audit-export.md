---
title: Amallar tarixini eksport qiliş
---

# Amallar tarixini eksport qiliş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Taşkilot egalari va administratorlari kompaniyadagi amallar tarixini tanlangan davr uçun bitta fayl qilib yuklab olişi va auditorga berişi mumkin.

## Yuklab oliş

1. **Vazifalar** sahifasining pastidagi **Avtomatlaştiriş**, keyin **Tarix eksportini oçiş** havolasini bosing.
2. Birinçi va oxirgi kunni tanlang. Davr kópi bilan bir yil bóladi.
3. **Yuklab oliş** tugmasini bosing.

## Faylda nima bor

- CSV kórinişidagi yozuvlar: qaçon, kim, nima qilgani yoki qilişga uringani, bu nimaga tegişli bólgani va unga ruxsat berilgan-berilmagani. Amalni API kaliti bajargan bólsa, oxirgi ustunda kalit kodi (ID) turadi.
- Fayl haqidagi ma’lumotnoma: davr, yozuvlar soni, faylni kim va qaçon tayyorlagani hamda CSV faylining SHA-256 qiymati. SHA-256 qiymatini istalgan odam qayta hisoblab, CSV ózgartirilmaganini tekşira oladi.

50 000 dan ortiq yozuvi bor davr rad etiladi. Bunda kamroq kun tanlang. Faylni tayyorlaşning ózi ham amallar tarixiga yoziladi.
