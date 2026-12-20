# Aptekachi — Mobil ilova UI/UX QA hisoboti

Sana: 2026-10-24
Qurilma: Google Pixel 9 (Android), LTE (mobil internet), Expo Go SDK 57
Usul: Ilovaning har bir ekrani `adb` orqali real qurilmada qo'lda bosib tekshirildi (professional QA + oddiy foydalanuvchi sifatida). Backend: Railway production (real ma'lumot).
Akkaunt: BEMOR `+998901110022`.

## Umumiy xulosa
Ilova **real backend bilan LTE orqali to'liq ishlaydi**. Asosiy oqimlar (login, dori qo'shish, doza belgilash, kalendar, dorixonalar xaritasi, chiqish) muvaffaqiyatli. Dizayn puxta, lokalizatsiya (o'zbekcha) izchil, bo'sh holatlar chiroyli ishlangan. **1 ta mantiqiy bug** va bir nechta UX kuzatuvi topildi.

---

## ✅ Ishlaydigan qismlar (tasdiqlangan)

| Ekran / funksiya | Natija |
|---|---|
| **Login** (real `/auth/login`) | ✅ Bosh sahifaga o'tdi, ism serverdan ("Test") |
| **Dori qo'shish** → `POST /schedules` | ✅ Backendga saqlandi, ro'yxat/bosh sahifa/kalendarда ko'rindi |
| **Doza belgilash** "Qabul qildim" | ✅ Yashil "Qabul qilindi · vaqt" + orqaga qaytarish (↺) |
| **Bosh sahifa** — kunlik reja progress (100%) | ✅ Doza belgilangach real vaqtda yangilandi |
| **Dori tafsiloti** — Tafsilot/Yo'riqnoma/Yon ta'sirlar | ✅ Tablar + bo'sh holatlar chiroyli |
| **O'zaro ta'sir** ekrani | ✅ <2 dori bo'lsa "Tekshirish" to'g'ri disabled |
| **Bildirishnomalar** | ✅ Ro'yxat, o'qilmagan badge, "Hammasini o'qilgan qilish" |
| **Kalendar** | ✅ Oy ko'rinishi, kun tanlash, bugun belgilangan, boshlanishdan oldingi kun "jadval yo'q" |
| **Profil** | ✅ Real ism/telefon, menyu |
| **Sozlamalar** | ✅ Til, ko'rinish, versiya; notification cheklovi tushuntirilgan |
| **Dorixonalar (xarita)** | ✅ **A'lo** — MapTiler/OSM, real GPS, nuqtalar, masofa saralash, ochiq/yopiq, filtrlar |
| **AI yordamchi** (chat) | ✅ Stub, lekin xavfsiz tibbiy ogohlantirish bilan |
| **Chiqish (logout)** | ✅ Tasdiqlash oynasi + sessiya tozalandi |
| **Onboarding** | ✅ Chiroyli, lokalizatsiya qilingan dizayn |

---

## 🐞 Topilgan muammolar

### 1. [O'RTA — BUG] ✅ TUZATILDI — Kalendarда kelajak kun uchun doza statusi noto'g'ri
> **Tuzatildi (2026-10-24):** `MedicineCard`ga `showStatus` propи qo'shildi; `calendar.tsx`да faqat bugungi kun (`isToday`) uchun status + tugmalar ko'rsatiladi, boshqa kunlar faqat rejalashtirilgan vaqt bilan. Real qurilmada tekshirildi: 25-oktabr (kelajak) — faqat reja; 24-oktabr (bugun) — "Qabul qilindi · vaqt" + undo. typecheck + lint toza.

Kelajakdagi kun (masalan ertangi 25-oktabr) tanlanganda ham dori **"Qabul qilindi · 12:12"** deb ko'rsatiladi — bu bugungi dozaning statusi. Kelajak kun uchun doza hali qabul qilinmagan bo'lishi kerak ("Kutilmoqda"). Kalendar har kun uchun bitta doza statusini takrorlayapti, har kunning alohida (per-day) holatini hisoblamaydi.
**Kutilgan:** kelajak kunlar "Kutilmoqda" (yoki faqat rejalashtirilgan vaqt), o'tgan/bugungi kunlar — haqiqiy status.
**Fayl:** `src/app/(tabs)/calendar.tsx` + `src/state/app-state.tsx` (doza holatini sanaga bog'lash).

### 1b. [YUQORI — BUG] ✅ TUZATILDI — Doza holati yangi kunда reset bo'lmaydi (kunlik reset)
2026-10-25 da (kun o'zgargach) aniqlandi: kecha "Qabul qilindi" belgilangan doza bugun ham "Qabul qilindi / 100%" ko'rinardi. `Medicine.status` bitta global maydon edi, yarim tunда "pending"ga qaytmasди. **Dori eslatma ilovasi uchun xavfli** — bemor bugungi dozani "allaqachon ichdim" deb o'tkazib yuborishi mumkin.
> **Tuzatildi:** `Medicine`ga `statusDate` (YYYY-MM-DD) qo'shildi; `markMedicine` uni o'rnatadi; yuklash/sinxronlashда (`withFreshStatuses`) `statusDate !== bugun` bo'lgan holatlar "pending"ga qaytariladi. Real qurilmada tasdiqlandi: 25-oktabrда bugungi doza "Kutilmoqda" (0%), undo/skip ham to'g'ri. (Eslatma: ilova yarim tun bo'yi ochiq qolsa, reset keyingi ochilish/sinxronlashда bo'ladi — odatiy ssenariy qoplangan.)
> **Fayllar:** `src/state/app-state.tsx`.

### 1c. [KICHIK — UX] Doza "O'tkazib yuborildi" bo'lsa ham "Hammasi bajarildi" deb ko'rsatiladi
Yagona doza skip qilinganда bosh sahifa progress kartasi "Hammasi bajarildi" deb yozadi (pending qolmagani uchun), progress 0% bo'lsa ham. Neytralroq matn ("Bugungi rejada ko'rib chiqilmagan doza yo'q") aniqroq bo'lardi. `src/app/(tabs)/home.tsx`.

### 1d. [YUQORI — BUG] ✅ TUZATILDI — Boshqa akkaunt ma'lumotlari / notification "sizib chiqishi"
Foydalanuvchi aytdi: notification boshqa (oldingi) akkaunt dorilaridan chiqayotgandek. Sabab: `loadState` yangi akkaunt uchun o'z kaliti bo'lmasa **eski umumiy `aptekachi.state.v1` kalitiga qaytardi** — natijada yangi akkaunt oldingi akkaunt dorilarini "meros" qilib olardi; in-app bildirishnomalar va eslatmalar shu `medicines`dan hosil bo'lgani uchun noto'g'ri chiqardi.
> **Tuzatildi:** `src/data/storage.ts` — haqiqiy akkaunt endi FAQAT o'z kalitidan o'qiydi, umumiy kalitga qaytmaydi (eski kalit bir yo'la tozalanadi).
> **Qo'shimcha sabab (kod emas):** telefonga o'rnatilgan standalone "aptekachi" APK oldin DAILY takrorlanuvchi OS eslatmalarини rejalashtirган bo'lishi mumkin; Expo Go'da notification o'chiq bo'lgani uchun ular bekor qilinmaydi. **Tavsiya:** standalone APK ma'lumotlarini tozalash yoki uni joriy akkaunt bilan bir marta ochib eslatmalarni qayta sinxronlash.

### 2. [PAST — UX] ✅ TUZATILDI — Sessiya avto-tiklanmaydi (cold start)
Tizimga kirgan foydalanuvchi ilovani qayta ochganda qaytadan onboarding → login'ga tushardi.
> **Tuzatildi:** `src/app/index.tsx` — hidratsiyadan so'ng saqlangan sessiya (`account`) bo'lsa to'g'ridan-to'g'ri `/home`ga yo'naltiriladi. `account` holati `app-state`dan eksport qilindi. (On-device tekshiruv: telefon faol band bo'lgani uchun keyinroq.)

### 3. [PAST — UX] ✅ TUZATILDI — "Xizmatlar" nomuvofiqligi (O'zaro ta'sir)
Home'da "O'zaro ta'sir" "Tez orada" deb o'chirilgan edi, garchi dori tafsilotidan ishlasa ham.
> **Tuzatildi:** `src/app/(tabs)/home.tsx` — xizmatга `ready: true` qo'shildi, endi home'da ham ochiq.

### 4. [INFO] Ko'p funksiyalar "Tez orada" (frontend'да yopilgan)
Skaner (OCR/QR), AI yordamchi (home kartasi), O'zaro ta'sir (home kartasi), **Oila a'zolarim** — "Tez orada" deb belgilangan. Backendда esa family, interaction, prescription/OCR modullari **to'liq mavjud**. Frontend ularni ataylab yashirgan — bu reja bo'yicha bo'lsa muammo emas, lekin backend imkoniyatlari ishlatilmayapti.

### 5. [INFO] Expo Go cheklovlari (ilova bug'i emas)
Push/local bildirishnomalar va "Sinov bildirishnomasi" Expo Go'da o'chiq — development/standalone build kerak. UI buni to'g'ri tushuntiradi.

---

## Tuzatish: avvalgi noto'g'ri kuzatuv
Har ekranда pastda ko'ringan suzuvchi ⚙️ tugma — bu **ilovaning emas, Expo Go dev-menyu tugmasi**. Production build'да bo'lmaydi. "Kontentni yopyapti" degan kuzatuv bekor qilinadi.

---

## Tekshirilmagan (coming-soon yoki kamera talab qiladi)
Skaner/OCR kamera oqimi, Salomatlik ko'rsatkichlari, Profil ma'lumotlarini tahrirlash, dori qidiruv natijalari, to'liq o'zaro ta'sir natijasi (2 ta bazaga mos dori kerak), profile-setup (ro'yxatdan keyin), tarix.

## Ustuvorlik
1. №1 — kalendar kelajak-kun doza statusi (mantiqiy bug).
2. №2 — sessiya avto-tiklash (qaytuvchi foydalanuvchi tajribasi).
3. №3 — "Tez orada" nomuvofiqligi.
