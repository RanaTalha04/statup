import type { ItemKind, Rank, StatKey } from './types';

export interface ItemDef {
  id: string;
  kind: ItemKind;
  name: string;
  description: string;
}

export const ITEMS: Record<string, ItemDef> = {
  'streak-freeze': {
    id: 'streak-freeze',
    kind: 'consumable',
    name: 'Streak Freeze Potion',
    description: 'Consumed automatically if a Daily Quest is missed. Prevents the Penalty Zone.',
  },
  'recovery-elixir': {
    id: 'recovery-elixir',
    kind: 'consumable',
    name: 'Recovery Elixir',
    description: 'Reduces Fatigue by 30.',
  },
  'title-weakest': {
    id: 'title-weakest',
    kind: 'title',
    name: 'The Weakest Hunter',
    description: 'Every Player begins somewhere.',
  },
  'title-wolf-slayer': {
    id: 'title-wolf-slayer',
    kind: 'title',
    name: 'Wolf Slayer',
    description: 'Cleared a C-Rank dungeon.',
  },
  'title-persistent': {
    id: 'title-persistent',
    kind: 'title',
    name: 'The Persistent',
    description: 'Maintained a 7-day Daily Quest streak.',
  },
  'title-demon-hunter': {
    id: 'title-demon-hunter',
    kind: 'title',
    name: 'Demon Hunter',
    description: 'Cleared an A-Rank dungeon.',
  },
  'badge-first-clear': {
    id: 'badge-first-clear',
    kind: 'badge',
    name: 'First Clear',
    description: 'Cleared your first Instant Dungeon.',
  },
  'badge-streak-30': {
    id: 'badge-streak-30',
    kind: 'badge',
    name: 'Iron Will',
    description: '30-day Daily Quest streak.',
  },
};

export interface DungeonStep {
  name: string;
  /** Reps to perform, or seconds to hold/work. */
  reps?: number;
  seconds?: number;
  rest: number;
  stat: StatKey;
}

export interface DungeonDef {
  id: string;
  name: string;
  rank: Rank;
  focus: string;
  minutes: number;
  boss?: boolean;
  steps: DungeonStep[];
  reward: { xp: number; gold: number; statPoints: number };
  drops: { item: string; chance: number }[];
  /** Shadow extracted on first clear. */
  shadow?: string;
}

