import { beforeEach, describe, expect, it, vi } from 'vitest';

// 앱인토스 노출 개선(toss-growth): 리더보드 점수·최고점만 제출 · 리뷰 1번 · 프로모션 계정당 1번(코드 비면 아무것도 안 함)
const sdk = vi.hoisted(() => ({ submitted: [] as string[], status: 'SUCCESS', reviews: 0, grants: 0, grantResult: { key: 'k1' } as unknown, version: true }));
vi.mock('@apps-in-toss/web-framework', () => ({
  isMinVersionSupported: () => sdk.version,
  submitGameCenterLeaderBoardScore: async ({ score }: { score: string }) => (sdk.submitted.push(score), { statusCode: sdk.status }),
  openGameCenterLeaderboard: async () => {},
  Review: { request: Object.assign(async () => void sdk.reviews++, { isSupported: () => true }) },
  getTossShareLink: async (p: string) => `https://toss.im/_m/x?deep_link_value=${encodeURIComponent(p)}`,
  share: async () => {},
  grantPromotionRewardForGame: async () => (sdk.grants++, sdk.grantResult),
}));
const server = vi.hoisted(() => ({ status: undefined as string | undefined, calls: [] as string[] }));
vi.mock('../src/systems/Cloud', () => ({
  cloud: {
    async call(name: string, data: { result?: unknown }) {
      server.calls.push(name);
      const { promoMayGrant, promoStatusOf } = await import('../src/data/promo');
      if (name === 'promoClaim') {
        if (!promoMayGrant(server.status as never)) return { ok: false };
        server.status = 'claimed';
        return { ok: true };
      }
      if (name === 'promoDone') {
        if (server.status !== 'claimed') return { status: server.status };
        server.status = promoStatusOf(data.result);
        return { status: server.status };
      }
      throw new Error(name);
    },
  },
}));

import { bestScoreOf, leaderboardScore, REVIEW_KEY, withBestScore } from '../src/data/leaderboard';
import { promoMayGrant, promoStatusOf, TOSS_PROMO } from '../src/data/promo';
import { defaultProgress, Progress } from '../src/systems/Progress';
import { askReviewOnce, grantPromo, onStageClear, submitBest } from '../src/systems/tossGrowth';

beforeEach(() => {
  Object.assign(sdk, { submitted: [], status: 'SUCCESS', reviews: 0, grants: 0, grantResult: { key: 'k1' }, version: true });
  Object.assign(server, { status: undefined, calls: [] });
  Progress.save(defaultProgress());
  TOSS_PROMO.tutorial.code = '';
  TOSS_PROMO.tutorial.amount = 0;
});

describe('리더보드 점수', () => {
  it('(난이도×40 + 단계)×1000 + 남은 초(1.0.9: 35단계라 30 → 40)', () => {
    expect(leaderboardScore('easy', 10, 210_500)).toBe(10_210);
    expect(leaderboardScore('hard', 3, 0)).toBe(43_000);
    expect(leaderboardScore('extreme', 20, 5_000)).toBe(100_005);
  });
  it('어려운 난이도·높은 단계가 언제나 먼저, 남은 시간은 0~999초로', () => {
    expect(leaderboardScore('hard', 1, 0)).toBeGreaterThan(leaderboardScore('easy', 35, 600_000));
    expect(leaderboardScore('easy', 5, -100)).toBe(5_000);
    expect(leaderboardScore('easy', 5, 5_000_000)).toBe(5_999);
  });
  it('최고점 기록은 하나만', () => {
    const c = withBestScore(withBestScore(['tutorial'], 5_100), 7_200);
    expect(c).toEqual(['tutorial', 'lb:7200']);
    expect(bestScoreOf(c)).toBe(7_200);
    expect(bestScoreOf([])).toBe(0);
  });
});

