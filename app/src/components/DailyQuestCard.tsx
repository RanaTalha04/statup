import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';

import { formatQuestValue, type QuestDef } from '@/game/quests';
import { useGame } from '@/store/game';
import { colors } from '@/theme/tokens';
import { ProgressBar } from './ProgressBar';
import { SysText, SystemButton } from './ui';

/** Run steps are 100m: +1 = 0.1km, +10 = 1km. */
export function DailyQuestCard({ def, target, locked }: { def: QuestDef; target: number; locked: boolean }) {
  const value = useGame((s) => s.quest.progress[def.id]);
  const logQuest = useGame((s) => s.logQuest);
  const done = value >= target;
  const unit = def.unit === 'km' ? 'km' : '';

  const log = (amount: number) => {
    const wasDone = useGame.getState().quest.progress[def.id] >= target;
    logQuest(def.id, amount);
    const nowDone = useGame.getState().quest.progress[def.id] >= target;
    // Same frame as the bar reaching full.
    if (!wasDone && nowDone) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View
      style={{
        gap: 10,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,229,255,0.12)',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {done ? <Check size={16} color={colors.cyan} /> : null}
          <SysText style={{ fontSize: 18 }} color={done ? colors.cyan : colors.ink}>
            {def.name}
          </SysText>
        </View>
        <SysText variant="num" color={done ? colors.cyan : colors.ink}>
          [{formatQuestValue(def.id, value)}/{formatQuestValue(def.id, target)}
          {unit}]
        </SysText>
      </View>
      <ProgressBar value={value} max={target} />
      {!done && !locked ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <SystemButton small label={def.unit === 'km' ? '+0.1' : '+1'} repeat onPress={() => log(1)} style={{ flex: 1 }} />
          <SystemButton small label={def.unit === 'km' ? '+1.0' : '+10'} onPress={() => log(10)} style={{ flex: 1 }} />
          <SystemButton
            small
            tone="solid"
            haptic="none"
            label="Complete"
            onPress={() => log(target)}
            style={{ flex: 1.4 }}
          />
        </View>
      ) : null}
    </View>
  );
}
