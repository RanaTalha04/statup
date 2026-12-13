import { Check, Ghost, Lock, Plus } from 'lucide-react';
import { useState } from 'react';

import { Bar, Panel, Reveal, SectionHeading } from '../ui';

const STATS = [
  { k: 'STR', name: 'Strength' },
  { k: 'AGI', name: 'Agility' },
  { k: 'VIT', name: 'Vitality' },
  { k: 'END', name: 'Endurance' },
  { k: 'SEN', name: 'Sense' },
] as const;

export function Previews() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading kicker="System Preview" title="Everything the System tracks.">
        Try it. These windows behave like the real app.
      </SectionHeading>
      <div className="grid gap-6 lg:grid-cols-3">
        <Reveal>
          <StatusPreview />
        </Reveal>
        <Reveal delay={0.06}>
          <QuestPreview />
        </Reveal>
        <Reveal delay={0.1}>
          <ShadowPreview />
        </Reveal>
      </div>
    </section>
  );
}

function StatusPreview() {
  const [points, setPoints] = useState(3);
  const [stats, setStats] = useState<Record<string, number>>({ STR: 14, AGI: 12, VIT: 11, END: 13, SEN: 10 });
  return (
    <Panel title="Status" right={<span className="sys-label text-gold num">Points: {points}</span>} className="h-full">
      <div className="flex items-end gap-4">
        <div className="text-center">
          <p className="sys-label text-muted">Level</p>
          <p className="num font-body text-6xl font-bold leading-none tracking-tight">12</p>
        </div>
        <div className="min-w-0 flex-1 space-y-1 pb-1 text-base">
          <p className="truncate"><span className="sys-label mr-2 text-muted">Job</span>None</p>
          <p className="truncate"><span className="sys-label mr-2 text-muted">Title</span>Wolf Slayer</p>
        </div>
        <div className="grid size-13 place-items-center border border-cyan font-body text-3xl font-bold text-cyan">D</div>
      </div>
      <div className="mt-5 space-y-2">
        <div className="flex justify-between"><span className="sys-label text-muted">XP</span><span className="num text-sm text-muted">2,710 / 4,157</span></div>
        <Bar value={2710} max={4157} />
        <div className="flex justify-between pt-1"><span className="sys-label text-muted">Fatigue</span><span className="num text-sm text-muted">34%</span></div>
        <Bar value={34} max={100} color="var(--color-azure)" />
      </div>
      <ul className="mt-5">
        {STATS.map((s) => (
          <li key={s.k} className="flex min-h-11 items-center">
            <span className="sys-label w-12 text-cyan">{s.k}</span>
            <span className="flex-1 text-muted">{s.name}</span>
            <span className="num w-10 text-right text-xl font-bold">{stats[s.k]}</span>
            <button
              type="button"
              aria-label={`Add a point to ${s.name}`}
              disabled={points === 0}
              onClick={() => {
                setPoints((p) => p - 1);
                setStats((st) => ({ ...st, [s.k]: st[s.k] + 1 }));
              }}
              className="press ml-2 grid size-11 place-items-center border border-cyan/40 text-cyan disabled:opacity-30"
            >
              <Plus size={16} />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const QUESTS = [
  { id: 'push', name: 'Push-ups', target: 100 },
  { id: 'sit', name: 'Sit-ups', target: 100 },
  { id: 'squat', name: 'Squats', target: 100 },
];

function QuestPreview() {
  const [done, setDone] = useState<Record<string, number>>({ push: 40, sit: 70, squat: 100 });
  return (
    <Panel title="Daily Quest" right={<span className="num sys-label text-gold">05:42:17</span>} className="h-full">
      <p className="font-display text-sm font-bold tracking-wide">Preparation to Become Strong</p>
      <ul className="mt-3 divide-y divide-cyan/10">
        {QUESTS.map((q) => {
          const v = done[q.id];
          const complete = v >= q.target;
          const add = (n: number) => setDone((d) => ({ ...d, [q.id]: Math.min(q.target, d[q.id] + n) }));
          return (
            <li key={q.id} className="space-y-2 py-3">
              <div className="flex items-center justify-between">
                <span className={`flex items-center gap-2 text-lg ${complete ? 'text-cyan' : ''}`}>
                  {complete ? <Check size={16} aria-hidden /> : null}
                  {q.name}
                </span>
                <span className={`num font-bold ${complete ? 'text-cyan' : ''}`}>[{v}/{q.target}]</span>
              </div>
              <Bar value={v} max={q.target} />
              {!complete ? (
                <div className="flex gap-2">
                  {[1, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => add(n)}
                      className="press min-h-11 flex-1 border border-cyan bg-cyan/10 font-display text-xs font-bold text-cyan"
                    >
                      +{n}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => add(q.target)}
                    className="press min-h-11 flex-[1.4] bg-cyan font-display text-xs font-bold uppercase tracking-widest text-void"
                  >
                    Complete
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 border-t border-blood/30 pt-3 text-sm text-blood">
        Caution: failing the Daily Quest sends you to the Penalty Zone.
      </p>
    </Panel>
  );
}

const SHADOWS = [
  { name: 'Igris', grade: 'Knight', bonus: '+10% STR XP', owned: true },
  { name: 'Iron', grade: 'Elite', bonus: '+10% VIT XP', owned: true },
  { name: 'Tank', grade: 'Elite', bonus: "Clear Demon's Castle", owned: false },
  { name: 'Beru', grade: 'Marshal', bonus: 'Clear Ant Island', owned: false },
];

function ShadowPreview() {
  return (
    <Panel title="Shadow Army" accent="var(--color-azure)" className="h-full">
      <p className="text-muted">
        Clear Boss Raids or hold a 30-day streak to extract a Shadow. Each one grants a passive XP bonus.
      </p>
      <ul className="mt-4 space-y-3">
        {SHADOWS.map((s) => (
          <li key={s.name} className="flex items-center gap-3">
            <span
              className={`grid size-11 place-items-center border ${s.owned ? 'border-azure bg-azure/15 text-azure' : 'border-muted/30 text-muted'}`}
            >
              {s.owned ? <Ghost size={18} aria-hidden /> : <Lock size={14} aria-hidden />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-lg ${s.owned ? '' : 'text-muted'}`}>
                {s.owned ? s.name : '???'} <span className="sys-label text-muted">{s.grade}</span>
              </span>
              <span className="block truncate text-sm text-muted">{s.owned ? `Passive: ${s.bonus}` : s.bonus}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="sys-label mt-6 text-center text-azure">— Arise —</p>
    </Panel>
  );
}
