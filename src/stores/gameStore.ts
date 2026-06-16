import { create } from 'zustand';                                                                                                               
import { logGame } from '../utils/gameLogger';
import { addToLeaderboard, saveGame, type GameSave } from '../utils/saveManager';
import { usePlayerStore } from './playerStore';
import { useDungeonStore } from './dungeonStore';

export const useGameStore = create<{
  mode: 'start' | 'playing' | 'paused' | 'over';
  score: number;
  tick: number;
  start: (name: string) => void;
  continueGame: () => void;
  pause: () => void;
  over: (playerName: string, finalScore: number) => void;
  step: () => void;
  setScore: (score: number) => void;
}>((set) => ({
  mode: 'start',
  score: 0,
  tick: 0,
  start: (name) => {
    logGame('GAME_START', { name });
    set({ mode: 'playing', score: 0, tick: 0 });
  },
  continueGame: () => {
    logGame('GAME_CONTINUE');
    set({ mode: 'playing' });
  },
  pause: () =>
    set((s) => {
      logGame(s.mode === 'paused' ? 'GAME_RESUME' : 'GAME_PAUSE');
      return { mode: s.mode === 'paused' ? 'playing' : 'paused' };
    }),
  over: (playerName, finalScore) => {
    logGame('GAME_OVER', { score: finalScore, name: playerName });
    addToLeaderboard(playerName, finalScore);
    set({ mode: 'over' });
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
  };

  saveGame(saveData);
}
