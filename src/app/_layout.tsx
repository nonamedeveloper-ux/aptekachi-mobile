import { BrandedSplash } from '@/components/branded-splash';
import { palette } from '@/constants/design';
import { AppProvider } from '@/state/app-state';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { KeyboardProvider } from 'react-native-keyboard-controller';

void SplashScreen.preventAutoHideAsync().catch(() => {});
// SplashScreen.setOptions({
//   duration: 200,
//   fade: true,
// });
export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const finishSplash = useCallback(() => setShowSplash(false), []);
  return (
    <KeyboardProvider>
      <AppProvider>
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
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: {
                backgroundColor: palette.background,
              },
            }} />
          {showSplash && <BrandedSplash onFinish={finishSplash} />}
        </ThemeProvider>
      </AppProvider>
    </KeyboardProvider>
  );
}
