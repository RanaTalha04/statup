import { Ghost, Lock } from 'lucide-react-native';
import { View } from 'react-native';

import { Screen } from '@/components/Screen';
import { SysText, SystemButton, SystemPanel } from '@/components/ui';
import { ITEMS, SHADOW_ORDER, SHADOWS } from '@/game/catalog';
import { STAT_LABELS } from '@/game/progression';
import { useGame } from '@/store/game';
import { colors } from '@/theme/tokens';

export default function InventoryScreen() {
  const inventory = useGame((s) => s.inventory);
  const shadows = useGame((s) => s.shadows);
  const title = useGame((s) => s.title);
  const gold = useGame((s) => s.gold);
  const consume = useGame((s) => s.consumeItem);
  const equip = useGame((s) => s.equipTitle);

  const byKind = (k: string) => inventory.filter((i) => i.kind === k);

  return (
    <Screen kicker="Inventory" title="Items & Shadow Army">
      <SystemPanel
        title="Consumables"
        right={
          <SysText variant="num" color={colors.gold} style={{ fontSize: 16 }}>
            {gold} G
          </SysText>
        }
      >
        {byKind('consumable').length === 0 ? (
          <SysText color={colors.muted}>No consumables. Keep a 7-day streak to earn a Streak Freeze Potion.</SysText>
        ) : (
          byKind('consumable').map((i) => (
            <Row key={i.id} name={ITEMS[i.id].name} desc={ITEMS[i.id].description} qty={i.qty}>
              {i.id === 'recovery-elixir' ? (
                <SystemButton small label="Use" haptic="light" onPress={() => consume(i.id)} />
              ) : null}
            </Row>
          ))
        )}
      </SystemPanel>

      <SystemPanel title="Titles">
        {byKind('title').map((i) => (
          <Row key={i.id} name={ITEMS[i.id].name} desc={ITEMS[i.id].description}>
            {title === i.id ? (
              <SysText variant="system">Equipped</SysText>
            ) : (
              <SystemButton small label="Equip" haptic="light" onPress={() => equip(i.id)} />
            )}
          </Row>
        ))}
      </SystemPanel>

      {byKind('badge').length > 0 ? (
        <SystemPanel title="Badges">
          {byKind('badge').map((i) => (
            <Row key={i.id} name={ITEMS[i.id].name} desc={ITEMS[i.id].description} />
          ))}
        </SystemPanel>
      ) : null}

      <SystemPanel title="Shadow Army" accent={colors.azure}>
        {SHADOW_ORDER.map((id) => {
          const sh = SHADOWS[id];
          const owned = shadows.includes(id);
          const stat = sh.bonus.stat === 'all' ? 'all' : STAT_LABELS[sh.bonus.stat].short;
          return (
            <View key={id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 10 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: owned ? colors.azure : 'rgba(122,139,168,0.3)',
                  backgroundColor: owned ? 'rgba(41,121,255,0.15)' : 'transparent',
                }}
              >
                {owned ? <Ghost size={20} color={colors.azure} /> : <Lock size={16} color={colors.muted} />}
              </View>
              <View style={{ flex: 1 }}>
                <SysText style={{ fontSize: 18 }} color={owned ? colors.ink : colors.muted}>
                  {owned ? sh.name : '???'} <SysText variant="label">{sh.grade}</SysText>
                </SysText>
                <SysText color={colors.muted}>
                  {owned ? `Passive: +${sh.bonus.pct}% ${stat} XP` : sh.unlock}
                </SysText>
              </View>
            </View>
          );
        })}
      </SystemPanel>
    </Screen>
  );
}

function Row({ name, desc, qty, children }: { name: string; desc: string; qty?: number; children?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
      <View style={{ flex: 1 }}>
        <SysText style={{ fontSize: 17 }}>
          {name}
          {qty && qty > 1 ? <SysText variant="num" color={colors.cyan}>{`  ×${qty}`}</SysText> : null}
        </SysText>
        <SysText color={colors.muted} style={{ fontSize: 14 }}>
          {desc}
        </SysText>
      </View>
      {children}
    </View>
  );
}
