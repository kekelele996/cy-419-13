import { create } from 'zustand';                         
import type { Dungeon } from '../models/dungeon';
import type { Bug } from '../models/bug';
import { makeBugs, makeDungeon } from '../utils/randomDungeon';
import { logGame } from '../utils/gameLogger';

export const useDungeonStore = create<{
  dungeon: Dungeon;
  bugs: Bug[];
  reset: () => void;
  loadFromSave: (dungeon: Dungeon, bugs: Bug[]) => void;
}>((set) => ({
  dungeon: makeDungeon(1),
  bugs: makeBugs(),
  reset: () =>
    set({ dungeon: makeDungeon(1), bugs: makeBugs() }),
  loadFromSave: (dungeon, bugs) => {
    logGame('DUNGEON_LOAD_FROM_SAVE', { level: dungeon.level, bugCount: bugs.length });
    set({ dungeon, bugs });
  },
}));
