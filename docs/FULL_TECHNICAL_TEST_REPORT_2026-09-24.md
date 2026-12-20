# Aptekachi — to‘liq texnik test hisoboti

Sana: 2026-09-24  
Qamrov: Expo mobil ilovasi, Core Service, OCR Service, autentifikatsiya, dori jadvali, lokal saqlash va bildirishnomalar.

## Yakuniy holat

Ilovaning manba kodi TypeScript va ESLint tekshiruvlaridan o‘tdi. Bildirishnoma, validatsiya, lokal storage va release-readiness testlari muvaffaqiyatli yakunlandi. Core Service build qilindi va `/health` endpointi `{"success":true,"message":"OK"}` qaytardi. OCR Service ham build qilindi.

`+998936083334` akkaunti bazada tekshirildi: foydalanuvchi mavjud, `medicationSchedules` soni **0**. Ilova endi real akkaunt uchun dori ro‘yxatini serverdagi `/api/v1/schedules` dan oladi; serverda yozuv bo‘lmasa ro‘yxat bo‘sh qoladi. Namuna dorilari faqat demo rejimida yuklanadi.

## Avtomatik testlar

| Tekshiruv | Natija | Izoh |
|---|---:|---|
| `npm run typecheck` | PASS | TypeScript xatosiz |
| Targeted ESLint | PASS | O‘zgartirilgan fayllar xatosiz |
| `npm run check:assets` | PASS | 22 PDF, 27 lokal reference, 50 rasm tekshirildi |
| Notification tests | PASS | 10/10 |
| Design/validation tests | PASS | 5/5 |
| Release-readiness tests | PASS | 9/9 |
| Core Service `npm run build` | PASS | `tsc` va Prisma Client generation |
| OCR Service `npm run build` | PASS | `tsc` |

Sandbox ichida to‘liq `expo lint` va Node testlarini bir vaqtda ishga tushirganda Windows `spawn EPERM` qayd etildi. Testlar escalated rejimda qayta bajarilib, yuqoridagi PASS natijalari olindi.

## Ishlash tekshiruvi

- Expo Metro `8081` portda ishga tushirilgan va ADB reverse `tcp:8081 -> tcp:8081` o‘rnatilgan.
- Core Service `3001` portda ishga tushirilgan va ADB reverse `tcp:3001 -> tcp:3001` o‘rnatilgan.
- OCR uchun `3000` reverse mavjud.
- Expo logidagi avvalgi `Unexpected reserved word 'await'` xatosi tuzatildi: token yuklash callbacki `async` qilindi.
- Android Expo Go uchun birinchi `--clear` ishga tushirishda Metro cache qayta quriladi; keyingi ishga tushirishlar cache bilan tezroq bo‘ladi.

## Funksional oqimlar

### Auth

- Telefon formati `+998XXXXXXXXX` bilan tekshiriladi.
- Login/register real Core Service endpointlariga yuboriladi.
- JWT access token Axios request interceptor orqali avtomatik biriktiriladi.
- 401 javobida refresh token orqali yangi token olinadi va so‘rov qayta yuboriladi.
- Logout refresh tokenni bekor qiladi, lokal token va holatni tozalaydi.

### Ma’lumot manbai

- Demo rejimi: `demoMedicines` va demo oila a’zolari yuklanadi.
- Real akkaunt: lokal demo ma’lumotlari qabul qilinmaydi; `/schedules` natijasi ishlatiladi.
- Serverda schedule bo‘lmasa, dori ekranlari bo‘sh holatni ko‘rsatadi.
- Dori tafsilotlari mavjud bo‘lmagan ID uchun “Dori topilmadi” holatini ko‘rsatadi.

### Bildirishnomalar

- Android channel mavjud bo‘lmagan muhitda native chaqiriqlar xavfsiz tarzda o‘tkazib yuboriladi.
- Ruxsat berilmasa schedule qilinmaydi.
- Reminder o‘chirilsa avvalgi notificationlar tozalanadi.
- Expo Go SDK 53+ da remote push qo‘llab-quvvatlanmaydi; haqiqiy push uchun development build kerak.

## Topilgan va yechilgan muammolar

1. Expo Go Android remote notification cheklovi: native pushni Expo Go orqali test qilib bo‘lmaydi; local notification fallback va development build talab qilinadi.
2. Android notification channel provider null bo‘lishi: channel chaqirig‘i himoyalangan va testlar bilan tekshirilgan.
3. Metro 8081 da eski jarayonlar to‘planishi: eski processlar tozalandi, yagona Metro server qoldirildi.
4. Token callbackidagi `await` sintaksis xatosi: async callback bilan tuzatildi.
5. `/schedules` response formatidagi mos kelmaslik: client endi backend qaytaradigan `data: ApiSchedule[]` formatini qabul qiladi.
6. Demo ma’lumotlarning real akkauntga chiqishi: demo va account holatlari ajratildi.

## Qolgan cheklovlar

- Expo Go remote pushni ko‘rsatmaydi. Telefon notificationini to‘liq tekshirish uchun Expo development build yoki EAS development APK kerak.
- Backend test scriptlarida formal unit test suite yo‘q; build, health, Prisma read-only tekshiruvi va API contract tekshirildi.
- Windows administrator huquqi bo‘lmagani sabab firewall inbound rule qo‘shilmagan. Telefon ulanishi ADB reverse orqali ishlaydi.
- OCR Service tashqi AI credential va real OCR fayl oqimi bilan alohida staging testni talab qiladi.

## Ishga tushirish tartibi

1. Core Service: `C:\WorkDisk\secret\aptekachi_v0\apps\core-service` ichida `npm run build`, keyin `npm start`.
2. Ilova: loyiha ildizida `npm start -- --localhost`.
3. Telefon: `adb reverse tcp:8081 tcp:8081` va `adb reverse tcp:3001 tcp:3001`.
4. Expo Go’da Reload.
5. Real akkauntda `/medicines` bo‘sh holat, demo tugmasida namuna dori ro‘yxati ko‘rinishi kerak.
