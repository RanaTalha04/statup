import { router } from 'expo-router';

import { DungeonCard } from '@/components/DungeonCard';
import { Screen } from '@/components/Screen';
import { SysText } from '@/components/ui';
import { DUNGEONS } from '@/game/catalog';
import { rankForLevel } from '@/game/progression';
import type { Rank } from '@/game/types';
import { useGame } from '@/store/game';
import { colors } from '@/theme/tokens';

const ORDER: Rank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

export default function DungeonsScreen() {
  const level = useGame((s) => s.level);
  const cleared = useGame((s) => s.cleared);
  const playerRank = ORDER.indexOf(rankForLevel(level));

  return (
    <Screen kicker="Gate Detected" title="Instant Dungeons">
      <SysText color={colors.muted}>
        Gates up to one rank above your own may be entered. Clear them for XP, Stat Points, Gold and item
        drops. Boss Raids extract Shadows.
      </SysText>
      {DUNGEONS.map((d) => (
        <DungeonCard
          key={d.id}
          dungeon={d}
          clears={cleared[d.id] ?? 0}
          locked={ORDER.indexOf(d.rank) > playerRank + 1}
          onPress={() => router.push({ pathname: '/dungeon/[id]', params: { id: d.id } })}
        />
      ))}
    </Screen>
  );
}
