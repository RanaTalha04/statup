import { useEffect } from 'react';
import { AppState } from 'react-native';

import { msUntilMidnight } from '@/game/quests';
import { useGame } from '@/store/game';
import { syncReminders } from './notifications';

/** Runs the midnight rollover on foreground and exactly at local midnight. */
export function useGameClock() {
  const hydrated = useGame((s) => s.hydrated);
  const questDate = useGame((s) => s.quest.date);
  const completed = useGame((s) => s.quest.completed);
  const onboarded = useGame((s) => s.onboarded);

  useEffect(() => {
    if (!hydrated) return;
    const rollover = useGame.getState().rollover;
    rollover();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && rollover());
    // +250ms so the tick lands safely inside the new day.
    const t = setTimeout(rollover, msUntilMidnight(new Date()) + 250);
    return () => {
      sub.remove();
      clearTimeout(t);
    };
  }, [hydrated, questDate]);

  useEffect(() => {
    if (hydrated && onboarded) syncReminders(completed).catch(() => {});
  }, [hydrated, onboarded, completed, questDate]);
}
