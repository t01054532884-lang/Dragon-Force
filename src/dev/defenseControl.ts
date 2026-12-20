/**
 * 챕터 2 조작할 이유(관리자팀 12/21 제작자 결정 + 기획팀 세마리조작 2·3절) [임시]:
 * - 방어선 세 칸. 드래곤 탭 = 선택(발밑 금색 고리), 조이스틱은 선택한 드래곤을 자기 칸 안에서 움직임(겹침 없음)
 * - 자리 바꾸기: 끌어서 다른 칸에 놓으면 두 드래곤이 포물선으로 맞바꿈(0.35초, 그 둘만 0.4초 공격 멈춤), 쿨다운 8초(칸 밑 막대),
 *   필살기 쓰는 중·상자 연출 중에는 못 바꿈. 착지 순간 onSwap → 자리 배율·시너지 다시 계산
 * - 집중 공격: 적을 짧게 탭 → 5초(또는 죽을 때까지) 세 마리가 먼저 노림(BasicAttack.focus), 끝나고 2초 재사용,
 *   적 발밑 회전 조준 표식(점점 옅어짐) + 세 드래곤 머리 위 화살표. 봇은 엘리트·보스가 나오면 지정
 * 덱 포트리스의 격자 설치·손패·보급 규칙은 넣지 않음.
 */
import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { BasicAttack } from '../systems/BasicAttack';
import { playSfx } from '../systems/Sfx';

export const CONTROL_RULES = {
  focusMs: 5000,
  focusCdMs: 2000,
  /** 탭 판정: 적 반지름 + 이만큼, 누른 시간·움직인 거리 */
  focusPickPad: 12,
  tapMs: 280,
  tapPx: 16,
  swapCdMs: 8000,
  swapJumpMs: 350,
  swapStopMs: 400,
  swapJumpPx: 70,
  subSpeed: 1,
  /** 이웃 드래곤과 최소 간격(px), 손 떼면 발판 중앙으로 돌아가는 빠르기(1초에 남은 거리의 몇 배) */
  minGap: 12,
  snapRate: 10,
  /** 선택 표시: 청백색 고리 + 머리 위 화살표(공격·보호막의 금색 원과 구분) */
  selTint: 0x8fe6ff,
};

export interface ControlDragon {
  obj: Phaser.GameObjects.Image;
  getX(): number;
  setX(x: number): void;
  size: number;
  /** 공격 잠깐 멈춤(ms) */
  stop(ms: number): void;
  /** 이 적이 기본 공격 사거리 안인지 */
  reaches(e: Enemy): boolean;
}

export class DefenseControl {
  /** 드래곤 순서(0 메인, 1·2 보조) → 칸(0 왼쪽, 1 가운데, 2 오른쪽) */
  seg = [1, 0, 2];
  sel = 0;
  drag = -1;
  holdX: number[] = [];
  private jumping = new Set<number>();
  private ring?: Phaser.GameObjects.Image;
  private mark?: Phaser.GameObjects.Image;
  private arrows: Phaser.GameObjects.Image[] = [];
  private cdBars: Phaser.GameObjects.Image[] = [];
  /** 받침대 교체 게이지 틀(P2) */
  private cdFrames: Phaser.GameObjects.Image[] = [];
  private wasCd = false;
  private selArrow?: Phaser.GameObjects.Image;
  private slots: Phaser.GameObjects.Image[] = [];
  private focusLeft = 0;
  /** 집중 대상이 세 드래곤 모두의 사거리 밖 */
  outOfRange = false;
  private focusCd = 0;
  private swapCd = 0;
  readonly stat = { selects: 0, swaps: 0, swapBlocked: 0, focus: 0, focusBlocked: 0 };

