import { describe, it, expect, beforeEach } from 'vitest';
import {
  addToLeaderboard,
  getLeaderboard,
  clearLeaderboard,
  clearSave,
  isScoreSubmitted,
  markScoreSubmitted,
  generateSessionId,
} from '../saveManager';

describe('saveManager - 排行榜去重', () => {
  beforeEach(() => {
    clearLeaderboard();
    clearSave();
  });

  it('同一 sessionId 多次调用只写入一条记录', () => {
    const sessionId = generateSessionId();

    const result1 = addToLeaderboard('Alice', 100, sessionId);
    expect(result1.added).toBe(true);
    expect(getLeaderboard()).toHaveLength(1);
    expect(getLeaderboard()[0].name).toBe('Alice');
    expect(getLeaderboard()[0].score).toBe(100);

    const result2 = addToLeaderboard('Alice', 100, sessionId);
    expect(result2.added).toBe(false);
    expect(getLeaderboard()).toHaveLength(1);

    const result3 = addToLeaderboard('Alice', 100, sessionId);
    expect(result3.added).toBe(false);
    expect(getLeaderboard()).toHaveLength(1);
  });

  it('不同 sessionId 可以各自写入记录', () => {
    const sid1 = generateSessionId();
    const sid2 = generateSessionId();

    addToLeaderboard('Alice', 100, sid1);
    addToLeaderboard('Bob', 200, sid2);

    const board = getLeaderboard();
    expect(board).toHaveLength(2);
    expect(board[0].name).toBe('Bob');
    expect(board[0].score).toBe(200);
    expect(board[1].name).toBe('Alice');
    expect(board[1].score).toBe(100);
  });

  it('排行榜按分数降序排序，最多保留10条', () => {
    for (let i = 1; i <= 12; i++) {
      addToLeaderboard(`Player${i}`, i * 10, generateSessionId());
    }

    const board = getLeaderboard();
    expect(board).toHaveLength(10);
    expect(board[0].score).toBe(120);
    expect(board[9].score).toBe(30);
  });

  it('isScoreSubmitted 正确检测已提交的 session', () => {
    const sid = generateSessionId();
    expect(isScoreSubmitted(sid)).toBe(false);

    markScoreSubmitted(sid);
    expect(isScoreSubmitted(sid)).toBe(true);

    expect(isScoreSubmitted(generateSessionId())).toBe(false);
  });

  it('clearSave 会清除提交标记，允许再次提交', () => {
    const sid = generateSessionId();
    addToLeaderboard('Alice', 100, sid);
    expect(isScoreSubmitted(sid)).toBe(true);

    clearSave();
    expect(isScoreSubmitted(sid)).toBe(false);

    const result = addToLeaderboard('Alice', 100, sid);
    expect(result.added).toBe(true);
  });

  it('模拟 React StrictMode 双调用 - 同一帧内重复执行只写入一次', () => {
    const sid = generateSessionId();

    addToLeaderboard('Strict', 999, sid);
    addToLeaderboard('Strict', 999, sid);

    const board = getLeaderboard();
    expect(board).toHaveLength(1);
    expect(board[0].score).toBe(999);
    expect(board[0].name).toBe('Strict');
  });
});
