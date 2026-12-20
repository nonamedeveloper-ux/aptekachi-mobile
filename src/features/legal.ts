import { getLanguage, type Language } from '@/i18n';
import { Linking } from 'react-native';

// Huquqiy hujjatlar ochiq saytda turadi (Google Play ham shu URL'larni talab qiladi). Ilova ularni
// tashqi brauzerda ochadi — ilova yopilmaydi, shuning uchun ro'yxatdan o'tish formasi holati saqlanadi.
export const LEGAL_SITE = (process.env.EXPO_PUBLIC_LEGAL_SITE_URL ?? 'https://myaptekachi.uz').replace(/\/+$/, '');

// Serverdagi (core-service/src/config/legal.config.ts) va saytdagi versiyalar bilan bir xil bo'lishi shart.
export const LEGAL_VERSIONS = { terms: '1.0', privacy: '1.0', healthData: '1.0' } as const;

export type LegalPage = 'privacy' | 'terms' | 'delete-account';

/** Standart til (uz) prefikssiz, boshqalari `/ru/...`, `/kaa/...` — sayt tuzilmasi bilan bir xil */
export function legalUrl(page: LegalPage, language: Language = getLanguage()) {
  return `${LEGAL_SITE}${language === 'uz' ? '' : `/${language}`}/${page}/`;
}

export function openLegal(page: LegalPage) {
  return Linking.openURL(legalUrl(page)).catch(() => undefined);
}
