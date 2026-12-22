/**
 * 챕터 2 원형 공격 예고(개발 2팀, 관리자팀 12/22): 얇은 선 + 단색 면 원 대신 가장자리가 부드럽게 빛나는 그림.
 * - 원 공격은 디펜스에서 중심이 방어선(lineY)으로 옮겨져 항상 성벽에 맞음(defense.ts patternTransform · patternHit). x는 맞는 자리 연출.
 * - 성벽 윗선(방어선 위 WALL_TOP px) 아래로는 그리지 않음: 성벽 윗선을 따라 [x − r, x + r]가 빛나는 띠 + 그 위로 원의 윗부분만.
 * - 그림은 캔버스로 한 번만 만들고(흰색) 색은 tint. 챕터 1 예고는 그대로(GameScene 기존 원).
 * 판정 · 시간은 그대로 — 화면만.
 */
import Phaser from 'phaser';

/** 방어선(lineY)에서 성벽 윗선까지 위로 px — 조준 빛줄기(defenseMobs AIM.wallTop)와 같은 값 */
export const WALL_TOP = 120;
const BAND = 'ch2-warn-band';
const DOME = 'ch2-warn-dome';
/** 원 윗부분이 이보다 낮게 남으면(반지름이 작음) 띠만 */
const MIN_DOME_PX = 24;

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
  if (!s.textures.exists(DOME)) {
    const N = 256;
    const c = s.textures.createCanvas(DOME, N, N);
    if (c) {
      const ctx = c.getContext();
      const g = ctx.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.10)');
      g.addColorStop(0.7, 'rgba(255,255,255,0.16)');
      g.addColorStop(0.88, 'rgba(255,255,255,0.85)'); // 가장자리가 빛남
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, N, N);
      c.refresh();
    }
  }
}

/**
 * 원 예고를 그린다. 반환한 오브젝트는 GameScene hazards가 판정 때 지운다.
 * @param lineY 방어선 y(원의 중심)
 */
export function circleWarn(s: Phaser.Scene, x: number, lineY: number, r: number, ms: number, color: number): Phaser.GameObjects.GameObject[] {
  ensureTextures(s);
  const wallY = lineY - WALL_TOP;
  const objs: Phaser.GameObjects.GameObject[] = [];
  const band = s.add.image(x, wallY, BAND).setDisplaySize(r * 2, 44).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(6).setAlpha(0.35);
  s.tweens.add({ targets: band, alpha: 1, duration: ms, ease: 'Quad.In' });
  objs.push(band);
  const above = r - WALL_TOP; // 성벽 윗선 위로 남는 원의 높이
  if (above >= MIN_DOME_PX) {
    const dome = s.add.image(x, lineY, DOME).setDisplaySize(r * 2, r * 2).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(4).setAlpha(0.3);
    const fh = dome.frame.height;
    dome.setCrop(0, 0, dome.frame.width, fh * (above / (r * 2))); // 성벽 윗선 아래는 잘라냄
    s.tweens.add({ targets: dome, alpha: 0.9, duration: ms, ease: 'Quad.In' });
    objs.push(dome);
  }
  return objs;
}
