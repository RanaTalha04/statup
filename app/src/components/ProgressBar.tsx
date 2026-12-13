import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion } from '@/theme/tokens';

/**
 * The fill is absolutely positioned and childless, so animating width
 * doesn't relayout siblings and keeps the end cap crisp.
 */
export function ProgressBar({
  value,
  max,
  color = colors.cyan,
  height = 6,
  track = 'rgba(0,229,255,0.1)',
}: {
  value: number;
  max: number;
  color?: string;
  height?: number;
  track?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) * 100 : 0;
  const w = useSharedValue(pct);

  useEffect(() => {
    w.set(withTiming(pct, { duration: motion.fill, easing: motion.easeOut, reduceMotion: ReduceMotion.System }));
  }, [pct, w]);

  const fill = useAnimatedStyle(() => ({ width: `${w.get()}%` }));

  return (
    <View
      style={{ height, backgroundColor: track, overflow: 'hidden' }}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: value }}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            backgroundColor: color,
            shadowColor: color,
            shadowOpacity: 0.9,
            shadowRadius: 6,
          },
          fill,
        ]}
      />
    </View>
  );
}
