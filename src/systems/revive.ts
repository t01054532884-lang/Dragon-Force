/**
 * 1.1.3 뼈 병사 "다시 일어남"(기획서 1-2, 36~40 유일한 새 코드).
 * 처음 쓰러지면 그 자리에 뼈 더미가 ms 동안 남고, 그동안 안 맞으면 체력 hp(비율)로 한 번 다시 일어남.
 * 뼈 더미를 아무 공격으로 1번 맞히면 바로 진짜로 쓰러짐. 두 번째는 그냥 죽음. 경험치·처치 수는 최종 처치 때 한 번만.
 * 동시에 누운 뼈 더미는 화면 최대 MAX개(넘으면 그냥 죽음 — 성능 보호).
 */
export const REVIVE_RULE = { max: 8 } as const;

export interface ReviveTarget {
  rank: 'normal' | 'elite' | 'boss';
  revive?: { hp: number; ms: number };
  revived: boolean;
  pileLeft: number;
}

/** 이번 "쓰러짐"을 뼈 더미로 바꿀지(true면 보상·처치 수 없이 눕힌다) */
export function shouldPile(e: ReviveTarget, piles: number): boolean {
  return !!e.revive && e.rank === 'normal' && !e.revived && e.pileLeft <= 0 && piles < REVIVE_RULE.max;
}
