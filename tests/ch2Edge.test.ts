import { describe, expect, it } from 'vitest';
import { CH2_EDGE } from '../src/data/chapter2';

// 챕터 2 개성 보강(관리자팀 12/24): 크림슨 엘리트 · 보스, 크로노 느려진 적. 한 번에 10~15% 안, 다른 드래곤 · 챕터 1은 그대로
describe('챕터 2 개성 보강', () => {
  it('크림슨 엘리트 · 보스 +10~15%, 크로노 느려진 적 +10~15%', () => {
    expect(CH2_EDGE.crimson?.ranked).toBeGreaterThanOrEqual(0.1);
    expect(CH2_EDGE.crimson?.ranked).toBeLessThanOrEqual(0.15);
    expect(CH2_EDGE.chrono?.slowed).toBeGreaterThanOrEqual(0.1);
    expect(CH2_EDGE.chrono?.slowed).toBeLessThanOrEqual(0.15);
  });
  it('기어스 · 블랙은 건드리지 않음', () => {
    expect(Object.keys(CH2_EDGE).sort()).toEqual(['chrono', 'crimson']);
  });
});
