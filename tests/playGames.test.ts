import { describe, expect, it, vi } from 'vitest';
import { GC_LEADERBOARDS } from '../src/systems/gameCenterReport';
import { PGS_LEADERBOARDS, PGS_PREFIX } from '../src/systems/playGames';
import { GC_PREFIX } from '../src/data/leaderboard';

describe('안드로이드 Play 게임즈 랭킹', () => {
  it('iOS 리더보드 4개와 같은 이름으로 짝지어진다', () => {
    expect(Object.keys(PGS_LEADERBOARDS).sort()).toEqual(Object.keys(GC_LEADERBOARDS).sort());
  });
  it('리더보드 ID가 없는 빌드(테스트·웹)는 꺼짐 → 랭킹 버튼 숨김', async () => {
    // 빌드 서버(Codemagic)에는 안드로이드용 ID가 환경 변수로 있어 비우고 다시 불러온다
    for (const k of ['BEST', 'CLEARS', 'POWER', 'LEVEL']) vi.stubEnv(`VITE_PGS_LB_${k}`, '');
    vi.resetModules();
    const m = await import('../src/systems/playGames');
    expect(m.pgsConfigured()).toBe(false);
    vi.unstubAllEnvs();
  });
  it('저장 최고점 표시는 iOS(gc:)와 따로', () => {
    expect(PGS_PREFIX).not.toBe(GC_PREFIX);
  });
});
