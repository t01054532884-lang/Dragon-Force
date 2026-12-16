import type { Difficulty } from './economy';
import { hardStage } from './hardStages';
import { veryHardStage } from './veryHardStages';
import { REC_UP } from './hardStages';

// 개발 6단계 v1.2 10·11장 — 전투력(CP)과 권장 전투력. 진입 제한이 아닌 안내 수치.
// CP = 1000 × (A÷10)^0.75 × (H÷100)^0.35 × (V÷260)^0.15 × (1 + S)   (원문)
// A·H·V = 전투 시작 전 영구 능력치(연구소·영구 레벨·승급·장비). 전투 중 레벨업은 넣지 않는다.

export const CP_RULES = {
  /** S 보정(AI 1차안): 열린 5레벨 고유 성장 단계마다 +2%. 장착형 특수 스킬 S는 우선 0(제작자 임시). */
  perTier: 0.02,
};

export function combatPower(A: number, H: number, V: number, S: number): number {
  return Math.round(1000 * Math.pow(A / 10, 0.75) * Math.pow(H / 100, 0.35) * Math.pow(V / 260, 0.15) * (1 + S));
}

/**
 * 1~20단계 쉬움 권장 CP — v1.3 임시값(제작자 2026-11-18). v1.2 표(900~5,000)는 장비가 비율 보너스로 바뀌며 레드 최대 성장(약 2,700)으로 닿지 않아 교체.
 * 입장 제한이 아닌 참고 수치. 몬스터 능력치와 연결되지 않는다. 클리어 시간 실측으로 다시 맞춘다.
 * 어려움 ×1.5, 매우 어려움 ×2.2는 아직 확정 아님(해당 난이도 구현 때 다시 설정).
 */
export const RECOMMENDED_EASY = [900, 960, 1020, 1080, 1150, 1220, 1300, 1380, 1460, 1550, 1640, 1730, 1820, 1920, 2020, 2120, 2220, 2320, 2410, 2500,
  // 21~30(기획서 v0.3 4-1): 2,500에서 +80/단계(× REC_UP 1.2 → 3,096 … 3,960)
  2580, 2660, 2740, 2820, 2900, 2980, 3060, 3140, 3220, 3300,
  // 31~35(1.0.9, 31-35 기획서 3-1): 같은 +80/단계(× REC_UP 1.2 → 4,056 … 4,440)
  3380, 3460, 3540, 3620, 3700,
  // 36~40(1.1.3 기획서 1-5): 같은 +80/단계(× REC_UP 1.2 → 4,536 … 4,920)
  3780, 3860, 3940, 4020, 4100];
const DIFF_MULT: Record<Difficulty, number> = { easy: 1, hard: 1.5, extreme: 2.2 };

/**
 * 어려움은 단계별 배율 ×1.50~×2.00(어려움 기획서 4장, 2026-11-21) × 1.2, 쉬움 6~20단계 × 1.2(2026-11-27 REC_UP),
 * 매우 어려움 = 어려움 × 1.05(표에 이미 곱해 둠).
 * 어려움·매우 어려움 21~40은 아래 HARD_S2_REC 직선(1.0.9).
 */
/**
 * 어려움·매우 어려움 21~40 권장(1.0.9 제작자 "21 권장 6,200은 너무 높다" → 기획팀 21-40 완화안): 6,000 + 60×(단계−20), 매우 어려움 ×1.05.
 * HARD_S2_REC_ADJ: 봇 측정으로 목표가 안 나오는 단계만 +40까지 올림(적을 더 깎기 전에).
 */
export const HARD_S2_REC = { base: 6000, perStage: 60, vhMult: 1.05, from: 21, to: 40 };
export const HARD_S2_REC_ADJ: Record<number, number> = {};
export function recommendedCp(stageId: number, d: Difficulty): number {
  if (d !== 'easy' && stageId >= HARD_S2_REC.from) {
    const st = Math.min(HARD_S2_REC.to, stageId);
    const hard = HARD_S2_REC.base + HARD_S2_REC.perStage * (st - 20) + (HARD_S2_REC_ADJ[st] ?? 0);
    return Math.round(d === 'extreme' ? hard * HARD_S2_REC.vhMult : hard);
  }
  const s = Math.max(1, Math.min(RECOMMENDED_EASY.length, stageId));
  const m = d === 'hard' ? hardStage(s).recommendedPowerMultiplier * REC_UP.mult
    : d === 'extreme' ? veryHardStage(s).recommendedPowerMultiplier
    : DIFF_MULT[d] * (s >= REC_UP.easyFrom ? REC_UP.mult : 1);
  return Math.round(RECOMMENDED_EASY[s - 1] * m);
}

/** 입장 비교 문구(원문 계산기): 100% 이상 권장 이상 · 80% 이상 도전 가능 · 그 아래 성장 권장. 입장은 항상 허용. */
export function cpVerdict(cp: number, rec: number): { text: string; color: string } {
  const r = cp / rec;
  if (r >= 1) return { text: '권장 이상', color: '#5bd69a' };
  if (r >= 0.8) return { text: '도전 가능', color: '#ffd34d' };
  return { text: '성장 권장', color: '#ff6b6b' };
}
