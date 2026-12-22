import { beforeEach, describe, expect, it, vi } from 'vitest';

// 챕터 2 기록을 랭킹에(제작자 12/23, 관리자팀 규칙): 점수식 · 챕터 1 그대로 · 세 플랫폼 제출 · 낮은 점수 안 보냄 · 패배·나가기·봇 안 보냄
const native = vi.hoisted(() => ({ gc: [] as number[], pgs: [] as number[], toss: [] as string[], fail: false }));
vi.mock('@capacitor/core', () => ({
  registerPlugin: (name: string) => ({
    isEnabled: async () => ({ enabled: true }),
    signIn: async () => ({ authenticated: true }),
    submitScore: async ({ score }: { score: number }) => {
      if (native.fail) throw new Error('down');
      (name === 'GameCenter' ? native.gc : native.pgs).push(score);
    },
  }),
  Capacitor: { getPlatform: () => 'web', isNativePlatform: () => false },
}));
vi.mock('@apps-in-toss/web-framework', () => ({
  isMinVersionSupported: () => true,
  submitGameCenterLeaderBoardScore: async ({ score }: { score: string }) => {
    if (native.fail) throw new Error('down');
    native.toss.push(score);
    return { statusCode: 'SUCCESS' };
  },
  openGameCenterLeaderboard: async () => {},
  Review: { request: Object.assign(async () => {}, { isSupported: () => false }) },
  getTossShareLink: async () => '',
  share: async () => {},
  grantPromotionRewardForGame: async () => null,
}));
vi.mock('../src/systems/Cloud', () => ({ cloud: { call: async () => ({}) } }));
vi.stubEnv('VITE_PGS_LB_BEST', 'test-best');

import { ch2LeaderboardScore, leaderboardScore, bestScoreOf, GC_PREFIX, STAGE_SLOT } from '../src/data/leaderboard';
import { reportCh2Clear } from '../src/systems/ch2Leaderboard';
import { defaultProgress, Progress } from '../src/systems/Progress';
import { readFileSync } from 'node:fs';

beforeEach(() => {
  native.gc.length = native.pgs.length = native.toss.length = 0;
  native.fail = false;
  Progress.save(defaultProgress());
});

describe('챕터 2 랭킹 점수식', () => {
  it('챕터 1 점수는 그대로(칸 40, 남은 초 0~999)', () => {
    expect(STAGE_SLOT).toBe(40);
    expect(leaderboardScore('easy', 1, 123_456)).toBe(1_123);
    expect(leaderboardScore('hard', 20, 0)).toBe(60_000);
    expect(leaderboardScore('extreme', 35, 5_000_000)).toBe(115_999);
  });
  it('(칸 × 40 + 단계) × 1000 + 성벽 천분율: 2-1 쉬움 121,xxx · 2-20 어려움 180,xxx', () => {
    expect(ch2LeaderboardScore('easy', 1, 500, 1000)).toBe(121_500);
    expect(ch2LeaderboardScore('hard', 20, 734, 1000)).toBe(180_734);
  });
  it('챕터 2 최저 점수가 챕터 1 최고보다 항상 위', () => {
    expect(ch2LeaderboardScore('easy', 1, 0, 1000)).toBeGreaterThan(leaderboardScore('extreme', 39, 999_999));
  });
  it('순서: 어려움 > 쉬움, 높은 단계 > 낮은 단계, 같은 단계는 성벽 많이 남은 쪽', () => {
    expect(ch2LeaderboardScore('hard', 1, 0, 1)).toBeGreaterThan(ch2LeaderboardScore('easy', 20, 1, 1));
    expect(ch2LeaderboardScore('easy', 6, 10, 1000)).toBeGreaterThan(ch2LeaderboardScore('easy', 5, 999, 1000));
    expect(ch2LeaderboardScore('easy', 5, 600, 1000)).toBeGreaterThan(ch2LeaderboardScore('easy', 5, 599, 1000));
  });
  it('만점 성벽 999, 음수 0, 내부 단계(21~40)는 1~20으로', () => {
    expect(ch2LeaderboardScore('easy', 3, 1000, 1000)).toBe(123_999);
    expect(ch2LeaderboardScore('easy', 3, -50, 1000)).toBe(123_000);
    expect(ch2LeaderboardScore('hard', 23, 500, 1000)).toBe(ch2LeaderboardScore('hard', 3, 500, 1000));
    expect(ch2LeaderboardScore('easy', 0, 1, 1)).toBe(0);
  });
});

describe('챕터 2 클리어 제출(세 플랫폼)', () => {
  const clear = { diff: 'hard' as const, stage: 5, wallLeft: 800, wallMax: 1000 };
  it('iOS 게임센터: 보내고 gc: 최고점 저장, 더 낮으면 안 보냄, 성벽을 더 남기면 갱신', async () => {
    expect(await reportCh2Clear(clear, 'ios')).toBe('sent');
    expect(native.gc).toEqual([165_800]);
    expect(bestScoreOf(Progress.load().claimed, GC_PREFIX)).toBe(165_800);
    expect(await reportCh2Clear({ ...clear, wallLeft: 700 }, 'ios')).toBe('lower');
    expect(await reportCh2Clear({ ...clear, wallLeft: 900 }, 'ios')).toBe('sent');
    expect(native.gc).toEqual([165_800, 165_900]);
  });
  it('Play 게임즈: 같은 규칙(pgs: 저장)', async () => {
    expect(await reportCh2Clear(clear, 'android')).toBe('sent');
    expect(await reportCh2Clear({ ...clear, wallLeft: 100 }, 'android')).toBe('lower');
    expect(native.pgs).toEqual([165_800]);
  });
  it('토스: 기존 방식(최고점과 이번 점수 중 높은 쪽) — 더 낮으면 새 점수는 안 올라감', async () => {
    expect(await reportCh2Clear(clear, 'toss')).toBe('sent');
    expect(await reportCh2Clear({ ...clear, wallLeft: 100 }, 'toss')).toBe('resent');
    expect(native.toss).toEqual(['165800', '165800']);
  });
  it('보내기가 실패해도 예외 없이 끝남(결과 화면이 멈추지 않음)', async () => {
    native.fail = true;
    await expect(reportCh2Clear(clear, 'ios')).resolves.toBe('failed');
    await expect(reportCh2Clear(clear, 'toss')).resolves.toBe('failed');
  });
  it('웹·개발 빌드는 보내지 않음', async () => {
    expect(await reportCh2Clear(clear, 'web')).toBe('none');
  });
  it('defense.ts: 클리어 · 실제 판에서만 부름(패배 · 나가기 · 봇 · 측정 · 시험 결제 판 제외)', () => {
    const src = readFileSync('src/dev/defense.ts', 'utf8');
    const i = src.indexOf('void reportCh2Clear(');
    expect(i).toBeGreaterThan(0);
    const before = src.slice(src.lastIndexOf('if (this.opts.stage && !this.opts.bot', i), i);
    expect(before).toMatch(/this\.opts\.cp === undefined && this\.opts\.mainCp === undefined && this\.opts\.powerK === undefined/);
    expect(src.slice(i - 80, i)).toMatch(/if \(clear && !this\.opts\.payTest\)/);
  });
});
