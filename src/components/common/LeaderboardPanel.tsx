import { messages } from '../../constants/messages';                   
import { getLeaderboard } from '../../utils/saveManager';

export function LeaderboardPanel() {
  const rows = getLeaderboard();
  return (
    <div className="panel">
      <strong>排行榜</strong>
      {rows.length ? (
        rows.map((r, i) => (
          <p key={`${r.name}-${r.date}`}>
            {i + 1}. {r.name} {r.score}
          </p>
        ))
      ) : (
        <p>{messages.emptyLeaderboard}</p>
      )}
    </div>
  );
}
