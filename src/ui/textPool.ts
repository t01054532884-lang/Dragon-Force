import type Phaser from 'phaser';
import { text as ktext } from './kit';

type Style = Phaser.Types.GameObjects.Text.TextStyle;

/**
 * 글자 모음(관리자팀 12/24 출시 막힘: 챕터 2 레벨업 창이 열 때마다 Text 수십 개를 새로 만들어 150~551ms 멈춤).
 * 챕터 1 떠오르는 글자(popPool)와 같은 방법: 같은 모양(크기 · 색 · 굵기 · 테두리 · extra)의 글자를 숨겨 두었다가 다시 씀.
 * - get(): ktext와 같은 인자. 모양이 같은 숨은 글자가 있으면 글자만 바꿔(같으면 setText도 안 부름) 보이고, 없을 때만 새로 만듦
 * - releaseAll(): 쓰던 글자를 상자(Container)에서 빼고 숨김 — 상자를 지워도 글자는 남음
 * - destroy(): 판이 끝날 때 모두 지움
 */
export class TextPool {
  private free = new Map<string, Phaser.GameObjects.Text[]>();
  private used: Phaser.GameObjects.Text[] = [];
  private keyOf = new Map<Phaser.GameObjects.Text, string>();
  /** 새로 만든 수(시험 · 측정용) */
  created = 0;

  constructor(private s: Phaser.Scene) {}

  get(x: number, y: number, str: string, size?: number, color?: number, bold = false, outline = false, extra?: Style): Phaser.GameObjects.Text {
    const key = JSON.stringify([size ?? null, color ?? null, bold, outline, extra ?? null]);
    let t = this.free.get(key)?.pop();
    if (!t) {
      t = ktext(this.s, x, y, str, size, color, bold, outline, extra);
      this.keyOf.set(t, key);
      this.created++;
    } else {
      if (t.text !== str) t.setText(str);
      t.setPosition(x, y).setOrigin(0, 0).setScale(1).setAlpha(1).setAngle(0).setDepth(0).setScrollFactor(1).setVisible(true).setActive(true);
    }
    this.used.push(t);
    return t;
  }

  /** 미리 만들어 숨겨 둠(전투 시작 전 로딩 때) */
  warm(n: number, size?: number, color?: number, bold = false, outline = false, extra?: Style): void {
    for (let i = 0; i < n; i++) this.get(0, 0, '', size, color, bold, outline, extra);
    this.releaseAll();
  }

  owns(o: unknown): boolean {
    return this.keyOf.has(o as Phaser.GameObjects.Text);
  }

  releaseAll(): void {
    for (const t of this.used) {
      if (!t.scene) continue; // 이미 지워짐(장면 끝)
      t.parentContainer?.remove(t, false);
      t.setVisible(false).setActive(false);
      const k = this.keyOf.get(t)!;
      const list = this.free.get(k) ?? [];
      list.push(t);
      this.free.set(k, list);
    }
    this.used = [];
  }

  /** 지금 가진 글자 수(쓰는 것 + 숨긴 것) */
  size(): number {
    return this.keyOf.size;
  }

  destroy(): void {
    for (const t of this.keyOf.keys()) {
      t.parentContainer?.remove(t, false);
      t.destroy();
    }
    this.keyOf.clear();
    this.free.clear();
    this.used = [];
  }
}
