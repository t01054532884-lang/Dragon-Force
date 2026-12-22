import Phaser from 'phaser';

/**
 * 요새 강화 항목 아이콘 7종 — 자체 제작 그림(제작자 12/22 "챕터 2 그림은 자체 제작", 관리자팀이 요새 화면에서 비교 확인).
 * 256×256 투명 webp, `public/art/ch2/fort/fort-<id>.webp`. 장면 preload에서 preloadFortIcons → 텍스처 키 `fort-<id>`.
 * (12/22 처음 만든 코드 SVG 아이콘은 이 그림으로 바꾸며 지움)
 */
/** 키는 data/fortress.ts FortId와 같음(1팀) */
export type FortIconId = 'wall' | 'repair' | 'plate' | 'lastScale' | 'depot' | 'map' | 'slot';

export const FORT_ICON_IDS: readonly FortIconId[] = ['wall', 'repair', 'plate', 'lastScale', 'depot', 'map', 'slot'];

export function preloadFortIcons(scene: Phaser.Scene): void {
  for (const id of FORT_ICON_IDS) {
    const key = `fort-${id}`;
    if (!scene.textures.exists(key)) scene.load.image(key, `art/ch2/fort/fort-${id}.webp`);
  }
}
