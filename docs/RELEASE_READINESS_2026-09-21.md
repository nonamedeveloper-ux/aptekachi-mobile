# Aptekachi — boshlang‘ich versiya tayyorligi
Sana: 2026-09-21. Tekshiruv joriy, commit qilinmagan o‘zgarishlari mavjud ishchi nusxada bajarildi.

## Qaror
**Foydalanuvchilarga real dori jadvali va eslatma ilovasi sifatida chiqarishga tayyor emas.**
Nazoratli dizayn namoyishi uchun ishlatish mumkin, lekin OCR natijalari namuna ekani ochiq ko‘rsatilishi va demo dorilar real eslatma yaratmasligi kerak. “To‘liq testdan o‘tdi” xulosasi berilmaydi.

Bu auditda mahsulot kodi o‘zgartirilmadi. Takrorlanadigan tayyorlik testlari qo‘shildi: scripts/release-readiness.test.mjs. Ushbu testlarning yiqilishi hozirgi nuqsonlarni ataylab yashirmaydi.

## Bajarilgan tekshiruvlar
| Tekshiruv | Natija |
| --- | --- |
| npm run typecheck | O‘tdi |
| npm run lint | Yiqildi: 21 xato, 4 ogohlantirish |
| Mavjud design-validation testlari | 5/5 o‘tdi; sandbox spawn EPERM xatosidan so‘ng ruxsat bilan qayta bajarildi |
| Yangi tayyorlik testlari | 9 tadan 4 o‘tdi, 5 yiqildi |
| Expo dependency check, offline | Mos deb qaytdi; vosita offline tekshiruv ishonchliligi cheklanganini bildirdi |
| npm run check:assets | Yiqildi: tarixiy manifestdagi scan-hero.png yo‘q |
| Manifestdan mustaqil joriy asset tekshiruvi | 27 lokal havola va 50 rasm o‘tdi; PNG signature/o‘lcham va SVG markup tekshirildi, to‘liq vizual dekodlash emas |
| Android/iOS/web eksport | Yakuniy natija quyida qo‘shimcha qayd etiladi |
| Brauzer interaktiv testlari | 30 va 60 soniyali ulanish urinishlari timeout bilan tugadi |
| Haqiqiy Android qurilmasi | Pixel 9, Expo Go 57.0.9 topildi; qulf ekrani sabab UI oqimlari tasdiqlanmadi |
| iOS qurilmasi / release APK-IPA / store o‘rnatish | Bajarilmadi |

Sandbox xatolari mahsulot xatosi sifatida sanalmadi. Native JS/Hermes eksporti muvaffaqiyati APK/IPA qurilishi yoki telefon funksiyalarining ishlashini tasdiqlamaydi.

## Test bilan tasdiqlangan nuqsonlar

### P0 — OCR suratdan mustaqil ravishda dori ma’lumoti qaytaradi
Manba: src/data/ocr.ts:10, src/data/ocr.ts:32; src/app/scanner.tsx; src/app/add-medicine.tsx.
- OCR_ENDPOINT bo‘sh.
- Istalgan URI uchun bir xil uchta dori nomi, doza va 7 kunlik kurs qaytariladi.
- Skaner bu natijani dori qo‘shish formasiga uzatadi; UI “avtomatik tanib olinadi” va “OCR orqali oldindan to‘ldirildi” deydi.
- Audit testi ixtiyoriy blank surat URI bilan haqiqiy funksiyani chaqirdi; funksiya xato o‘rniga dori ma’lumoti qaytardi.
- Qabul mezoni: ulanmagan OCR aniq unavailable/demo holatini qaytarsin; tasodifiy suratdan davolash ma’lumoti hosil qilinmasin.

### P1 — Muddatli kurs cheksiz takroriy eslatma yaratadi
Manba: src/data/notifications.ts:35, :82, :92.
- 1 kunlik kurs bilan sync chaqirilganda DAILY trigger yaratiladi; tugash sanasi yo‘q.
- Davolash oralig‘i faqat sync paytida tekshiriladi. Keyinchalik ilova qayta sinxronlanmasa, OS’dagi takroriy trigger tugamaydi.
- Qabul mezoni: kursning oxirgi qabulidan keyin bildirishnoma kelmasin, hatto ilova ochilmasa ham.

