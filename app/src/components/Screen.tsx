import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/tokens';
import { GridBackground, SysText } from './ui';

export function Screen({
  title,
  kicker,
  children,
  danger,
}: {
  title: string;
  kicker?: string;
  children: ReactNode;
  danger?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: danger ? colors.bloodVoid : colors.void }}>
      <GridBackground tint={danger ? 'rgba(255,23,68,0.08)' : colors.grid} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 32, paddingHorizontal: 16, gap: 16 }}
      >
        <View style={{ gap: 4 }}>
          {kicker ? (
            <SysText variant="system" color={danger ? colors.blood : colors.cyan}>
              {kicker}
            </SysText>
          ) : null}
          <SysText variant="display" style={{ fontSize: 24 }}>
            {title}
          </SysText>
        </View>
        {children}
      </ScrollView>
    </View>
  );
}

/** Re-renders every `ms` with the current time. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
