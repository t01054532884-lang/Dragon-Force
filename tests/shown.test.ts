import { describe, expect, it } from 'vitest';
import { SHOWN_SCALE, shownCeil, shownPower, shownValue } from '../src/data/shown';
import { recommendedCp, combatPower } from '../src/data/power';
import { loadout } from '../src/systems/Loadout';
import { defaultProgress } from '../src/systems/Progress';

describe('표기 수치 ×10(shownPower)', () => {
  it('×10 정수, 천 단위 쉼표', () => {
    expect(SHOWN_SCALE).toBe(10);
    expect(shownValue(13)).toBe(130);
    expect(shownValue(13.26)).toBe(133);
    expect(shownValue(0.04)).toBe(0);
    expect(shownPower(1217)).toBe('12,170');
    expect(shownPower(100)).toBe('1,000');
    expect(shownPower(13.0)).toBe('130');
    expect(shownPower(6960)).toBe('69,600');
    expect(shownPower(0)).toBe('0');
  });
  it('지금 HP는 올림(살아 있으면 0으로 안 보임), 0 이하는 0', () => {
    expect(shownCeil(0.01)).toBe('1');
    expect(shownCeil(100)).toBe('1,000');
    expect(shownCeil(99.95)).toBe('1,000');
    expect(shownCeil(99.94)).toBe('1,000');
    expect(shownCeil(99.9)).toBe('999');
    expect(shownCeil(-3)).toBe('0');
  });
  it('같은 화면의 전투력과 권장 전투력이 같은 단위(둘 다 ×10, 비교 결과가 그대로)', () => {
    const p = defaultProgress(0);
    const cp = loadout(p, 'red').cp;
    for (const d of ['easy', 'hard', 'extreme'] as const) {
      for (const stage of [1, 10, 20, 40]) {
        const rec = recommendedCp(stage, d);
        // 표기 비율 = 실제 비율(한쪽만 ×10이면 10배 어긋남)
        expect(shownValue(cp) / shownValue(rec)).toBeCloseTo(cp / rec, 2);
        expect(shownValue(cp) >= shownValue(rec)).toBe(cp >= rec);
      }
    }
    // 새 계정 레드: 실제 약 1,217 → 화면 약 12,170(로비 머리줄·드래곤·결과가 같은 함수)
    expect(shownValue(cp)).toBe(Math.round(cp * 10));
    expect(cp).toBeCloseTo(combatPower(loadout(p, 'red').stats.attack, 100, loadout(p, 'red').stats.speed, 0), 0);
  });
});
