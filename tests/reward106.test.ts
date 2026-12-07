import { describe, expect, it } from 'vitest';
import { DRAGON_BOX, STAGE_CHEST, stageBoxReward } from '../src/data/economy';
import { claimStageBox, defaultProgress, openDragonBoxOnce, sanitize } from '../src/systems/Progress';

/** 1.0.6 보상(제작자 확정 2026-12-02): 드래곤 상자 조각 5·10·15 · 진행도 상자 25·50·100% 늘림 */
const lcg = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

describe('1.0.6 드래곤 상자 조각', () => {
  it('조각 결과는 등급 상관없이 5·10·15개(25·50·25%), 평균 10', () => {
    expect(DRAGON_BOX.fragmentBundles).toEqual([[5, 25], [10, 50], [15, 25]]);
    let p = defaultProgress();
    const rnd = lcg(7);
    const counts: number[] = [];
    const byRarity = new Map<string, Set<number>>();
    for (let i = 0; i < 6000; i++) {
      const r = openDragonBoxOnce(p, rnd);
      p = r.progress;
      if (r.result.kind !== 'fragment') continue;
      counts.push(r.result.count);
      if (!byRarity.has(r.result.rarity)) byRarity.set(r.result.rarity, new Set());
      byRarity.get(r.result.rarity)!.add(r.result.count);
    }
    expect(new Set(counts)).toEqual(new Set([5, 10, 15]));
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    expect(mean).toBeGreaterThan(9.5);
    expect(mean).toBeLessThan(10.5);
    expect(counts.filter((n) => n === 10).length / counts.length).toBeGreaterThan(0.45);
    for (const [, s] of byRarity) for (const n of s) expect([5, 10, 15]).toContain(n); // 등급 상관없이 같은 표
  });
});

describe('1.0.6 진행도 상자', () => {
  it('칸별 골드·루비(100% 칸 루비는 그대로), 쉬움 ≤ 어려움 ≤ 매우 어려움', () => {
    const t = (d: 'easy' | 'hard' | 'extreme') => [1, 2, 3].map((k) => stageBoxReward(d, 1, k as 1 | 2 | 3)).map((r) => [r.gold, r.rubies]);
    expect(t('easy')).toEqual([[200, 20], [300, 30], [500, 100]]);
    expect(t('hard')).toEqual([[360, 30], [540, 45], [900, 150]]);
    expect(t('extreme')).toEqual([[600, 60], [900, 90], [1500, 300]]);
    for (const k of [0, 1, 2]) expect(STAGE_CHEST.easy.gold[k] <= STAGE_CHEST.hard.gold[k] && STAGE_CHEST.hard.gold[k] <= STAGE_CHEST.extreme.gold[k]).toBe(true);
  });
  it('이미 받은 칸은 소급 지급 없음(받은 기록 그대로, 다시 받을 수 없음)', () => {
    const raw = JSON.parse(JSON.stringify(defaultProgress()));
    raw.difficulty.easy = { ...raw.difficulty.easy, unlocked: [1, 2], cleared: [1], chests: [11, 12, 13] };
    const p = sanitize(raw);
    const before = { g: p.gold, r: p.rubies };
    for (const tier of [1, 2, 3] as const) expect(claimStageBox(p, 'easy', 1, tier)).toMatchObject({ ok: false, reason: 'claimed' });
    expect([p.gold, p.rubies]).toEqual([before.g, before.r]);
  });
});
