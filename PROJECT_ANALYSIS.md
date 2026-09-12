# Aptekachi — tiklash hisoboti

Sana: 2026-09-12.

## Natija

Git tarixida initial commitga reset qayd etilgan. Uning natijasida asosiy sahifalar yo‘qolgan va ayrim route/component fayllari eski holatga qaytgan. Oldingi suhbatda yozilgan kod asosida yo‘qolgan ekranlar, dori kartasi, navigatsiya, testlar va dizayn hujjatlari tiklandi.

Tiklashdan oldingi nusxa: `.expo/recovery-before-restore/`.
Tiklangan kod fayllari ro‘yxati: `.expo/restored-paths.json`.

## Aynan saqlangan fayllar

SHA-256 tekshiruvi quyidagi fayllar tiklashdan oldingi nusxasi bilan baytma-bayt bir xil ekanini tasdiqladi:

- `src/app/welcome.tsx`
- `src/app/welcome_2.tsx`
- `src/app/register.tsx`
- `src/features/auth.tsx`
- `src/components/design-system.tsx`
- `src/app/(tabs)/notifications.tsx`

`validation.ts`, `app-state.tsx`, `external-link.tsx`, dizayn ranglari va `product-tabs.tsx` dagi mavjud tuzatishlar ham saqlandi.
Register’ning mavjud ko‘rinishi va logikasi almashtirilmagan.

## Tiklangan bo‘limlar

- Bosh sahifa, dorilar, kalendar va profil tablari.
- Dori kartasi, dori tafsiloti va dori qo‘shish.
- Chat, o‘zaro ta’sir, qabul tarixi.
- Oila profillari, statistika, sozlamalar va yordam.
- Profil formasi, skaner va dorixonalar avvalgi prototip holatiga qaytarildi.
- Login yangi `AuthScreen` bilan qayta bog‘landi; uning dizayni saqlandi.
- Web/native `app-tabs` yana umumiy `product-tabs` dan foydalanadi.
- `/explore` → `/chat`; `/?fromAuth=...` → `/home`.
- Rootdagi eski bo‘sh profil/bildirishnoma sahifalari zaxiraga ko‘chirildi; ular endi tab route’lari bilan to‘qnashmaydi.
- Dizayn auditi, PDF overview rasmlari, asset manbalari, test va eksport tekshiruvi qaytarildi.

Oqim: welcome → welcome_2 → login/register → profil/home.
Menyu: Bosh sahifa / Dorilar / Kalendar / Bildirishlar / Profil.

## Tekshiruv

| Tekshiruv | Natija |
| --- | --- |
| TypeScript `--noEmit` | O‘tdi |
| Kontakt/vaqt/profil validatsiyasi | 5/5 test o‘tdi |
| Web eksport | O‘tdi; 35 static yo‘l, tab aliaslari va dori detail yo‘llari bilan |
| Eksport kontenti | 22 ekran va beshta tab tasdiqlandi |
| Saqlanadigan olti fayl SHA-256 | Barchasi o‘zgarmagan |
| Native qurilma/interaktiv browser tekshiruvi | Bu tiklash bosqichida bajarilmadi |

Eksport: `.expo/restored-web/`.
Tekshirish: `node scripts/check-design-export.mjs .expo/restored-web`.

## Chegaralar

Avvalgi prototip chegaralari saqlandi: ma’lumotlar seans xotirasida; haqiqiy auth/OAuth, kamera/QR/OCR, AI, dorixona API’si va push bildirishnomalar ulanmagan. Tiklash ularni tayyor backend funksiyasiga aylantirmaydi.

[Dizayn auditi](DESIGN_AUDIT.md).

## Rasmlar va ikonlar — 2026-09-12

- Ilova, Android/iOS, web favicon va splash uchun Aptekachi logosiga bog‘lanishlar tiklandi. Oldingi Expo starter ikonlariga qaytgan konfiguratsiya tuzatildi.
- PDF’dan olingan 22 dizayn rasmi asl ekstraksiya fayllari bilan SHA-256 orqali solishtirildi: barchasi aynan mos, almashtirish talab qilinmadi.
- Barcha 49 PNG/SVG fayli dekoder bilan muvaffaqiyatli ochildi.
- Kod va konfiguratsiyadagi 28 lokal asset havolasi tekshirildi: yo‘qolgan fayl yo‘q.
- Web eksportda 19 ikon shrift fayli, jumladan MaterialCommunityIcons va FontAwesome, mavjud.
- Web eksport va 22 ekran/beshta tab kontent tekshiruvi o‘tdi. Native launcher ko‘rinishi bu bosqichda qurilmada tekshirilmadi.
- Welcome, welcome_2, register va ularning rasmlariga o‘zgartirish kiritilmadi.
- Zaxira: `.expo/assets-before-restore/`.
- Eksport: `.expo/restored-assets-web/`.
- Doimiy tekshiruv: `npm run check:assets`.
- Asl fayllar ro‘yxati va SHA-256: `assets/images/design/manifest.json`.

