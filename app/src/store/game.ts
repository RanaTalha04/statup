import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import * as engine from '@/game/engine';
import type { GameState, QuestId, StatKey } from '@/game/types';

interface Actions {
  onboard: (name: string) => void;
  logQuest: (id: QuestId, amount: number) => void;
  allocate: (stat: StatKey) => void;
  rollover: () => void;
  startPenalty: () => void;
  finishPenalty: () => void;
  clearDungeon: (id: string) => engine.ClearResult;
  consumeItem: (id: string) => void;
  equipTitle: (id: string) => void;
  dismissLevelUp: () => void;
  reset: () => void;
}

export type GameStore = GameState & Actions & { hydrated: boolean };

export const useGame = create<GameStore>()(
  persist(
    (set, get) => {
      const apply = (fn: (s: GameState) => GameState) => set((s) => fn(s));
      return {
        ...engine.initialState(),
        hydrated: false,
        onboard: (name) => apply((s) => engine.onboard(s, name)),
        logQuest: (id, amount) => apply((s) => engine.logQuest(s, id, amount)),
        allocate: (stat) => apply((s) => engine.allocate(s, stat)),
        rollover: () => apply((s) => engine.rollover(s)),
        startPenalty: () => apply((s) => engine.startPenalty(s, Date.now())),
        finishPenalty: () => apply((s) => engine.finishPenalty(s, Date.now())),
        clearDungeon: (id) => {
          const result = engine.clearDungeon(get(), id, Date.now() & 0xffffffff, Date.now());
          set(result.state);
          return result;
        },
        consumeItem: (id) => apply((s) => engine.consumeItem(s, id, Date.now())),
        equipTitle: (id) => apply((s) => engine.equipTitle(s, id)),
        dismissLevelUp: () => set({ pendingLevelUp: null }),
        reset: () => set({ ...engine.initialState() }),
      };
    },
    {
      name: 'statup-game',
      version: engine.SCHEMA_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated: _h, ...s }) =>
        Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== 'function')) as unknown as GameState,
      migrate: (persisted) => ({ ...engine.initialState(), ...(persisted as Partial<GameState>) }),
      onRehydrateStorage: () => () => {
        useGame.setState({ hydrated: true });
        useGame.getState().rollover();
      },
    },
  ),
);
