import { describe, expect, it } from 'vitest';
import { bestScoreOf, GC_LEADERBOARD_ID, GC_PREFIX, leaderboardScore, withBestScore } from '../src/data/leaderboard';

// 1.1.0 iOS 게임센터: 토스와 같은 점수식, 최고점 기록은 'gc:'로 따로(토스 'lb:'와 섞이지 않게)
describe('게임센터 리더보드 최고점', () => {
  it('토스·게임센터 최고점을 따로 기억', () => {
    let c: string[] = ['tutorial'];
    c = withBestScore(c, leaderboardScore('hard', 12, 300_000));
    c = withBestScore(c, leaderboardScore('easy', 5, 0), GC_PREFIX);
    expect(bestScoreOf(c)).toBe(leaderboardScore('hard', 12, 300_000));
    expect(bestScoreOf(c, GC_PREFIX)).toBe(leaderboardScore('easy', 5, 0));
    c = withBestScore(c, leaderboardScore('extreme', 3, 0), GC_PREFIX);
    expect(c.filter((x) => x.startsWith(GC_PREFIX))).toHaveLength(1);
    expect(c).toContain('tutorial');
  });
  it('리더보드 ID는 ASC 규칙(영문·숫자·밑줄·마침표)', () => {
    expect(GC_LEADERBOARD_ID).toMatch(/^[A-Za-z0-9_.]+$/);
  });
});
