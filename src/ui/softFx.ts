import Phaser from 'phaser';

/**
 * 가장자리가 흐린 빛 그림 2장(캔버스 그라데이션, 한 번만 만듦) — 도형(원·타원 테두리) 대신 쓰는 바탕 빛.
 * 흰색이라 setTint로 색을 입히고, setDisplaySize로 타원도 만든다(12/22 관리자팀: 챕터 2 남은 도형 정리).
 * - SOFT_GLOW 128×128: 가운데 진하고 바깥으로 사라지는 빛
 * - SOFT_RING 256×256: 안팎이 모두 흐린 고리
 */
export const SOFT_GLOW = 'ch2-soft-glow';
export const SOFT_RING = 'ch2-soft-ring';

export function ensureSoftFx(scene: Phaser.Scene): void {
  if (!scene.textures.exists(SOFT_GLOW)) {
    const c = scene.textures.createCanvas(SOFT_GLOW, 128, 128);
    if (c) {
      const ctx = c.getContext();
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.7)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      c.refresh();
    }
  }
  if (!scene.textures.exists(SOFT_RING)) {
    const c = scene.textures.createCanvas(SOFT_RING, 256, 256);
    if (c) {
      const ctx = c.getContext();
      const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.6, 'rgba(255,255,255,0)');
      g.addColorStop(0.76, 'rgba(255,255,255,0.75)');
      g.addColorStop(0.82, 'rgba(255,255,255,1)');
      g.addColorStop(0.9, 'rgba(255,255,255,0.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      c.refresh();
    }
  }
}
