import { describe, expect, it } from 'vitest';
import { FORT_FULL, FORT_ITEMS, FORT_MAX_SUM, fortCost, fortEffects, fortSum, fortTotalCost, sanitizeFort } from '../src/data/fortress';
import { fortLevel, upgradeFort } from '../src/systems/fortress';
import { defaultProgress, mergeSides, sanitize } from '../src/systems/Progress';

describe('요새 강화(챕터 2)', () => {
  it('항목 7개 · 28단계 · 비용 ×1.35 · 전체 약 13만 G', () => {
    expect(FORT_ITEMS.map((f) => f.id)).toEqual(['wall', 'repair', 'plate', 'lastScale', 'depot', 'map', 'slot']);
    expect(FORT_MAX_SUM).toBe(28);
    expect(fortCost('wall', 1)).toBe(1000);
    expect(fortCost('wall', 2)).toBe(1350);
    expect(fortCost('wall', 11)).toBe(0);
    expect(fortTotalCost()).toBe(129501);
  });

  it('0단계 효과는 요새 없음과 같음, 최대 효과는 기획 표 그대로', () => {
    expect(fortEffects({})).toEqual({ linePct: 0, waveHealPct: 0, dmgCut: 0, lastScaleMs: 0, startCardTier: 0, freeRerolls: 0, cardSlots: 4 });
    const m = fortEffects(FORT_FULL);
    expect(m.linePct).toBeCloseTo(0.15);
    expect(m.waveHealPct).toBeCloseTo(0.01);
    expect(m.dmgCut).toBeCloseTo(0.05);
    expect(m.lastScaleMs).toBe(900);
    expect(m.startCardTier).toBe(3);
    expect(m.freeRerolls).toBe(1);
    expect(m.cardSlots).toBe(5);
  });

  it('골드로만 한 단계씩, 최대에서 멈춤, 모자라면 실패', () => {
    let p = { ...defaultProgress(), gold: 2400, rubies: 999 };
    const a = upgradeFort(p, 'wall');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.progress.gold).toBe(1400);
    expect(a.progress.rubies).toBe(999);
    expect(fortLevel(a.progress, 'wall')).toBe(1);
    const b = upgradeFort(a.progress, 'wall');
    expect(b.ok).toBe(true);
    if (!b.ok) return;
    expect(upgradeFort(b.progress, 'wall')).toMatchObject({ ok: false, reason: 'gold' });
    p = { ...b.progress, gold: 1e7, ch2: { ...b.progress.ch2, fort: { map: 1 } } };
    expect(upgradeFort(p, 'map')).toMatchObject({ ok: false, reason: 'max' });
  });

  it('예전 저장(fort 없음)도 열리고, 이상한 값은 정리됨', () => {
    const base = defaultProgress();
    const old = JSON.parse(JSON.stringify(base));
    delete old.ch2.fort;
    const p = sanitize(old);
    expect(p.ch2.fort).toEqual({});
    expect(fortSum(p.ch2.fort)).toBe(0);
    expect(sanitizeFort({ wall: 99, repair: -3, plate: '2', hack: 5, map: 0.7 })).toEqual({ wall: 10, plate: 2 });
    expect(sanitizeFort(null)).toEqual({});
  });

  it('클라우드 합치기: 고른 쪽 요새 단계 그대로(다른 쪽과 섞지 않음), 다른 ch2 기록은 합침', () => {
    const a = defaultProgress();
    const chosen = { ...a, ch2: { cleared: [1], chests: [11], fort: { wall: 2 } } };
    const other = { ...a, ch2: { cleared: [2], chests: [], fort: { wall: 5, map: 1 } } };
    const r = mergeSides(chosen, other);
    expect(r.ch2.fort).toEqual({ wall: 2 });
    expect(r.ch2.cleared).toEqual([1, 2]);
  });
});