describe('리더보드 제출', () => {
  it('클리어마다 이번 점수와 최고점 중 높은 쪽을 보내고, 새 최고점만 저장(랭킹이 비워져도 다시 올라오게)', async () => {
    expect(await submitBest(5_100)).toBe('sent');
    expect(await submitBest(5_050)).toBe('resent');
    expect(await submitBest(5_100)).toBe('resent');
    expect(await submitBest(6_000)).toBe('sent');
    expect(sdk.submitted).toEqual(['5100', '5100', '5100', '6000']);
    expect(bestScoreOf(Progress.load().claimed)).toBe(6_000);
  });
  it('예전 버전에서 최고점만 저장된 계정도 낮은 점수로 깨면 최고점을 다시 보냄', async () => {
    Progress.save({ ...defaultProgress(), claimed: withBestScore([], 40_120) });
    expect(await submitBest(1_050)).toBe('resent');
    expect(sdk.submitted).toEqual(['40120']);
  });
  it('실패하면 최고점을 올리지 않아 다음에 다시 보냄', async () => {
    sdk.status = 'PROFILE_NOT_FOUND';
    expect(await submitBest(5_100)).toBe('failed');
    sdk.status = 'SUCCESS';
    expect(await submitBest(5_100)).toBe('sent');
  });
  it('토스앱이 오래되면 보내지 않음', async () => {
    sdk.version = false;
    expect(await submitBest(9_000)).toBe('unsupported');
    expect(sdk.submitted).toEqual([]);
  });
});

describe('리뷰 요청', () => {
  it('계정당 1번(묻기 전에 기록)', async () => {
    await askReviewOnce();
    await askReviewOnce();
    expect(sdk.reviews).toBe(1);
    expect(Progress.load().claimed).toContain(REVIEW_KEY);
  });
  it('쉬움 3단계 첫 클리어에서만, 1.5초 뒤', async () => {
    vi.useFakeTimers();
    onStageClear({ difficulty: 'easy', stageId: 2, remainingMs: 1000, firstClear: true }, () => {});
    onStageClear({ difficulty: 'easy', stageId: 3, remainingMs: 1000, firstClear: false }, () => {});
    onStageClear({ difficulty: 'hard', stageId: 3, remainingMs: 1000, firstClear: true }, () => {});
    await vi.advanceTimersByTimeAsync(2000);
    expect(sdk.reviews).toBe(0);
    onStageClear({ difficulty: 'easy', stageId: 3, remainingMs: 1000, firstClear: true }, () => {});
    await vi.advanceTimersByTimeAsync(1400);
    expect(sdk.reviews).toBe(0);
    await vi.advanceTimersByTimeAsync(200);
    expect(sdk.reviews).toBe(1);
    vi.useRealTimers();
  });
});

describe('프로모션(튜토리얼 완료)', () => {
  it('코드가 비어 있으면(승인 전) 서버도 SDK도 부르지 않음', async () => {
    expect(await grantPromo('tutorial')).toBeNull();
    expect(server.calls).toEqual([]);
    expect(sdk.grants).toBe(0);
  });
  it('승인 뒤: 계정당 1번만 지급', async () => {
    Object.assign(TOSS_PROMO.tutorial, { code: 'TEST_CODE', amount: 10 });
    expect(await grantPromo('tutorial')).toContain('토스 포인트 10원');
    expect(await grantPromo('tutorial')).toBeNull();
    expect(sdk.grants).toBe(1);
  });
  it('시스템 오류(4110·ERROR)만 다시 시도, 예산 부족 등은 끝', async () => {
    Object.assign(TOSS_PROMO.tutorial, { code: 'TEST_CODE', amount: 10 });
    sdk.grantResult = { errorCode: '4110', message: 'x' };
    expect(await grantPromo('tutorial')).toBeNull();
    sdk.grantResult = { key: 'k2' };
    expect(await grantPromo('tutorial')).not.toBeNull();
    expect(sdk.grants).toBe(2);
  });
  it('서버 판단 규칙', () => {
    expect(promoMayGrant(undefined)).toBe(true);
    expect(promoMayGrant('retry')).toBe(true);
    for (const s of ['claimed', 'done', 'failed'] as const) expect(promoMayGrant(s)).toBe(false);
    expect(promoStatusOf({ key: 'a' })).toBe('done');
    expect(promoStatusOf('ERROR')).toBe('retry');
    expect(promoStatusOf({ errorCode: '4110', message: '' })).toBe('retry');
    expect(promoStatusOf({ errorCode: '4112', message: '' })).toBe('failed');
    expect(promoStatusOf(undefined)).toBe('failed');
  });
});
