# Aptekachi — dizayn auditi

Asl audit: 2026-09-10. O‘chgan hisobot tiklandi: 2026-09-12.

## Manbalar

- Figma: https://www.figma.com/design/ma83lsHBo6fZAES8gtlOFC/Empty-room1?node-id=0-1
- Foydalanuvchi bergan `Empty room1 (1).pdf`, 16 607 994 bayt.
- Figma MCP Starter limitiga uchragan. PDF’ning barcha 4 sahifasi render qilinib, matnlari olingan.
- Expo hujjatlari: https://docs.expo.dev/versions/v57.0.0/.

## PDF tarkibi

| Sahifa | O‘lcham (pt) | Mazmun |
| --- | --- | --- |
| 1 | 390 × 162 | Qidiruv maydoni variantlari |
| 2 | 3938 × 2896 | Rang, tipografika, button/chip, kalendar, timeline, statistika, toast, tavsiyalar va illustratsiyalar |
| 3 | 9794.47 × 1880.78 | Asosiy mahsulot ekranlari va login xato holati |
| 4 | 3110 × 1091.68 | Mobile App Redesign: foundation, welcome, login, profil, home, scanner, dori tafsiloti |

[Asosiy ekranlar](docs/design/screens-overview.png) · [Redesign](docs/design/redesign-overview.png).

## Ekranlar va ketma-ketlik

| Ekran | Route |
| --- | --- |
| Boshlang‘ich yo‘naltirish | / |
| Welcome — saqlangan yangi ikki bosqich | /welcome → /welcome_2 |
| Login va validatsiya | /login |
| Register — foydalanuvchining dizayni saqlandi | /register |
| Profil formasi | /profile-setup |
| Bosh sahifa | /home |
| Dori katalogi, qidiruv va filtr | /medicines |
| Kalendar va kunlik jadval | /calendar |
| Bildirishnomalar va toast | /notifications |
| Profil | /profile |
| QR va retsept skaner ko‘rinishi | /scanner |
| Dori tafsiloti | /medicine/[id] |
| AI chat | /chat; /explore alias |
| O‘zaro ta’sir tekshiruvi | /interactions |
| Qabul tarixi | /history |
| Dorixonalar xaritasi/qidiruvi | /pharmacies |
| Oila profillari | /family |
| Statistika | /health |
| Qo‘shimcha bog‘langan sahifalar | /add-medicine, /forgot-password, /settings, /help |

Oqim: welcome → welcome_2 → login/register → profil yoki home.
Asosiy tablar: Bosh sahifa / Dorilar / Kalendar / Bildirishlar / Profil.

## Dizayn qarorlari

- PDF’dagi tablar uch xil edi. Redesign’dagi yagona besh tab qabul qilindi; AI va skaner home xizmatlaridan ochiladi.
- Redesign faqat olti ekranni ko‘rsatadi; uning umumiy uslubi qolgan asosiy ekranlarga qo‘llangan.
- Profil “1/4” deb yozilgan, ammo qolgan uchta freym yo‘q. Ular taxminan yaratilmagan.
- Statik 88%, 72/63/9, 7 kun streak o‘rnida joriy namuna holatidan hisoblangan ko‘rsatkichlar qo‘llanadi.
- PDF’dagi noto‘g‘ri AI/tibbiy namunalar ko‘chirilmagan. Ulanmagan xizmat uchun xayoliy javob yoki xavfsizlik xulosasi chiqarilmaydi.
- PDF’dagi xarita va skaner rasmlari namuna sifatida belgilanadi.
- Asl raster assetlar lokal PNG; aniq Figma fonti, constraint va prototype bog‘lanishlari olinmagan. Pixel-perfect moslik tasdiqlanmagan.
- 2026-09-12 tiklashda welcome, welcome_2, register, auth, yangi toast va tabdagi StyleSheet.flatten tuzatishi saqlandi.

## Dizayn tokenlari

Primary #347FE7, cyan #19C9E8, warning #F2A71E, ink #263248, success #2FBF61, mint #BAECD3, danger #EE423E, muted #747D87.
Yordamchi ranglar: background #EAF0F7, card #F7FAFD, border #DAE3EE.

Umumiy komponentlar `src/components/design-system.tsx`, dori kartasi `medicine-card.tsx`, navigatsiya `product-tabs.tsx`, ma’lumotlar `src/state/app-state.tsx` ichida.

## Mahsulot chegaralari

UI prototipi: seansdagi profil/dorilar/oila/xabarlar doimiy saqlanmaydi.
Haqiqiy auth/OAuth, kamera/QR/OCR, AI, dori bazasi, GPS/dorixona API’si va OS bildirishnomalari ulanmagan.
Tarixiy statistika va oilaning alohida dori jadvalini boshqarish tugallanmagan.

Yakuniy tekshiruvlar va tiklash tafsilotlari [PROJECT_ANALYSIS.md](PROJECT_ANALYSIS.md) da.
