/**
 * 신화 강림 패스(c2p1) 꾸미기 3종(관리자팀 12/24, 12/28 업데이트): 별빛 꼬리(발자국 스킨) · 별자리 테두리 · 성운 배경(프로필).
 * - 능력치 없음(가치 % 계산에서도 0).
 * - **그림이 없으면 출시판에서는 그 보상 칸 자체를 숨긴다**(관리자팀 12/24). 대체 도형은 개발 중(import.meta.env.DEV)에만.
 * - 그림 4장은 관리자팀 신호 전까지 공개 저장소에 올리지 않는다 → 올리는 커밋에서 PASS_DECO_ART_READY를 true로.
 * - ⚠ 판매 중 보상 고정(관리자팀 12/24): 이 스위치는 12/28 빌드에서 한 번 정하고 패스(c2p1)가 끝날 때까지 바꾸지 않는다(docs/CH2_PASS.md 11절).
 *   그림 자리: public/art/skin/skin-trail-constellation.webp · skin-icon-trail-constellation.webp,
 *   public/art/frame/profile-frame-constellation.webp · profile-bg-nebula.webp
 * - 프로필 테두리는 바하무트 패스 테두리(royal, 1.0.5)와 함께 고르는 작은 창(src/ui/profileDeco.ts). 고른 적이 없으면 예전처럼 바하무트 테두리.
 */
import type { SkinState } from '../systems/Progress';

export type PassDeco = 'trail' | 'frame' | 'profileBg';
/** 요새 꾸미기(챕터 2 전투 성벽): 성벽 장식(신화 10) · 요새 깃발(영웅 30) — 켜는 스위치는 src/data/ch2Pass.ts C2_DECO_READY(그림을 저장소에 넣는 커밋에서 같이) */
export type FortDeco = 'wallDeco' | 'fortFlag';
export type DecoWhat = PassDeco | FortDeco;
export const FORT_DECO_SKIN: Record<FortDeco, string> = { wallDeco: 'wall-constellation', fortFlag: 'flag-constellation' };
/** 요새 꾸미기 그림 키 → 파일(public/art/ 아래). 성벽 장식은 ch2-wall(720×309) 위에 같은 자리 · 크기로 겹침 */
export const FORT_DECO_FILES: Record<string, string> = {
  'ch2-wall-deco-constellation': 'ch2/ch2-wall-deco-constellation.webp',
  'ch2-wall-deco-icon': 'ch2/ch2-wall-deco-icon.webp',
  'ch2-fort-flag': 'ch2/ch2-fort-flag.webp',
};
export const FORT_DECO_ICON: Record<FortDeco, string> = { wallDeco: 'ch2-wall-deco-icon', fortFlag: 'ch2-fort-flag' };
/** 패스 칸 아이콘 · 스킨 id(모든 꾸미기) */
export const decoSkin = (w: DecoWhat): string => (w === 'wallDeco' || w === 'fortFlag' ? FORT_DECO_SKIN[w] : PASS_DECO_SKIN[w]);
export const decoIcon = (w: DecoWhat): string => (w === 'wallDeco' || w === 'fortFlag' ? FORT_DECO_ICON[w] : PASS_DECO_ICON[w]);
/** 패스 칸 → 스킨 아이디(src/data/skins.ts) */
export const PASS_DECO_SKIN: Record<PassDeco, string> = { trail: 'trail-constellation', frame: 'frame-constellation', profileBg: 'bg-nebula' };
/** 그림 키 → 파일(public/art/ 아래) */
export const PASS_DECO_FILES: Record<string, string> = {
  'skin-trail-constellation': 'skin/skin-trail-constellation.webp',
  'skin-icon-trail-constellation': 'skin/skin-icon-trail-constellation.webp',
  'profile-frame-constellation': 'frame/profile-frame-constellation.webp',
  'profile-bg-nebula': 'frame/profile-bg-nebula.webp',
};
/** 칸 아이콘(패스 화면 · 장비 화면) */
export const PASS_DECO_ICON: Record<PassDeco, string> = { trail: 'skin-icon-trail-constellation', frame: 'profile-frame-constellation', profileBg: 'profile-bg-nebula' };

/** 그림 4장이 저장소(public/art)에 들어왔는가 — 관리자팀 신호 뒤 그림을 올리는 커밋에서 true로 */
export const PASS_DECO_ART_READY: boolean = false;
const DEV: boolean = !!import.meta.env?.DEV;

