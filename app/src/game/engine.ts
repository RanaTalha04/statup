import {
  DUNGEONS,
  ITEMS,
  SHADOWS,
  dominantStat,
  rollDrops,
  shadowMultiplier,
} from './catalog';
import { applyXp, currentFatigue, rankForLevel, STAT_POINTS_PER_LEVEL } from './progression';
import {
  PENALTY_DURATION_MS,
  QUESTS,
  STREAK_POTION_EVERY,
  emptyProgress,
  isQuestComplete,
  localDateKey,
  questReward,
  questTargets,
} from './quests';
import type { GameState, HistoryEntry, QuestId, StatKey } from './types';

export const SCHEMA_VERSION = 1;
const HISTORY_CAP = 200;

export function initialState(now: Date = new Date()): GameState {
  return {
    version: SCHEMA_VERSION,
    onboarded: false,
    name: '',
    level: 1,
    xp: 0,
    statPoints: 0,
    stats: { str: 10, agi: 10, vit: 10, end: 10, sen: 10 },
    title: 'title-weakest',
    gold: 0,
    fatigue: { value: 0, at: now.getTime() },
    quest: { date: localDateKey(now), progress: emptyProgress(), completed: false },
    streak: 0,
    bestStreak: 0,
    penalty: { active: false, startedAt: null },
    inventory: [{ id: 'title-weakest', kind: 'title', qty: 1 }],
    shadows: [],
    cleared: {},
    history: [],
    pendingLevelUp: null,
  };
}

function log(s: GameState, entry: Omit<HistoryEntry, 'at'>, now: number): GameState {
  return { ...s, history: [{ ...entry, at: now }, ...s.history].slice(0, HISTORY_CAP) };
}

export function addItem(s: GameState, id: string, qty = 1): GameState {
  const def = ITEMS[id];
  if (!def) return s;
  const existing = s.inventory.find((i) => i.id === id);
  // Titles and badges are unique.
  if (existing && def.kind !== 'consumable') return s;
  const inventory = existing
    ? s.inventory.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i))
    : [...s.inventory, { id, kind: def.kind, qty }];
  return { ...s, inventory };
}

function removeItem(s: GameState, id: string): GameState {
  const inventory = s.inventory
    .map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i))
    .filter((i) => i.qty > 0);
  return { ...s, inventory };
}

export function itemQty(s: GameState, id: string): number {
  return s.inventory.find((i) => i.id === id)?.qty ?? 0;
}

function extractShadow(s: GameState, id: string, now: number): GameState {
  if (s.shadows.includes(id) || !SHADOWS[id]) return s;
  return log({ ...s, shadows: [...s.shadows, id] }, { kind: 'shadow', label: `ARISE — ${SHADOWS[id].name}` }, now);
}

/** Grants xp (with shadow bonuses for the given stat) and stat points per level. */
export function grantXp(s: GameState, base: number, stat: StatKey | null, now: number): GameState {
  const gain = stat ? Math.round(base * shadowMultiplier(s.shadows, stat)) : base;
  const r = applyXp(s.level, s.xp, gain);
  let next: GameState = { ...s, level: r.level, xp: r.xp };
  if (r.levelsGained > 0) {
    next.statPoints += r.levelsGained * STAT_POINTS_PER_LEVEL;
    next.pendingLevelUp = { from: s.pendingLevelUp?.from ?? s.level, to: r.level };
    next = log(next, { kind: 'levelup', label: `Level ${r.level}` }, now);
  }
  return next;
}

function addFatigue(s: GameState, amount: number, now: number): GameState {
  return { ...s, fatigue: { value: Math.min(100, currentFatigue(s.fatigue, now) + amount), at: now } };
}

export function onboard(s: GameState, name: string): GameState {
  return { ...s, onboarded: true, name: name.trim() || 'Player' };
}

export function logQuest(s: GameState, id: QuestId, amount: number, now: Date = new Date()): GameState {
  if (s.penalty.active || s.quest.completed) return s;
  const target = questTargets(rankForLevel(s.level))[id];
  const before = s.quest.progress[id];
  const after = Math.max(0, Math.min(target, before + amount));
  if (after === before) return s;
  const t = now.getTime();
  const def = QUESTS.find((q) => q.id === id)!;
  let next: GameState = {
    ...s,
    quest: { ...s.quest, progress: { ...s.quest.progress, [id]: after } },
  };
  const delta = after - before;
  if (delta > 0) {
    // A little xp for every rep, so logging feels like progress.
    next = grantXp(next, delta, def.stat, t);
    next = addFatigue(next, (delta / 10) * 5, t);
  }
  if (isQuestComplete(next.quest.progress, rankForLevel(s.level))) next = completeDaily(next, now);
  return next;
}

