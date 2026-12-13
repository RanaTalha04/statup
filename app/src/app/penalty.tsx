import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { formatClock, Screen, useNow } from '@/components/Screen';
import { SysText, SystemButton, SystemPanel } from '@/components/ui';
import { penaltyRemaining } from '@/game/engine';
import { PENALTY_DURATION_MS } from '@/game/quests';
import { useGame } from '@/store/game';
import { colors } from '@/theme/tokens';

export default function PenaltyScreen() {
  const s = useGame();
  const now = useNow(250);
  const running = !!s.penalty.startedAt;
  const remaining = penaltyRemaining(s, now);
  const done = running && remaining === 0;

  useEffect(() => {
    if (!s.penalty.active) router.replace('/');
  }, [s.penalty.active]);

  useEffect(() => {
    if (done) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [done]);

  return (
    <Screen danger kicker="Warning" title="PENALTY QUEST">
      <SystemPanel accent={colors.blood} title="Survival">
        <View style={{ gap: 14 }}>
          <SysText>
            You failed to complete the Daily Quest. You have been moved to the Penalty Zone. Survive for 15
            minutes: alternate 1 minute of plank with 1 minute of high knees.
          </SysText>
          <SysText variant="num" color={colors.blood} style={{ fontSize: 64, lineHeight: 72, textAlign: 'center', letterSpacing: -1.5 }}>
            {formatClock(remaining)}
          </SysText>
          <ProgressBar
            value={PENALTY_DURATION_MS - remaining}
            max={PENALTY_DURATION_MS}
            color={colors.blood}
            track="rgba(255,23,68,0.12)"
          />
          {running ? (
            <SysText variant="system" color={colors.blood} style={{ textAlign: 'center' }}>
              {Math.floor((PENALTY_DURATION_MS - remaining) / 60_000) % 2 === 0 ? 'Plank' : 'High Knees'}
            </SysText>
          ) : null}
          {!running ? (
            <SystemButton tone="blood" label="Begin Survival" haptic="medium" onPress={s.startPenalty} />
          ) : done ? (
            <SystemButton tone="blood" label="Leave Penalty Zone" haptic="success" onPress={s.finishPenalty} />
          ) : null}
        </View>
      </SystemPanel>
      <SysText color={colors.muted}>Normal quests resume once the penalty is cleared.</SysText>
    </Screen>
  );
}
