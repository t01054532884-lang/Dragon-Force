/**
 * 챕터 2 성벽 회복 · 피해 감소 규칙(관리자팀 12/22 B안 — 설명에 적힌 회복 · 피해 감소가 챕터 2에서만 안 되던 오류).
 * 드래곤 회복(최대 HP 비율) → 성벽 회복, 필살기 '받는 피해 감소' · 스톤 → 성벽이 받는 피해 감소. 값은 [임시]
 */
export const CH2_WALL = {
  /** 화이트 필살기(최대 HP 30% + 5%)가 성벽 최대치 3%가 되는 비율 */
  healK: 0.03 / 0.35,
  /** 최근 healWinMs 동안 성벽 최대치의 healCap까지(여러 마리 · 연속 발동 · 흡혈 모두 합쳐서) */
  healCap: 0.05,
  healWinMs: 10_000,
  /** 필살기 받는 피해 감소는 겹쳐도 더하지 않고 가장 큰 것 하나(화이트 30% · 스톤 40%), 그래도 이만큼까지 */
  guardMax: 0.4,
  /** 스톤이 편대에 있으면 일반 몹 박치기 −15%(한 번만) */
  stoneCut: 0.15,
  /** 둘을 곱해도 합쳐서 이만큼까지 */
  cutMax: 0.4,
};

/** 이번 회복으로 실제로 찰 성벽 HP. used = 최근 healWinMs 동안 이미 찬 양 */
export function wallHealAmount(lineMax: number, lineHp: number, pct: number, used: number): number {
  if (!(pct > 0) || lineMax <= 0 || lineHp <= 0) return 0;
  return Math.max(0, Math.min(lineMax * pct * CH2_WALL.healK, lineMax * CH2_WALL.healCap - used, lineMax - lineHp));
}

/** 성벽이 받는 피해 배율. guards = 지금 켜진 필살기 피해 감소들, stone = 스톤 감소가 걸리는 피해(일반 몹 박치기)인지 */
export function wallDamageMult(guards: number[], stone: boolean): number {
  const g = Math.min(CH2_WALL.guardMax, Math.max(0, ...guards));
  const m = (1 - g) * (stone ? 1 - CH2_WALL.stoneCut : 1);
  return Math.max(1 - CH2_WALL.cutMax, m);
}
