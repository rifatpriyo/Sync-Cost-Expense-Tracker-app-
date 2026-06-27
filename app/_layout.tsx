import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AddTransactionSheet } from '@/components/finance/AddTransactionSheet';
import { initDatabase } from '@/db';
import { useFinanceStore, useSettingsStore } from '@/store';
import { ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Silence a noisy deprecation warning emitted by a dependency's use of RN's SafeAreaView.
LogBox.ignoreLogs(['SafeAreaView has been deprecated']);

function RootNavigator() {
  const theme = useTheme();
  const onboardingDone = useSettingsStore((s) => s.onboardingDone);
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'slide_from_right',
        }}
      >
        {/* Until onboarding is complete, only the onboarding screen is reachable. */}
        <Stack.Protected guard={!onboardingDone}>
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={onboardingDone}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  // useFonts also returns an error; if fonts fail we must still proceed (never hang on splash).
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });
  const [dbReady, setDbReady] = React.useState(false);

  // Single async init: SQLite (open + migrations + seed) then store hydration.
  // Runs once, off the first render, so the JS thread is never blocked on mount.
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await initDatabase();
        await useSettingsStore.getState().hydrate();
        await useFinanceStore.getState().bootstrap();
      } catch (e) {
        // A failed init must not leave a frozen splash — log and continue to render.
        console.error('Boot init failed', e);
      } finally {
        if (mounted) setDbReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const fontsReady = fontsLoaded || !!fontError;
  const ready = fontsReady && dbReady;

  // Hide the native splash only once fonts AND the database are ready.
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Keep the splash visible (return null) until everything is ready — gates interactive UI.
  if (!ready) return null;

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <RootNavigator />
            <AddTransactionSheet />
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