function completeDaily(s: GameState, now: Date): GameState {
  const t = now.getTime();
  const reward = questReward(s.level);
  const streak = s.streak + 1;
  let next: GameState = {
    ...s,
    quest: { ...s.quest, completed: true },
    gold: s.gold + reward.gold,
    statPoints: s.statPoints + reward.statPoints,
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
  };
  next = grantXp(next, reward.xp, null, t);
  next = log(next, { kind: 'quest', label: 'Daily Quest complete', xp: reward.xp }, t);
  if (streak % STREAK_POTION_EVERY === 0) next = addItem(next, 'streak-freeze');
  if (streak >= 7) next = addItem(next, 'title-persistent');
  if (streak >= 30) {
    next = addItem(next, 'badge-streak-30');
    next = extractShadow(next, 'iron', t);
  }
  return next;
}

/**
 * Called on launch, on foreground, and at midnight. Moves the quest to today,
 * and if the previous one was left unfinished, consumes a Streak Freeze
 * Potion or sends the player to the Penalty Zone.
 */
export function rollover(s: GameState, now: Date = new Date()): GameState {
  const today = localDateKey(now);
  if (s.quest.date === today) return s;
  let next: GameState = {
    ...s,
    quest: { date: today, progress: emptyProgress(), completed: false },
  };
  if (!s.onboarded || s.quest.completed || s.penalty.active) return next;
  if (itemQty(s, 'streak-freeze') > 0) {
    return log(removeItem(next, 'streak-freeze'), { kind: 'quest', label: 'Streak Freeze Potion consumed' }, now.getTime());
  }
  return { ...next, streak: 0, penalty: { active: true, startedAt: null } };
}

export function startPenalty(s: GameState, now: number): GameState {
  if (!s.penalty.active || s.penalty.startedAt) return s;
  return { ...s, penalty: { active: true, startedAt: now } };
}

export function penaltyRemaining(s: GameState, now: number): number {
  if (!s.penalty.startedAt) return PENALTY_DURATION_MS;
  return Math.max(0, PENALTY_DURATION_MS - (now - s.penalty.startedAt));
}

export function finishPenalty(s: GameState, now: number): GameState {
  if (!s.penalty.active || penaltyRemaining(s, now) > 0) return s;
  const next = addFatigue({ ...s, penalty: { active: false, startedAt: null } }, 25, now);
  return log(next, { kind: 'penalty', label: 'Survived the Penalty Zone' }, now);
}

export function allocate(s: GameState, stat: StatKey): GameState {
  if (s.statPoints <= 0) return s;
  return { ...s, statPoints: s.statPoints - 1, stats: { ...s.stats, [stat]: s.stats[stat] + 1 } };
}

export interface ClearResult {
  state: GameState;
  drops: string[];
  shadow: string | null;
}

export function clearDungeon(s: GameState, dungeonId: string, seed: number, now: number): ClearResult {
  const d = DUNGEONS.find((x) => x.id === dungeonId);
  if (!d) return { state: s, drops: [], shadow: null };
  const firstClear = !s.cleared[d.id];
  let next: GameState = {
    ...s,
    gold: s.gold + d.reward.gold,
    statPoints: s.statPoints + d.reward.statPoints,
    cleared: { ...s.cleared, [d.id]: (s.cleared[d.id] ?? 0) + 1 },
  };
  next = grantXp(next, d.reward.xp, dominantStat(d), now);
  next = addFatigue(next, 20, now);
  next = log(next, { kind: 'dungeon', label: `Cleared ${d.name}`, xp: d.reward.xp }, now);
  const drops = rollDrops(d, seed);
  for (const id of drops) next = addItem(next, id);
  if (firstClear && Object.keys(s.cleared).length === 0) next = addItem(next, 'badge-first-clear');
  let shadow: string | null = null;
  if (d.shadow && !s.shadows.includes(d.shadow)) {
    next = extractShadow(next, d.shadow, now);
    shadow = d.shadow;
  }
  return { state: next, drops, shadow };
}

export function consumeItem(s: GameState, id: string, now: number): GameState {
  if (itemQty(s, id) <= 0) return s;
  if (id === 'recovery-elixir') {
    const f = currentFatigue(s.fatigue, now);
    return removeItem({ ...s, fatigue: { value: Math.max(0, f - 30), at: now } }, id);
  }
  return s;
}

export function equipTitle(s: GameState, id: string): GameState {
  return ITEMS[id]?.kind === 'title' && itemQty(s, id) > 0 ? { ...s, title: id } : s;
}
