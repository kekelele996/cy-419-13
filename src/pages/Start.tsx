import { useState, useEffect } from 'react';                        
import { useNavigate } from 'react-router-dom';
import { GameButton } from '../components/common/GameButton';
import { LeaderboardPanel } from '../components/common/LeaderboardPanel';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useDungeonStore } from '../stores/dungeonStore';
import { useLeaderboardStore } from '../stores/leaderboardStore';
import { messages } from '../constants/messages';
import { hasSave, loadGame, type GameSave } from '../utils/saveManager';

export function Start() {
  const [name, setName] = useState('Bug Hunter');
  const [hasExistingSave, setHasExistingSave] = useState(false);
  const nav = useNavigate();
  const start = useGameStore((s) => s.start);
  const continueGame = useGameStore((s) => s.continueGame);
  const setPlayer = usePlayerStore((s) => s.setName);
  const loadPlayerFromSave = usePlayerStore((s) => s.loadFromSave);
  const resetPlayer = usePlayerStore((s) => s.reset);
  const loadDungeonFromSave = useDungeonStore((s) => s.loadFromSave);
  const resetDungeon = useDungeonStore((s) => s.reset);
  const refreshLeaderboard = useLeaderboardStore((s) => s.refresh);

  useEffect(() => {
    setHasExistingSave(hasSave());
    refreshLeaderboard();
  }, [refreshLeaderboard]);

  const handleStartNew = () => {
    resetPlayer();
    resetDungeon();
    setPlayer(name);
    start(name);
    nav('/game');
  };

  const handleContinue = () => {
    const save = loadGame<GameSave | null>(null);
    if (!save) return;

    loadPlayerFromSave(save.player);
    loadDungeonFromSave(save.dungeon, save.bugs);
    continueGame(save.sessionId, save.score, save.tick);
    nav('/game');
  };

  return (
    <main className="page grid">
      <section className="panel">
        <h1>{messages.startTitle}</h1>
        <p>{messages.startHint}</p>
        <input
          className="text-slate-900 p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="mt-4 flex gap-3 flex-wrap">
          <GameButton onClick={handleStartNew}>
            {hasExistingSave ? messages.newGame : '开始游戏'}
          </GameButton>
          {hasExistingSave && (
            <GameButton onClick={handleContinue}>
              {messages.continueGame}
            </GameButton>
          )}
          <GameButton onClick={() => nav('/settings')}>设置</GameButton>
        </div>
      </section>
      <LeaderboardPanel />
    </main>
  );
}
