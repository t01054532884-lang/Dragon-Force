import { describe, expect, it } from 'vitest';
import { MID_EASE } from '../src/data/stages';

// 1.0.5 쉬움 15·18단계 조정(관리자팀·제작자 확정 11/30) — 측정 근거 docs/SKILLS10.md 10절
describe('쉬움 단계별 조정 MID_EASE', () => {
  it('15단계: 일반 몹 피해 ×0.9, 엘리트·보스 체력 ×0.95', () => {
    expect(MID_EASE.normalDmg[15]).toBe(0.9);
    expect(MID_EASE.eliteHp[15]).toBe(0.95);
    expect(MID_EASE.bossHp[15]).toBe(0.95);
  });
  it('18단계: 엘리트·보스 체력 ×1.4, 공격력 ×1.15', () => {
    expect(MID_EASE.eliteHp[18]).toBe(1.4);
    expect(MID_EASE.bossHp[18]).toBe(1.4);
    expect(MID_EASE.eliteDmg[18]).toBe(1.15);
    expect(MID_EASE.bossDmg[18]).toBe(1.15);
  });
  it('다른 단계(1·16·17·19·20)는 바꾸지 않음, 물약 드롭은 그대로', () => {
    for (const k of ['normalDmg', 'eliteHp', 'bossHp', 'eliteDmg', 'bossDmg', 'potion'] as const) {
      for (const st of [1, 16, 17, 19, 20]) expect(MID_EASE[k][st]).toBeUndefined();
    }
    expect(Object.keys(MID_EASE.potion)).toHaveLength(0);
  });
});
