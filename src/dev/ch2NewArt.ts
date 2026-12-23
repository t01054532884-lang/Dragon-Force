/**
 * 챕터 2 드래곤 개성 새 그림 자리(관리자팀 12/23: 제작자가 GPT로 새로 그려 관리자팀이 넣음).
 * - 그림이 있으면 새 그림, 없으면 지금 그림을 쓴다. 없는 파일을 읽으려 하면 판마다 404가 나므로,
 *   파일을 넣은 뒤 그 이름을 CH2_NEW_ART_READY에 한 줄 추가하면 읽기 시작한다.
 * - 놓을 곳: 효과 그림 public/art/fx/<이름>.webp, 고유 카드 아이콘 public/art/card/up-<드래곤 id>-<1|2>.webp
 * - fx-sound-ring(하울 고리)은 이미 public/art/proj/fx-sound-ring.webp를 읽고 있어서 그 파일만 바꾸면 된다(목록 불필요).
 */
import type Phaser from 'phaser';
import type { DragonId } from '../data/dragons';
import type { EnemyKind } from '../data/enemies';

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
/** 효과 그림 6종(12/24 제작자 GPT, 챕터 2 전투에서만 읽음). fx-ricochet-orb는 챕터 1 스킬이라 보류, sigil-*은 챕터 2 전투에 쓰는 곳이 없음 */
const FX_READY: readonly (keyof typeof CH2_NEW_FX)[] = ['fx-aurora-band', 'fx-clock-mark', 'fx-turret-blast', 'fx-anvil', 'fx-blood-spin', 'fx-vine-bind'];
/**
 * 챕터 2 전용 이름의 새 그림(관리자팀 12/24): 챕터 1과 같이 쓰는 fx-debris-1~4·fx-sound-ring 파일은 그대로 두고,
 * 챕터 2 판에서만 읽어(판이 끝나면 defense가 내림) 그 키가 있으면 그것을 고른다.
 */
export const CH2_DEBRIS = ['ch2-debris-1', 'ch2-debris-2', 'ch2-debris-3', 'ch2-debris-4'] as const;
export const CH2_SOUND_RING = 'ch2-sound-ring';
/**
 * 챕터 2 원거리 적 탄(fx-enemy-shot 4종, 12/24): 그 적의 속성·색에 맞춰 배정. 없는 적은 예전처럼 단계 테마 탄(shot-*).
 * 탄 크기·판정은 그대로(그림만, GameScene 'shot').
 */
export const CH2_ENEMY_SHOT: Partial<Record<EnemyKind, 'ch2-shot-fire' | 'ch2-shot-wind' | 'ch2-shot-dark' | 'ch2-shot-arrow'>> = {
  harpoon_pirate: 'ch2-shot-arrow', // 21 작살 해적: 작살
  spray_spirit: 'ch2-shot-wind', // 22 물보라 정령: 물보라 소용돌이
  spine_puffer: 'ch2-shot-arrow', // 23 가시 복어: 가시
  spark_sprite: 'ch2-shot-wind', // 24 번개 꼬마 정령: 폭풍
  sand_slinger: 'ch2-shot-wind', // 25·26 모래 투석병: 모래 회오리
  sun_priest: 'ch2-shot-fire', // 27·28 태양 사제: 태양 불꽃
  rift_watcher: 'ch2-shot-dark', // 29·30 균열 감시자: 균열 구슬
  mortar_gunner: 'ch2-shot-fire', // 31·32·35 곡사 포병: 불붙은 포탄
  crossbow_doll: 'ch2-shot-arrow', // 33 석궁 자동인형: 석궁 화살
  clock_mage: 'ch2-shot-dark', // 34 시계 술사: 마력 구슬
  lantern_shade: 'ch2-shot-dark', // 36·37·40 유령 등불: 보라 유령불
  skull_caster: 'ch2-shot-dark', // 38 저주 두개골: 저주 구슬
  chain_reel: 'ch2-shot-arrow', // 39 사슬 물레: 사슬 갈고리
  // 엘리트·보스의 던지기(부메랑·부채꼴) 탄도 같은 규칙(녹화팀 12/24 화면 확인: 22단계 해류 기사가 가시 탄을 던지는 등 예전 테마 탄이 남음)
  rock_claw: 'ch2-shot-arrow', // 21(화면 확인) 바위집게: 집게 조각
  bardor: 'ch2-shot-arrow', // 21·22 닻의 선장 바르도르: 닻 갈고리
  current_knight: 'ch2-shot-wind', // 22 해류 기사: 물살
  nelrak: 'ch2-shot-wind', // 22·23 와류 해룡 넬라크: 소용돌이
  pearl_siren: 'ch2-shot-wind', // 23 진주 세이렌: 물보라
  stormbird_queen: 'ch2-shot-wind', // 24 폭풍새 여왕: 폭풍
  market_captain: 'ch2-shot-arrow', // 26 시장 경비대장: 창
  miraz: 'ch2-shot-fire', // 26·27 신기루 왕 미라즈: 사막 열기
  rift_knight: 'ch2-shot-dark', // 29 균열 기사: 균열 구슬
  gear_thrower: 'ch2-shot-arrow', // 31 톱니 투척수: 날붙이
  cogran: 'ch2-shot-arrow', // 31·32 톱니 기사 코그란: 날붙이
  cave_weaver: 'ch2-shot-dark', // 37 동굴 직조자: 어둠 실
  oblivia: 'ch2-shot-dark', // 39·40 망각의 큰뱀 오블리비아: 망각 구슬
};
export const CH2_NEW_ART_READY: string[] = [
  ...UP_ICONS_READY.flatMap((id) => [`up-${id}-1`, `up-${id}-2`]),
  ...FX_READY,
  ...CH2_DEBRIS,
  CH2_SOUND_RING,
  ...new Set((Object.values(CH2_ENEMY_SHOT) as string[])),
];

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
