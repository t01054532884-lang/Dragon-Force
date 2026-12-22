/**
 * 챕터 2 성벽 효과 안내(1팀 12/22 B안 — 문구는 1팀, 화면 배치는 2팀). 편대 화면 가운데, 출전 칸 기준 항상 한 줄.
 * 효과 자체(스톤 일반 몹 성벽 피해 감소, 회복 스킬 → 성벽)는 1팀 defense.ts. 숫자 15%는 측정 뒤 확정 [임시],
 * 화이트 문구는 필살기 받는 피해 감소가 성벽에 걸리는지 1팀 확인 뒤 확정(관리자팀 12/22)
 */
import type { DragonId } from '../data/dragons';

export type Ch2WallEffect = 'guard' | 'heal';

/** 성벽 효과가 있는 드래곤(카드의 작은 방패 표시도 이 표) */
export const CH2_WALL_EFFECT: Partial<Record<DragonId, Ch2WallEffect>> = {
  stone: 'guard',
  white: 'heal',
  crimson: 'heal',
};

export const CH2_WALL_TEXT = {
  guard: '성벽에 부딪히는 일반 몹 피해 15% 감소',
  heal: '회복 스킬이 성벽을 채워요',
  both: '성벽 효과: 일반 몹 피해 15% 감소 · 회복', // 둘 다 있으면 짧게 묶어 한 줄(관리자팀 12/22)
} as const;

/** 출전 칸의 드래곤 → 안내 한 줄(없으면 null). 이름은 빼고(카드에 방패 표시) 효과만 */
export function ch2WallNote(ids: readonly (DragonId | null)[]): string | null {
  const has = new Set(ids.map((id) => (id ? CH2_WALL_EFFECT[id] : undefined)).filter(Boolean));
  if (has.has('guard') && has.has('heal')) return CH2_WALL_TEXT.both;
  if (has.has('guard')) return CH2_WALL_TEXT.guard;
  if (has.has('heal')) return CH2_WALL_TEXT.heal;
  return null;
}
