import type { QuestId, QuestProgress, Rank, StatKey } from './types';

export interface QuestDef {
  id: QuestId;
  name: string;
  unit: 'reps' | 'km';
  stat: StatKey;
}

export const QUESTS: QuestDef[] = [
  { id: 'pushups', name: 'Push-ups', unit: 'reps', stat: 'str' },
  { id: 'situps', name: 'Sit-ups', unit: 'reps', stat: 'vit' },
  { id: 'squats', name: 'Squats', unit: 'reps', stat: 'agi' },
  { id: 'run', name: 'Run', unit: 'km', stat: 'end' },
];

const REPS_BY_RANK: Record<Rank, number> = { E: 20, D: 40, C: 60, B: 80, A: 100, S: 100 };

/** Target in units — reps, or 100m segments for the run (so 2km = 20). */
export function questTarget(_id: QuestId, rank: Rank): number {
  // 100 reps ↔ 10km: the run shares the rep scale in 100m units.
  return REPS_BY_RANK[rank];
}

export function questTargets(rank: Rank): QuestProgress {
  return {
    pushups: questTarget('pushups', rank),
    situps: questTarget('situps', rank),
    squats: questTarget('squats', rank),
    run: questTarget('run', rank),
  };
}

export function formatQuestValue(id: QuestId, units: number): string {
  return id === 'run' ? (units / 10).toFixed(1) : String(units);
}

export function emptyProgress(): QuestProgress {
  return { pushups: 0, situps: 0, squats: 0, run: 0 };
}

export function isQuestComplete(progress: QuestProgress, rank: Rank): boolean {
  const t = questTargets(rank);
  return (Object.keys(t) as QuestId[]).every((k) => progress[k] >= t[k]);
}

export function questReward(level: number) {
  return { xp: 60 + level * 15, gold: 50 + level * 5, statPoints: 1 };
}

export function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function msUntilMidnight(now: Date): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return next.getTime() - now.getTime();
}

export const PENALTY_DURATION_MS = 15 * 60 * 1000;
export const STREAK_POTION_EVERY = 7;
