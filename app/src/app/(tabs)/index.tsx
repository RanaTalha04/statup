import { Screen } from '@/components/Screen';
import { StatsPanel, StatusWindow } from '@/components/StatusWindow';

export default function StatusScreen() {
  return (
    <Screen kicker="System" title="Player Status">
      <StatusWindow />
      <StatsPanel />
    </Screen>
  );
}
