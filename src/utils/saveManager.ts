import type { Player } from '../models/player';                  
import type { Dungeon } from '../models/dungeon';
import type { Bug } from '../models/bug';
import { logGame } from './gameLogger';

const SAVE_KEY = 'debugquest:save';
const LEADERBOARD_KEY = 'debugquest:leaderboard';
const SUBMITTED_SCORE_KEY = 'debugquest:submitted_score';

export interface GameSave {
  player: Player;
  dungeon: Dungeon;
  bugs: Bug[];
  score: number;
  tick: number;
  mode: 'playing' | 'paused';
  savedAt: number;
  sessionId: string;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  date: number;
  sessionId: string;
}

export function generateSessionId(): string {
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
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
  localStorage.removeItem(SUBMITTED_SCORE_KEY);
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

export function isScoreSubmitted(sessionId: string): boolean {
  try {
    const submitted = localStorage.getItem(SUBMITTED_SCORE_KEY);
    if (!submitted) return false;
    const record = JSON.parse(submitted) as { sessionId: string };
    return record.sessionId === sessionId;
  } catch {
    return false;
  }
}

export function markScoreSubmitted(sessionId: string): void {
  localStorage.setItem(
    SUBMITTED_SCORE_KEY,
    JSON.stringify({ sessionId, submittedAt: Date.now() })
  );
}

export function addToLeaderboard(
  name: string,
  score: number,
  sessionId: string
): { entries: LeaderboardEntry[]; added: boolean } {
  if (isScoreSubmitted(sessionId)) {
    logGame('LEADERBOARD_SKIP_DUPLICATE', { sessionId });
    return { entries: getLeaderboard(), added: false };
  }

  const entries = getLeaderboard();
  const newEntry: LeaderboardEntry = { name, score, date: Date.now(), sessionId };
  entries.push(newEntry);
  entries.sort((a, b) => b.score - a.score);
  const topEntries = entries.slice(0, 10);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(topEntries));
  markScoreSubmitted(sessionId);
  logGame('LEADERBOARD_ADD', { name, score });
  return { entries: topEntries, added: true };
}

export function clearLeaderboard(): void {
  localStorage.removeItem(LEADERBOARD_KEY);
}
