import { DRAGONS, type DragonId } from '../data/dragons';
import { BULLET_ART, IMPACT } from '../dev/defenseAttackFx';
import { STRIKES } from '../dev/defenseStrike';
import { ELEMENT_ART } from '../fx/BattleFx';
import { CH2_ELEMENT_FX, ELEMENT_FX } from './cardEffect';
import { CH2_PER_DRAGON } from './artMemory';
import { ART_FILES } from './art';

/**
 * 챕터 2 전투 로딩 줄이기 2차(2팀 12/24, 관리자팀 승인 b · c): 출전한 세 드래곤과 그 판에 나올 수 있는 카드 그림만 읽는다.
 *
 * 드래곤 한 종만 쓰는 효과 그림(CH2_PER_DRAGON) — 출전하지 않은 드래곤 것은 읽지 않음.
 * 어느 드래곤이 쓰는지는 표에서 계산: 적중 그림(IMPACT) · 탄(BULLET_ART) · 강타(STRIKES) · 기본 공격 속성 폭발(ELEMENT_ART) ·
 * 카드 속성 그림(ELEMENT_FX) + 코드 안에서 드래곤으로 고르는 그림(EXTRA_NEED: BasicAttack · ultFx14).
 *
 * 계속 읽는 그림(여기 없음): 여러 드래곤 · 시너지 · 진화 · 필살기(Signature)가 같이 쓰는 그림 — 불바닥 · 중력 폭발 · 해금 빛 · 흰 별 ·
 * 역행 고리 · 브레스 고리 · 초승달 · 그림자 구슬 · 번개 · 바위 파동 · 독구름 · 물결 · 빛 방패 · 바람 칼날 · 얼음 결정 · 아케인 화살 · 브레스.
 * (필살기 대체 도형(makeSigTextures)이 그 키로 그림을 만들어 버려, 늦게 읽는 안전 길이 못 쓰는 그림은 모두 계속 읽음)
 *
 * 안전 길: 빼 둔 그림을 누가 찾으면(ensureCh2Art) 그때 읽는다 — 그 전까지는 지금처럼 대체 모양(쓰는 곳이 모두 textures.exists로 막힘).
 */
export { CH2_PER_DRAGON };
/** 표에 없는, 코드가 드래곤으로 고르는 그림(BasicAttack 694 · 966 · 1151, ultFx14 195 · 247 · 282) */
const EXTRA_NEED: Partial<Record<DragonId, string[]>> = {
  forge: ['fx-meteor-rock'],
  stone: ['fx-meteor-rock'],
  green: ['fx-venom-trail'],
  bloom: ['fx-heal-flower'],
  crimson: ['fx-crimson-slash'],
};

/** 이 드래곤이 출전하면 쓸 수 있는 효과 그림 키(표 전체 — CH2_PER_DRAGON 밖 키도 포함) */
export function dragonFx(id: DragonId): string[] {
  const d = DRAGONS[id];
  const tex = (d.basic as { texture: string }).texture;
  const el = d.element as string;
  return [IMPACT[id], BULLET_ART[id], STRIKES[id]?.art, ELEMENT_ART[tex], ELEMENT_FX[el], CH2_ELEMENT_FX[el], ...(EXTRA_NEED[id] ?? [])].filter((k): k is string => !!k);
}

/** 이 판(출전 ids)에서 읽지 않아도 되는 드래곤 전용 효과 그림 */
export function ch2SkipFx(ids: readonly string[]): Set<string> {
  const need = new Set(ids.flatMap((id) => (id in DRAGONS ? dragonFx(id as DragonId) : [])));
  return new Set(CH2_PER_DRAGON.filter((k) => !need.has(k)));
}

/** 고유 카드 아이콘(up-<드래곤>-<1|2>): 출전 드래곤 것만(카드는 출전 드래곤의 고유 강화만 나옴 — defenseLevelUp o.d) */
export const isUpIcon = (k: string): boolean => /^up-[a-z0-9]+-[12]$/.test(k);
export const upIconOwner = (k: string): string => k.slice(3, -2);
export function ch2ReadyFor(ready: readonly string[], ids: readonly string[]): string[] {
  return ready.filter((k) => !isUpIcon(k) || ids.includes(upIconOwner(k)));
}

/**
 * 방어전 preload가 부름: 출전 드래곤이 쓰는 드래곤 전용 그림만 { 키: 'art/…' }로, 나머지는 빼 둔 목록으로 돌려줌.
 * 빼 둔 목록에는 출전하지 않은 드래곤의 고유 카드 아이콘도 들어간다(안전 길이 필요하면 읽음).
 */
export function ch2DragonArt(ids: readonly string[], newArtReady: readonly string[]): { load: Record<string, string>; skip: Record<string, string> } {
  const skipFx = ch2SkipFx(ids);
  const load: Record<string, string> = {};
  const skip: Record<string, string> = {};
  for (const k of CH2_PER_DRAGON) if (ART_FILES[k]) (skipFx.has(k) ? skip : load)[k] = `art/${ART_FILES[k]}`;
  for (const k of newArtReady) if (isUpIcon(k) && !ids.includes(upIconOwner(k))) skip[k] = `art/card/${k}.webp`;
  return { load, skip };
}
