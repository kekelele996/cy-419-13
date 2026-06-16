import { useNavigate } from 'react-router-dom';              
import { useSettingsStore } from '../stores/settingsStore';
import { clearSave } from '../utils/saveManager';
import { GameButton } from '../components/common/GameButton';
import { messages } from '../constants/messages';

export function Settings() {
  const store = useSettingsStore();
  const nav = useNavigate();

  const handleResetSave = () => {
    clearSave();
    alert(messages.saveCleared);
  };

  return (
    <main className="page panel">
      <h1>设置</h1>
      <label>
        音量{' '}
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={store.volume}
          onChange={(e) => store.setVolume(Number(e.target.value))}
        />
      </label>
      <div className="mt-4 flex gap-3 flex-wrap">
        <GameButton
          onClick={() =>
            store.setTheme(store.theme === 'terminal' ? 'paper' : 'terminal')
          }
        >
          切换主题
        </GameButton>
        <GameButton onClick={handleResetSave}>重置存档</GameButton>
        <GameButton onClick={() => nav('/start')}>返回</GameButton>
      </div>
      <p className="mt-4 text-sm opacity-70">
        重置存档仅清除游戏进度，不会影响排行榜记录。
      </p>
    </main>
  );
}
