# Scale funksiyalari — vaqtincha yashirilgan

Hozirgi versiyada quyidagi ekranlar foydalanuvchiga ko'rinmaydi. Ekrani va mantig'i kodda saqlangan — faqat `src/constants/features.ts` dagi tegishli flagni `true`ga qaytarish kifoya, keyin bu ro'yxatdan chiqariladi.

Yashirish sababi: bitta: **ekran bor, haqiqiy natija yo'q**. Prezentatsiyada va birinchi foydalanuvchilarga ishonchni yo'qotmaslik uchun ulanmagan funksiyalar olib qo'yilgan.

## 1. Retsept skaneri — `features.ocrScanner`

**Ekran:** `src/app/scanner.tsx` · bosh sahifadagi "Skaner" plitasi · `add-medicine.tsx`dagi "Retseptni skanerlash" tugmasi.

**Hozir nima:** kamera va galereyadan rasm olish ishlaydi, lekin `src/data/ocr.ts` da `OCR_ENDPOINT` bo'sh — hech qanday matn tanilmaydi, `OcrUnavailableError` qaytaradi.

**Qayta yoqish uchun:**
1. OCR API tanlash (Google Vision, Yandex OCR, yoki Uzbek Tesseract server).
2. `OCR_ENDPOINT` va `mapApiResponse` ni to'ldirish.
3. 20–30 ta haqiqiy retsept bilan sinov — noto'g'ri doza qo'shishdan saqlanish.
4. Flagni `true` qilish.

## 2. AI yordamchi — `features.aiChat`

**Ekran:** `src/app/(tabs)/chat.tsx` · pastki paneldagi "AI yordamchi" tugmasi (uning o'rniga hozir Dorixonalar).

**Hozir nima:** chat oynasi bor, lekin har xabarga bitta uzr tayyorlab yuboradi ("AI xizmati hozircha ulanmagan"). Haqiqiy javob yo'q.

**Qayta yoqish uchun:**
1. Backend endpoint (Claude yoki shunga o'xshash model) qo'shish.
2. Dori maslahati berishi mumkinmi — huquqiy savol. Shifokor maslahati o'rniga umumiy ma'lumotgina berishi mumkin, javobda "shifokorga murojaat qiling" eslatmasi bo'lishi shart.
3. Flagni `true` qilish.

## 3. O'zaro ta'sir tekshiruvi — `features.interactions`

**Ekran:** `src/app/interactions.tsx` · bosh sahifadagi "O'zaro ta'sir" plitasi.

**Hozir nima:** ekran ikki dorini tanlashga ruxsat beradi, keyin "Tekshiruv bajarilmadi — bazasi hali ulanmagan" deydi. Foydalanuvchi uchun bu tegmay ketganidan yomon.

**Qayta yoqish uchun:**
1. Ma'lumot bazasi topish: RxNorm + DrugBank yoki UMDAT (O'zbekiston). Litsenziya tekshirish shart.
2. Dori nomini INN (xalqaro nom)ga aylantiruvchi bosqich — bizda hozircha "Paratsetamol 500mg" ko'rinishida saqlanadi.
3. Flagni `true` qilish.

## 4. Oila a'zolari — `features.family`

**Ekran:** `src/app/family.tsx` · Profildagi "Oila a'zolarim" qatori.

**Hozir nima:** faqat namuna rejimida ko'rinardi, chunki haqiqiy rejimda ulanish yo'q edi. Hozir butunlay yashirilgan — orzu qilingan funksiya uchun bo'sh joy qoldirmasin.

**Qayta yoqish uchun:**
1. Backend: oila a'zosi hisobi, uning dori jadvali, g'amxo'rning "kuzatuvchi" roli.
2. Taklif yuborish/qabul qilish (SMS yoki ichki).
3. G'amxo'rga eslatma: "Onangiz ertalabki dozani belgilamadi" turidagi.
4. Flagni `true` qilish.

## Marshrut xatosiga qarshi

Yashirilgan ekran URL orqali kirilsa, uning fayli boshida `<Redirect href='/home' />` qaytariladi. Shuning uchun deep-link orqali kelsa ham bo'sh ekranga tushmaydi.

## Asosiy ekranga qo'yilgan funksiyalar

Bu funksiyalar haqiqatan ishlaydi va bosh sahifadagi "Xizmatlar" ro'yxatida turibdi:

- **Dorixonalar** — 2365 ta joy, "Hozir ochiq" va "Kecha-kunduz" filtrlari, xarita.
- **Kalendar** — rangli, oylik hisob bilan.
- **Qabul tarixi** — oxirgi 14 kun.
- **Salomatlik** — 7/30 kunlik bajarilish foizi.

Shu bilan "ekran bor, natija yo'q" muammosi qolmadi.
