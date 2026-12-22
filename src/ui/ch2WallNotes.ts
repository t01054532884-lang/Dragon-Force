/**
 * 챕터 2 성벽 효과 안내(1팀 12/22 B안 — 효과는 1팀 defense.ts · src/systems/ch2Wall.ts, 화면 배치는 2팀). 편대 화면 가운데, 출전 칸 기준 항상 한 줄.
 * 숫자는 규칙 표에서 읽는다(문구와 실제 값이 어긋나지 않게): 스톤 박치기 감소 CH2_WALL.stoneCut, 필살기 받는 피해 감소
 * SIGNATURE_RULES.healGuardReduce(화이트) · guardReduce(스톤).
 * 12/22 관리자팀 정정: 챕터 2 필살기는 전술 카드 "필살기"로 가운데(주력)만 씀(제작자 12/18) — 옆 칸 필살기는 안 나감(defense.ts ultButton false).
 * 그래서 화이트·크림슨(필살기로 회복)은 가운데일 때만, 스톤 박치기 감소는 어느 칸이든(defense.ts ids.includes('stone')).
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

/** 1팀이 옆 칸 화이트 특성(처치하면 성벽 회복)을 켜면 true(그 커밋 전에는 안내 안 함, 관리자팀 12/22) */
export const WHITE_SIDE_HEAL = false;

/** 한 줄 문구(번역 사전 키는 숫자 자리를 {0} · {1}로) */
export const ch2WallText = {
  stoneMain: (): string => `일반 몹 박치기 피해 ${pct(CH2_WALL.stoneCut)}% 감소, 필살기 카드를 쓰면 ${pct(SIGNATURE_RULES.guardReduce)}% 감소`,
  stoneSide: (): string => `일반 몹 박치기 피해 ${pct(CH2_WALL.stoneCut)}% 감소`,
  whiteMain: (): string => `필살기 카드를 쓰면 성벽을 회복하고 받는 피해 ${pct(SIGNATURE_RULES.healGuardReduce)}% 감소`,
  whiteSide: (): string => '적을 처치하면 성벽을 조금 회복',
  crimsonMain: (): string => '필살기 카드를 쓰면 흡수 회복이 성벽을 채워요',
  /** 스톤(옆) + 가운데 회복 드래곤 */
  bothCard: (): string => `성벽 효과: 일반 몹 피해 ${pct(CH2_WALL.stoneCut)}% 감소 · 필살기 카드로 회복`,
  /** 스톤 + 옆 칸 화이트(WHITE_SIDE_HEAL) */
  bothKill: (): string => `성벽 효과: 일반 몹 피해 ${pct(CH2_WALL.stoneCut)}% 감소 · 처치하면 회복`,
};

/**
 * 편대 칸(화면 순서 [왼쪽, 가운데, 오른쪽]) → 실제로 걸리는 효과만 한 줄(없으면 null). 이름은 빼고(카드에 방패 표시) 효과만.
 * 가운데 = 주력(필살기 카드), 옆 = 보조(필살기 없음).
 */
export function ch2WallNote(slots: readonly (DragonId | null)[], whiteSideHeal = WHITE_SIDE_HEAL): string | null {
  const main = slots[1] ?? null;
  const side = [slots[0], slots[2]];
  const stone = slots.includes('stone');
  const mainHeal = main === 'white' || main === 'crimson';
  const sideWhite = whiteSideHeal && side.includes('white');
  if (main === 'stone' && !sideWhite) return ch2WallText.stoneMain();
  if (stone && mainHeal) return ch2WallText.bothCard();
  if (stone && sideWhite) return ch2WallText.bothKill();
  if (stone) return ch2WallText.stoneSide();
  if (main === 'white') return ch2WallText.whiteMain();
  if (main === 'crimson') return ch2WallText.crimsonMain();
  if (sideWhite) return ch2WallText.whiteSide();
  return null;
}
