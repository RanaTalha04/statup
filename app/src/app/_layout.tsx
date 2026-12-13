import '../global.css';

import { Orbitron_500Medium, Orbitron_700Bold } from '@expo-google-fonts/orbitron';
import {
  Rajdhani_500Medium,
  Rajdhani_600SemiBold,
  Rajdhani_700Bold,
} from '@expo-google-fonts/rajdhani';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LevelUpOverlay } from '@/components/LevelUpOverlay';
import { useGameClock } from '@/lib/useGameClock';
import { useGame } from '@/store/game';
import { colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.void, card: colors.void, primary: colors.cyan },
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Orbitron_500Medium,
    Orbitron_700Bold,
    Rajdhani_500Medium,
    Rajdhani_600SemiBold,
    Rajdhani_700Bold,
  });
  const hydrated = useGame((s) => s.hydrated);
  const ready = fontsLoaded && hydrated;
  useGameClock();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.void }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.void }}>
      <ThemeProvider value={theme}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.void } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="penalty" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="dungeon/[id]" options={{ gestureEnabled: false }} />
        </Stack>
        <LevelUpOverlay />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
