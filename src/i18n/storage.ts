import AsyncStorage from '@react-native-async-storage/async-storage';
import { LANGUAGES, type Language } from '@/i18n';

// Til telefonga tegishli, akkauntga emas: chiqib qayta kirganda ham saqlanib qoladi.
const KEY = 'aptekachi.language.v1';

export async function loadLanguage(): Promise<Language> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    return LANGUAGES.find(item => item.id === saved)?.id ?? 'uz';
  } catch {
    return 'uz';
  }
}

export async function saveLanguage(language: Language): Promise<void> {
  await AsyncStorage.setItem(KEY, language);
}

/** Foydalanuvchi tilni o'zi tanlaganmi (birinchi ishga tushirishda til tanlash ekranini ko'rsatish uchun) */
export async function hasSavedLanguage(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(KEY)) !== null;
  } catch {
    return true; // o'qib bo'lmasa — ekranni majburlamaymiz
  }
}
