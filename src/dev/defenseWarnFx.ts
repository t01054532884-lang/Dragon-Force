/**
 * 챕터 2 원형 공격 예고(개발 2팀, 관리자팀 12/22): 얇은 선 + 단색 면 원 대신 가장자리가 부드럽게 빛나는 그림.
 * - 원 공격은 디펜스에서 중심이 방어선(lineY)으로 옮겨져 항상 성벽에 맞음(defense.ts patternTransform · patternHit). x는 맞는 자리 연출.
 * - 성벽 윗선(방어선 위 WALL_TOP px)을 따라 [x − r, x + r]가 빛나는 띠만(1팀 확인: x·반지름과 상관없이 항상 맞음). 고리(ringHit)는 바깥 반지름.
 * - 그림은 캔버스로 한 번만 만들고(흰색) 색은 tint. 챕터 1 예고는 그대로(GameScene 기존 원).
 * 판정 · 시간은 그대로 — 화면만.
 */
import Phaser from 'phaser';
import type { EnemyAction } from '../objects/Enemy';

/** 방어선(lineY)에서 성벽 윗선까지 위로 px — 조준 빛줄기(defenseMobs AIM.wallTop)와 같은 값 */
export const WALL_TOP = 120;
const BAND = 'ch2-warn-band';
const BEAM = 'ch2-warn-beam';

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
  if (!s.textures.exists(BEAM)) {
    const W = 32;
    const H = 256;
    const c = s.textures.createCanvas(BEAM, W, H);
    if (c) {
      const ctx = c.getContext();
      const img = ctx.createImageData(W, H);
      for (let y = 0; y < H; y++) {
        const v = 0.2 + 0.8 * Math.pow(y / (H - 1), 1.4); // 적 쪽 옅게 → 성벽 쪽 진하게(조준 빛줄기와 같은 모양)
        for (let x = 0; x < W; x++) {
          const d = (x - (W - 1) / 2) / ((W - 1) / 2);
          const i = (y * W + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
          img.data[i + 3] = Math.round(255 * Math.exp(-d * d * 4.5) * v);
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

/**
 * 부채꼴·직선이 성벽에 닿는지(defense.ts patternHit와 같은 식) — 닿으면 성벽 위 x와 띠 반폭.
 * 부채꼴: 성벽까지 거리 ≤ 사거리 r, 아래쪽을 향함. 직선: 거리 ≤ 길이.
 */
export function reachWall(act: EnemyAction, lineY: number): { x: number; half: number } | null {
  if (act.kind !== 'coneHit' && act.kind !== 'lineHit') return null;
  const d = lineY - act.y;
  const sin = Math.sin(act.angle);
  const reach = act.kind === 'coneHit' ? act.r : act.length;
  if (!(d <= reach && sin > 0)) return null;
  const x = act.x + (Math.cos(act.angle) * d) / Math.max(0.2, sin);
  const half = act.kind === 'coneHit' ? Phaser.Math.Clamp(Math.max(0, d) * Math.tan(act.half), 40, 200) : Math.max(30, act.width * 0.6);
  return { x, half };
}

/** 부채꼴·직선 예고: 닿으면 성벽 윗선 띠(+ 직선은 적에서 성벽 윗선까지 빛줄기), 못 닿으면 빈 목록(그리지 않음) */
export function sweepWarn(s: Phaser.Scene, act: EnemyAction, lineY: number, color: number): Phaser.GameObjects.GameObject[] {
  const w = reachWall(act, lineY);
  if (!w || (act.kind !== 'coneHit' && act.kind !== 'lineHit')) return [];
  const ms = act.ms;
  const objs = circleWarn(s, w.x, lineY, w.half, ms, color);
  if (act.kind === 'lineHit') {
    ensureTextures(s);
    const wallY = lineY - WALL_TOP;
    const len = Math.max(0, (wallY - act.y) / Math.max(0.2, Math.sin(act.angle)));
    if (len > 8) {
      const beam = s.add.image(act.x, act.y, BEAM).setOrigin(0.5, 0).setRotation(act.angle - Math.PI / 2).setDisplaySize(Math.max(18, act.width * 0.8), len)
        .setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(6).setAlpha(0.25);
      s.tweens.add({ targets: beam, alpha: 0.9, duration: ms, ease: 'Quad.In' });
      objs.push(beam);
    }
  }
  return objs;
}

/** 위험 지대(어려움 보스, 성벽 3초 지속 피해): 맞은 자리 성벽 윗선에 있는 불씨·균열 그림(zone-danger)을 옅게 보여 줬다가 끝날 때 사라짐 */
export function lingerMark(s: Phaser.Scene, x: number, lineY: number, ms: number): void {
  if (!s.textures.exists('zone-danger')) return;
  const img = s.add.image(x, lineY - WALL_TOP + 6, 'zone-danger').setDisplaySize(150, 60).setDepth(5.9).setAlpha(0);
  s.tweens.add({ targets: img, alpha: 0.6, duration: 200 });
  s.tweens.add({ targets: img, alpha: 0, delay: Math.max(0, ms - 400), duration: 400, onComplete: () => img.destroy() });
}

/** 탄 길 예고(곧은 lineWarn): 적에서 탄이 날아갈 방향으로 빛줄기(끝으로 갈수록 진함), 시간이 갈수록 밝아짐. 판정 없음(탄은 따로 날아감) */
export function aimWarn(s: Phaser.Scene, x: number, y: number, angle: number, length: number, width: number, ms: number, color: number): Phaser.GameObjects.Image {
  ensureTextures(s);
  const beam = s.add.image(x, y, BEAM).setOrigin(0.5, 0).setRotation(angle - Math.PI / 2).setDisplaySize(Math.max(14, width * 1.6), Math.max(8, length))
    .setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(4).setAlpha(0.15);
  s.tweens.add({ targets: beam, alpha: 0.55, duration: ms, ease: 'Quad.In' });
  return beam;
}
