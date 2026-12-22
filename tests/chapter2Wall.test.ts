import { describe, expect, it } from 'vitest';
import { CH2_WALL, guardStopsPierce, wallAlwaysMult, wallDamageMult, wallHealAmount, wallShare } from '../src/systems/ch2Wall';
import { SIGNATURE_RULES } from '../src/data/signature';
import { subTraits, subTraitBonus } from '../src/systems/ch2SubTraits';
import { DRAGONS, NO_TRAITS } from '../src/data/dragons';

describe('챕터 2 성벽 회복 · 피해 감소 상한', () => {
  it('화이트 필살기 한 번 = 성벽 최대치 3%', () => {
    const pct = SIGNATURE_RULES.heal + 0.05;
    expect(wallHealAmount(1000, 500, pct, 0)).toBeCloseTo(30, 5);
  });
  it('10초 동안 합쳐서 4%까지, 가득이면 0', () => {
    expect(CH2_WALL.healCap).toBe(0.04);
    expect(wallHealAmount(1000, 500, 1, 0)).toBeCloseTo(40, 5);
    expect(wallHealAmount(1000, 500, 0.35, 30)).toBeCloseTo(10, 5);
    expect(wallHealAmount(1000, 500, 0.35, 40)).toBe(0);
    expect(wallHealAmount(1000, 995, 0.35, 0)).toBeCloseTo(5, 5);
    expect(wallHealAmount(1000, 0, 0.35, 0)).toBe(0);
  });
  it('필살기 감소는 겹쳐도 더하지 않음(화이트 둘 = 30%), 스톤과 곱해도 40%까지', () => {
    expect(wallDamageMult([], false)).toBe(1);
    expect(wallDamageMult([], true)).toBeCloseTo(0.85, 5);
    expect(wallDamageMult([0.3, 0.3], false)).toBeCloseTo(0.7, 5);
    expect(wallDamageMult([0.3, 0.9], false)).toBeCloseTo(0.6, 5);
    expect(wallDamageMult([0.3], true)).toBeCloseTo(1 - CH2_WALL.cutMax, 5);
  });
});

describe('챕터 2 상시 감소 · 가시는 최대 체력 비율로', () => {
  const m = (hp: number, taken = 1, thorns = 0, weakCut = 0) => ({ hp, taken, thorns, weakCut });
  it('한 마리만 갑옷이 좋으면 그 몫만큼만', () => {
    expect(wallAlwaysMult([m(100, 0.7), m(100), m(100)], false)).toBeCloseTo(0.9, 5);
    expect(wallAlwaysMult([m(200, 0.7), m(100), m(100)], false)).toBeCloseTo(0.85, 5);
  });
  it('샌드 약화 감소는 약화된 적에게만, 같은 비율', () => {
    expect(wallAlwaysMult([m(100, 1, 0, 0.3), m(100), m(100)], false)).toBe(1);
    expect(wallAlwaysMult([m(100, 1, 0, 0.3), m(100), m(100)], true)).toBeCloseTo(0.9, 5);
  });
  it('가시도 그 드래곤 몫만큼', () => {
    expect(wallShare([m(100, 1, 0.3), m(100), m(100)], (x) => x.thorns)).toBeCloseTo(0.1, 5);
  });
  it('모두 곱해도 40%까지(12/22 50% → 40%), 필살기 · 스톤만도 40%까지', () => {
    expect(wallDamageMult([0.4], true, 1)).toBeCloseTo(0.6, 5);
    expect(wallDamageMult([0.4], true, 0.6)).toBeCloseTo(1 - CH2_WALL.cutAllMax, 5);
    expect(wallDamageMult([], false, 0.8)).toBeCloseTo(0.8, 5);
  });
});

describe('챕터 2 장비 · 룬 회복은 10초 2%까지', () => {
  it('흡혈 · 신성한 빛은 2%, 다른 회복은 남은 4%까지', () => {
    expect(wallHealAmount(1000, 500, 1, 0, 0, true)).toBeCloseTo(20, 5);
    expect(wallHealAmount(1000, 500, 1, 20, 20, true)).toBe(0);
    expect(wallHealAmount(1000, 500, 1, 20, 20, false)).toBeCloseTo(20, 5);
  });
});

describe('챕터 2 방패병은 관통을 막음', () => {
  it('정면 · 방패가 살아 있을 때만, HP 절반 아래면 지나감', () => {
    expect(guardStopsPierce(0.4, true, 100, 100)).toBe(true);
    expect(guardStopsPierce(0.4, false, 100, 100)).toBe(false);
    expect(guardStopsPierce(0, true, 100, 100)).toBe(false);
    expect(guardStopsPierce(0.4, true, 40, 100)).toBe(false);
  });
});

describe('챕터 2 보조 특성', () => {
  it('피해가 아닌 효과는 옆 칸 배율만큼', () => {
    const t = { ...NO_TRAITS, poisonDurMult: 1.3, killHealChance: 0.1, chainRelief: 0.2, intervalMult: 0.9 };
    const s = subTraits(t, 0.6);
    expect(s.poisonDurMult).toBeCloseTo(1.18, 5);
    expect(s.killHealChance).toBeCloseTo(0.06, 5);
    expect(s.chainRelief).toBeCloseTo(0.12, 5);
    expect(s.intervalMult).toBeCloseTo(0.94, 5);
  });
  it('피해 특성은 보조 자기 특성으로, 지속 피해 제외', () => {
    const e = { hp: 100, maxHp: 100, burnCount: 0, slowed: false, rooted: false, rank: 'elite' };
    const chrono = DRAGONS.chrono;
    expect(subTraitBonus(chrono, 1, NO_TRAITS, e, 'basic', 'basic')).toBeCloseTo(chrono.trait.value, 5);
    expect(subTraitBonus(chrono, 1, NO_TRAITS, e, 'dot', 'poison')).toBe(0);
    expect(subTraitBonus(chrono, 1, NO_TRAITS, { ...e, rank: 'normal' }, 'basic', 'basic')).toBe(0);
  });
});

describe('챕터 2 장비 회복 성벽 비율', () => {
  it('흡혈 · 룬은 같은 양이어도 성벽에 0.4배', () => {
    expect(CH2_WALL.gearHealK).toBe(0.4);
    expect(CH2_WALL.cutAllMax).toBe(0.4);
    const plain = wallHealAmount(1000, 500, 0.01, 0);
    expect(wallHealAmount(1000, 500, 0.01, 0, 0, true)).toBeCloseTo(plain * 0.4, 5);
  });
});
