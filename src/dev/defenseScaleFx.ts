import Phaser from 'phaser';
import { playSfx } from '../systems/Sfx';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

/**
 * 비늘 장벽 카드 · 자동 최후의 비늘 연출(요청서 10절 3·4, 2팀 그림·소리 d897912, 시간표 docs/CH2_SCALE_FX.md).
 * 비늘 장벽 = 붉은 비늘이 아래에서 왼→오로 솟고 가라앉음. 최후의 비늘 = 금 간 곳을 금빛 비늘이 위에서 가운데→바깥으로 덮고 떠오름.
 * 도형 없이 그림만 쓰고, 끝나면 모두 지운다.
 */
export const SCALE_FX_ART: Record<string, string> = {
  'ch2-fx-scale': 'art/ch2/ch2-fx-scale.webp',
  'ch2-fx-scale-glow': 'art/ch2/ch2-fx-scale-glow.webp',
  'ch2-fx-lastscale': 'art/ch2/ch2-fx-lastscale.webp',
  'ch2-fx-crack': 'art/ch2/ch2-fx-crack.webp',
  'ch2-fx-spark': 'art/ch2/ch2-fx-spark.webp',
  'ch2-fx-flash': 'art/ch2/ch2-fx-flash.webp',
};
export const SCALE_FX_SFX = ['sfx-scale-wall-rise', 'sfx-scale-block', 'sfx-wall-crack-warn', 'sfx-last-scale'];

const DEPTH = 6.9;

export class ScaleFx {
  private wall: { scale: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image }[] = [];
  private gold: Phaser.GameObjects.Image[] = [];
  private crack: Phaser.GameObjects.Image | null = null;
  private sweep: Phaser.Time.TimerEvent | null = null;
  private lastBlock = -1e9;
  readonly stat = { walls: 0, blocks: 0, lastScale: 0 };

  constructor(
    private s: Any,
    private view: Phaser.Geom.Rectangle,
    private lineY: number,
  ) {}

  private get sc(): Phaser.Scene {
    return this.s as Phaser.Scene;
  }

  private has(k: string): boolean {
    return this.sc.textures.exists(k);
  }

