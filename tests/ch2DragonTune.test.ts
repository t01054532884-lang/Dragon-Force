import { describe, expect, it } from 'vitest';
import { CH2_BASIC_MULT, CH2_CRIMSON_ARC, CH2_GEARS_TURRET_COEF, CH2_UNIQUE1_DMG } from '../src/data/chapter2';
import { UNIQUE_TUNE } from '../src/dev/defenseUnique';
import { DRAGONS } from '../src/data/dragons';

// 챕터 2 드래곤 1단계 조절(기획 7d5f878): 챕터 2 전용 표, 챕터 1 드래곤 값은 그대로
describe('챕터 2 드래곤 1단계 조절', () => {
  it('기본 공격 배율은 있는 드래곤만, 모두 1 이상', () => {
    for (const [id, m] of Object.entries(CH2_BASIC_MULT)) {
      expect(DRAGONS[id as keyof typeof DRAGONS], id).toBeTruthy();
      expect(m!).toBeGreaterThanOrEqual(1);
    }
    expect(CH2_UNIQUE1_DMG).toBe(1.1);
  });
  it('기어스 포탑 계수는 챕터 2만 0.145(2단계), 챕터 1 표는 0.2 그대로', () => {
    expect(CH2_GEARS_TURRET_COEF).toBe(0.145);
    const lv = (DRAGONS.gears.basic as unknown as { levels: { coef: number }[] }).levels;
    if (lv) expect(lv[0].coef).toBe(0.2);
  });
  it('2단계(기획 8-7절): 블랙 폭발 0.47, 크림슨 챕터 2 베기 폭 2.75 · 챕터 1 표는 그대로(artArc 없음)', () => {
    expect(UNIQUE_TUNE.black.blastCoef).toBe(0.47);
    expect(CH2_CRIMSON_ARC).toBe(2.75);
    const lv = (DRAGONS.crimson.basic as unknown as { levels: { melee?: { arc: number; artArc?: number } }[] }).levels;
    expect(lv[0].melee!.arc).toBe(2.2);
    for (const L of lv) expect(L.melee?.artArc, 'chapter 1 crimson').toBeUndefined();
  });
});
