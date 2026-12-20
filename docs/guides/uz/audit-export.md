---
title: Amallar tarixini eksport qiliş
---

# Amallar tarixini eksport qiliş

> **Hali boşidan oxirigaça sinovdan ótmagan.** Bu sahifa kod asosida yozilgan, hali heç kim uni işlab turgan tizimda qadamma-qadam bajarib kórmagan.

Taşkilot egalari va administratorlar tanlangan davrdagi amallar tarixini bitta fayl qilib yuklab oladi, masalan, auditorga beriş uçun.

## Yuklab oliş

1. **Vazifalar** sahifasining pastidagi **Avtomatlaştiriş**, keyin **Tarix eksportini oçiş** havolasini bosing.
2. Birinçi va oxirgi kunni tanlang. Davr kópi bilan bir yil bóladi.
3. **Yuklab oliş** tugmasini bosing.

## Faylda nima bor

- CSV kórinişidagi yozuvlar: kim, qaçon, nima ustida nima qilgani yoki qilişga uringani va bunga ruxsat berilgan-berilmagani. Amalni API kaliti bajargan bólsa, oxirgi ustunda kalitning ID raqami turadi.
- Fayl haqidagi ma’lumotnoma: davr, yozuvlar soni, faylni kim va qaçon tayyorlagani hamda CSV faylining SHA-256 qiymati. Istalgan odam bu qiymatni qayta hisoblab, CSV ózgartirilmaganini tekşira oladi.

Davrda 50 000 dan ortiq yozuv bólsa, fayl tayyorlanmaydi. Kamroq kun tanlang. Faylni tayyorlaşning ózi ham amallar tarixiga yoziladi.
