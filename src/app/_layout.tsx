import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider } from '@/lib/store';
import { setAppearance, useTheme } from '@/lib/theme';
import { kv } from '@/lib/kv';
import { APPEARANCE_KEY } from '@/lib/settings';
import '@/lib/barcodeSetup';
import { DbErrorGate } from '@/components/db-error-gate';
import { AiBubble } from '@/components/ai-bubble';
import { VoiceLayer } from '@/components/voice-mode';
import { useNotificationLinks } from '@/lib/notificationLinks';
import { PublikGate } from '@/publik/PublikGate';

export default function RootLayout() {
  const t = useTheme();
  const isDark = t.isDark;
  useNotificationLinks();
  // The saved light/dark choice, applied before anything else draws.
  useEffect(() => {
    kv.get(APPEARANCE_KEY).then((v) => {
      if (v === 'dark' || v === 'light') setAppearance(v);
    });
  }, []);
  const base = isDark ? DarkTheme : DefaultTheme;
  // Navigation chrome (modal headers, screen fill) in the glass palette.
  const navTheme = {
    ...base,
    colors: { ...base.colors, background: t.bg, card: t.surface, border: t.border, primary: t.accent, text: t.text },
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={navTheme}>
        <AppProvider>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <DbErrorGate>
            {/* Sign in with publik before any screen (Android; the web build passes straight through). */}
            <PublikGate>
              <Stack screenOptions={{ headerShown: false, headerShadowVisible: false, headerTitleStyle: { fontWeight: '700' } }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
                <Stack.Screen
                  name="review"
                  options={{ presentation: 'modal', headerShown: true, title: 'Review scan' }}
                />
                <Stack.Screen
                  name="settings"
                  options={{ presentation: 'modal', headerShown: true, title: 'Settings' }}
                />
                <Stack.Screen
                  name="builder"
                  options={{ presentation: 'modal', headerShown: true, title: 'Build' }}
                />
                <Stack.Screen
                  name="goal"
                  options={{ presentation: 'modal', headerShown: true, title: 'Weight goal' }}
                />
                <Stack.Screen
                  name="log-exercise"
                  options={{ presentation: 'modal', headerShown: true, title: 'Log sets' }}
                />
                <Stack.Screen
                  name="exercise-photo"
                  options={{ presentation: 'modal', headerShown: true, title: 'Machine photo' }}
                />
                <Stack.Screen
                  name="lean-bulk"
                  options={{ presentation: 'modal', headerShown: true, title: 'Lean bulk' }}
                />
                <Stack.Screen
                  name="nutrients"
                  options={{ presentation: 'modal', headerShown: true, title: 'Nutrient report' }}
                />
                <Stack.Screen
                  name="coach"
                  options={{ presentation: 'modal', headerShown: true, title: 'Coach' }}
                />
                <Stack.Screen
                  name="fasting"
                  options={{ presentation: 'modal', headerShown: true, title: 'Fasting' }}
                />
                <Stack.Screen
                  name="trackers"
                  options={{ presentation: 'modal', headerShown: true, title: 'Health trackers' }}
                />
                <Stack.Screen
                  name="tracker"
                  options={{ presentation: 'modal', headerShown: true, title: 'Tracker' }}
                />
                <Stack.Screen
                  name="photos"
                  options={{ presentation: 'modal', headerShown: true, title: 'Progress photos' }}
                />
                <Stack.Screen
                  name="planner"
                  options={{ presentation: 'modal', headerShown: true, title: 'Meal planner' }}
                />
                <Stack.Screen
                  name="session"
                  options={{ presentation: 'modal', headerShown: true, title: 'Workout' }}
                />
                <Stack.Screen
                  name="ranks"
                  options={{ presentation: 'modal', headerShown: true, title: 'Ranks & badges' }}
                />
                <Stack.Screen
                  name="export"
                  options={{ presentation: 'modal', headerShown: true, title: 'Export & PDF reports' }}
                />
                <Stack.Screen
                  name="glp1"
                  options={{ presentation: 'modal', headerShown: true, title: 'GLP-1' }}
                />
                <Stack.Screen
                  name="glucose"
                  options={{ presentation: 'modal', headerShown: true, title: 'Blood sugar' }}
                />
                <Stack.Screen
                  name="reminders"
                  options={{ presentation: 'modal', headerShown: true, title: 'Reminders' }}
                />
                <Stack.Screen
                  name="report"
                  options={{ presentation: 'modal', headerShown: true, title: 'Reports' }}
                />
                <Stack.Screen
                  name="targets"
                  options={{ presentation: 'modal', headerShown: true, title: 'Targets' }}
                />
                <Stack.Screen name="capture" options={{ presentation: 'fullScreenModal', headerShown: false }} />
                <Stack.Screen
                  name="prs"
                  options={{ presentation: 'modal', headerShown: true, title: 'Personal records' }}
                />
                <Stack.Screen
                  name="supplements"
                  options={{ presentation: 'modal', headerShown: true, title: 'Supplements' }}
                />
                <Stack.Screen name="keys" options={{ presentation: 'fullScreenModal', headerShown: false }} />
                <Stack.Screen
                  name="week"
                  options={{ presentation: 'modal', headerShown: true, title: 'Week in review' }}
                />
                <Stack.Screen
                  name="routines"
                  options={{ presentation: 'modal', headerShown: true, title: 'Routines' }}
                />
                <Stack.Screen
                  name="routine-builder"
                  options={{ presentation: 'modal', headerShown: true, title: 'Build routine' }}
                />
              </Stack>
              {/* The AI assistant floats over every screen (hidden where it would be in the way). */}
              <AiBubble />
              {/* Talk to MacroSnap: the voice sheet and hands-free bar, beside the Stack so a route change never resets it. */}
              <VoiceLayer />
            </PublikGate>
          </DbErrorGate>
        </AppProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
