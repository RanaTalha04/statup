import { View } from 'react-native';

import { DailyQuestCard } from '@/components/DailyQuestCard';
import { formatClock, Screen, useNow } from '@/components/Screen';
import { SysText, SystemPanel } from '@/components/ui';
import { rankForLevel } from '@/game/progression';
import { msUntilMidnight, QUESTS, questReward, questTargets } from '@/game/quests';
import { useGame } from '@/store/game';
import { colors } from '@/theme/tokens';

export default function QuestsScreen() {
  const level = useGame((s) => s.level);
  const completed = useGame((s) => s.quest.completed);
  const streak = useGame((s) => s.streak);
  const now = useNow(1000);
  const rank = rankForLevel(level);
  const targets = questTargets(rank);
  const reward = questReward(level);

  return (
    <Screen kicker="Daily Quest" title="Preparation to Become Strong">
      <SystemPanel
        title={completed ? 'Quest Complete' : 'Goals'}
        right={
          <SysText variant="num" color={completed ? colors.cyan : colors.gold} style={{ fontSize: 16 }}>
            {completed ? 'CLEARED' : formatClock(msUntilMidnight(new Date(now)))}
          </SysText>
        }
      >
        {QUESTS.map((q) => (
          <DailyQuestCard key={q.id} def={q} target={targets[q.id]} locked={completed} />
        ))}
        <View style={{ marginTop: 14, gap: 4 }}>
          <SysText variant="label">Reward</SysText>
          <SysText color={colors.muted}>
            +{reward.xp} XP · +{reward.statPoints} Stat Point · {reward.gold} Gold
          </SysText>
        </View>
      </SystemPanel>

      <SystemPanel accent={colors.blood} title="Caution">
        <SysText color={colors.muted}>
          Failing to complete the Daily Quest by midnight will send you to the Penalty Zone. Current
          streak: <SysText variant="num" style={{ fontSize: 16 }}>{streak}</SysText> days. Difficulty
          scales with Hunter Rank ({rank}).
        </SysText>
      </SystemPanel>
    </Screen>
  );
}
