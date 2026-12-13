import type { Rank, StatKey } from './types';

export const STAT_POINTS_PER_LEVEL = 3;
export const SHADOW_MONARCH_LEVEL = 40;

export function xpToNext(level: number): number {
  return Math.round(100 * Math.pow(level, 1.5));
}

export function rankForLevel(level: number): Rank {
  if (level >= 50) return 'S';
  if (level >= 40) return 'A';
  if (level >= 30) return 'B';
  if (level >= 20) return 'C';
  if (level >= 10) return 'D';
  return 'E';
}

export function jobForLevel(level: number): string {
  return level >= SHADOW_MONARCH_LEVEL ? 'Shadow Monarch' : 'None';
}

/** Adds xp, rolling over as many levels as it covers. */
export function applyXp(level: number, xp: number, gain: number) {
  let l = level;
  let x = xp + Math.max(0, Math.round(gain));
  while (x >= xpToNext(l)) {
    x -= xpToNext(l);
    l += 1;
  }
  return { level: l, xp: x, levelsGained: l - level };
}

export const STAT_LABELS: Record<StatKey, { short: string; name: string }> = {
  str: { short: 'STR', name: 'Strength' },
  agi: { short: 'AGI', name: 'Agility' },
  vit: { short: 'VIT', name: 'Vitality' },
  end: { short: 'END', name: 'Endurance' },
  sen: { short: 'SEN', name: 'Sense' },
};

export const STAT_KEYS: StatKey[] = ['str', 'agi', 'vit', 'end', 'sen'];

export const FATIGUE_DECAY_PER_HOUR = 4;

export function currentFatigue(f: { value: number; at: number }, now: number): number {
  const hours = Math.max(0, now - f.at) / 3_600_000;
  return Math.max(0, Math.min(100, f.value - hours * FATIGUE_DECAY_PER_HOUR));
}
