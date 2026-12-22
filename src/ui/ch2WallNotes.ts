/**
 * 챕터 2 성벽 효과 안내(1팀 12/22 B안 — 효과는 1팀 defense.ts · src/systems/ch2Wall.ts, 화면 배치는 2팀). 편대 화면 가운데, 출전 칸 기준 항상 한 줄.
 * 숫자는 규칙 표에서 읽는다(문구와 실제 값이 어긋나지 않게): 스톤 박치기 감소 CH2_WALL.stoneCut, 필살기 받는 피해 감소
 * SIGNATURE_RULES.healGuardReduce(화이트) · guardReduce(스톤).
 * 12/22 관리자팀 정정: 챕터 2 필살기는 전술 카드 "필살기"로 가운데(주력)만 씀(제작자 12/18) — 옆 칸 필살기는 안 나감(defense.ts ultButton false).
 * 스톤 박치기 감소는 어느 칸이든(defense.ts ids.includes('stone')). 회복: 화이트 = 필살기 카드 + 특성 처치 회복, 크림슨 = 기본 공격 흡수(BasicAttack drain) + 필살기 카드.
 * 옆 칸은 필살기 없이 특성만(1팀 ch2SubTraits.ts, 12/22 켬) — 켜졌는지는 1팀 설정 DEF_TUNE.noSubTraits를 읽음(관리자팀 12/22).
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

/**
 * 옆 칸 특성이 켜져 있는지(1팀 DEF_TUNE.noSubTraits의 반대). defense.ts는 시작 때 따로 읽히는 큰 파일이라(main.ts) 여기서 바로 가져오지 않고
 * 같은 모듈이 읽히면 값을 받아 둠 — 편대 화면이 열릴 때는 이미 읽혀 있음. 테스트(창 없음)에서는 읽지 않음.
 */
let sideTraits = false;
export const sideTraitsOn = (): boolean => sideTraits;
if (typeof window !== 'undefined') {
  void import('../dev/defense').then((m) => (sideTraits = !m.DEF_TUNE.noSubTraits)).catch(() => undefined);
}

/** 한 줄 문구(번역 사전 키는 숫자 자리를 {0} · {1}로) */
export const ch2WallText = {
  stoneMain: (): string => `일반 몹 박치기 피해 ${pct(CH2_WALL.stoneCut)}% 감소, 필살기 카드를 쓰면 ${pct(SIGNATURE_RULES.guardReduce)}% 감소`,
  /** 스톤 가운데 + 옆 칸 회복 드래곤 */
  stoneMainHeal: (): string => `일반 몹 박치기 피해 ${pct(CH2_WALL.stoneCut)}% 감소, 필살기 카드를 쓰면 ${pct(SIGNATURE_RULES.guardReduce)}% 감소 · 회복`,
  stoneSide: (): string => `일반 몹 박치기 피해 ${pct(CH2_WALL.stoneCut)}% 감소`,
  whiteMain: (): string => `필살기 카드를 쓰면 성벽을 회복하고 받는 피해 ${pct(SIGNATURE_RULES.healGuardReduce)}% 감소`,
  crimsonMain: (): string => '기본 공격과 필살기 카드로 성벽을 회복',
  whiteSide: (): string => '적을 처치하면 성벽을 조금 회복',
  crimsonSide: (): string => '기본 공격으로 성벽을 조금 회복',
  /** 스톤 옆 + 회복 드래곤(가운데 또는 옆) */
  both: (): string => `성벽 효과: 일반 몹 피해 ${pct(CH2_WALL.stoneCut)}% 감소 · 회복`,
};

/**
 * 편대 칸(화면 순서 [왼쪽, 가운데, 오른쪽]) → 실제로 걸리는 효과만 한 줄(없으면 null). 이름은 빼고(카드에 방패 표시) 효과만.
 * 가운데 = 주력(필살기 카드 + 특성), 옆 = 보조(특성만, sideOn일 때).
 */
export function ch2WallNote(slots: readonly (DragonId | null)[], sideOn = sideTraitsOn()): string | null {
  const main = slots[1] ?? null;
  const side = [slots[0], slots[2]];
  const stone = slots.includes('stone');
  const mainHeal = main === 'white' || main === 'crimson';
  const sideWhite = sideOn && side.includes('white');
  const sideCrimson = sideOn && side.includes('crimson');
  const sideHeal = sideWhite || sideCrimson;
  if (main === 'stone') return sideHeal ? ch2WallText.stoneMainHeal() : ch2WallText.stoneMain();
  if (stone && (mainHeal || sideHeal)) return ch2WallText.both();
  if (stone) return ch2WallText.stoneSide();
  if (main === 'white') return ch2WallText.whiteMain();
  if (main === 'crimson') return ch2WallText.crimsonMain();
  if (sideCrimson) return ch2WallText.crimsonSide(); // 화이트도 옆이면 처치 회복도 기본 공격으로 일어나니 이 줄이 둘 다 맞음
  if (sideWhite) return ch2WallText.whiteSide();
  return null;
}
