import { useEffect } from 'react';                    
import { messages } from '../../constants/messages';
import { useLeaderboardStore } from '../../stores/leaderboardStore';

export function LeaderboardPanel() {
  const entries = useLeaderboardStore((s) => s.entries);
  const refresh = useLeaderboardStore((s) => s.refresh);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="panel">
      <strong>排行榜</strong>
      {entries.length ? (
        entries.map((r, i) => (
          <p key={`${r.sessionId}-${i}`}>
            {i + 1}. {r.name} {r.score}
          </p>
        ))
      ) : (
        <p>{messages.emptyLeaderboard}</p>
      )}
    </div>
  );
}