const circuit = (rounds: number, steps: Omit<DungeonStep, 'rest'>[], rest: number): DungeonStep[] =>
  Array.from({ length: rounds }, () => steps.map((s) => ({ ...s, rest }))).flat();

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'goblin-den',
    name: 'Goblin Den',
    rank: 'E',
    focus: '20-min HIIT',
    minutes: 20,
    steps: circuit(
      4,
      [
        { name: 'Jumping Jacks', seconds: 40, stat: 'agi' },
        { name: 'Bodyweight Squats', reps: 15, stat: 'agi' },
        { name: 'Mountain Climbers', seconds: 30, stat: 'end' },
        { name: 'Push-ups', reps: 10, stat: 'str' },
      ],
      20,
    ),
    reward: { xp: 120, gold: 80, statPoints: 1 },
    drops: [
      { item: 'recovery-elixir', chance: 0.35 },
      { item: 'streak-freeze', chance: 0.1 },
    ],
  },
  {
    id: 'spider-cavern',
    name: 'Spider Cavern',
    rank: 'D',
    focus: 'Lower Body & Core',
    minutes: 25,
    steps: circuit(
      3,
      [
        { name: 'Walking Lunges', reps: 20, stat: 'agi' },
        { name: 'Glute Bridges', reps: 20, stat: 'vit' },
        { name: 'Plank', seconds: 45, stat: 'vit' },
        { name: 'Jump Squats', reps: 12, stat: 'agi' },
      ],
      30,
    ),
    reward: { xp: 220, gold: 140, statPoints: 2 },
    drops: [
      { item: 'recovery-elixir', chance: 0.4 },
      { item: 'streak-freeze', chance: 0.15 },
    ],
  },
  {
    id: 'kasaka-lair',
    name: "Kasaka's Lair",
    rank: 'C',
    focus: 'Upper Body Hypertrophy',
    minutes: 35,
    steps: circuit(
      4,
      [
        { name: 'Push-ups', reps: 15, stat: 'str' },
        { name: 'Pike Push-ups', reps: 10, stat: 'str' },
        { name: 'Chair Dips', reps: 15, stat: 'str' },
        { name: 'Diamond Push-ups', reps: 8, stat: 'str' },
      ],
      60,
    ),
    reward: { xp: 380, gold: 240, statPoints: 2 },
    drops: [
      { item: 'title-wolf-slayer', chance: 1 },
      { item: 'streak-freeze', chance: 0.2 },
    ],
  },
  {
    id: 'red-knight-keep',
    name: "Red Knight's Keep",
    rank: 'B',
    focus: 'Boss Raid · Full Body Strength',
    minutes: 45,
    boss: true,
    steps: circuit(
      5,
      [
        { name: 'Burpees', reps: 12, stat: 'end' },
        { name: 'Archer Push-ups', reps: 8, stat: 'str' },
        { name: 'Bulgarian Split Squats', reps: 12, stat: 'agi' },
        { name: 'Hollow Hold', seconds: 40, stat: 'vit' },
      ],
      60,
    ),
    reward: { xp: 650, gold: 400, statPoints: 3 },
    drops: [{ item: 'streak-freeze', chance: 0.3 }],
    shadow: 'igris',
  },
  {
    id: 'demon-castle',
    name: "Demon's Castle",
    rank: 'A',
    focus: 'Boss Raid · Endurance Gauntlet',
    minutes: 50,
    boss: true,
    steps: circuit(
      5,
      [
        { name: 'High Knees', seconds: 60, stat: 'end' },
        { name: 'Push-ups', reps: 20, stat: 'str' },
        { name: 'Jump Lunges', reps: 20, stat: 'agi' },
        { name: 'Plank to Push-up', reps: 12, stat: 'vit' },
      ],
      45,
    ),
    reward: { xp: 1000, gold: 650, statPoints: 4 },
    drops: [
      { item: 'title-demon-hunter', chance: 1 },
      { item: 'streak-freeze', chance: 0.35 },
    ],
    shadow: 'tank',
  },
  {
    id: 'ant-island',
    name: 'Ant Island',
    rank: 'S',
    focus: 'Boss Raid · Total Conditioning',
    minutes: 60,
    boss: true,
    steps: circuit(
      6,
      [
        { name: 'Burpees', reps: 20, stat: 'end' },
        { name: 'Clap Push-ups', reps: 12, stat: 'str' },
        { name: 'Pistol Squats', reps: 8, stat: 'agi' },
        { name: 'Sprint in Place', seconds: 45, stat: 'end' },
        { name: 'L-Sit Hold', seconds: 20, stat: 'sen' },
      ],
      45,
    ),
    reward: { xp: 1600, gold: 1000, statPoints: 5 },
    drops: [{ item: 'streak-freeze', chance: 0.5 }],
    shadow: 'beru',
  },
];

export interface ShadowDef {
  id: string;
  name: string;
  grade: string;
  bonus: { stat: StatKey | 'all'; pct: number };
  unlock: string;
}

export const SHADOWS: Record<string, ShadowDef> = {
  igris: {
    id: 'igris',
    name: 'Igris',
    grade: 'Knight',
    bonus: { stat: 'str', pct: 10 },
    unlock: "Clear the Boss Raid: Red Knight's Keep",
  },
  iron: {
    id: 'iron',
    name: 'Iron',
    grade: 'Elite',
    bonus: { stat: 'vit', pct: 10 },
    unlock: 'Complete a 30-day Daily Quest streak',
  },
  tank: {
    id: 'tank',
    name: 'Tank',
    grade: 'Elite',
    bonus: { stat: 'end', pct: 10 },
    unlock: "Clear the Boss Raid: Demon's Castle",
  },
  beru: {
    id: 'beru',
    name: 'Beru',
    grade: 'Marshal',
    bonus: { stat: 'all', pct: 15 },
    unlock: 'Clear the Boss Raid: Ant Island',
  },
};

export const SHADOW_ORDER = ['igris', 'iron', 'tank', 'beru'];

/** XP multiplier for a given stat from the player's extracted shadows. */
export function shadowMultiplier(shadows: string[], stat: StatKey): number {
  let pct = 0;
  for (const id of shadows) {
    const b = SHADOWS[id]?.bonus;
    if (b && (b.stat === stat || b.stat === 'all')) pct += b.pct;
  }
  return 1 + pct / 100;
}

/** Deterministic PRNG so drops are reproducible from a seed. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rollDrops(dungeon: DungeonDef, seed: number): string[] {
  const rand = mulberry32(seed);
  return dungeon.drops.filter((d) => rand() < d.chance).map((d) => d.item);
}

/** The stat a dungeon trains most — used for shadow XP bonuses. */
export function dominantStat(dungeon: DungeonDef): StatKey {
  const counts: Partial<Record<StatKey, number>> = {};
  for (const s of dungeon.steps) counts[s.stat] = (counts[s.stat] ?? 0) + 1;
  return (Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] as StatKey) ?? 'str';
}
