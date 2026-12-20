// O'zbekiston telefon raqami. Maydonda "+998" doimiy prefiks bo'lib turadi,
// foydalanuvchi faqat 9 xonali qismini yozadi ("90 123 45 67").
// Yuborishda "+998901234567" ko'rinishiga normallashtiriladi.

export const UZ_PHONE_PREFIX = '+998';
export const UZ_PHONE_PLACEHOLDER = '90 123 45 67';

function localDigits(value: string) {
  const digits = value.replace(/\D/g, '');
  // To'liq raqam (998XXXXXXXXX) joylashtirilsa, prefiksni olib tashlaymiz.
  return (digits.length > 9 && digits.startsWith('998') ? digits.slice(3) : digits).slice(0, 9);
}

export function formatUzPhone(value: string) {
  const local = localDigits(value);
  return [local.slice(0, 2), local.slice(2, 5), local.slice(5, 7), local.slice(7, 9)].filter(Boolean).join(' ');
}

export function normalizeUzPhone(value: string) {
  const local = localDigits(value);
  return local.length === 9 ? UZ_PHONE_PREFIX + local : null;
}
