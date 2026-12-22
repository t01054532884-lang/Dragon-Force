import { describe, expect, it } from 'vitest';
import { CH2_WALL, wallDamageMult, wallHealAmount } from '../src/systems/ch2Wall';
import { SIGNATURE_RULES } from '../src/data/signature';

describe('챕터 2 성벽 회복 · 피해 감소 상한', () => {
  it('화이트 필살기 한 번 = 성벽 최대치 3%', () => {
    const pct = SIGNATURE_RULES.heal + 0.05;
    expect(wallHealAmount(1000, 500, pct, 0)).toBeCloseTo(30, 5);
  });
  it('10초 동안 합쳐서 5%까지, 가득이면 0', () => {
    expect(wallHealAmount(1000, 500, 1, 0)).toBeCloseTo(50, 5);
    expect(wallHealAmount(1000, 500, 0.35, 40)).toBeCloseTo(10, 5);
    expect(wallHealAmount(1000, 500, 0.35, 50)).toBe(0);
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
