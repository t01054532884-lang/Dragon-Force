import { describe, expect, it } from 'vitest';
import { COOLDOWN_FLOOR, cooldownMult } from '../src/data/stats';
import { itemValues } from '../src/data/equipment';
import { runeEffects } from '../src/data/runes';
import { SKILL } from '../src/data/upgrades';

describe('쿨감 하한(12/20)', () => {
  // 실제 최대 세팅: 전설 Lv.10 목걸이 쿨감 + 서리 발톱(특화 쿨감) + 별의 마력 룬 만렙(곱) → 고대의 시계 5레벨(−0.25)
  const neck = itemValues('rune', 'legendary', 10).b / 100;
  const claw = itemValues('frost_claw', 'legendary', 10).extra!.value / 100;
  const rune = runeEffects({ starMana: 10 }).cooldown;
  const realMin = (1 - neck) * (1 - claw) * (1 - rune) - 0.25;

  it('실제 최대 세팅은 약 0.5배로 하한(0.4) 위', () => {
    expect(realMin).toBeGreaterThan(COOLDOWN_FLOOR);
    expect(realMin).toBeLessThan(0.52);
  });

  it('배율이 아무리 낮아도 0.4배 아래로 안 내려감', () => {
    expect(cooldownMult({ cooldownMult: 0.05 })).toBe(COOLDOWN_FLOOR);
    expect(cooldownMult({ cooldownMult: -1 })).toBe(COOLDOWN_FLOOR);
    expect(cooldownMult({ cooldownMult: 0.75 })).toBe(0.75);
  });

  it('메테오 5레벨은 쿨감 최대에서도 1.2초 이상, 하한에서도 1.2초 이상', () => {
    expect(SKILL.meteor.interval(5) * realMin).toBeGreaterThanOrEqual(1200);
    expect(SKILL.meteor.interval(5) * COOLDOWN_FLOOR).toBeGreaterThanOrEqual(1200);
  });
});
