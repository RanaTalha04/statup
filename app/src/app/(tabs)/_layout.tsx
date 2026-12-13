import { Redirect, Tabs } from 'expo-router';
import { Backpack, Castle, ScrollText, User } from 'lucide-react-native';

import { useGame } from '@/store/game';
import { colors, fonts } from '@/theme/tokens';

export default function TabLayout() {
  const onboarded = useGame((s) => s.onboarded);
  const penalty = useGame((s) => s.penalty.active);

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (penalty) return <Redirect href="/penalty" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarActiveTintColor: colors.cyan,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: 'rgba(5,8,17,0.96)',
          borderTopColor: colors.cyanDim,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: { fontFamily: fonts.displayMed, fontSize: 9, letterSpacing: 1.5 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'STATUS', tabBarIcon: ({ color }) => <User color={color} size={20} /> }} />
      <Tabs.Screen name="quests" options={{ title: 'QUESTS', tabBarIcon: ({ color }) => <ScrollText color={color} size={20} /> }} />
      <Tabs.Screen name="dungeons" options={{ title: 'DUNGEONS', tabBarIcon: ({ color }) => <Castle color={color} size={20} /> }} />
      <Tabs.Screen name="inventory" options={{ title: 'INVENTORY', tabBarIcon: ({ color }) => <Backpack color={color} size={20} /> }} />
    </Tabs>
  );
}
