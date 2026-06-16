import { create } from 'zustand';                                                                                                               
import { logGame } from '../utils/gameLogger';
import {
  saveGame,
  type GameSave,
  generateSessionId,
} from '../utils/saveManager';
import { usePlayerStore } from './playerStore';
import { useDungeonStore } from './dungeonStore';

export const useGameStore = create<{
  mode: 'start' | 'playing' | 'paused' | 'over';
  score: number;
  tick: number;
  sessionId: string;
  start: (name: string) => void;
  continueGame: (sessionId: string, score: number, tick: number) => void;
  pause: () => void;
  over: () => void;
  step: () => void;
  setScore: (score: number) => void;
}>((set) => ({
  mode: 'start',
  score: 0,
  tick: 0,
  sessionId: '',
  start: (name) => {
    const sid = generateSessionId();
    logGame('GAME_START', { name });
    set({ mode: 'playing', score: 0, tick: 0, sessionId: sid });
  },
  continueGame: (sessionId, score, tick) => {
    logGame('GAME_CONTINUE');
    set({ mode: 'playing', sessionId, score, tick });
  },
  pause: () =>
    set((s) => {
      logGame(s.mode === 'paused' ? 'GAME_RESUME' : 'GAME_PAUSE');
      return { mode: s.mode === 'paused' ? 'playing' : 'paused' };
    }),
  over: () => {
    set((s) => {
      logGame('GAME_OVER', { score: s.score });
      return { mode: 'over' };
    });
  },
  step: () =>
    set((s) => ({
      tick: s.tick + 1,
      score: s.score + (s.mode === 'playing' ? 1 : 0),
    })),
  setScore: (score) => set({ score }),
}));

export function saveCurrentGameState(): void {
  const state = useGameStore.getState();
  if (state.mode !== 'playing' && state.mode !== 'paused') return;

  const playerState = usePlayerStore.getState();
  const dungeonState = useDungeonStore.getState();

  const saveData: GameSave = {
    player: playerState.player,
    dungeon: dungeonState.dungeon,
    bugs: dungeonState.bugs,
    score: state.score,
    tick: state.tick,
    mode: state.mode === 'playing' ? 'playing' : 'paused',
    savedAt: Date.now(),
    sessionId: state.sessionId,
  };

  saveGame(saveData);
}
