import * as Haptics from 'expo-haptics';
import { useRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';

import { colors, fonts, motion } from '@/theme/tokens';

/* ---------- Text ---------- */

type Variant = 'display' | 'label' | 'body' | 'num' | 'system';

export function SysText({
  variant = 'body',
  color,
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: string }) {
  return <Text {...rest} style={[type[variant], color ? { color } : null, style]} />;
}

const type = StyleSheet.create({
  display: { fontFamily: fonts.display, color: colors.ink, fontSize: 22, letterSpacing: 1 },
  label: {
    fontFamily: fonts.displayMed,
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  system: {
    fontFamily: fonts.displayMed,
    color: colors.cyan,
    fontSize: 11,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  body: { fontFamily: fonts.body, color: colors.ink, fontSize: 16, lineHeight: 22 },
  num: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.2,
  },
});

/* ---------- Background grid ---------- */

export function GridBackground({ tint = colors.grid }: { tint?: string }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="grid" width={24} height={24} patternUnits="userSpaceOnUse">
            <Path d="M 24 0 L 0 0 0 24" fill="none" stroke={tint} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#grid)" />
      </Svg>
    </View>
  );
}

/* ---------- Holographic panel ---------- */

export function SystemPanel({
  children,
  style,
  accent = colors.cyan,
  title,
  right,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  accent?: string;
  title?: string;
  right?: ReactNode;
}) {
  return (
    <View style={[panel.base, { borderColor: accent + '55', shadowColor: accent }, style]}>
      <View style={[panel.topEdge, { backgroundColor: accent + '99' }]} />
      <Corner accent={accent} style={{ top: -1, left: -1 }} />
      <Corner accent={accent} style={{ top: -1, right: -1, transform: [{ scaleX: -1 }] }} />
      <Corner accent={accent} style={{ bottom: -1, left: -1, transform: [{ scaleY: -1 }] }} />
      <Corner accent={accent} style={{ bottom: -1, right: -1, transform: [{ scale: -1 }] }} />
      {title ? (
        <View style={panel.header}>
          <SysText variant="system" color={accent}>
            {title}
          </SysText>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

function Corner({ accent, style }: { accent: string; style: ViewStyle }) {
  return (
    <View style={[panel.corner, style]} pointerEvents="none">
      <View style={{ position: 'absolute', top: 0, left: 0, width: 12, height: 2, backgroundColor: accent }} />
      <View style={{ position: 'absolute', top: 0, left: 0, width: 2, height: 12, backgroundColor: accent }} />
    </View>
  );
}

const panel = StyleSheet.create({
  base: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    padding: 16,
    // iOS glow; Android stays flat rather than animate elevation.
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  topEdge: { position: 'absolute', top: 0, left: 16, right: 16, height: 1 },
  corner: { position: 'absolute', width: 12, height: 12 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
});

/* ---------- Pressable with press feedback ---------- */

const PRESS_EASE = cubicBezier(0.23, 1, 0.32, 1);

type Haptic = 'selection' | 'light' | 'medium' | 'success' | 'none';

const fireHaptic = (h: Haptic) => {
  if (h === 'selection') Haptics.selectionAsync();
  else if (h === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  else if (h === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  else if (h === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
};

/**
 * Scales to 0.97 on press-in (feedback), commits on press-out.
 * `repeat` makes a long press auto-repeat onPress with one haptic tick each.
 */
export function SystemPressable({
  children,
  onPress,
  haptic = 'selection',
  repeat = false,
  style,
  disabled,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  onPress?: () => void;
  haptic?: Haptic;
  repeat?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [pressed, setPressed] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  return (
    <Pressable
      {...rest}
      disabled={disabled}
      hitSlop={8}
      pressRetentionOffset={16}
      onPressIn={() => {
        setPressed(true);
        fireHaptic(haptic);
      }}
      onPressOut={() => {
        setPressed(false);
        stop();
      }}
      onPress={() => {
        if (!timer.current) onPress?.();
      }}
      onLongPress={
        repeat
          ? () => {
              timer.current = setInterval(() => {
                onPress?.();
                Haptics.selectionAsync();
              }, 110);
            }
          : undefined
      }
      delayLongPress={350}
    >
      <Animated.View
        style={{
          transform: [{ scale: pressed && !disabled ? 0.97 : 1 }],
          opacity: disabled ? 0.35 : 1,
          transitionProperty: ['transform', 'opacity'],
          transitionDuration: motion.press,
          transitionTimingFunction: PRESS_EASE,
        }}
      >
        <View style={style}>{children}</View>
      </Animated.View>
    </Pressable>
  );
}

export function SystemButton({
  label,
  tone = 'cyan',
  small,
  ...rest
}: Omit<React.ComponentProps<typeof SystemPressable>, 'children'> & {
  label: string;
  tone?: 'cyan' | 'solid' | 'blood';
  small?: boolean;
}) {
  const accent = tone === 'blood' ? colors.blood : colors.cyan;
  const solid = tone === 'solid';
  return (
    <SystemPressable
      {...rest}
      style={[
        {
          minHeight: small ? 44 : 52,
          minWidth: 44,
          paddingHorizontal: small ? 12 : 20,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: accent,
          backgroundColor: solid ? colors.cyan : accent + '14',
        },
        rest.style,
      ]}
    >
      <SysText
        variant="system"
        color={solid ? colors.void : accent}
        style={{ fontSize: small ? 11 : 13, fontFamily: fonts.display }}
      >
        {label}
      </SysText>
    </SystemPressable>
  );
}
