import { palette } from '@/constants/design';
import { AppProvider } from '@/state/app-state';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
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
        <StatusBar style='dark' />
        <Stack
          screenOptions={{
            headerShown: false,

            contentStyle: {
              backgroundColor: palette.background,
            },
          }} />
      </ThemeProvider>
    </AppProvider>
  );
}
