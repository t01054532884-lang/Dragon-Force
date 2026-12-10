import { describe, expect, it } from 'vitest';
import {
  HARD_PACE, hardStage, S2_BOSS_EASE, S2_ELITE_EASE, S2_HARD_BOSS, S2_HARD_BOSS_EASE, S2_HARD_ELITE, S2_HARD_ELITE_DMG, S2_HARD_NORMAL_DMG, S2_VH_BOSS_CAP, S2_VH_BOSS_EASE, s2BossAtk,
} from '../src/data/hardStages';
import { veryHardStage, VERY_HARD_PACE } from '../src/data/veryHardStages';

// 1.0.9 어려움·매우 어려움 21~30 완화(관리자팀 A안·1안, 봇 H=3 단계별 20판)
describe('21~30 완화 값', () => {
  it('보스 공격 ×0.5 · 보스전 잡몹·발사 간격은 그대로', () => {
    expect(S2_BOSS_EASE).toEqual({ atk: 0.5, adds: 1, shotEvery: 1 });
  });

  it('어려움 보스·엘리트 체력 = 기획 표 × 단계별 완화', () => {
    for (let id = 21; id <= 30; id++) {
      const p = hardStage(id).pace!;
      expect(p.bossHp).toBeCloseTo(HARD_PACE.bossHp * S2_HARD_BOSS[id] * S2_HARD_BOSS_EASE[id]);
      expect(p.eliteHp).toBeCloseTo(HARD_PACE.eliteHp * S2_HARD_ELITE * (S2_ELITE_EASE[id] ?? 1));
    }
    expect(S2_HARD_BOSS_EASE[21]).toBe(0.64);
    expect(S2_HARD_BOSS_EASE[25]).toBe(0.725); // 1.1.0 22~29 절반 되돌리기(0.45 → 0.725)
  });

  it('매우 어려움 보스 체력 = min(표, 상한) × 매우 어려움 완화', () => {
    for (let id = 21; id <= 30; id++) {
      const p = veryHardStage(id).pace!;
      expect(p.bossHp).toBeCloseTo(VERY_HARD_PACE.bossHp * Math.min(S2_HARD_BOSS[id], S2_VH_BOSS_CAP) * S2_VH_BOSS_EASE[id]);
    }
  });

  it('완화 범위: 보스 ×0.4 이상(매우 어려움 28만 0.42), 엘리트 ×0.5 이상, 일반 몹 ×0.6 이상', () => {
    for (let id = 21; id <= 30; id++) {
      expect(S2_HARD_BOSS_EASE[id]).toBeGreaterThanOrEqual(0.45);
      expect(S2_VH_BOSS_EASE[id]).toBeGreaterThanOrEqual(0.4);
      expect(S2_ELITE_EASE[id] ?? 1).toBeGreaterThanOrEqual(0.5);
      expect(S2_HARD_NORMAL_DMG[id] ?? 1).toBeGreaterThanOrEqual(0.6);
    }
    // 일반 몹은 일반 몹이 막던 단계만(21·23은 그대로)
    expect(S2_HARD_NORMAL_DMG[21]).toBeUndefined();
    expect(S2_HARD_NORMAL_DMG[23]).toBeUndefined();
  });

  it('엘리트 피해 배율은 어려움 27·28만(1.1.0 0.7 → 0.85, 매우 어려움·다른 단계는 없음)', () => {
    expect(S2_HARD_ELITE_DMG).toEqual({ 27: 0.85, 28: 0.85 });
    for (let id = 21; id <= 30; id++) {
      expect(hardStage(id).pace!.eliteDmg).toBe(S2_HARD_ELITE_DMG[id]);
      expect(veryHardStage(id).pace!.eliteDmg).toBeUndefined();
    }
  });

  it('1.1.0 절반 되돌리기는 22~29만: 보스 공격 0.75, 21·30·31~35는 0.5 그대로', () => {
    for (let id = 22; id <= 29; id++) expect(s2BossAtk(id)).toBe(0.75);
    for (const id of [21, 30, 31, 32, 33, 34, 35]) expect(s2BossAtk(id)).toBe(0.5);
    expect(S2_HARD_BOSS_EASE[21]).toBe(0.64);
    expect(S2_HARD_BOSS_EASE[30]).toBe(0.6);
    expect(S2_VH_BOSS_EASE[21]).toBe(0.55);
    expect(S2_VH_BOSS_EASE[30]).toBe(0.42);
    expect(S2_ELITE_EASE[30]).toBe(0.5);
    expect(S2_HARD_NORMAL_DMG[30]).toBe(0.7);
  });

  it('1~20단계는 그대로(21+ 전용 표가 없음)', () => {
    for (const k of Object.keys({ ...S2_HARD_BOSS_EASE, ...S2_VH_BOSS_EASE, ...S2_ELITE_EASE, ...S2_HARD_NORMAL_DMG, ...S2_HARD_ELITE_DMG })) expect(+k).toBeGreaterThan(20);
    expect(hardStage(20).pace).toBeUndefined();
  });
});
