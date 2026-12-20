/**
 * 챕터 2 조작할 이유(관리자팀 12/21, 제작자 "가운데 용만 움직이고 나머지 둘은 갇혀 있어서 조작할 이유가 없다"):
 * - 세 마리 모두 조작: 드래곤을 탭하면 선택(발밑 금색 고리), 조이스틱은 선택한 드래곤을 움직임
 * - 끌어서 자리 바꾸기: 드래곤을 끌어 다른 드래곤 칸에 놓으면 두 드래곤이 칸을 바꿈
 * - 집중 공격: 적을 탭하면 세 마리가 몇 초 동안 그 적을 먼저 노림(BasicAttack.focus)
 * 방어선은 세 칸(왼쪽·가운데·오른쪽)으로 나뉘고, 각 드래곤은 자기 칸 안에서만 움직임(겹침 없음).
 * 덱 포트리스의 격자 설치·손패·보급 규칙은 넣지 않음.
 */
import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { BasicAttack } from '../systems/BasicAttack';
import { playSfx } from '../systems/Sfx';

export const CONTROL_RULES = {
  /** 집중 공격 시간(ms), 탭으로 인정하는 적까지 거리(px) */
  focusMs: 4000,
  focusPickPx: 70,
  /** 탭 판정: 누른 시간·움직인 거리 */
  tapMs: 280,
  tapPx: 16,
  /** 보조 드래곤 조이스틱 이동 속도 배율(메인 이동 속도 기준) */
  subSpeed: 1,
};

export interface ControlDragon {
  /** 화면에 보이는 그림(탭·끌기 대상) */
  obj: Phaser.GameObjects.Image;
  getX(): number;
  setX(x: number): void;
  size: number;
}

export class DefenseControl {
  /** 드래곤 순서(0 메인, 1·2 보조) → 칸(0 왼쪽, 1 가운데, 2 오른쪽) */
  seg = [1, 0, 2];
  sel = 0;
  private drag = -1;
  private holdX: number[] = [];
  private ring?: Phaser.GameObjects.Image;
  private mark?: Phaser.GameObjects.Image;
  private focusLeft = 0;
  readonly stat = { selects: 0, swaps: 0, focus: 0 };

  constructor(
    private s: Phaser.Scene,
    private ds: ControlDragon[],
    private lane: () => { x: number; w: number },
    private speed: () => number,
  ) {
    ds.forEach((d, i) => {
      this.holdX[i] = d.getX();
      d.obj.setInteractive({ draggable: true, useHandCursor: true });
      s.input.setDraggable(d.obj);
      d.obj.on('pointerup', (p: Phaser.Input.Pointer) => {
        if (this.drag >= 0) return;
        if (p.getDuration() <= CONTROL_RULES.tapMs) this.select(i);
      });
      d.obj.on('dragstart', () => {
        this.drag = i;
      });
      d.obj.on('drag', (p: Phaser.Input.Pointer) => {
        if (this.drag !== i) return;
        const L = this.lane();
        d.setX(Phaser.Math.Clamp(p.worldX, L.x + 30, L.x + L.w - 30));
        this.holdX[i] = d.getX();
      });
      d.obj.on('dragend', () => this.drop(i));
    });
    if (s.textures.exists('fx-reverse-ring')) {
      this.ring = s.add.image(0, 0, 'fx-reverse-ring').setTint(0xffd34d).setAlpha(0.85).setDepth(11.5).setBlendMode(Phaser.BlendModes.ADD);
      this.mark = s.add.image(0, 0, 'fx-reverse-ring').setTint(0xff3d3d).setDepth(12).setVisible(false);
    }
    // 적 탭 → 집중 공격
    s.input.on('pointerup', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length || p.getDuration() > CONTROL_RULES.tapMs || p.getDistance() > CONTROL_RULES.tapPx) return;
      this.focusAt(p.worldX, p.worldY);
    });
  }

  private bounds(i: number): [number, number] {
    const L = this.lane();
    const w = L.w / 3;
    const m = this.ds[i].size * 0.42;
    const a = L.x + w * this.seg[i];
    return [a + m, a + w - m];
  }

  select(i: number): void {
    if (this.sel === i) return;
    this.sel = i;
    this.stat.selects++;
    playSfx(this.s, 'sfx-ui-tap');
  }

  private drop(i: number): void {
    this.drag = -1;
    const L = this.lane();
    const x = this.ds[i].getX();
    const to = Phaser.Math.Clamp(Math.floor(((x - L.x) / L.w) * 3), 0, 2);
    const j = this.seg.indexOf(to);
    if (j >= 0 && j !== i) {
      // 칸 바꾸기: 상대는 내가 떠난 칸 가운데로 미끄러짐
      const from = this.seg[i];
      this.seg[i] = to;
      this.seg[j] = from;
      const cx = L.x + (L.w / 3) * (from + 0.5);
      const dj = this.ds[j];
      const t = { x: dj.getX() };
      this.s.tweens.add({ targets: t, x: cx, duration: 220, ease: 'Quad.Out', onUpdate: () => { dj.setX(t.x); this.holdX[j] = t.x; } });
      this.stat.swaps++;
      playSfx(this.s, 'sfx-card-flip');
    }
    this.select(i);
  }

  private focusAt(x: number, y: number): void {
    let best: Enemy | null = null;
    let bd = CONTROL_RULES.focusPickPx;
    for (const e of (this.s as Phaser.Scene & { enemies: Phaser.GameObjects.Group }).enemies.getChildren() as Enemy[]) {
      if (!e.active) continue;
      const d = Math.hypot(e.x - x, e.y - y) - e.def.radius;
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    if (!best) return;
    BasicAttack.focus = best;
    this.focusLeft = CONTROL_RULES.focusMs;
    this.stat.focus++;
    playSfx(this.s, 'sfx-ui-tap', { pitch: 0.7 });
  }

  /** 매 프레임: stick = 조이스틱 방향(-1~1), mainMoved = 메인이 물리로 이미 움직였는지 */
  update(dt: number, stickX: number): void {
    this.ds.forEach((d, i) => {
      if (i === this.drag) return;
      let x = d.getX();
      if (i === this.sel) {
        if (i !== 0) x += stickX * this.speed() * CONTROL_RULES.subSpeed * (dt / 1000);
      } else if (i === 0) x = this.holdX[0]; // 선택 안 된 메인은 조이스틱에 안 움직임
      const [lo, hi] = this.bounds(i);
      x = Phaser.Math.Clamp(x, lo, hi);
      d.setX(x);
      this.holdX[i] = x;
    });
    const sd = this.ds[this.sel];
    if (this.ring && sd) {
      const sz = sd.size * 1.15;
      this.ring.setPosition(sd.getX(), sd.obj.y + sd.size * 0.18).setDisplaySize(sz, sz * 0.45).setRotation(0);
    }
    if (this.focusLeft > 0) {
      this.focusLeft -= dt;
      const f = BasicAttack.focus;
      if (this.focusLeft <= 0 || !f || !f.active) {
        BasicAttack.focus = null;
        this.focusLeft = 0;
        this.mark?.setVisible(false);
      } else if (this.mark) {
        const r = f.def.radius * 2.6 * (1 + 0.08 * Math.sin(this.s.time.now / 90));
        this.mark.setVisible(true).setPosition(f.x, f.y).setDisplaySize(r, r).setAngle(this.s.time.now / 6);
      }
    }
  }

  destroy(): void {
    BasicAttack.focus = null;
    this.ring?.destroy();
    this.mark?.destroy();
  }
}
