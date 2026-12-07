import { describe, expect, it } from 'vitest';
import { settleRun, sanitize, defaultProgress, claimableStageBoxes, claimAllStageBoxes, type PlayerProgress } from '../src/systems/Progress';
import { stageRule } from '../src/data/veryHardStages';
import type { Difficulty } from '../src/data/economy';

// 1.0.7 마무리 점검(관리자팀 12/4): 21~30 진행 저장·보상·업적이 세 난이도 모두 정상인지 — 1~20을 깬 저장에서 21→30 차례로 클리어
const all20 = Array.from({ length: 20 }, (_, i) => i + 1);
const base = (): PlayerProgress => {
  const p0 = defaultProgress();
  const d = (k: Difficulty) => ({ ...p0.difficulty[k], unlocked: all20, cleared: all20 });
  return sanitize(JSON.parse(JSON.stringify({ ...p0, difficulty: { easy: d('easy'), hard: d('hard'), extreme: d('extreme') } })));
};
const play = (p: PlayerProgress, diff: Difficulty) => {
  const firstRubies: number[] = [];
  for (let s = 21; s <= 30; s++) {
    expect(p.difficulty[diff].unlocked).toContain(s);
    const before = p.rubies;
    const r = settleRun(p, `${diff}-${s}`, 100, s + 1, { stageId: s, cleared: true, elapsedMs: 400_000, normalKills: 300, eliteKills: 2, difficulty: diff });
    p = r.progress;
    firstRubies.push(p.rubies - before);
  }
  return { p, firstRubies };
};

describe('21~30 클리어 흐름(세 난이도)', () => {
  it.each(['hard', 'extreme'] as Difficulty[])('%s: 21→30 차례로 열림, 30을 깨면 31이 열림(1.0.9), 최초 클리어 루비(25·30 특별), 상자 30칸', (diff) => {
    const { p, firstRubies } = play(base(), diff);
    expect(p.difficulty[diff].cleared).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(p.difficulty[diff].unlocked).toContain(31);
    expect(p.difficulty[diff].unlocked).not.toContain(32);
    for (let s = 21; s <= 30; s++) expect(firstRubies[s - 21]).toBeGreaterThanOrEqual(stageRule(diff, s)!.clearReward.rubies);
    expect(stageRule(diff, 25)!.clearReward.milestone).toBeTruthy();
    expect(stageRule(diff, 30)!.clearReward.milestone).toBeTruthy();
    expect(claimableStageBoxes(p, diff).filter((c) => c.stage > 20)).toHaveLength(30);
    const got = claimAllStageBoxes(p, diff);
    expect(got.ok).toBe(true);
    // 저장 → 불러오기 뒤에도 21~30 기록 유지
    const again = sanitize(JSON.parse(JSON.stringify(got.ok ? got.progress : p)));
    expect(again.difficulty[diff].cleared).toContain(30);
    expect((again.difficulty[diff].chests ?? []).filter((n) => n > 210)).toHaveLength(30);
    // 같은 판 두 번 정산 안 됨
    const dup = settleRun(again, `${diff}-30`, 100, 31, { stageId: 30, cleared: true, elapsedMs: 1, normalKills: 0, eliteKills: 0, difficulty: diff });
    expect(dup.paid).toBe(false);
  });
  it('쉬움 21~30 모두 클리어 → 천공 균열 업적(루비 500) 1회', () => {
    const { p } = play(base(), 'easy');
    expect(p.claimed.filter((c) => c.includes('rift-easy'))).toHaveLength(1);
  });
});
