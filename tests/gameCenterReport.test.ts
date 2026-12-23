import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/economy';
import { GC_LEADERBOARD_ID } from '../src/data/leaderboard';
import { GC_ACHIEVEMENTS, GC_LEADERBOARDS, gcReport } from '../src/systems/gameCenterReport';
import { defaultProgress } from '../src/systems/Progress';
import { loadout } from '../src/systems/Loadout';
import { shownValue } from '../src/data/shown';

// 1.1.0 게임센터 업적·리더보드(ASC 등록 표: docs/GAME_CENTER.md)
describe('게임센터 보고 값', () => {
  it('ID는 ASC 규칙(영문·숫자·밑줄·마침표)이고 겹치지 않음, 게임 업적은 모두 매핑', () => {
    const ids = [...Object.values(GC_LEADERBOARDS), ...GC_ACHIEVEMENTS.map((a) => a.id)];
    for (const id of ids) expect(id).toMatch(/^[A-Za-z0-9_.]{1,100}$/);
    expect(new Set(ids).size).toBe(ids.length);
    expect(GC_LEADERBOARDS.best).toBe(GC_LEADERBOARD_ID);
    // collector-3만 예외(12/24): 게임 안 조건은 쉬움 5단계, 스토어 df_collector_3은 예전 조건(3종 보유)을 따로 셈
    for (const a of ACHIEVEMENTS) expect(GC_ACHIEVEMENTS.some((g) => g.game === a.id) || (a.id === 'collector-3' && GC_ACHIEVEMENTS.some((g) => g.id === 'df_collector_3' && !!g.progress))).toBe(true);
  });
  it('새 계정: 업적 0%, 계정 레벨 1, 깬 단계 0', () => {
    const r = gcReport(defaultProgress());
    expect(r.achievements.filter((a) => a.percent > 0).map((a) => a.id)).toEqual(['df_collector_3']); // 처음 드래곤 1마리 = 3종 중 33%
    expect(r.achievements.find((a) => a.id === 'df_collector_3')!.percent).toBe(33);
    expect(r.leaderboards.find((l) => l.id === GC_LEADERBOARDS.level)!.score).toBe(1);
    expect(r.leaderboards.find((l) => l.id === GC_LEADERBOARDS.clears)!.score).toBe(0);
    expect(r.leaderboards.find((l) => l.id === GC_LEADERBOARDS.power)!.score).toBeGreaterThan(0);
  });
  it('진행률은 0~100: 처치 500이면 1,000마리 업적 50%, 해금이면 100%', () => {
    const p = defaultProgress();
    const q = { ...p, lifetime: { ...p.lifetime, normalKills: 500, runs: 3 }, difficulty: { ...p.difficulty, hard: { ...p.difficulty.hard, unlocked: [1] } } };
    const a = new Map(gcReport(q).achievements.map((x) => [x.id, x.percent]));
    expect(a.get('df_kills_1000')).toBe(50);
    expect(a.get('df_kills_10000')).toBe(5);
    expect(a.get('df_first_run')).toBe(100);
    expect(a.get('df_unlock_hard')).toBe(100);
    expect(a.get('df_unlock_extreme')).toBe(0);
  });
  it('최고 전투력은 게임 화면과 같은 ×10 값(새 계정 레드 12,170), 깬 단계·계정 레벨은 그대로', () => {
    const p = defaultProgress(0);
    const r = gcReport(p);
    const power = r.leaderboards.find((l) => l.id === GC_LEADERBOARDS.power)!.score;
    expect(power).toBe(shownValue(loadout(p, 'red').cp));
    expect(power).toBe(Math.round(loadout(p, 'red').cp * 10));
    expect(Number.isInteger(power)).toBe(true);
    expect(r.leaderboards.find((l) => l.id === GC_LEADERBOARDS.clears)!.score).toBe(0);
    expect(r.leaderboards.find((l) => l.id === GC_LEADERBOARDS.level)!.score).toBe(1);
  });
});
