import { ch2LeaderboardScore } from '../data/leaderboard';

/**
 * 챕터 2 클리어 기록을 랭킹에(제작자 2026-12-23): 토스 게임센터 · iOS 게임센터 · Google Play 게임즈.
 * 각 플랫폼의 기존 submitBest를 그대로 씀(계정 최고점 저장 'lb:' · 'gc:' · 'pgs:' 공유 — 챕터 1과 같은 순위표).
 * 부르는 쪽(defense.ts end)이 클리어 · 실제 판(봇 · 측정 · 시험 화면 아님)만 부른다. 실패해도 결과 화면은 그대로(기다리지 않음).
 */
export async function reportCh2Clear(
  o: { diff: 'easy' | 'hard'; stage: number; wallLeft: number; wallMax: number },
  platform: string | undefined = import.meta.env.VITE_PLATFORM,
): Promise<string> {
  const score = ch2LeaderboardScore(o.diff, o.stage, o.wallLeft, o.wallMax);
  if (score <= 0) return 'invalid';
  try {
    if (platform === 'toss') return await (await import('./tossGrowth')).submitBest(score);
    if (platform === 'ios') return await (await import('./gameCenter')).submitBest(score);
    if (platform === 'android') return await (await import('./playGames')).submitBest(score);
  } catch (e) {
    console.warn('ch2 leaderboard submit failed', e);
    return 'failed';
  }
  return 'none';
}