/** 꾸미기를 보여 줄지: 그림이 있거나(출시판) 개발 중(대체 도형)일 때만. 둘 다 아니면 패스 칸 · 장비 칸 · 프로필 선택에서 빠진다 */
export const passDecoShown = (artReady: boolean = PASS_DECO_ART_READY, dev: boolean = DEV): boolean => artReady || dev;
/** 이 스킨이 패스 꾸미기인데 보여 줄 수 없는가(장비 화면 · 전투 · 프로필에서 숨김) */
export const isHiddenPassSkin = (id: string | null | undefined, shown: boolean = passDecoShown()): boolean =>
  !shown && !!id && Object.values(PASS_DECO_SKIN).includes(id);

/**
 * 요새 꾸미기를 그릴지: 그 빌드에서 켰고(ready = C2_DECO_READY, 그림이 저장소에 있음) · 가졌고 · 켜 둔 것(요새 화면에서 끌 수 있음) · 그림이 실제로 읽혔을 때만.
 * 하나라도 아니면 그리지 않음(저장 값은 그대로).
 */
export function fortLook(sk: Pick<SkinState, 'owned' | 'wallDeco' | 'fortFlag'>, ready: Record<FortDeco, boolean>, hasArt: (key: string) => boolean = () => true): Record<FortDeco, boolean> {
  const on = (w: FortDeco, cur: string | null | undefined, artKey: string) => ready[w] && cur === FORT_DECO_SKIN[w] && sk.owned.includes(cur) && hasArt(artKey);
  return { wallDeco: on('wallDeco', sk.wallDeco, 'ch2-wall-deco-constellation'), fortFlag: on('fortFlag', sk.fortFlag, 'ch2-fort-flag') };
}

/** 프로필 테두리 선택지: 'royal' = 바하무트 패스 테두리 */
export type FrameChoice = 'royal' | 'frame-constellation';
export interface ProfileLook { frame: FrameChoice | null; bg: 'bg-nebula' | null }

/**
 * 머리줄 프로필에 실제로 그릴 테두리 · 배경.
 * - 고른 적이 없으면(undefined) 바하무트 테두리(있으면) — 1.0.5부터 그대로.
 * - 고른 것을 더 이상 쓸 수 없으면(패스 테두리를 못 가졌거나 그림이 숨김) 그리지 않음.
 */
export function profileLook(sk: Pick<SkinState, 'owned' | 'frame' | 'profileBg'>, hasRoyal: boolean, shown: boolean = passDecoShown(), hasArt: (key: string) => boolean = () => true): ProfileLook {
  const okFrame = (f: unknown): f is FrameChoice =>
    f === 'royal' ? hasRoyal : f === PASS_DECO_SKIN.frame && shown && sk.owned.includes(f) && hasArt(PASS_DECO_ICON.frame);
  // 고른 것을 쓸 수 없으면(그림이 없음 · 못 가짐) 고른 적 없는 것처럼 기본(바하무트 테두리가 있으면 그것). "없음"(null)을 고른 것은 그대로. 저장 값은 지우지 않는다
  const frame = sk.frame === null ? null : okFrame(sk.frame) ? sk.frame : hasRoyal ? 'royal' : null;
  const bg = sk.profileBg === PASS_DECO_SKIN.profileBg && shown && sk.owned.includes(sk.profileBg) && hasArt(PASS_DECO_ICON.profileBg) ? 'bg-nebula' : null;
  return { frame, bg };
}

/** 고를 수 있는 테두리 · 배경 목록(프로필 꾸미기 창) — 없음(null) 포함 */
export function profileChoices(sk: Pick<SkinState, 'owned'>, hasRoyal: boolean, shown: boolean = passDecoShown(), hasArt: (key: string) => boolean = () => true): { frames: (FrameChoice | null)[]; bgs: ('bg-nebula' | null)[] } {
  return {
    frames: [null, ...(hasRoyal ? (['royal'] as const) : []), ...(shown && sk.owned.includes(PASS_DECO_SKIN.frame) && hasArt(PASS_DECO_ICON.frame) ? (['frame-constellation'] as const) : [])],
    bgs: [null, ...(shown && sk.owned.includes(PASS_DECO_SKIN.profileBg) && hasArt(PASS_DECO_ICON.profileBg) ? (['bg-nebula'] as const) : [])],
  };
}
