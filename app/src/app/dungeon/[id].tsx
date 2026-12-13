import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { formatClock, Screen, useNow } from '@/components/Screen';
import { SysText, SystemButton, SystemPanel } from '@/components/ui';
import { DUNGEONS, ITEMS, SHADOWS } from '@/game/catalog';
import type { ClearResult } from '@/game/engine';
import { useGame } from '@/store/game';
import { colors } from '@/theme/tokens';

type Phase = { kind: 'brief' } | { kind: 'work'; i: number; endsAt?: number } | { kind: 'rest'; i: number; endsAt: number } | { kind: 'done'; result: ClearResult };

export default function DungeonRun() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dungeon = DUNGEONS.find((d) => d.id === id);
  const clear = useGame((s) => s.clearDungeon);
  const [phase, setPhase] = useState<Phase>({ kind: 'brief' });
  const now = useNow(250);

  const step = phase.kind === 'work' || phase.kind === 'rest' ? dungeon?.steps[phase.i] : undefined;
  const remaining = phase.kind === 'rest' || (phase.kind === 'work' && phase.endsAt) ? Math.max(0, (phase.endsAt ?? 0) - now) : 0;

  const startWork = (i: number) => {
    const s = dungeon!.steps[i];
    setPhase({ kind: 'work', i, endsAt: s.seconds ? Date.now() + s.seconds * 1000 : undefined });
  };

  const completeStep = () => {
    if (phase.kind !== 'work' || !dungeon) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = phase.i + 1;
    if (next >= dungeon.steps.length) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPhase({ kind: 'done', result: clear(dungeon.id) });
    } else {
      setPhase({ kind: 'rest', i: next, endsAt: Date.now() + dungeon.steps[phase.i].rest * 1000 });
    }
  };

  // Timers auto-advance when they run out.
  const endsAt = phase.kind === 'rest' || phase.kind === 'work' ? phase.endsAt : undefined;
  useEffect(() => {
    if (!endsAt) return;
    const t = setTimeout(() => (phase.kind === 'rest' ? startWork(phase.i) : completeStep()), Math.max(0, endsAt - Date.now()));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt]);

  if (!dungeon) {
    return (
      <Screen title="Gate not found">
        <SystemButton label="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const total = dungeon.steps.length;
  const index = phase.kind === 'work' || phase.kind === 'rest' ? phase.i : phase.kind === 'done' ? total : 0;

  return (
    <Screen kicker={`${dungeon.rank}-Rank ${dungeon.boss ? 'Boss Raid' : 'Dungeon'}`} title={dungeon.name}>
      {phase.kind !== 'brief' && phase.kind !== 'done' ? (
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <SysText variant="label">Progress</SysText>
            <SysText variant="num" style={{ fontSize: 14 }} color={colors.muted}>
              {index}/{total}
            </SysText>
          </View>
          <ProgressBar value={index} max={total} />
        </View>
      ) : null}

      {phase.kind === 'brief' ? (
        <SystemPanel title="Gate Information">
          <View style={{ gap: 12 }}>
            <SysText color={colors.muted}>
              {dungeon.focus} · {total} encounters · about {dungeon.minutes} minutes.
            </SysText>
            <SysText>
              Rewards: +{dungeon.reward.xp} XP · +{dungeon.reward.statPoints} Stat Points · {dungeon.reward.gold} Gold
            </SysText>
            {dungeon.shadow ? (
              <SysText color={colors.azure}>A shadow lingers here. Clear the raid to extract it.</SysText>
            ) : null}
            <SystemButton tone="solid" label="Enter Gate" haptic="medium" onPress={() => startWork(0)} />
            <SystemButton label="Retreat" haptic="none" onPress={() => router.back()} />
          </View>
        </SystemPanel>
      ) : null}

      {phase.kind === 'work' && step ? (
        <SystemPanel title="Encounter">
          <View style={{ gap: 16, alignItems: 'center' }}>
            <SysText variant="display" style={{ textAlign: 'center' }}>
              {step.name}
            </SysText>
            <SysText variant="num" color={colors.cyan} style={{ fontSize: 64, lineHeight: 72, letterSpacing: -1.5 }}>
              {step.seconds ? formatClock(remaining) : `×${step.reps}`}
            </SysText>
            <SystemButton
              tone="solid"
              haptic="none"
              label={step.seconds ? 'Skip' : 'Done'}
              onPress={completeStep}
              style={{ alignSelf: 'stretch' }}
            />
          </View>
        </SystemPanel>
      ) : null}

      {phase.kind === 'rest' && step ? (
        <SystemPanel title="Rest" accent={colors.azure}>
          <View style={{ gap: 16, alignItems: 'center' }}>
            <SysText variant="num" color={colors.azure} style={{ fontSize: 64, lineHeight: 72, letterSpacing: -1.5 }}>
              {formatClock(remaining)}
            </SysText>
            <SysText color={colors.muted}>Next: {step.name}</SysText>
            <SystemButton label="Skip Rest" onPress={() => startWork(phase.i)} style={{ alignSelf: 'stretch' }} />
          </View>
        </SystemPanel>
      ) : null}

      {phase.kind === 'done' ? (
        <SystemPanel title="Dungeon Cleared">
          <View style={{ gap: 10 }}>
            <SysText>+{dungeon.reward.xp} XP · +{dungeon.reward.statPoints} Stat Points · +{dungeon.reward.gold} Gold</SysText>
            <SysText variant="label">Item Drops</SysText>
            {phase.result.drops.length === 0 ? (
              <SysText color={colors.muted}>None.</SysText>
            ) : (
              phase.result.drops.map((d, i) => (
                <SysText key={`${d}-${i}`} color={colors.cyan}>
                  ◆ {ITEMS[d]?.name}
                </SysText>
              ))
            )}
            {phase.result.shadow ? (
              <View style={{ marginTop: 8, gap: 4 }}>
                <SysText variant="system" color={colors.azure}>
                  Arise.
                </SysText>
                <SysText>
                  {SHADOWS[phase.result.shadow].name} has joined your Shadow Army.
                </SysText>
              </View>
            ) : null}
            <SystemButton tone="solid" label="Exit Gate" onPress={() => router.back()} style={{ marginTop: 8 }} />
          </View>
        </SystemPanel>
      ) : null}
    </Screen>
  );
}
