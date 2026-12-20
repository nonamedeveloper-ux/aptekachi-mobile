// Markaziy feature-flag ro'yxati. Tashqi xizmat (OCR, AI, dori bazasi) ulanmaguncha
// ekrani tayyor, lekin haqiqiy ma'lumot yo'q funksiyalarni yashirib turish uchun.
//
// Flag `false` bo'lsa:
//   - uyga/profilga olib chiqilgan tugma ko'rsatilmaydi,
//   - ekran marshruti bosh sahifaga qaytaradi (<HiddenRoute />),
//   - yonma-yon xizmatlar (masalan "Retseptni skanerlash" tugmasi) ham yashiriladi.
//
// Haqiqiy backend ulangach, shu yerda `true` qiling — boshqa joyda hech narsa o'zgarmaydi.
//
// Qayta ulash talablari uchun: docs/scale-features.md

export const features = {
  /** Retsept OCR skaneri — xizmat ulanmagan. docs/scale-features.md */
  ocrScanner: false,
  /** AI chat — xizmat ulanmagan. */
  aiChat: false,
  /** Dorilar o'zaro ta'sir tekshiruvi — ma'lumot bazasi yo'q. */
  interactions: false,
  /** Oila a'zolari — faqat namuna ma'lumot bilan ishlaydi, haqiqiy rejimda yo'q. */
  family: false,
} as const;

export type FeatureName = keyof typeof features;
