/**
 * 챕터 2 성벽 효과 안내(1팀 12/22 B안 — 효과는 1팀 defense.ts · src/systems/ch2Wall.ts, 화면 배치는 2팀). 편대 화면 가운데, 출전 칸 기준 항상 한 줄.
 * 숫자는 규칙 표에서 읽는다(문구와 실제 값이 어긋나지 않게): 스톤 박치기 감소 CH2_WALL.stoneCut, 필살기 받는 피해 감소
 * SIGNATURE_RULES.healGuardReduce(화이트) · guardReduce(스톤). 회복 · 흡수(크림슨) · 무기 흡혈은 성벽을 채움(관리자팀 12/22)
 */
import type { DragonId } from '../data/dragons';
import { SIGNATURE_RULES } from '../data/signature';
import { CH2_WALL } from '../systems/ch2Wall';

export type Ch2WallEffect = 'guard' | 'heal';

/** 성벽 효과가 있는 드래곤(카드의 작은 방패 표시도 이 표) */
export const CH2_WALL_EFFECT: Partial<Record<DragonId, Ch2WallEffect>> = {
  stone: 'guard',
  white: 'heal',
  crimson: 'heal',
};

const pct = (x: number): number => Math.round(x * 100);

/** 한 줄 문구(번역 사전 키는 숫자 자리를 {0} · {1}로) */
export const ch2WallText = {
  stone: (): string => `일반 몹 박치기 피해 ${pct(CH2_WALL.stoneCut)}% 감소, 필살기 동안 ${pct(SIGNATURE_RULES.guardReduce)}% 감소`,
  white: (): string => `회복하고, 필살기 동안 성벽 피해 ${pct(SIGNATURE_RULES.healGuardReduce)}% 감소`,
  crimson: (): string => '흡수 회복이 성벽을 채워요',
  /** 스톤 + 회복 드래곤: 짧게 묶어 한 줄(관리자팀 12/22) */
  both: (): string => `성벽 효과: 일반 몹 피해 ${pct(CH2_WALL.stoneCut)}% 감소 · 회복`,
};

/** 출전 칸의 드래곤 → 안내 한 줄(없으면 null). 이름은 빼고(카드에 방패 표시) 효과만. 화이트는 크림슨 효과를 포함 */
export function ch2WallNote(ids: readonly (DragonId | null)[]): string | null {
  const has = (id: DragonId): boolean => ids.includes(id);
  const heal = has('white') || has('crimson');
  if (has('stone') && heal) return ch2WallText.both();
  if (has('white')) return ch2WallText.white();
  if (has('stone')) return ch2WallText.stone();
  if (has('crimson')) return ch2WallText.crimson();
  return null;
}
