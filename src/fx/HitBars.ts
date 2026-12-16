import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';

/**
 * 일반 몹 머리 위 작은 체력바(1.1.3, 제작자 요청 2026-12-18): 맞은 적에게만 잠깐 보이고 사라진다. 엘리트·보스는 위쪽 HUD 막대가 따로 있다.
 * 토스 안드로이드 렉 방지:
 * - 막대 오브젝트를 미리 만든 풀에서 꺼내 쓰고 돌려놓는다(만들고 지우기 없음). 그림은 1×1 흰 점 텍스처 하나를 늘려 쓰는 Image 2장(배경·빨강) →
 *   Graphics 다시 그리기 없이 위치·가로 배율만 바꿈, 같은 텍스처라 한 번에 그려짐
 * - 동시에 떠 있는 막대는 MAX개까지. 넘치면 가장 오래전에 맞은 적의 막대를 새 적에게 넘김
 */
const MAX = 30;
const SHOW_MS = 2500;
const FADE_MS = 400;
const H = 7;
const TEX = 'hitbar-px';
const DEPTH = 8; // 적(5~6) 위, 피해 숫자·HUD 아래

type Bar = { bg: Phaser.GameObjects.Image; fill: Phaser.GameObjects.Image; enemy: Enemy | null; left: number; w: number };

export class HitBars {
  private free: Bar[] = [];
  private live = new Map<Enemy, Bar>();

  constructor(scene: Phaser.Scene) {
    if (!scene.textures.exists(TEX)) {
      const t = scene.textures.createCanvas(TEX, 2, 2);
      if (t) {
        const ctx = t.getContext();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 2, 2);
        t.refresh();
      }
    }
    for (let i = 0; i < MAX; i++) {
      const bg = scene.add.image(0, 0, TEX).setOrigin(0, 0.5).setTint(0x1a0c0c).setAlpha(0.85).setDepth(DEPTH).setVisible(false);
      const fill = scene.add.image(0, 0, TEX).setOrigin(0, 0.5).setTint(0xff3b3b).setDepth(DEPTH).setVisible(false);
      this.free.push({ bg, fill, enemy: null, left: 0, w: 0 });
    }
  }

  /** 지금 떠 있는 막대 수(측정용) */
  get count(): number {
    return this.live.size;
  }

  /** 맞은 일반 몹: 막대를 보이거나(이미 있으면 시간만 다시) */
  show(e: Enemy): void {
    let b = this.live.get(e);
    if (!b) {
      b = this.free.pop();
      if (!b) {
        // 꽉 참: 남은 시간이 가장 짧은(가장 오래전에 맞은) 막대를 넘겨받음
        let oldest: Bar | null = null;
        for (const x of this.live.values()) if (!oldest || x.left < oldest.left) oldest = x;
        if (!oldest || !oldest.enemy) return;
        this.live.delete(oldest.enemy);
        b = oldest;
      }
      b.enemy = e;
      b.w = Phaser.Math.Clamp(e.def.radius * 2.2, 34, 56);
      b.bg.setDisplaySize(b.w + 2, H + 2).setVisible(true);
      b.fill.setDisplaySize(b.w, H).setVisible(true);
      this.live.set(e, b);
    }
    b.left = SHOW_MS;
    b.bg.setAlpha(0.85);
    b.fill.setAlpha(1);
    this.place(b);
  }

  /** 적이 죽거나 사라질 때(적 오브젝트는 다시 쓰이므로 바로 떼어 냄) */
  release(e: Enemy): void {
    const b = this.live.get(e);
    if (!b) return;
    this.live.delete(e);
    this.park(b);
  }

  update(dt: number): void {
    for (const [e, b] of this.live) {
      b.left -= dt;
      if (!e.active || b.left <= 0) {
        this.live.delete(e);
        this.park(b);
        continue;
      }
      if (b.left < FADE_MS) {
        const a = b.left / FADE_MS;
        b.bg.setAlpha(0.85 * a);
        b.fill.setAlpha(a);
      }
      this.place(b);
    }
  }

  clear(): void {
    for (const b of this.live.values()) this.park(b);
    this.live.clear();
  }

  private place(b: Bar): void {
    const e = b.enemy!;
    const x = e.x - b.w / 2;
    const y = e.y - e.def.radius - 12;
    b.bg.setPosition(x - 1, y);
    b.fill.setPosition(x, y);
    const r = Phaser.Math.Clamp(e.hp / e.maxHp, 0, 1);
    b.fill.displayWidth = Math.max(0.01, b.w * r);
  }

  private park(b: Bar): void {
    b.enemy = null;
    b.bg.setVisible(false);
    b.fill.setVisible(false);
    this.free.push(b);
  }
}
