import { DUNGEONS, rollDrops, shadowMultiplier } from '../catalog';
import {
  allocate,
  clearDungeon,
  finishPenalty,
  grantXp,
  initialState,
  itemQty,
  logQuest,
  onboard,
  penaltyRemaining,
  rollover,
  startPenalty,
} from '../engine';
import { applyXp, rankForLevel, xpToNext, jobForLevel } from '../progression';
import { PENALTY_DURATION_MS, msUntilMidnight, questTargets } from '../quests';
import type { GameState } from '../types';

const day = (d: number, h = 12) => new Date(2026, 11, d, h, 0, 0);

function player(): GameState {
  return onboard(initialState(day(1)), 'Jin');
}

function finishToday(s: GameState, now: Date): GameState {
  let next = s;
  for (const id of ['pushups', 'situps', 'squats', 'run'] as const) next = logQuest(next, id, 1000, now);
  return next;
}

describe('progression', () => {
  it('uses a level^1.5 curve', () => {
    expect(xpToNext(1)).toBe(100);
    expect(xpToNext(4)).toBe(800);
  });

  it('rolls over multiple levels', () => {
    expect(applyXp(1, 0, 100 + 283 + 10)).toEqual({ level: 3, xp: 10, levelsGained: 2 });
  });

  it('maps levels to ranks and job', () => {
    expect([1, 10, 20, 30, 40, 50].map(rankForLevel)).toEqual(['E', 'D', 'C', 'B', 'A', 'S']);
    expect(jobForLevel(39)).toBe('None');
    expect(jobForLevel(40)).toBe('Shadow Monarch');
  });

  it('grants 3 stat points per level and queues the overlay', () => {
    const s = grantXp(player(), 100, null, 0);
    expect(s.level).toBe(2);
    expect(s.statPoints).toBe(3);
    expect(s.pendingLevelUp).toEqual({ from: 1, to: 2 });
  });

  it('spends stat points one at a time', () => {
    let s = { ...player(), statPoints: 1 };
    s = allocate(allocate(s, 'str'), 'str');
    expect(s.stats.str).toBe(11);
    expect(s.statPoints).toBe(0);
  });
});

describe('daily quest', () => {
  it('scales by rank: E is 20 reps / 2km, A is 100 / 10km', () => {
    expect(questTargets('E')).toEqual({ pushups: 20, situps: 20, squats: 20, run: 20 });
    expect(questTargets('A').run).toBe(100);
  });

  it('clamps progress to the target and completes', () => {
    const s = finishToday(player(), day(1));
    expect(s.quest.progress.pushups).toBe(20);
    expect(s.quest.completed).toBe(true);
    expect(s.streak).toBe(1);
  });

  it('counts down to local midnight', () => {
    expect(msUntilMidnight(new Date(2026, 11, 1, 23, 0, 0))).toBe(3_600_000);
  });
});

describe('midnight rollover', () => {
  it('resets progress without penalty after a completed day', () => {
    const s = rollover(finishToday(player(), day(1)), day(2, 0));
    expect(s.quest.completed).toBe(false);
    expect(s.quest.progress.pushups).toBe(0);
    expect(s.penalty.active).toBe(false);
    expect(s.streak).toBe(1);
  });

  it('sends an unfinished day to the Penalty Zone and breaks the streak', () => {
    let s = finishToday(player(), day(1));
    s = rollover(s, day(2, 0));
    s = rollover(s, day(3, 0));
    expect(s.penalty.active).toBe(true);
    expect(s.streak).toBe(0);
  });

  it('is a no-op within the same day', () => {
    const s = player();
    expect(rollover(s, day(1, 23))).toBe(s);
  });

  it('consumes a Streak Freeze Potion instead of penalty', () => {
    let s = player();
    s = { ...s, inventory: [...s.inventory, { id: 'streak-freeze', kind: 'consumable', qty: 1 }] };
    s = rollover(s, day(2, 0));
    expect(s.penalty.active).toBe(false);
    expect(itemQty(s, 'streak-freeze')).toBe(0);
  });

  it('blocks quest logging during penalty until the timer is survived', () => {
    let s = rollover(player(), day(2, 0));
    expect(logQuest(s, 'pushups', 10, day(2, 1))).toBe(s);
    s = startPenalty(s, 1000);
    expect(finishPenalty(s, 1000 + PENALTY_DURATION_MS - 1).penalty.active).toBe(true);
    expect(penaltyRemaining(s, 1000 + 60_000)).toBe(PENALTY_DURATION_MS - 60_000);
    s = finishPenalty(s, 1000 + PENALTY_DURATION_MS);
    expect(s.penalty.active).toBe(false);
  });

  it('awards a Streak Freeze Potion every 7 days', () => {
    let s = player();
    for (let d = 1; d <= 7; d++) s = finishToday(rollover(s, day(d)), day(d));
    expect(s.streak).toBe(7);
    expect(itemQty(s, 'streak-freeze')).toBe(1);
  });
});

describe('dungeons & shadows', () => {
  it('rolls drops deterministically from a seed', () => {
    const d = DUNGEONS[0];
    expect(rollDrops(d, 42)).toEqual(rollDrops(d, 42));
  });

  it('extracts a shadow on boss clear and applies its bonus', () => {
    const r = clearDungeon(player(), 'red-knight-keep', 1, 0);
    expect(r.shadow).toBe('igris');
    expect(r.state.shadows).toContain('igris');
    expect(shadowMultiplier(r.state.shadows, 'str')).toBeCloseTo(1.1);
    expect(clearDungeon(r.state, 'red-knight-keep', 2, 0).shadow).toBeNull();
  });

  it('awards gold, stat points and the first-clear badge', () => {
    const { state } = clearDungeon(player(), 'goblin-den', 7, 0);
    expect(state.gold).toBe(80);
    expect(itemQty(state, 'badge-first-clear')).toBe(1);
    expect(state.cleared['goblin-den']).toBe(1);
  });
});
