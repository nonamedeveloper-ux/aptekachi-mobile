import { useLanguage } from '@/i18n/use-language';
import { t } from '@/i18n';
import { BrandedSplash } from '@/components/branded-splash';
import { palette } from '@/constants/design';
import { AppProvider, useAppState } from '@/state/app-state';
import { API_ENABLED } from '@/api/client';
import { onConsentRequired } from '@/api/consent-events';
import { getConsentStatus } from '@/api/legal';
import { DefaultTheme, Stack, ThemeProvider, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

void SplashScreen.preventAutoHideAsync().catch(() => {});
// SplashScreen.setOptions({
//   duration: 200,
//   fade: true,
// });
export default function RootLayout() {
  return (
    <KeyboardProvider>
      <AppProvider>
        <RootLayoutContent />
      </AppProvider>
    </KeyboardProvider>
  );
}

function RootLayoutContent() {
  const { hydrated, saveError, retrySave, sessionExpired, account, mode } = useAppState();
  const pathname = usePathname();
  const [animationDone, setAnimationDone] = useState(false);
  const finishSplash = useCallback(() => setAnimationDone(true), []);
  const showSplash = !animationDone || !hydrated;
  const insets = useSafeAreaInsets();
  const language = useLanguage();

  // Server sessiyani rad etdi: ilova holati allaqachon tozalangan, foydalanuvchi qayta kirishi kerak.
  useEffect(() => {
    if (hydrated && sessionExpired) router.replace({ pathname: '/login', params: { expired: '1' } });
  }, [hydrated, sessionExpired]);

  // Rozilik nazorati: haqiqiy akkauntda amaldagi hujjat versiyalariga rozilik yo'q bo'lsa (masalan, eski
  // foydalanuvchi yoki hujjat yangilangan) — rozilik ekrani. Huquqiy sahifalar va o'chirish ekrani ochiq qoladi.
  const realAccount = API_ENABLED && hydrated && mode === 'account' && !!account;
  useEffect(() => {
    if (!realAccount) return;
    let cancelled = false;
    getConsentStatus()
      .then(status => { if (!cancelled && status.requiresAction) router.replace('/consent'); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [realAccount, account]);
  useEffect(() => onConsentRequired(() => {
    if (!CONSENT_FREE_ROUTES.has(pathname)) router.replace('/consent');
  }), [pathname]);

  return (
    <ThemeProvider
      value={{
        ...DefaultTheme,

        colors: {
          ...DefaultTheme.colors,
          background: palette.background,
          primary: palette.primary,
        },
      }}>
      <StatusBar style={showSplash ? 'light' : 'dark'} />
      {/* Til almashganda ekranlar qayta chiziladi (React Compiler matnlarni keshlaydi). */}
      <Stack
        screenLayout={({ children }) => <View key={language} style={styles.screen}>{children}</View>}
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: palette.background,
          },
        }} />
      {!showSplash && saveError && (
        <View pointerEvents='box-none' style={[styles.saveErrorWrap, { bottom: insets.bottom + 12 }]}>
          <View style={styles.saveErrorCard}>
            <Text style={styles.saveErrorText}>{t('Ma’lumot saqlanmadi')}</Text>
            <Pressable accessibilityRole='button' onPress={retrySave} hitSlop={8}>
              <Text style={styles.saveErrorRetry}>{t('Qayta urinish')}</Text>
            </Pressable>
          </View>
        </View>
      )}
      {showSplash && <BrandedSplash onFinish={finishSplash} />}
    </ThemeProvider>
  );
}

const CONSENT_FREE_ROUTES = new Set(['/consent', '/legal', '/delete-account']);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  saveErrorWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 999,
  },
  saveErrorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#3A2020',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  saveErrorText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  saveErrorRetry: {
    color: '#FFB4AC',
    fontSize: 13,
    fontWeight: '700',
  },
});
