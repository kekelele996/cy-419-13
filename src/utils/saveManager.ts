import type { Player } from '../models/player';                                    
import type { Dungeon } from '../models/dungeon';
import type { Bug } from '../models/bug';
import { logGame } from './gameLogger';

const SAVE_KEY = 'debugquest:save';
const LEADERBOARD_KEY = 'debugquest:leaderboard';

export interface GameSave {
  player: Player;
  dungeon: Dungeon;
  bugs: Bug[];
  score: number;
  tick: number;
  mode: 'playing' | 'paused';
  savedAt: number;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  date: number;
}

export function saveGame(data: GameSave): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  logGame('SAVE_WRITE', { key: SAVE_KEY, score: data.score });
}

export function loadGame<T>(fallback: T): T {
  logGame('SAVE_READ', { key: SAVE_KEY });
  try {
    const data = localStorage.getItem(SAVE_KEY);
    return data ? (JSON.parse(data) as T) : fallback;
  } catch {
    logGame('SAVE_RECOVER');
    return fallback;
  }
}

export function hasSave(): boolean {
  const data = localStorage.getItem(SAVE_KEY);
  if (!data) return false;
  try {
    const save = JSON.parse(data) as GameSave;
    return !!save.player && !!save.dungeon;
  } catch {
    return false;
  }
}

export function clearSave(): void {
  localStorage.removeItem(SAVE_KEY);
  logGame('SAVE_CLEAR', { key: SAVE_KEY });
}

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const data = localStorage.getItem(LEADERBOARD_KEY);
    return data ? (JSON.parse(data) as LeaderboardEntry[]) : [];
  } catch {
    return [];
  }
}

export function addToLeaderboard(name: string, score: number): LeaderboardEntry[] {
  const entries = getLeaderboard();
  const newEntry: LeaderboardEntry = { name, score, date: Date.now() };
  entries.push(newEntry);
  entries.sort((a, b) => b.score - a.score);
  const topEntries = entries.slice(0, 10);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(topEntries));
  logGame('LEADERBOARD_ADD', { name, score });
  return topEntries;
}

export function clearLeaderboard(): void {
  localStorage.removeItem(LEADERBOARD_KEY);
}
