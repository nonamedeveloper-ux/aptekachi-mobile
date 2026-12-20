import { useSyncExternalStore } from 'react';
import { getLanguage, setLanguage, subscribeLanguage, type Language } from '@/i18n';
import { saveLanguage } from '@/i18n/storage';

export const useLanguage = () => useSyncExternalStore(subscribeLanguage, getLanguage, getLanguage);

export function changeLanguage(language: Language) {
  setLanguage(language);
  void saveLanguage(language).catch(error => console.warn('Til saqlanmadi:', error));
}