  // ───────── 비늘 장벽(아래에서 솟음) ─────────
  wallUp(ms: number): void {
    const sc = this.sc;
    this.clearWall();
    this.stat.walls++;
    playSfx(sc, 'sfx-scale-wall-rise');
    if (!this.has('ch2-fx-scale')) return;
    const cols = 15;
    const gap = this.view.width / cols; // 48px
    for (let row = 2; row >= 0; row--) {
      const y = this.lineY + 14 - row * 34;
      for (let c = 0; c < cols; c++) {
        const x = this.view.x + gap * (c + 0.5) + (row % 2 ? 24 : 0); // 줄마다 24px 엇갈림
        const scale = sc.add.image(x, y + 60, 'ch2-fx-scale').setOrigin(0.5, 1).setDepth(DEPTH + (2 - row) * 0.01);
        scale.setDisplaySize(58, 66);
        const k = scale.scaleY;
        scale.setScale(scale.scaleX, k * 0.3);
        const glow = sc.add.image(x, y - 30, this.has('ch2-fx-scale-glow') ? 'ch2-fx-scale-glow' : 'ch2-fx-scale').setDepth(DEPTH + 0.05).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(64, 64).setAlpha(0);
        const delay = c * 25 + (2 - row) * 60;
        sc.tweens.add({ targets: scale, y, scaleY: k, duration: 220, delay, ease: 'Back.Out' });
        // 맥박: 0.35 ± 0.25, 장마다 위상 다르게
        sc.tweens.add({ targets: glow, alpha: { from: 0.1, to: 0.6 }, duration: 520, delay: delay + 220 + ((c * 7 + row * 3) % 9) * 40, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
        this.wall.push({ scale, glow });
      }
    }
    sc.time.delayedCall(ms, () => this.wallDown());
  }

  private wallDown(): void {
    const sc = this.sc;
    const list = this.wall;
    this.wall = [];
    list.forEach(({ scale, glow }, i) => {
      sc.tweens.killTweensOf(glow);
      sc.tweens.add({ targets: [scale, glow], y: '+=60', alpha: 0, duration: 300, delay: (i % 15) * 10, onComplete: () => (scale.destroy(), glow.destroy()) });
    });
  }

  private clearWall(): void {
    for (const { scale, glow } of this.wall) {
      this.sc.tweens.killTweensOf([scale, glow]);
      scale.destroy();
      glow.destroy();
    }
    this.wall = [];
  }

  /** 장벽이 막을 때: 플래시 + 불꽃 7개 + 약한 흔들림 + 소리(80ms에 한 번) */
  block(x: number, y: number, now: number): void {
    if (now - this.lastBlock < 80) return;
    this.lastBlock = now;
    this.stat.blocks++;
    const sc = this.sc;
    playSfx(sc, 'sfx-scale-block');
    sc.cameras.main.shake(90, 0.004);
    if (this.has('ch2-fx-flash')) {
      const f = sc.add.image(x, y, 'ch2-fx-flash').setDepth(DEPTH + 0.2).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(70, 70);
      const k = f.scale;
      sc.tweens.add({ targets: f, scale: k * 2.4, alpha: 0, duration: 180, onComplete: () => f.destroy() });
    }
    if (!this.has('ch2-fx-spark')) return;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (Math.random() * 2 - 1) * 1.1; // 위쪽 반원 ±63°
      const v = 380 + Math.random() * 320;
      const sp = sc.add.image(x, y, 'ch2-fx-spark').setOrigin(1, 0.5).setDepth(DEPTH + 0.2).setBlendMode(Phaser.BlendModes.ADD).setRotation(a);
      const st = { t: 0 };
      sc.tweens.add({
        targets: st, t: 1, duration: 450,
        onUpdate: () => {
          const tt = st.t * 0.45;
          const vx = Math.cos(a) * v;
          const vy = Math.sin(a) * v + 1400 * tt;
          sp.setPosition(x + vx * tt, y + Math.sin(a) * v * tt + 700 * tt * tt).setRotation(Math.atan2(vy, vx)).setAlpha(1 - st.t);
        },
        onComplete: () => sp.destroy(),
      });
    }
  }

  // ───────── 최후의 비늘(위에서 덮음) ─────────
  lastScale(ms: number): void {
    const sc = this.sc;
    this.stat.lastScale++;
    playSfx(sc, 'sfx-wall-crack-warn');
    sc.cameras.main.shake(300, 0.012);
    sc.cameras.main.flash(200, 255, 40, 40);
    sc.time.delayedCall(220, () => sc.cameras.main.flash(180, 255, 40, 40));
    const cx = this.view.centerX;
    if (this.has('ch2-fx-crack')) {
      const cr = (this.crack = sc.add.image(cx, this.lineY, 'ch2-fx-crack').setDepth(DEPTH).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(this.view.width, 150));
      const kx = cr.scaleX;
      const ky = cr.scaleY;
      sc.tweens.add({ targets: cr, scaleX: { from: kx * 0.7, to: kx }, scaleY: { from: ky * 0.7, to: ky }, duration: 150 });
    }
    sc.time.delayedCall(250, () => {
      playSfx(sc, 'sfx-last-scale');
      if (!this.has('ch2-fx-lastscale')) return;
      // 9장, 가로 78px, 가운데부터 바깥으로 50ms씩
      for (let i = 0; i < 9; i++) {
        const off = i - 4;
        const x = cx + off * 78;
        const order = Math.abs(off);
        const im = sc.add.image(x, this.lineY - 420, 'ch2-fx-lastscale').setDepth(DEPTH + 0.1).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(86, 86);
        this.gold.push(im);
        sc.tweens.add({
          targets: im, y: this.lineY - 6, duration: 250, delay: order * 50, ease: 'Quad.In',
          onComplete: () => {
            if (!this.has('ch2-fx-flash')) return;
            const f = sc.add.image(x, this.lineY - 6, 'ch2-fx-flash').setDepth(DEPTH + 0.2).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffd34d).setDisplaySize(80, 80);
            const k = f.scale;
            sc.tweens.add({ targets: f, scale: k * 2, alpha: 0, duration: 200, onComplete: () => f.destroy() });
          },
        });
      }
      // 금빛 띠가 0.8초마다 왼→오
      if (this.has('ch2-fx-scale-glow')) {
        const run = () => {
          const b = sc.add.image(this.view.x - 40, this.lineY - 6, 'ch2-fx-scale-glow').setDepth(DEPTH + 0.15).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffd34d).setDisplaySize(90, 120).setAlpha(0.8);
          sc.tweens.add({ targets: b, x: this.view.right + 40, duration: 600, onComplete: () => b.destroy() });
        };
        run();
        this.sweep = sc.time.addEvent({ delay: 800, loop: true, callback: run });
      }
    });
    sc.time.delayedCall(250 + ms, () => this.lastScaleEnd());
  }

  private lastScaleEnd(): void {
    const sc = this.sc;
    this.sweep?.remove();
    this.sweep = null;
    const list = this.gold;
    this.gold = [];
    for (const im of list) {
      const k = im.scale;
      sc.tweens.add({ targets: im, y: '-=120', scale: k * 1.3, alpha: 0, duration: 400, onComplete: () => im.destroy() });
    }
    const cr = this.crack;
    this.crack = null;
    if (cr) sc.tweens.add({ targets: cr, alpha: 0, duration: 400, onComplete: () => cr.destroy() });
  }
}
