import kaa from './kaa.json';
import ru from './ru.json';

// Matnlar kalit sifatida o'zbekcha yoziladi: `t('Sozlamalar')`. Tarjima topilmasa o'zbekchasi chiqadi.
// Tarjimalar ru.json / kaa.json da; to'liqligini scripts/i18n.test.mjs tekshiradi.
// `greeting` — til tanlash ekranida til nomi ostida o'sha tilning o'zida yoziladi (tarjima qilinmaydi).
export const LANGUAGES = [
  { id: 'uz', label: 'O‘zbekcha', greeting: 'Assalomu alaykum!' },
  { id: 'kaa', label: 'Qaraqalpaqsha', greeting: 'Assalawma áleykum!' },
  { id: 'ru', label: 'Русский', greeting: 'Здравствуйте!' },
] as const;

export type Language = (typeof LANGUAGES)[number]['id'];

const dictionaries: Record<Language, Record<string, string>> = { uz: {}, ru, kaa };

let current: Language = 'uz';
const listeners = new Set<() => void>();

export const getLanguage = () => current;

export function setLanguage(language: Language) {
  if (language === current) return;
  current = language;
  listeners.forEach(listener => listener());
}

export function subscribeLanguage(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** `{1}`, `{2}` o'rniga `values` tartib bilan qo'yiladi. */
export function t(text: string, ...values: (string | number)[]): string {
  const translated = dictionaries[current][text] ?? text;
  return values.length
    ? translated.replace(/\{(\d+)\}/g, (match, index) => String(values[Number(index) - 1] ?? match))
    : translated;
}
