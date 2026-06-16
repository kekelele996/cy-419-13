import { create } from 'zustand';
import {
  addToLeaderboard as addToLeaderboardStorage,
  getLeaderboard,
  clearLeaderboard as clearLeaderboardStorage,
  type LeaderboardEntry,
} from '../utils/saveManager';

export interface LeaderboardState {
  entries: LeaderboardEntry[];
  refresh: () => void;
  addEntry: (
    name: string,
    score: number,
    sessionId: string
  ) => { entries: LeaderboardEntry[]; added: boolean };
  clear: () => void;
}

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  entries: getLeaderboard(),
  refresh: () => {
    set({ entries: getLeaderboard() });
  },
  addEntry: (name, score, sessionId) => {
    const result = addToLeaderboardStorage(name, score, sessionId);
    set({ entries: result.entries });
    return result;
  },
  clear: () => {
    clearLeaderboardStorage();
    set({ entries: [] });
  },
}));
