import { useEffect, useRef } from 'react';     
import { useNavigate } from 'react-router-dom';
import { GameButton } from '../components/common/GameButton';
import { StatusBar } from '../components/common/StatusBar';
import { LeaderboardPanel } from '../components/common/LeaderboardPanel';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useDungeonStore } from '../stores/dungeonStore';
import { useLeaderboardStore } from '../stores/leaderboardStore';
import { messages } from '../constants/messages';
import { clearSave } from '../utils/saveManager';

export function GameOver() {
  const nav = useNavigate();
  const score = useGameStore((s) => s.score);
  const sessionId = useGameStore((s) => s.sessionId);
  const over = useGameStore((s) => s.over);
  const player = usePlayerStore((s) => s.player);
  const resetPlayer = usePlayerStore((s) => s.reset);
  const resetDungeon = useDungeonStore((s) => s.reset);
  const addLeaderboardEntry = useLeaderboardStore((s) => s.addEntry);

  const submittedRef = useRef(false);

  useEffect(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    over();
    addLeaderboardEntry(player.name, score, sessionId);
    clearSave();
  }, [over, addLeaderboardEntry, player.name, score, sessionId]);

  const handleRestart = () => {
    resetPlayer();
    resetDungeon();
    nav('/start');
  };

  return (
    <main className="page">
      <StatusBar />
      <section className="panel">
        <h1>{messages.gameOver}</h1>
        <p className="text-xl my-4">
          {messages.finalScore}: <strong>{score}</strong>
        </p>
        <div className="flex gap-3 flex-wrap">
          <GameButton onClick={handleRestart}>重新开始</GameButton>
          <GameButton onClick={() => nav('/leaderboard')}>查看排行榜</GameButton>
        </div>
      </section>
      <LeaderboardPanel />
    </main>
  );
}
