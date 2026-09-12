# Aptekachi

Expo 57 / React Native asosidagi, Figma/PDF dizaynidan tiklangan mobil UI prototipi.

## Ishga tushirish

```sh
npm install
npm start
npm run web
```

PowerShell npm.ps1 ni bloklasa `npm.cmd` ishlating.

Oqim: Welcome → Welcome 2 → login/register → profil yoki bosh sahifa.
Asosiy tablar: Bosh sahifa, Dorilar, Kalendar, Bildirishlar, Profil.
AI, QR/retsept skaner va dorixonalar home xizmatlaridan ochiladi.

Welcome/register’dagi foydalanuvchi o‘zgarishlari, yangilangan AuthScreen va bildirishnoma toastlari saqlangan.

## Tekshiruvlar

```sh
npm run typecheck
node --experimental-strip-types scripts/design-validation.test.mjs
node node_modules/expo/bin/cli export --platform web --output-dir .expo/restored-web
node scripts/check-design-export.mjs .expo/restored-web
```

Node’ning TypeScript type-stripping imkoniyati kerak. `test:design` scripti orqali ham testlar ishlaydi; u alohida test jarayoni yaratadi.

## Tuzilma

- `src/app`: sahifalar va navigatsiya.
- `src/components/design-system.tsx`: umumiy UI va toast komponentlari.
- `src/components/product-tabs.tsx`: umumiy web/native menyu.
- `src/state/app-state.tsx`: namuna ma’lumotlari va seans holati.
- `src/constants/design.ts`: ranglar va PDF assetlari.
- `assets/images/design`: PDF’dan olingan asl rasmlar.

Haqiqiy auth, kamera/QR/OCR, AI, GPS, doimiy saqlash va push eslatmalar ulanmagan.

[Dizayn auditi](DESIGN_AUDIT.md) · [Tiklash hisoboti](PROJECT_ANALYSIS.md).
