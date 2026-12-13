import { Lock, Skull } from 'lucide-react-native';
import { View } from 'react-native';

import type { DungeonDef } from '@/game/catalog';
import { colors, RANK_COLORS } from '@/theme/tokens';
import { SysText, SystemPressable } from './ui';

export function DungeonCard({
  dungeon,
  locked,
  clears,
  onPress,
}: {
  dungeon: DungeonDef;
  locked: boolean;
  clears: number;
  onPress: () => void;
}) {
  const accent = RANK_COLORS[dungeon.rank];
  return (
    <SystemPressable
      onPress={onPress}
      disabled={locked}
      haptic="light"
      accessibilityLabel={`${dungeon.name}, ${dungeon.rank}-Rank${locked ? ', locked' : ''}`}
      style={{
        flexDirection: 'row',
        gap: 14,
        padding: 14,
        backgroundColor: colors.panel,
        borderWidth: 1,
        borderColor: accent + '55',
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderWidth: 1,
          borderColor: accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <SysText variant="num" color={accent} style={{ fontSize: 26 }}>
          {dungeon.rank}
        </SysText>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {dungeon.boss ? <Skull size={14} color={colors.blood} /> : null}
          <SysText style={{ fontSize: 18 }} numberOfLines={1}>
            {dungeon.name}
          </SysText>
        </View>
        <SysText color={colors.muted} numberOfLines={1}>
          {dungeon.focus} · {dungeon.minutes} min
        </SysText>
        <SysText variant="label" style={{ marginTop: 4 }}>
          +{dungeon.reward.xp} XP · +{dungeon.reward.statPoints} SP · {dungeon.reward.gold}G
          {clears > 0 ? ` · Cleared ×${clears}` : ''}
        </SysText>
      </View>
      {locked ? <Lock size={16} color={colors.muted} /> : null}
    </SystemPressable>
  );
}
