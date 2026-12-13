export type StatKey = 'str' | 'agi' | 'vit' | 'end' | 'sen';
export type Stats = Record<StatKey, number>;

export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export type QuestId = 'pushups' | 'situps' | 'squats' | 'run';
/** Progress in units: reps, or 100m segments for the run. */
export type QuestProgress = Record<QuestId, number>;

export type ItemKind = 'title' | 'consumable' | 'badge';

export interface InventoryItem {
  id: string;
  kind: ItemKind;
  qty: number;
}

export interface HistoryEntry {
  at: number;
  kind: 'quest' | 'dungeon' | 'penalty' | 'levelup' | 'shadow';
  label: string;
  xp?: number;
}

export interface GameState {
  version: number;
  onboarded: boolean;
  name: string;
  level: number;
  xp: number;
  statPoints: number;
  stats: Stats;
  title: string;
  gold: number;
  fatigue: { value: number; at: number };
  quest: {
    date: string;
    progress: QuestProgress;
    completed: boolean;
  };
  streak: number;
  bestStreak: number;
  penalty: { active: boolean; startedAt: number | null };
  inventory: InventoryItem[];
  shadows: string[];
  cleared: Record<string, number>;
  history: HistoryEntry[];
  /** Levels gained that the UI hasn't celebrated yet. */
  pendingLevelUp: { from: number; to: number } | null;
}
