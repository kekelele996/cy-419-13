import { describe, it, expect, beforeEach } from 'vitest';
import { useLeaderboardStore } from '../leaderboardStore';
import { clearLeaderboard, clearSave, generateSessionId } from '../../utils/saveManager';

describe('leaderboardStore - 响应式排行榜', () => {
  beforeEach(() => {
    clearLeaderboard();
    clearSave();
    useLeaderboardStore.getState().clear();
  });

  it('addEntry 写入后 store 立即更新', () => {
    const sid = generateSessionId();

    expect(useLeaderboardStore.getState().entries).toHaveLength(0);

    const result = useLeaderboardStore.getState().addEntry('Alice', 150, sid);
    expect(result.added).toBe(true);
    expect(useLeaderboardStore.getState().entries).toHaveLength(1);
    expect(useLeaderboardStore.getState().entries[0].name).toBe('Alice');
    expect(useLeaderboardStore.getState().entries[0].score).toBe(150);
  });

  it('同一 sessionId 重复 addEntry 不重复添加', () => {
    const sid = generateSessionId();

    useLeaderboardStore.getState().addEntry('Bob', 200, sid);
    const result = useLeaderboardStore.getState().addEntry('Bob', 200, sid);

    expect(result.added).toBe(false);
    expect(useLeaderboardStore.getState().entries).toHaveLength(1);
  });

  it('refresh 从 localStorage 同步到 store', () => {
    const sid = generateSessionId();

    useLeaderboardStore.getState().addEntry('Charlie', 300, sid);
    expect(useLeaderboardStore.getState().entries).toHaveLength(1);

    useLeaderboardStore.setState({ entries: [] });
    expect(useLeaderboardStore.getState().entries).toHaveLength(0);

    useLeaderboardStore.getState().refresh();
    expect(useLeaderboardStore.getState().entries).toHaveLength(1);
    expect(useLeaderboardStore.getState().entries[0].name).toBe('Charlie');
  });

  it('多个 addEntry 按分数排序响应式更新', () => {
    useLeaderboardStore.getState().addEntry('P1', 100, generateSessionId());
    useLeaderboardStore.getState().addEntry('P2', 300, generateSessionId());
    useLeaderboardStore.getState().addEntry('P3', 200, generateSessionId());

    const entries = useLeaderboardStore.getState().entries;
    expect(entries[0].score).toBe(300);
    expect(entries[1].score).toBe(200);
    expect(entries[2].score).toBe(100);
  });

  it('clear 同时清空 store 和 localStorage', () => {
    const sid = generateSessionId();
    useLeaderboardStore.getState().addEntry('ToClear', 500, sid);

    expect(useLeaderboardStore.getState().entries).toHaveLength(1);

    useLeaderboardStore.getState().clear();

    expect(useLeaderboardStore.getState().entries).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem('debugquest:leaderboard') || '[]')).toHaveLength(0);
  });
});
