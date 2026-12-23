import { describe, expect, it } from 'vitest';
import { achievementProgress, claimAchievements, defaultProgress } from '../src/systems/Progress';
import { ACHIEVEMENTS } from '../src/data/economy';
import { gcReport } from '../src/systems/gameCenterReport';
import { DRAGON_ORDER } from '../src/data/dragons';

// 관리자팀 12/24(일본 컴플리트 가챠): collector-3 게임 안 조건 = 쉬움 5단계 클리어. id · 보상 그대로, 스토어 업적 df_collector_3은 3종 보유 그대로
const fresh = () => defaultProgress();

describe('업적 collector-3 조건 변경', () => {
  it('id와 보상(루비 300)은 그대로, 글은 쉬움 5단계 클리어', () => {
    const a = ACHIEVEMENTS.find((x) => x.id === 'collector-3')!;
    expect(a.rubies).toBe(300);
    expect(a.text).toBe('쉬움 5단계 클리어');
  });
  it('드래곤 3종을 가져도 쉬움 5단계를 안 깨면 못 받음', () => {
    let p = fresh();
    for (const id of DRAGON_ORDER.slice(0, 3)) p = { ...p, dragons: { ...p.dragons, [id]: { ...p.dragons[id], unlocked: true } } };
    p = { ...p, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: [1, 2, 3, 4] } } };
    expect(claimAchievements(p).rewards.map((r) => r.id)).not.toContain('collector-3');
    expect(achievementProgress(p).find((a) => a.id === 'collector-3')).toMatchObject({ cur: 4, goal: 5, done: false });
    expect(gcReport(p).achievements.find((a) => a.id === 'df_collector_3')!.percent).toBe(100); // 스토어 업적은 3종 보유
  });
  it('쉬움 5단계를 깨면 드래곤 1마리여도 받음, 이미 받은 사람은 다시 안 받음', () => {
    let p = fresh();
    p = { ...p, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: [1, 2, 3, 4, 5] } } };
    const r = claimAchievements(p);
    expect(r.rewards.map((x) => x.id)).toContain('collector-3');
    expect(achievementProgress(p).find((a) => a.id === 'collector-3')).toMatchObject({ cur: 5, goal: 5, done: true });
    const before = p.rubies;
    expect(r.progress.rubies - before).toBeGreaterThanOrEqual(300);
    const again = claimAchievements(r.progress);
    expect(again.progress.rubies).toBe(r.progress.rubies);
    expect(gcReport(p).achievements.find((a) => a.id === 'df_collector_3')!.percent).toBe(33);
  });
});