### P2 — Kelajakda boshlanadigan kurs oldindan rejalashtirilmaydi
Manba: src/data/notifications.ts:41, :63.
- Ertaga boshlanadigan kurs bilan testda 0 ta eslatma yaratildi.
- Hozir forma boshlanish sanasini tanlatmaydi; bu ma’lumot modeli/import uchun latent nuqson.
- Qabul mezoni: kelajakdagi boshlanish sanasi qo‘llansa, foydalanuvchi o‘sha kuni ilovani ochishi shart bo‘lmasin.

### P1 — Saqlangan JSON sxemasi tekshirilmaydi
Manba: src/data/storage.ts:17; src/state/app-state.tsx.
- '{}' kabi sintaktik to‘g‘ri, lekin noto‘g‘ri sxemali JSON null o‘rniga holat sifatida qaytarildi.
- AppProvider uni to‘g‘ridan-to‘g‘ri o‘rnatadi. Keyingi ekranlar medicines.filter va profile.name kabi maydonlardan foydalanadi.
- Ilovaning qurilmada qulashi bu testda bajarilmadi; noto‘g‘ri obyekt yuklanishi tasdiqlandi.
- Qabul mezoni: sxema validatsiyasi, versiyalash/migratsiya va xavfsiz tiklash.

### P1 — Saqlash xatosi chaqiruvchidan yashiriladi
Manba: src/data/storage.ts:23.
- Adapter “disk full” xatosi qaytarganda saveState muvaffaqiyatli tugagandek resolve bo‘ldi.
- Qabul mezoni: saqlanmagan o‘zgarish foydalanuvchiga bildirilishi va qayta urinish mexanizmi bo‘lishi kerak. Aynan Promise rejection yagona mumkin bo‘lgan yechim emas; joriy audit testi shu shartnomani talab qiladi.

## Kod tahlilida aniqlangan boshqa to‘siqlar
1. **P1 — Har qabulning alohida holati yo‘q.** Medicine.status bitta; markMedicine faqat medicineId oladi. Kuniga ikki vaqtli dorida “Ichdim” ikkala vaqtga umumiy holatni o‘zgartiradi. Kalendar istalgan sanada bir xil obyekt va action ishlatadi. DoseEvent: medicineId + sana + vaqt zarur. Tarix va 7/30 kunlik statistika ham shunga bog‘liq.
2. **P1 — Autentifikatsiya namuna.** src/features/auth.tsx: submit faqat kontakt formati va parol uzunligini tekshiradi; server, sessiya yoki hisob tekshiruvi yo‘q. Lokal MVP uchun ochiq guest rejimi mumkin; real akkaunt sifatida ko‘rsatish mumkin emas.
3. **P1 — Demo dorilar uchun eslatmalar avtomatik yoqilgan.** Initial medicine schedule.reminder=true, global reminders=true; hydration tugashi bilan sync ishlaydi. Reset ham demo dorilar va true qiymatini qaytaradi. Haqiqiy qurilmada yetkazilish hali sinovdan o‘tmadi.
4. **P1 — Dori jadvalini tahrirlash/o‘chirish oqimi yo‘q.** Dori tafsilotida faqat qabul belgisini almashtirish bor. Xato kiritilgan yoki tugatilgan davolashni alohida boshqarish kerak.
5. **P2 — Kun tanlashda bo‘sh ro‘yxat “har kuni”ga aylanadi.** WeekdayPicker barcha kunlarni bekor qilishga ruxsat beradi; saqlangan days=[] kalendar va eslatmalarda har kuni deb talqin qilinadi.
6. **P2 — Takroriy vaqtlar tekshirilmaydi.** “Yana vaqt qo‘shish” 08:00 qo‘shadi; mavjud 08:00 bilan ikkita bir xil eslatma yaratilishi mumkin.
7. **P2 — Sana UTC bo‘yicha olinadi.** toISOString().slice(0,10) Toshkentda 00:00–04:59 oralig‘ida kechagi sanani beradi. Bir kunlik kurs va kalendar uchun lokal sana kerak.
8. **P2 — Notification sync parallel bajarilishi mumkin.** Har medicines o‘zgarishida cancel-all va schedule qayta boshlanadi; navbat/versiya himoyasi va catch yo‘q. Tezkor o‘zgarishlar, OS rad javobi va permissions holatlari qurilmada tekshirilishi kerak.
9. **P2 — Oila a’zolarining dorilari bog‘lanmagan.** family.tsx faqat self uchun medicines beradi; boshqalarga bo‘sh ro‘yxat.
10. **P2 — Web statik dori detail yo‘llari cheklangan.** generateStaticParams faqat 4 demo ID chiqaradi; yangi lokal dori URL’ini to‘g‘ridan-to‘g‘ri ochish/refresh hosting fallback bilan tekshirilishi kerak.
11. **P2 — Test ro‘yxatlari eskirgan.** Asset manifest scan-hero.png kutadi, kod scan.png ishlatadi. check-design-export eski tab nomlari va QR sarlavhasini kutadi. Natijalar yangi mahsulotga moslashtirilishi kerak, tekshiruvlarni shunchaki o‘chirib qo‘yish emas.
12. **P3 — Matnlar mos emas.** DemoNote “ma’lumotlar ushbu seans uchun” deydi, lekin AsyncStorage bor. Bildirishnomalar ekrani “telefonga eslatma yuborilmaydi” deydi, settings yuboriladi deydi. Splash’da “Sog?lig?ingiz” yozuvi bor.

