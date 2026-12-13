import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { jobForLevel, rankForLevel, SHADOW_MONARCH_LEVEL, STAT_POINTS_PER_LEVEL } from '@/game/progression';
import { useGame } from '@/store/game';
import { colors, motion } from '@/theme/tokens';
import { SysText, SystemPanel } from './ui';

/**
 * Timeline: scrim + panel together at 0 (panel is the lead and carries its
 * frame); level number overlaps at 90ms; reward line fades at 160ms; scan
 * line sweeps once. Tap anywhere dismisses immediately.
 */
export function LevelUpOverlay() {
  const pending = useGame((s) => s.pendingLevelUp);
  const dismiss = useGame((s) => s.dismissLevelUp);
  if (!pending) return null;
  return <Overlay key={`${pending.from}-${pending.to}`} from={pending.from} to={pending.to} onDismiss={dismiss} />;
}

function Overlay({ from, to, onDismiss }: { from: number; to: number; onDismiss: () => void }) {
  const reduced = useReducedMotion();
  const scrim = useSharedValue(0);
  const panel = useSharedValue(0);
  const num = useSharedValue(0);
  const reward = useSharedValue(0);
  const scan = useSharedValue(0);

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const t = { easing: motion.easeOut, reduceMotion: ReduceMotion.Never };
    scrim.set(withTiming(1, { duration: 200, ...t }));
    if (reduced) {
      panel.set(withTiming(1, { duration: 200, ...t }));
      num.set(withTiming(1, { duration: 200, ...t }));
      reward.set(withTiming(1, { duration: 200, ...t }));
      return;
    }
    panel.set(withSpring(1, { duration: 400, dampingRatio: 1 }));
    num.set(withDelay(90, withTiming(1, { duration: 350, ...t })));
    reward.set(withDelay(160, withTiming(1, { duration: 300, ...t })));
    scan.set(withTiming(1, { duration: 700, easing: motion.easeInOut }));
  }, [reduced, scrim, panel, num, reward, scan]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }));
  const panelStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, panel.get() * 1.5),
    transform: [{ scale: reduced ? 1 : 0.95 + 0.05 * panel.get() }],
  }));
  const numStyle = useAnimatedStyle(() => ({
    opacity: num.get(),
    transform: [{ translateY: reduced ? 0 : 8 * (1 - num.get()) }],
  }));
  const rewardStyle = useAnimatedStyle(() => ({ opacity: reward.get() }));
  const scanStyle = useAnimatedStyle(() => ({
    opacity: scan.get() < 1 ? 0.8 : 0,
    transform: [{ translateY: scan.get() * 220 }],
  }));

  const gained = to - from;
  const unlockedMonarch = from < SHADOW_MONARCH_LEVEL && to >= SHADOW_MONARCH_LEVEL;
  const rankUp = rankForLevel(from) !== rankForLevel(to);

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel="Dismiss level up">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(2,4,10,0.82)' }, scrimStyle]} />
      <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', padding: 24 }]} pointerEvents="none">
        <Animated.View style={panelStyle}>
          <SystemPanel title="Notification" style={{ overflow: 'hidden', alignItems: 'center', paddingVertical: 28 }}>
            <Animated.View
              style={[
                { position: 'absolute', left: 0, right: 0, top: 0, height: 2, backgroundColor: colors.cyan },
                scanStyle,
              ]}
            />
            <SysText variant="system">Level Up!</SysText>
            <Animated.View style={[{ alignItems: 'center', marginVertical: 8 }, numStyle]}>
              <SysText variant="num" style={{ fontSize: 72, lineHeight: 80, letterSpacing: -2 }} color={colors.cyan}>
                {to}
              </SysText>
            </Animated.View>
            <Animated.View style={[{ alignItems: 'center', gap: 4 }, rewardStyle]}>
              <SysText variant="system" color={colors.gold}>
                +{gained * STAT_POINTS_PER_LEVEL} Stat Points
              </SysText>
              {rankUp ? <SysText color={colors.muted}>Hunter Rank is now {rankForLevel(to)}.</SysText> : null}
              {unlockedMonarch ? (
                <SysText color={colors.muted}>Job Change: {jobForLevel(to)}.</SysText>
              ) : null}
              <SysText variant="label" style={{ marginTop: 12 }}>
                Tap to continue
              </SysText>
            </Animated.View>
          </SystemPanel>
        </Animated.View>
      </View>
    </Pressable>
  );
}