  constructor(
    private s: Phaser.Scene & { enemies: Phaser.GameObjects.Group; mode: string },
    private ds: ControlDragon[],
    private lane: () => { x: number; w: number },
    private speed: () => number,
    private onSwap: (i: number, j: number) => void,
    private bot = false,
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
        if (!this.jumping.has(i)) this.drag = i;
      });
      d.obj.on('drag', (p: Phaser.Input.Pointer) => {
        if (this.drag !== i) return;
        const L = this.lane();
        const h = d.size * 0.5;
        d.setX(Phaser.Math.Clamp(p.worldX, L.x + h, L.x + L.w - h));
        this.holdX[i] = d.getX();
      });
      d.obj.on('dragend', () => this.drop(i));
    });
    if (s.textures.exists('fx-reverse-ring')) {
      this.ring = s.add.image(0, 0, 'fx-reverse-ring').setTint(CONTROL_RULES.selTint).setTintMode(Phaser.TintModes.FILL).setAlpha(0.9).setDepth(11.5);
      // 끄는 동안 놓을 수 있는 칸(발판 위 고리): 밝은 칸 = 지금 놓을 곳, 빨강 = 쿨다운
      this.slots = [0, 1, 2].map(() => s.add.image(0, 0, 'fx-reverse-ring').setTintMode(Phaser.TintModes.FILL).setDepth(11.45).setVisible(false));
    }
    if (s.textures.exists('ch2-focus-arrow')) this.selArrow = s.add.image(0, 0, 'ch2-focus-arrow').setOrigin(0.5, 0.2).setTint(CONTROL_RULES.selTint).setTintMode(Phaser.TintModes.FILL).setDepth(12.1).setDisplaySize(30, 38);
    const markKey = s.textures.exists('ch2-focus-mark') ? 'ch2-focus-mark' : s.textures.exists('fx-reverse-ring') ? 'fx-reverse-ring' : null;
    if (markKey) this.mark = s.add.image(0, 0, markKey).setDepth(5.5).setVisible(false);
    if (s.textures.exists('ch2-focus-arrow')) this.arrows = ds.map(() => s.add.image(0, 0, 'ch2-focus-arrow').setOrigin(0.5, 0.2).setDepth(12).setVisible(false));
    // 칸 밑 자리 바꾸기 쿨다운 막대
    if (s.textures.exists('ui-bar-fill')) this.cdBars = [0, 1, 2].map(() => s.add.image(0, 0, 'ui-bar-fill').setOrigin(0, 0.5).setTint(0x9be7ff).setDepth(11.6).setVisible(false));
    if (s.textures.exists('ui-bar-frame')) this.cdFrames = [0, 1, 2].map(() => s.add.image(0, 0, 'ui-bar-frame').setOrigin(0, 0.5).setDepth(11.55).setVisible(false));
    // 적 짧게 탭 → 집중 공격(누르고 끌기 = 이동)
    s.input.on('pointerup', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length || p.getDuration() > CONTROL_RULES.tapMs || p.getDistance() > CONTROL_RULES.tapPx) return;
      this.focusAt(p.worldX, p.worldY);
    });
  }

  private segX(seg: number): number {
    const L = this.lane();
    return L.x + (L.w / 3) * (seg + 0.5);
  }

  private bounds(i: number): [number, number] {
    const L = this.lane();
    const w = L.w / 3;
    const m = this.ds[i].size * 0.5 + CONTROL_RULES.minGap / 2;
    const a = L.x + w * this.seg[i];
    return [a + m, a + w - m];
  }

  select(i: number): void {
    if (this.sel === i) return;
    this.sel = i;
    this.stat.selects++;
    playSfx(this.s, 'sfx-ui-tap');
  }

  private canSwap(): boolean {
    return this.swapCd <= 0 && this.s.mode === 'play' && this.jumping.size === 0;
  }

  private drop(i: number): void {
    this.drag = -1;
    const L = this.lane();
    const x = this.ds[i].getX();
    const to = Phaser.Math.Clamp(Math.floor(((x - L.x) / L.w) * 3), 0, 2);
    const j = this.seg.indexOf(to);
    if (j >= 0 && j !== i && this.canSwap()) this.swap(i, j);
    else {
      if (j >= 0 && j !== i) this.stat.swapBlocked++;
      this.jump(i, this.segX(this.seg[i]), 220); // 제자리로
    }
    this.select(i);
  }

  /** 두 드래곤 맞바꿈(봇·시연에서도 부름) */
  swap(i: number, j: number): boolean {
    if (i === j || !this.canSwap()) return false;
    const si = this.seg[i];
    const sj = this.seg[j];
    this.seg[i] = sj;
    this.seg[j] = si;
    this.swapCd = CONTROL_RULES.swapCdMs;
    this.stat.swaps++;
    this.ds[i].stop(CONTROL_RULES.swapStopMs);
    this.ds[j].stop(CONTROL_RULES.swapStopMs);
    let landed = 0;
    const land = () => {
      if (++landed < 2) return;
      playSfx(this.s, 'sfx-fault-crack', { pitch: 1.6, vol: 0.6 });
      this.onSwap(i, j);
    };
    this.jump(i, this.segX(sj), CONTROL_RULES.swapJumpMs, land);
    this.jump(j, this.segX(si), CONTROL_RULES.swapJumpMs, land);
    return true;
  }

  /** 포물선 점프: x는 직선, 그림만 위로 떴다 내려옴. 착지(게임 판정)는 게임 시계로 — 봇 빨리 감기에서도 같은 시간 */
  private jump(i: number, toX: number, ms: number, done?: () => void): void {
    const d = this.ds[i];
    const x0 = d.getX();
    const o = { k: 0 };
    this.jumping.add(i);
    const y0 = d.obj.y;
    const tw = this.s.tweens.add({
      targets: o, k: 1, duration: ms, ease: 'Sine.InOut',
      onUpdate: () => {
        if (!this.jumping.has(i)) return;
        const x = x0 + (toX - x0) * o.k;
        d.setX(x);
        this.holdX[i] = x;
        d.obj.y = y0 - Math.sin(o.k * Math.PI) * CONTROL_RULES.swapJumpPx * (ms / CONTROL_RULES.swapJumpMs);
      },
    });
    this.s.time.delayedCall(ms, () => {
      tw.stop();
      d.setX(toX);
      this.holdX[i] = toX;
      d.obj.y = y0;
      this.jumping.delete(i);
      this.dust(toX, y0 + d.size * 0.3);
      done?.();
    });
  }

  private dust(x: number, y: number): void {
    if (!this.s.textures.exists('fx-dot')) return;
    for (let k = 0; k < 5; k++) {
      const p = this.s.add.image(x, y, 'fx-dot').setTint(0xcbb79a).setAlpha(0.7).setDepth(11.3).setDisplaySize(14, 14);
      const a = Math.PI + (k / 4) * Math.PI;
      this.s.tweens.add({ targets: p, x: x + Math.cos(a) * 40, y: y + Math.sin(a) * 12, displayWidth: 34, displayHeight: 34, alpha: 0, duration: 380, onComplete: () => p.destroy() });
    }
  }

  focusAt(x: number, y: number): boolean {
    let best: Enemy | null = null;
    for (const e of this.s.enemies.getChildren() as Enemy[]) {
      if (!e.active) continue;
      const k = e.viewScale ?? 1;
      if (Math.hypot(e.x - x, e.y - y) > e.def.radius * k + CONTROL_RULES.focusPickPad) continue;
      if (!best || e.y > best.y) best = e; // 겹치면 방어선에 가장 가까운 적
    }
    if (!best) return false;
    return this.focus(best);
  }

  focus(e: Enemy): boolean {
    if (this.focusLeft > 0 || this.focusCd > 0) {
      this.stat.focusBlocked++;
      if (this.mark?.visible) this.s.tweens.add({ targets: this.mark, x: this.mark.x + 6, duration: 40, yoyo: true, repeat: 2 });
      return false;
    }
    BasicAttack.focus = e;
    this.focusLeft = CONTROL_RULES.focusMs;
    this.stat.focus++;
    playSfx(this.s, 'sfx-ui-tap', { pitch: 1.5 });
    return true;
  }

  private endFocus(): void {
    BasicAttack.focus = null;
    this.focusLeft = 0;
    this.focusCd = CONTROL_RULES.focusCdMs;
    this.mark?.setVisible(false);
    for (const a of this.arrows) a.setVisible(false);
  }

  /** 교체 다시 가능: 받침대마다 작은 반짝이(그림) */
  private readyFx(L: { x: number; w: number }): void {
    const s = this.s;
    if (!s.textures.exists('ch2-evo-spark-1')) return;
    this.ds.forEach((d, i) => {
      const slot = this.seg[i];
      const sp = s.add.image(L.x + (L.w / 3) * (slot + 0.5), d.obj.y + d.size * 0.48, 'ch2-evo-spark-1').setBlendMode(Phaser.BlendModes.ADD).setDepth(11.7).setScale(0.2);
      s.tweens.add({ targets: sp, scale: 0.6, angle: 45, alpha: { from: 1, to: 0 }, duration: 380, onComplete: () => sp.destroy() });
    });
  }

  update(dt: number, stickX: number): void {
    if (this.swapCd > 0) this.swapCd -= dt;
    if (this.focusCd > 0) this.focusCd -= dt;
    this.ds.forEach((d, i) => {
      if (i === this.drag || this.jumping.has(i)) return;
      let x = d.getX();
      const moving = i === this.sel && Math.abs(stickX) > 0.05;
      if (moving) {
        if (i !== 0) x += stickX * this.speed() * CONTROL_RULES.subSpeed * (dt / 1000);
      } else {
        // 손을 떼면(선택 안 됨 포함) 발판 중앙으로 부드럽게 정렬
        if (i === 0) x = this.holdX[0];
        const c = this.segX(this.seg[i]);
        x += (c - x) * Math.min(1, CONTROL_RULES.snapRate * (dt / 1000));
        if (Math.abs(c - x) < 0.5) x = c;
      }
      const [lo, hi] = this.bounds(i);
      x = Phaser.Math.Clamp(x, lo, hi);
      d.setX(x);
      this.holdX[i] = x;
    });
    const sd = this.ds[this.sel];
    if (this.ring && sd) {
      const sz = sd.size * 1.15;
      this.ring.setPosition(sd.getX(), sd.obj.y + sd.size * 0.18).setDisplaySize(sz, sz * 0.45);
      this.selArrow?.setPosition(sd.getX(), sd.obj.y - sd.size * 0.9 + Math.sin(this.s.time.now / 160) * 5);
    }
    // 놓을 수 있는 칸 표시
    const dd = this.drag >= 0 ? this.ds[this.drag] : null;
    this.slots.forEach((im, slot) => {
      if (!dd) return void im.setVisible(false);
      const Lw = this.lane();
      const over = Phaser.Math.Clamp(Math.floor(((dd.getX() - Lw.x) / Lw.w) * 3), 0, 2) === slot;
      const own = this.seg[this.drag] === slot;
      const ok = own || this.canSwap();
      const sz = 150 * (over ? 1.15 : 1);
      im.setVisible(true).setPosition(this.segX(slot), dd.obj.y + dd.size * 0.18).setDisplaySize(sz, sz * 0.45)
        .setTint(ok ? 0x9cffb0 : 0xff5a5a).setAlpha(over ? 0.95 : 0.4);
    });
    // 쿨다운 막대
    const L = this.lane();
    // 받침대 교체 게이지(P2): 바꾼 뒤 비었다가 8초 동안 차오름, 다 차면 받침대마다 반짝
    const r = Math.max(0, this.swapCd) / CONTROL_RULES.swapCdMs;
    this.cdBars.forEach((b, slot) => {
      const i = this.seg.indexOf(slot);
      const d = this.ds[i];
      const fr = this.cdFrames[slot];
      if (!d || r <= 0) {
        fr?.setVisible(false);
        return void b.setVisible(false);
      }
      const w = L.w / 3 - 60;
      const x = L.x + (L.w / 3) * slot + 30;
      const y = d.obj.y + d.size * 0.48;
      fr?.setVisible(true).setPosition(x - 3, y).setDisplaySize(w + 6, 14);
      b.setVisible(true).setPosition(x, y).setDisplaySize(Math.max(2, w * (1 - r)), 8).setTint(r < 0.2 ? 0xb8ffc8 : 0x9be7ff);
    });
    if (this.wasCd && r <= 0) this.readyFx(L);
    this.wasCd = r > 0;
    // 집중 공격
    if (this.focusLeft > 0) {
      this.focusLeft -= dt;
      const f = BasicAttack.focus;
      if (this.focusLeft <= 0 || !f || !f.active) this.endFocus();
      else {
        const left = this.focusLeft / CONTROL_RULES.focusMs;
        // 사거리 밖이면 드래곤은 자동 공격을 계속하고(BasicAttack.focus는 사거리 안일 때만 앞세움), 표식은 흐리게·회색
        const reach = this.ds.map((d) => d.reaches(f));
        const any = reach.some(Boolean);
        this.outOfRange = !any;
        if (this.mark) {
          const w = f.def.radius * 2 * (f.viewScale ?? 1) * 1.6;
          this.mark.setVisible(true).setPosition(f.x, f.y + f.def.radius * 0.5).setDisplaySize(w, w * 0.6).setAngle(this.s.time.now * (any ? 0.04 : 0.012))
            .setAlpha((0.35 + 0.65 * left) * (any ? 1 : 0.45)).setTint(any ? 0xffffff : 0x9a9a9a);
        }
        this.arrows.forEach((a, i) => {
          const d = this.ds[i];
          const ang = Math.atan2(f.y - d.obj.y, f.x - d.getX());
          a.setVisible(true).setPosition(d.getX(), d.obj.y - d.size * 0.55).setRotation(ang - Math.PI / 2).setDisplaySize(26, 34).setAlpha(reach[i] ? 1 : 0.3);
        });
      }
    }
    // 봇: 엘리트·보스가 나오면 지정(측정을 사람과 비슷하게)
    if (this.bot && this.focusLeft <= 0 && this.focusCd <= 0) {
      for (const e of this.s.enemies.getChildren() as Enemy[]) {
        if (e.active && e.def.rank !== 'normal' && e.y > (this.s.cameras.main.scrollY + 120)) {
          this.focus(e);
          break;
        }
      }
    }
  }

  destroy(): void {
    BasicAttack.focus = null;
    this.ring?.destroy();
    this.mark?.destroy();
    for (const o of [...this.arrows, ...this.cdBars, ...this.cdFrames, ...this.slots]) o.destroy();
    this.selArrow?.destroy();
  }
}