## Lint
21 error: branded-splash va design-system animatsiyalarida react-hooks/refs; auth va use-color-scheme.web’da react-hooks/set-state-in-effect.
4 warning: uchta BOM va product-tabs’da ishlatilmayotgan hasUnread.
Bu lint topilmalari avtomatik ravishda qurilmadagi crash dalili emas, ammo loyiha quality gate’i o‘tmagan.

## O‘tgan izolyatsiyalangan ssenariylar
- Ikkita vaqtli kundalik jadval ikkita notification request yaratadi.
- Global eslatma o‘chirilsa rejalashtirilgan eslatmalar bekor qilinadi.
- Alohida dori eslatmasi o‘chirilsa u rejalashtirilmaydi.
- Avval tugagan kursga sync yangi eslatma yaratmaydi.
Bu OS API adapteri mock qilingan unit testlar; ovoz, lock screen va real yetkazilish tasdiqlanmagan.

## Chiqarishdan oldingi navbat
1. OCR’ni aniq disabled/demo holatiga o‘tkazish yoki haqiqiy tekshiriladigan servis ulash.
2. Dori reja va sana-vaqt bo‘yicha qabul yozuvlarini ajratish.
3. Kurs muddati, takrorlanish, permission, notification kanali va sync ketma-ketligini tuzatish.
4. Lokal saqlash validatsiyasi, xato xabari, demo va haqiqiy ma’lumotlarni ajratish.
5. Dori tahrirlash/o‘chirish, kun/vaqt validatsiyasi.
6. Guest yoki haqiqiy auth bo‘yicha aniq MVP chegarasi; ulanmagan imkoniyatlarni belgilash.
7. Lint va eskirgan test/manifestlarni tuzatish.
8. Pixel 9 va iOS’da: onboarding, input/keyboard, tab/back, add/edit/delete, ikki alohida qabul, restart/offline, notification permission deny/grant, fon/yopiq ekran, kurs tugashi, QR disabled, OCR xato/bekor qilish testlari.

## Qayta bajarish
- npm.cmd run typecheck
- npm.cmd run lint
- node --experimental-strip-types --test scripts/design-validation.test.mjs
- node --test scripts/release-readiness.test.mjs
- npm.cmd run check:assets
- npx.cmd expo export --platform all --output-dir .expo/release-audit-2026-09-21
- node scripts/check-design-export.mjs .expo/release-audit-2026-09-21

Expo talabi bo‘yicha SDK 57 hujjatlari o‘qildi: https://docs.expo.dev/versions/v57.0.0/
