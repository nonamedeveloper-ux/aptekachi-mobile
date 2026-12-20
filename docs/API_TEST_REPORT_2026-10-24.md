# Aptekachi — API qayta test hisoboti (professional tester)

Sana: 2026-10-24
Qamrov: Core Service production (`https://core-service-production-88af.up.railway.app`) — auth (register/login/refresh/me/forgot/reset), RBAC, schedules, drugs, interactions, IDOR, routing va edge-case'lar.
Usul: Qora quti (black-box) HTTP testlari + manba kodini ko'rib chiqish. Faqat `+99890xxxxxxx` test raqamlari yaratildi.

## Yakuniy ball

**43 ta tekshiruvdan 43 tasi to'g'ri ishladi** (dastlabki 2 ta "FAIL" test skriptining o'zidagi noto'g'ri formatlangan telefon tufayli edi — backend to'g'ri `400` qaytargan). Backend xatti-harakati mustahkam.

Shu bilan birga, professional nuqtai nazardan **5 ta kamchilik** aniqlandi (biri yuqori darajali). Ularning hech biri funksional xato emas — himoya/validatsiya bo'shliqlari.

---

## ❗ Eng muhim ogohlantirish (release blocker emas, lekin bilib qo'yish shart)

**Mobil ilova hozir OFFLINE rejimda** — `.env`da `EXPO_PUBLIC_API_ENABLED=false`.
Ya'ni ilovadagi **login/register ekranlari bu backendga umuman murojaat qilmaydi**; ular `src/api/local-accounts.ts` orqali qurilmada (AsyncStorage + SHA-256) ishlaydi. Backend sog'lom va to'g'ri, lekin joriy build undan foydalanmaydi. Real serverga ulash uchun `EXPO_PUBLIC_API_ENABLED=true` qilish kerak.

---

## ✅ To'g'ri ishlayotgan (tasdiqlangan)

| Soha | Natija |
|---|---|
| Register validatsiya (telefon, parol≥8, ism, bo'sh body) | PASS |
| Takroriy telefon → 409 | PASS |
| `role` maydonini body'ga qo'shib ADMIN bo'lishga urinish → bloklangan (BEMOR qoldi) | PASS |
| Noto'g'ri JSON → 400 (500 emas) | PASS |
| Login: noto'g'ri parol / yo'q foydalanuvchi → bir xil generik `401` ("Telefon raqam yoki parol noto'g'ri") — **enumeration yo'q** | PASS |
| JWT guard: token yo'q / yaroqsiz / "Bearer " prefikssiz / imzo buzilgan → 401 | PASS |
| Refresh token **rotatsiyasi + o'g'irlik himoyasi** (eski token qayta ishlatilsa — barcha sessiyalar bekor qilinadi) | PASS (a'lo) |
| RBAC: BEMOR → admin/shifokor endpointlari → 403; token yo'q → 401 | PASS |
| **IDOR**: begona foydalanuvchi mening jadvalimni o'qiy/o'chira olmaydi → 404 | PASS |
| SQL/injection qatori `search`da → 200, parametrlangan (Prisma) — xavfsiz | PASS |
| `text/plain` Content-Type bilan JSON → body e'tiborsiz, 400 (strict) | PASS |
| Noma'lum endpoint / noto'g'ri method → 404 (osilib qolmaydi, 500 emas) | PASS |

---

## 🔧 Topilgan kamchiliklar

### 1. [YUQORI] Rate limiting / brute-force himoyasi yo'q
20 ta ketma-ket noto'g'ri login urinishi — hammasi `401`, birorta ham `429` emas.
`/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password` endpointlarida urinishlar soni cheklanmagan. Bu parolni va OTP kodini brute-force qilishga yo'l ochadi.
**Tavsiya:** `express-rate-limit` (yoki IP+telefon bo'yicha oyna) qo'shish — masalan login uchun 5–10 urinish/daqiqa, so'ng 429.

### 2. [O'RTA] Parol tiklash kodida urinish cheklovi yo'q
`reset-password` noto'g'ri kodda shunchaki `400` qaytaradi, lekin urinishlar hisoblagichi / lockout yo'q. Kod atigi 6 xonali (1 000 000 variant), TTL 10 daqiqa. №1 bilan birga — kod brute-force qilinishi mumkin.
**Tavsiya:** `PasswordResetToken`ga `attempts` maydoni, N (masalan 5) marta xato kiritilsa kodni bekor qilish + rate limit.

### 3. [PAST] `endDate < startDate` qabul qilinadi
`POST /schedules` tugash sanasi boshlanish sanasidan oldin bo'lsa ham `201` qaytardi. Bunday jadval mantiqan noto'g'ri (hech qachon doza generatsiya qilinmaydi).
**Tavsiya:** `createScheduleSchema`ga `.refine(d => !d.endDate || d.endDate >= d.startDate)` qo'shish.

### 4. [PAST] Parol maksimal uzunligi cheklanmagan (bcrypt 72-bayt kesilishi)
`bcryptjs` parolni 72 baytda kesadi. Register har qanday uzunlikni qabul qiladi, shuning uchun 72 baytdan uzun parolning faqat boshi tekshiriladi (72 baytlik bo'lak bilan ham login muvaffaqiyatli bo'ldi).
**Tavsiya:** register/reset schemasiga `.max(72)` (yoki pre-hash SHA-256) qo'shish.

### 5. [INFO] Parolni tiklash SMS'i hali stub
`forgot-password` kodni faqat server konsoliga yozadi (`[SMS STUB]`, Eskiz.uz TODO). Real foydalanuvchi kodni ololmaydi — bu oqim ishlab chiqarishga tayyor emas.

### [INFO] Login timing
Mavjud va yo'q foydalanuvchi o'rtasida javob vaqti farqi ~16ms (tarmoq shovqini ichida) — amalda enumeration uchun ishlatib bo'lmaydi. Istasa, yo'q foydalanuvchi uchun ham soxta `bcrypt.compare` ishlatib tenglashtirsa bo'ladi.

---

## Ustuvorlik
1. Rate limiting (№1) — eng muhim, ayniqsa auth endpointlarida.
2. OTP urinish cheklovi (№2).
3. Kichik validatsiya tuzatishlari (№3, №4).
4. SMS integratsiyasi (№5) — real release oldidan.
