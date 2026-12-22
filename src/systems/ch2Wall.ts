/**
 * 챕터 2 성벽 회복 · 피해 감소 규칙(관리자팀 12/22 B안 — 설명에 적힌 회복 · 피해 감소가 챕터 2에서만 안 되던 오류).
 * 드래곤 회복(최대 HP 비율) → 성벽 회복, 필살기 '받는 피해 감소' · 스톤 → 성벽이 받는 피해 감소. 값은 [임시]
 */
export const CH2_WALL = {
  /** 화이트 필살기(최대 HP 30% + 5%)가 성벽 최대치 3%가 되는 비율 */
  healK: 0.03 / 0.35,
  /** 최근 healWinMs 동안 성벽 최대치의 healCap까지(여러 마리 · 연속 발동 · 흡혈 모두 합쳐서). 관리자팀 12/22: 5% → 4% */
  healCap: 0.04,
  /** 그중 장비 · 룬 회복(무기 흡혈 · 신성한 빛)은 이만큼까지 */
  gearHealCap: 0.02,
  /** 장비 · 룬 회복이 성벽으로 바뀌는 비율(healK에 한 번 더 곱함). 12/22 측정: 최고 장비로 2-20 한 판 성벽 43% 회복 → 목표 15~20% */
  gearHealK: 0.4,
  healWinMs: 10_000,
  /** 필살기 받는 피해 감소는 겹쳐도 더하지 않고 가장 큰 것 하나(화이트 30% · 스톤 40%), 그래도 이만큼까지 */
  guardMax: 0.4,
  /** 스톤이 편대에 있으면 일반 몹 박치기 −15%(한 번만) */
  stoneCut: 0.15,
  /** 둘을 곱해도 합쳐서 이만큼까지 */
  cutMax: 0.4,
  /** 상시 감소(장비 · 룬 · 특성의 받는 피해 감소)까지 모두 곱해도 이만큼까지(관리자팀 12/22) */
  cutAllMax: 0.4, // 12/22 측정: 장비 탱커에서 감소를 끄면 성벽 36% → 20%(회복 끈 것보다 큼) → 50% → 40%
};

/** 편대 한 마리: 최대 체력(성벽 몫), 받는 피해 배율, 가시, 약화된 적 피해 감소(샌드 특성) */
export interface WallMember { hp: number; taken: number; thorns: number; weakCut: number }

/** 세 마리 값을 최대 체력 비율로 평균(한 마리만 좋은 갑옷이어도 세 마리분이 되지 않게) */
export function wallShare(ms: WallMember[], f: (m: WallMember) => number): number {
  const tot = ms.reduce((a, m) => a + Math.max(0, m.hp), 0);
  if (tot <= 0) return ms.length ? f(ms[0]) : 0;
  return ms.reduce((a, m) => a + Math.max(0, m.hp) * f(m), 0) / tot;
}

/** 상시 감소 배율: 받는 피해 배율 평균 × (약화된 적이면) 샌드 몫 */
export function wallAlwaysMult(ms: WallMember[], weakened: boolean): number {
  return wallShare(ms, (m) => m.taken) * (weakened ? wallShare(ms, (m) => 1 - m.weakCut) : 1);
}

/** 이번 회복으로 실제로 찰 성벽 HP. used = 최근 healWinMs 동안 이미 찬 양 */
export function wallHealAmount(lineMax: number, lineHp: number, pct: number, used: number, gearUsed = 0, gear = false): number {
  if (!(pct > 0) || lineMax <= 0 || lineHp <= 0) return 0;
  const room = Math.min(lineMax * CH2_WALL.healCap - used, gear ? lineMax * CH2_WALL.gearHealCap - gearUsed : Infinity);
  return Math.max(0, Math.min(lineMax * pct * CH2_WALL.healK * (gear ? CH2_WALL.gearHealK : 1), room, lineMax - lineHp));
}

/** 성벽이 받는 피해 배율. guards = 지금 켜진 필살기 피해 감소들, stone = 스톤 감소가 걸리는 피해(일반 몹 박치기)인지 */
export function wallDamageMult(guards: number[], stone: boolean, always = 1): number {
  const g = Math.min(CH2_WALL.guardMax, Math.max(0, ...guards));
  const m = Math.max(1 - CH2_WALL.cutMax, (1 - g) * (stone ? 1 - CH2_WALL.stoneCut : 1));
  return Math.max(1 - CH2_WALL.cutAllMax, m * always);
}

/** 챕터 2 방패병(관리자팀 12/22): 관통 공격이 방패병 정면에 닿으면 멈춤. 방패가 깨지면(HP가 이 비율 이하) 지나감. 관통하는 드래곤 모두 같은 규칙 [임시] */
export const CH2_GUARD = { breakAt: 0.5 };

export function guardStopsPierce(guard: number, front: boolean, hp: number, maxHp: number): boolean {
  return guard > 0 && front && hp > maxHp * CH2_GUARD.breakAt;
}
