/**
 * 챕터 2 원형 공격 예고(개발 2팀, 관리자팀 12/22): 얇은 선 + 단색 면 원 대신 가장자리가 부드럽게 빛나는 그림.
 * - 원 공격은 디펜스에서 중심이 방어선(lineY)으로 옮겨져 항상 성벽에 맞음(defense.ts patternTransform · patternHit). x는 맞는 자리 연출.
 * - 성벽 윗선(방어선 위 WALL_TOP px)을 따라 [x − r, x + r]가 빛나는 띠만(1팀 확인: x·반지름과 상관없이 항상 맞음). 고리(ringHit)는 바깥 반지름.
 * - 그림은 캔버스로 한 번만 만들고(흰색) 색은 tint. 챕터 1 예고는 그대로(GameScene 기존 원).
 * 판정 · 시간은 그대로 — 화면만.
 */
import Phaser from 'phaser';

/** 방어선(lineY)에서 성벽 윗선까지 위로 px — 조준 빛줄기(defenseMobs AIM.wallTop)와 같은 값 */
export const WALL_TOP = 120;
const BAND = 'ch2-warn-band';

function ensureTextures(s: Phaser.Scene): void {
  if (!s.textures.exists(BAND)) {
    const W = 256;
    const H = 48;
    const c = s.textures.createCanvas(BAND, W, H);
    if (c) {
      const ctx = c.getContext();
      const img = ctx.createImageData(W, H);
      for (let y = 0; y < H; y++) {
        const dy = (y - (H - 1) / 2) / ((H - 1) / 2);
        const v = Math.exp(-dy * dy * 5); // 가운데 줄이 밝고 위아래로 흐림
        for (let x = 0; x < W; x++) {
          const ex = Math.min(x, W - 1 - x) / (W * 0.18); // 양 끝이 부드럽게 사라짐
          const h = Math.min(1, ex);
          const i = (y * W + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
          img.data[i + 3] = Math.round(255 * v * h * h * (3 - 2 * h));
        }
      }
      ctx.putImageData(img, 0, 0);
      c.refresh();
    }
  }
}

/**
 * 원·고리 예고를 그린다(띠만, 관리자팀 12/22: 위쪽 원은 "피할 수 있는 범위"처럼 보여 오해). 공격이 가까워질수록 밝고 굵어짐.
 * 반환한 오브젝트는 GameScene hazards가 판정 때 지운다. 맞는 순간 번쩍임은 bandFlash.
 * @param lineY 방어선 y(원의 중심)
 */
export function circleWarn(s: Phaser.Scene, x: number, lineY: number, r: number, ms: number, color: number): Phaser.GameObjects.GameObject[] {
  ensureTextures(s);
  const band = s.add.image(x, lineY - WALL_TOP, BAND).setDisplaySize(r * 2, 26).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(6).setAlpha(0.2);
  s.tweens.add({ targets: band, alpha: 1, displayHeight: 54, duration: ms, ease: 'Quad.In' });
  return [band];
}

/** 맞는 순간 띠가 한 번 번쩍임(밝은 띠가 위아래로 퍼지며 0.28초에 사라짐) */
export function bandFlash(s: Phaser.Scene, x: number, lineY: number, r: number, color: number): void {
  ensureTextures(s);
  const f = s.add.image(x, lineY - WALL_TOP, BAND).setDisplaySize(r * 2.1, 54).setTint(0xffffff).setBlendMode(Phaser.BlendModes.ADD).setDepth(6.1);
  const c = s.add.image(x, lineY - WALL_TOP, BAND).setDisplaySize(r * 2.1, 54).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(6.05);
  s.tweens.add({ targets: [f, c], displayHeight: 120, alpha: 0, duration: 280, ease: 'Quad.Out', onComplete: () => (f.destroy(), c.destroy()) });
}
