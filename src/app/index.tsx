import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { hasSavedLanguage } from '@/i18n/storage';
import { useAppState } from '@/state/app-state';

export default function Index() {
  const {
    fromAuth,
  } = useLocalSearchParams<{
    fromAuth?: string;
  }>();
  const { hydrated, account, mode } = useAppState();
  const [languageChosen, setLanguageChosen] = useState<boolean | null>(null);
  useEffect(() => { void hasSavedLanguage().then(setLanguageChosen); }, []);

  // Hidratsiya (saqlangan sessiyani o'qish) tugamaguncha yo'naltirmaymiz — bu paytda
  // _layout'dagi branded splash ko'rinib turadi, shuning uchun bo'sh ekran ko'rinmaydi.
  if (!hydrated || languageChosen === null) return null;

  // Oldin tizimga kirgan foydalanuvchi ilovani qayta ochganda to'g'ridan-to'g'ri asosiy ekranga
  // tushadi — har safar welcome/login oqimini qaytadan o'tishi shart emas. `fromAuth` — kirish/
  // ro'yxatdan o'tishdan kelgan, `account` — saqlangan sessiya, `demo` — namuna rejimi.
  if (fromAuth || account || mode === 'demo') return <Redirect href='/home' />;

  // Birinchi marta ochilganda — avval til tanlanadi, keyin welcome
  if (!languageChosen) return <Redirect href='/language' />;

  return <Redirect href='/welcome' />;
}
