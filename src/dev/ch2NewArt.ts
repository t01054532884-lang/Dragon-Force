/**
 * 챕터 2 드래곤 개성 새 그림 자리(관리자팀 12/23: 제작자가 GPT로 새로 그려 관리자팀이 넣음).
 * - 그림이 있으면 새 그림, 없으면 지금 그림을 쓴다. 없는 파일을 읽으려 하면 판마다 404가 나므로,
 *   파일을 넣은 뒤 그 이름을 CH2_NEW_ART_READY에 한 줄 추가하면 읽기 시작한다.
 * - 놓을 곳: 효과 그림 public/art/fx/<이름>.webp, 고유 카드 아이콘 public/art/card/up-<드래곤 id>-<1|2>.webp
 * - fx-sound-ring(하울 고리)은 이미 public/art/proj/fx-sound-ring.webp를 읽고 있어서 그 파일만 바꾸면 된다(목록 불필요).
 */
import type Phaser from 'phaser';
import type { DragonId } from '../data/dragons';

/** 효과 그림 이름 → 쓰는 곳 */
export const CH2_NEW_FX = {
  'fx-aurora-band': '오로라 극광 띠(없으면 sigart-aurora)',
  'fx-clock-mark': '크로노 시계 표식(없으면 sigil-chrono)',
  'fx-turret-blast': '기어스 포탄 폭발(없으면 fx-impact-star, 적보다 아래 · 절반 불투명)',
  'fx-anvil': '포지 모루 낙하(없으면 속성 폭발)',
  'fx-blood-spin': '크림슨 피의 회전(없으면 입자만)',
  'fx-vine-bind': '실바 덩굴 속박(없으면 없음)',
} as const;

// 넣은 그림 이름(효과 그림 또는 up-<드래곤 id>-<1|2>) — 파일을 넣은 뒤 CH2_NEW_ART_READY에 추가
/** 고유 카드 아이콘 24종 × 2(12/24 제작자 GPT card-01~12, scripts/process_art_ch2_48.py) */
const UP_ICONS_READY: readonly DragonId[] = ['gears', 'arcane', 'aurora', 'chrono', 'void', 'bahamut', 'blue', 'forge', 'crystal', 'crimson', 'wind', 'silva', 'mirror', 'bloom', 'howl', 'sand', 'white', 'black', 'stone', 'water', 'steel', 'green', 'red', 'yellow'];
/** 효과 그림 6종(12/24 제작자 GPT, 챕터 2 전투에서만 읽음 — 챕터 1과 같이 쓰는 fx-debris·fx-ricochet-orb·fx-sound-ring·sigil-*은 안 바꿈) */
const FX_READY: readonly (keyof typeof CH2_NEW_FX)[] = ['fx-aurora-band', 'fx-clock-mark', 'fx-turret-blast', 'fx-anvil', 'fx-blood-spin', 'fx-vine-bind'];
export const CH2_NEW_ART_READY: string[] = [...UP_ICONS_READY.flatMap((id) => [`up-${id}-1`, `up-${id}-2`]), ...FX_READY];

/** 고유 카드 아이콘 키 */
export const upIconKey = (id: DragonId, slot: 1 | 2): string => `up-${id}-${slot}`;

/** 넣은 그림만 읽기(판 시작 preload) */
export function preloadNewArt(scene: Phaser.Scene, extra: string[], ready: string[] = CH2_NEW_ART_READY): void {
  for (const k of ready) {
    if (scene.textures.exists(k)) continue;
    scene.load.image(k, k.startsWith('up-') ? `art/card/${k}.webp` : `art/fx/${k}.webp`);
    extra.push(k);
  }
}

/** 새 그림이 있으면 그것, 없으면 지금 그림 */
export const pickArt = (scene: Phaser.Scene, fresh: string, old: string): string => (scene.textures.exists(fresh) ? fresh : old);
