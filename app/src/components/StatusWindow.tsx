import { Plus } from 'lucide-react-native';
import { View } from 'react-native';

import { ITEMS } from '@/game/catalog';
import { currentFatigue, jobForLevel, rankForLevel, STAT_KEYS, STAT_LABELS, xpToNext } from '@/game/progression';
import type { StatKey } from '@/game/types';
import { useGame } from '@/store/game';
import { colors, fonts, RANK_COLORS } from '@/theme/tokens';
import { ProgressBar } from './ProgressBar';
import { useNow } from './Screen';
import { SysText, SystemPanel, SystemPressable } from './ui';

export function StatusWindow() {
  const s = useGame();
  const now = useNow(60_000);
  const rank = rankForLevel(s.level);
  const fatigue = Math.round(currentFatigue(s.fatigue, now));
  const need = xpToNext(s.level);

  return (
    <SystemPanel title="Status">
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <SysText variant="label">Level</SysText>
          <SysText variant="num" style={{ fontSize: 56, lineHeight: 60, letterSpacing: -1.5 }}>
            {s.level}
          </SysText>
        </View>
        <View style={{ flex: 1, gap: 6, paddingBottom: 6 }}>
          <Field label="Name" value={s.name} />
          <Field label="Job" value={jobForLevel(s.level)} />
          <Field label="Title" value={ITEMS[s.title]?.name ?? '—'} />
        </View>
        <View
          style={{
            width: 52,
            height: 52,
            borderWidth: 1,
            borderColor: RANK_COLORS[rank],
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 6,
          }}
        >
          <SysText variant="num" color={RANK_COLORS[rank]} style={{ fontSize: 28 }}>
            {rank}
          </SysText>
          <SysText variant="label" style={{ fontSize: 7, letterSpacing: 1 }}>
            Rank
          </SysText>
        </View>
      </View>

      <View style={{ gap: 6, marginTop: 16 }}>
        <Meter label="XP" value={`${s.xp} / ${need}`} />
        <ProgressBar value={s.xp} max={need} />
        <Meter label="Fatigue" value={`${fatigue}%`} />
        <ProgressBar
          value={fatigue}
          max={100}
          color={fatigue > 70 ? colors.blood : colors.azure}
          track="rgba(41,121,255,0.12)"
        />
      </View>
    </SystemPanel>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'baseline' }}>
      <SysText variant="label" numberOfLines={1} style={{ width: 56 }}>
        {label}
      </SysText>
      <SysText numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bodySemi }}>
        {value}
      </SysText>
    </View>
  );
}

function Meter({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
      <SysText variant="label">{label}</SysText>
      <SysText variant="num" style={{ fontSize: 14 }} color={colors.muted}>
        {value}
      </SysText>
    </View>
  );
}

export function StatsPanel() {
  const stats = useGame((s) => s.stats);
  const points = useGame((s) => s.statPoints);
  const allocate = useGame((s) => s.allocate);

  return (
    <SystemPanel
      title="Stats"
      right={
        <SysText variant="system" color={points > 0 ? colors.gold : colors.muted}>
          Available points: {points}
        </SysText>
      }
    >
      <View style={{ gap: 4 }}>
        {STAT_KEYS.map((k) => (
          <StatRow key={k} stat={k} value={stats[k]} canAdd={points > 0} onAdd={() => allocate(k)} />
        ))}
      </View>
    </SystemPanel>
  );
}

function StatRow({
  stat,
  value,
  canAdd,
  onAdd,
}: {
  stat: StatKey;
  value: number;
  canAdd: boolean;
  onAdd: () => void;
}) {
  const l = STAT_LABELS[stat];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44 }}>
      <SysText variant="system" color={colors.cyan} style={{ width: 48 }}>
        {l.short}
      </SysText>
      <SysText color={colors.muted} style={{ flex: 1 }}>
        {l.name}
      </SysText>
      <SysText variant="num" style={{ width: 48, textAlign: 'right', fontSize: 22 }}>
        {value}
      </SysText>
      <SystemPressable
        onPress={onAdd}
        disabled={!canAdd}
        haptic="light"
        accessibilityLabel={`Add a point to ${l.name}`}
        style={{
          width: 44,
          height: 44,
          marginLeft: 8,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: colors.cyanDim,
        }}
      >
        <Plus size={18} color={colors.cyan} />
      </SystemPressable>
    </View>
  );
}
