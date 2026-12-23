import { describe, expect, it } from 'vitest';
import { CH2_EASY_BHP, CH2_EASY_ELHP, CH2_EASY_MIDHP, CH2_HARD, DEFENSE_STAGE_TUNE_EASY, DEFENSE_STAGE_TUNE_HARD } from '../src/data/chapter2';

// 12/23 관리자팀: 체력 배율을 역할별(마지막 보스 · 중간 보스 · 엘리트)로 나눔. 기준 단계 2-1 · 2-10 · 2-20은 셋이 같아 기준 결과가 그대로
describe('챕터 2 역할별 체력 배율', () => {
  it('기준 단계는 세 역할이 같은 값', () => {
    // 쉬움 2-1 마지막 보스는 12/23 관리자팀 결정으로 34,000(엘리트 · 중간은 기준값 그대로)
    expect(CH2_EASY_ELHP[0]).toBe(3.4);
    for (const n of [10, 20]) {
      expect(CH2_EASY_MIDHP[n - 1]).toBe(CH2_EASY_BHP[n - 1]);
      expect(CH2_EASY_ELHP[n - 1]).toBe(CH2_EASY_BHP[n - 1]);
    }
    // 어려움 2-1은 12/23 관리자팀 결정으로 따로 맞춤(마지막 보스 56,000 · 엘리트 예산 45). 2-10 · 2-20만 기준
    for (const n of [10, 20]) {
      expect(CH2_HARD.midHp[n - 1]).toBe(CH2_HARD.bossHp[n - 1]);
      expect(CH2_HARD.eliteHp[n - 1]).toBe(CH2_HARD.bossHp[n - 1]);
    }
    expect([CH2_EASY_BHP[9], CH2_EASY_BHP[19]]).toEqual([1.48, 1.45]);
    expect([CH2_HARD.bossHp[9], CH2_HARD.bossHp[19]]).toEqual([1.45, 1.07]);
  });
  it('20단계 모두 있고 0보다 큼', () => {
    for (const a of [CH2_EASY_BHP, CH2_EASY_MIDHP, CH2_EASY_ELHP, CH2_HARD.bossHp, CH2_HARD.midHp, CH2_HARD.eliteHp]) {
      expect(a).toHaveLength(20);
      for (const v of a) expect(v).toBeGreaterThan(0);
    }
  });
  it('쉬움 전용 피해 배율은 0.5 아래로 내리지 않음(한 번 맞아도 아무렇지 않은 적 금지)', () => {
    for (const t of [...Object.values(DEFENSE_STAGE_TUNE_EASY), ...Object.values(DEFENSE_STAGE_TUNE_HARD)]) for (const v of Object.values(t?.dmg ?? {})) expect(v).toBeGreaterThanOrEqual(0.5);
  });
});
