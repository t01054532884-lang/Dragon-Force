import { describe, expect, it } from 'vitest';
import { MEDAL_RULES, collapseReason, medalFor } from '../src/ui/defenseResultRules';

describe('챕터 2 결과 화면 규칙', () => {
  it('메달: 방어선 70% 이상 금 · 40% 이상 은 · 그 밖 동', () => {
    expect(medalFor(100)).toBe('gold');
    expect(medalFor(MEDAL_RULES.gold)).toBe('gold');
    expect(medalFor(69.9)).toBe('silver');
    expect(medalFor(MEDAL_RULES.silver)).toBe('silver');
    expect(medalFor(39.9)).toBe('bronze');
    expect(medalFor(0)).toBe('bronze');
  });
  it('어디서 무너졌나: 방어선 피해 1위 출처', () => {
    expect(collapseReason({ contact: 10, ranged: 50, elite: 5 })).toBe('원거리 몹 피해가 컸어요');
    expect(collapseReason({ contact: 90, ranged: 50, elite: 5 })).toBe('몸으로 부딪친 적의 피해가 컸어요');
    expect(collapseReason({ contact: 1, ranged: 1, elite: 1, bomber: 9 })).toBe('자폭하는 적의 피해가 컸어요');
    expect(collapseReason({ contact: 1, ranged: 1, elite: 1 }, 30)).toBe('보스 범위 공격 피해가 컸어요');
    expect(collapseReason({ contact: 0, ranged: 0, elite: 0 })).toBe('방어선이 버티지 못했어요');
  });
});
