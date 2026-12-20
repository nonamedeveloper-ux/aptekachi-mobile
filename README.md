# Aptekachi

Expo 57 / React Native asosidagi, Figma/PDF dizaynidan tiklangan mobil UI prototipi.

## Ishga tushirish

```sh
npm install
npm start
npm run web
```

PowerShell npm.ps1 ni bloklasa `npm.cmd` ishlating.

Metro serverini bir marta `npm start` bilan ochib, ishlash davomida ochiq qoldiring.
Kod saqlanganda Fast Refresh yangilaydi; qayta yuklash uchun terminalda `r` bosing.
Oddiy ishga tushirishda `--clear` ishlatmang. Transform keshi `.expo/metro-cache`
ichida saqlanadi. Yangi serverda 0–100% ko‘rsatkichi chiqishi normal: Metro modul
grafini yig‘adi, o‘zgarmagan fayllar uchun keshdan foydalanadi. Birinchi start yoki
Expo/Babel konfiguratsiyasi o‘zgargandan keyin to‘liq yig‘ish talab qilinishi mumkin.

Dori eslatmalari lokal notification API orqali ishlaydi. Ayrim Android Expo Go
buildlarida SDK 57 kanal provideri mavjud emas: bunday muhitda native eslatmalar
o‘chiriladi va Sozlamalarda bu cheklov ko‘rsatiladi. Provider mavjud bo‘lgan
development yoki production buildda eslatmalar yoqiladi.
SDK 57 uchun lokal API importlari `src/data/local-notifications.ts` ichida ajratilgan;
Expo yangilanganda ushbu ichki import yo‘llarini qayta tekshiring. Remote push uchun
development build kerak. Telefonda notification ruxsatini yoqish kerak.

Notification regressiya testlari: `node --test scripts/notifications.test.mjs`.

### Android telefon bildirishnomasini sinash

Expo Go kanal provideri mavjud bo‘lmasa, `eas.json` dagi `preview` profili bilan
alohida APK yig‘ing (Expo hisobi kerak):

```sh
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

Birinchi buildda EAS loyihani ulash, Android package nomi va signing key yaratish
haqida so‘raydi. Tayyor APKni telefonga o‘rnating, Aptekachini oching va notification
ruxsatini bering. Sozlamalardagi “Sinov bildirishnomasi” telefonning bildirishnomalar
paneliga lokal xabar yuboradi. Sinov ilova ichidagi namuna bilan almashtirilmaydi.
Bu APK mustaqil ishlaydi, unga Metro yoki Expo Go kerak emas. Kod o‘zgarsa APKni
qayta yig‘ish kerak. Bulutdagi build bu buyruq ishga tushirilmaguncha boshlanmaydi.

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

## Backend ulanishi

Mobil ilova `C:\WorkDisk\secret\aptekachi_v0\apps\core-service` dagi Core Service bilan ishlaydi. Axios client `src/api/client.ts` ichida joylashgan: har bir so�rovga access JWT avtomatik qo�shiladi, `401` javobida refresh token rotatsiyasi bajariladi va muvaffaqiyatli refreshdan keyin asl so�rov qayta yuboriladi.

Backendni ishga tushiring:

```sh
cd C:\WorkDisk\secret\aptekachi_v0\apps\core-service
npm install
npm run dev
```

Android emulator uchun default API manzil `http://10.0.2.2:3001/api/v1`. Haqiqiy Android telefonda `.env` faylida `EXPO_PUBLIC_API_URL` ni kompyuterning LAN IP manziliga o�rnating, masalan `http://192.168.1.10:3001/api/v1`. Login va ro�yxatdan o�tishda backend talabi bo�yicha `+998XXXXXXXXX` telefon formati ishlatiladi. `Namuna rejimida ko�rish` oqimi o�zgarmaydi.
