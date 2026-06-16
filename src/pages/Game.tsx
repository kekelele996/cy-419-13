import { useEffect } from 'react'; 
import { GameCanvas } from '../components/common/GameCanvas';
import { StatusBar } from '../components/common/StatusBar';
import { MiniMap } from '../components/common/MiniMap';
import { CombatLog } from '../components/common/CombatLog';
import { InventoryPanel } from '../components/common/InventoryPanel';
import { saveCurrentGameState } from '../stores/gameStore';

const AUTO_SAVE_INTERVAL = 5000;

export function Game() {
  useEffect(() => {
    const timer = setInterval(() => {
      saveCurrentGameState();
    }, AUTO_SAVE_INTERVAL);

    return () => {
      clearInterval(timer);
      saveCurrentGameState();
    };
  }, []);

  return (
    <main className="page">
      <StatusBar />
      <div className="grid mt-4">
        <GameCanvas />
        <div className="grid">
          <MiniMap />
          <InventoryPanel />
          <CombatLog />
        </div>
      </div>
    </main>
  );
}
