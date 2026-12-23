/**
 * 챕터 2 강화 기본기(관리자팀 12/21 P0-2, 영상 평가 5절): 1타 일반 → 2타 마력 축적 → 3타 드래곤별 고유 공격.
 * 예전 각성 "공통 베기"(웨이브 5·10 뒤에만)를 대신한다. 처음부터 세 드래곤 모두, 3번째 기본 공격마다.
 * - 모양 6종(브레스·포효·관통 칼날·폭풍·포격·덩굴밭) × 드래곤마다 다른 그림·색·세부 값
 * - 각성(웨이브 5·10)은 공격력 +30%(그대로) + 강화 공격 크기 ×1.35·피해 ×1.3
 * - 레벨업 "강화 기본기" 카드: 3타 → 2타(every 2)
 * 피해 = 드래곤 공격력 × 계수(아래 값). 값은 모두 [임시] — 수치 측정은 전투 개선 뒤.
 */
import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { DRAGONS, type BaseDragonId, type DragonId } from '../data/dragons';
import { M } from '../data/stats';
import { PALETTE } from '../fx/BattleFx';
import { playCh2Strike } from '../systems/ch2Sfx';

export type StrikeForm = 'breath' | 'roar' | 'blades' | 'storm' | 'barrage' | 'vines';

interface StrikeDef {
  form: StrikeForm;
  art: string;
  /** 세부: 칼날 수·폭풍 둔화·크림슨 끝 폭발 등 */
  n?: number;
  wide?: boolean;
  slow?: boolean;
  blast?: boolean;
  /** 보기만: 그림 크기 · 불투명도 배율(판정 반지름은 그대로). 기획 개성 4-1절 이펙트 줄이기 */
  look?: { size: number; alpha: number };
}

/** 드래곤 24종 → 강화 공격(모양 × 그림이 겹치지 않게) */
const STRIKES0: Record<BaseDragonId, StrikeDef> = {
  red: { form: 'breath', art: 'fx-fire-ground' },
  crimson: { form: 'breath', art: 'fx-crescent-slash', blast: true },
  bahamut: { form: 'breath', art: 'fx-breath-nova', wide: true },
  howl: { form: 'roar', art: 'fx-wave', wide: true },
  steel: { form: 'roar', art: 'fx-impact-star' },
  stone: { form: 'roar', art: 'fx-rock-wave' },
  forge: { form: 'roar', art: 'fx-rock-pillar' },
  wind: { form: 'blades', art: 'fx-wind-blade', n: 3 },
  crystal: { form: 'blades', art: 'fx-ice-shard', n: 1, wide: true },
  mirror: { form: 'blades', art: 'fx-mirror-bounce', n: 3 },
  arcane: { form: 'blades', art: 'fx-arcane-bolt', n: 2 },
  sand: { form: 'storm', art: 'fx-sand-pillar', wide: true, look: { size: 0.5, alpha: 0.6 } },
  green: { form: 'storm', art: 'fx-poison-cloud' },
  blue: { form: 'storm', art: 'fx-ice-crystal', slow: true },
  water: { form: 'storm', art: 'fx-wave', slow: true },
  void: { form: 'storm', art: 'fx-void-burst' },
  black: { form: 'storm', art: 'fx-shadow-orb' },
  gears: { form: 'barrage', art: 'fx-impact-star', n: 5 },
  yellow: { form: 'barrage', art: 'fx-lightning-arc', n: 4 },
  white: { form: 'barrage', art: 'fx-light-shield', n: 3, wide: true },
  aurora: { form: 'barrage', art: 'fx-aurora-split', n: 4 },
  silva: { form: 'vines', art: 'shot-thorn', wide: true },
  bloom: { form: 'vines', art: 'fx-bloom-burst' },
  chrono: { form: 'vines', art: 'fx-reverse-ring', slow: true },
};
/** 신규 시제품 칸은 비슷한 드래곤 값을 임시로(출시 전 교체 — docs/plan/신규드래곤_임시그림_목록.md) */
export const STRIKES: Record<DragonId, StrikeDef> = { ...STRIKES0, nd2a: STRIKES0.forge, nd2b: STRIKES0.stone, nd2c: STRIKES0.silva };

export const STRIKE_RULES = {
  every: 3,
  /** 화면에 동시에 도는 강화 공격(드래곤당) */
  maxLive: 3,
  awakenSize: 1.35,
  awakenDmg: 1.3,
  breath: { r: 3.8 * M, arc: 1.0, coef: 1.1, blastR: 1.6 * M, blastCoef: 0.6 },
  /** 외부 피드백 12/21: 3타 브레스 그림이 화면을 너무 덮음 → 판정 그대로, 그림만 작게(2장·최대 반지름의 0.6·짧게) */
  breathArt: { n: 2, from: 0.3, grow: 0.3, scale: 1.1, ms: 220, gapMs: 60 },
  roar: { r: 3.0 * M, coef: 0.9, knock: 26 },
  blades: { len: 10 * M, w: 0.8 * M, coef: 0.9, spread: 0.32 },
  storm: { r: 2.2 * M, ticks: 3, tickMs: 400, coef: 0.45, slow: 0.35 },
  barrage: { r: 1.1 * M, around: 1.6 * M, coef: 0.4, gapMs: 90 },
  vines: { r: 2.4 * M, coef: 0.9, slow: 0.6, slowMs: 1500 },
  /**
   * 강화 공격 최소 간격(ms, 관리자팀 12/23): 기어스는 포탑 사격도 공격으로 세서 포탑이 여럿이면 3타가 너무 잦음 → 2.5초.
   * 간격 안에 3타 차례가 오면 충전(고리)을 유지한 채 다음 공격에서 낸다. 다른 드래곤은 없음(레드 · 옐로 · 바하무트 화력 그대로)
   */
  minGapMs: { gears: 2500 } as Partial<Record<DragonId, number>>,
};

export const STRIKE_ART: Record<string, string> = Object.fromEntries([...new Set(Object.values(STRIKES).map((d) => d.art))].map((k) => [k, `art/fx/${k}.webp`]));

interface Slot {
  id: DragonId;
  fires: number;
  /** 마지막 강화 공격 시각(장면 시간 ms) */
  lastAt?: number;
  live: number;
  every: number;
  attack: () => number;
  hit: (e: Enemy, amount: number) => void;
  pos: () => { x: number; y: number };
  awakened: () => boolean;
}

export class DefenseStrike {
  private slots = new Map<number, Slot>();
  private ring = new Map<number, Phaser.GameObjects.Image>();
  readonly stat = { strikes: 0, hits: 0 };

  constructor(private s: Phaser.Scene) {}

  static preload(scene: Phaser.Scene, extra: string[]): void {
    for (const [k, file] of Object.entries(STRIKE_ART)) {
      if (scene.textures.exists(k)) continue;
      scene.load.image(k, file);
      extra.push(k);
    }
  }

  add(idx: number, slot: Omit<Slot, 'fires' | 'live' | 'every'>): void {
    this.slots.set(idx, { ...slot, fires: 0, live: 0, every: STRIKE_RULES.every });
  }

  /** 레벨업 "강화 기본기": 발동 주기 1 줄임(최소 2) */
  faster(idx: number): void {
    const a = this.slots.get(idx);
    if (a) a.every = Math.max(2, a.every - 1);
  }

  every(idx: number): number {
    return this.slots.get(idx)?.every ?? STRIKE_RULES.every;
  }

  private enemies(): Enemy[] {
    return ((this.s as Phaser.Scene & { enemies: Phaser.GameObjects.Group }).enemies.getChildren() as Enemy[]).filter((e) => e.active);
  }

  /** 기본 공격 한 묶음을 쏠 때(디펜스가 부름) */
  onFire(idx: number, angle: number): void {
    const a = this.slots.get(idx);
    if (!a) return;
    a.fires++;
    const left = a.every - (a.fires % a.every);
    this.charged(idx, a, left === 1);
    if (a.fires % a.every !== 0 || a.live >= STRIKE_RULES.maxLive) return;
    const def = STRIKES[a.id];
    if (!def) return;
    const gap = STRIKE_RULES.minGapMs[a.id];
    const now = this.s.time.now;
    if (gap && a.lastAt !== undefined && now - a.lastAt < gap) {
      a.fires--; // 다음 공격이 다시 3타 차례(충전 고리 유지)
      this.charged(idx, a, true);
      return;
    }
    a.lastAt = now;
    const { x, y } = a.pos();
    // 목표: 가장 가까운 적(없으면 쏜 방향 4m)
    let tgt: Enemy | null = null;
    let best = Infinity;
    for (const e of this.enemies()) {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < best) {
        best = d;
        tgt = e;
      }
    }
    const tx = tgt ? tgt.x : x + Math.cos(angle) * 4 * M;
    const ty = tgt ? tgt.y : y + Math.sin(angle) * 4 * M;
    const ang = Math.atan2(ty - y, tx - x);
    const aw = a.awakened();
    const k = aw ? STRIKE_RULES.awakenSize : 1;
    const dm = a.attack() * (aw ? STRIKE_RULES.awakenDmg : 1);
    const col = PALETTE[a.id] ?? PALETTE.red;
    this.stat.strikes++;
    a.live++;
    const done = () => a.live--;
    const ctx = { a, def, x, y, tx, ty, ang, k, dm, col, done };
    if (def.form === 'breath') this.breath(ctx);
    else if (def.form === 'roar') this.roar(ctx);
    else if (def.form === 'blades') this.blades(ctx);
    else if (def.form === 'storm') this.storm(ctx);
    else if (def.form === 'barrage') this.barrage(ctx);
    else this.vines(ctx);
    playCh2Strike(this.s, a.id); // 속성별 3타 소리, 전설은 낮은 울림 한 겹 더(2팀 12/23 — 예전엔 24종 모두 sfx-crit)
  }

  /** 2타 마력 축적: 다음이 강화 공격이면 드래곤 둘레에 속성색 고리 */
  private charged(idx: number, a: Slot, on: boolean): void {
    const s = this.s;
    let r = this.ring.get(idx);
    if (!on) {
      r?.setVisible(false);
      return;
    }
    const { x, y } = a.pos();
    if (!r) {
      if (!s.textures.exists('fx-reverse-ring') && !s.textures.exists('fx-dot')) return;
      r = s.add.image(x, y, s.textures.exists('fx-reverse-ring') ? 'fx-reverse-ring' : 'fx-dot').setBlendMode(Phaser.BlendModes.ADD).setDepth(9.6);
      this.ring.set(idx, r);
    }
    const col = PALETTE[a.id] ?? PALETTE.red;
    r.setTint(col[1] ?? col[0]).setPosition(x, y).setVisible(true).setAlpha(0.9).setDisplaySize(70, 70);
    s.tweens.killTweensOf(r);
    s.tweens.add({ targets: r, displayWidth: 110, displayHeight: 110, angle: r.angle + 90, duration: 500, yoyo: true, repeat: -1 });
  }

  update(): void {
    for (const [idx, r] of this.ring) {
      if (!r.visible) continue;
      const a = this.slots.get(idx);
      if (a) {
        const p = a.pos();
        r.setPosition(p.x, p.y);
      }
    }
  }

  private damage(a: Slot, e: Enemy, amt: number): void {
    if (!e.active) return;
    this.stat.hits++;
    a.hit(e, amt);
  }

  private art(key: string, x: number, y: number, tint: number, w: number, h = w, rot = 0): Phaser.GameObjects.Image | null {
    if (!this.s.textures.exists(key)) return null;
    return this.s.add.image(x, y, key).setTint(tint).setDepth(8.4).setDisplaySize(w, h).setRotation(rot);
  }

  // ───────── 모양 6종 ─────────
  private breath(c: Ctx): void {
    const R = STRIKE_RULES.breath;
    const r = R.r * c.k * (c.def.wide ? 1.15 : 1);
    const arc = R.arc * (c.def.wide ? 1.3 : 1);
    // 부채꼴 안 모든 적
    for (const e of this.enemies()) {
      const d = Math.hypot(e.x - c.x, e.y - c.y);
      if (d > r + e.def.radius) continue;
      const da = Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(e.y - c.y, e.x - c.x) - c.ang));
      if (da <= arc / 2 + Math.atan2(e.def.radius, Math.max(1, d))) this.damage(c.a, e, c.dm * R.coef);
    }
    // 그림: 입에서 부채꼴 끝까지 3장이 차례로 뻗어 나감 + 줄기 입자
    const s = this.s;
    const BA = STRIKE_RULES.breathArt;
    for (let i = 0; i < BA.n; i++) {
      const t = (i + 1) / BA.n;
      const sz = r * (BA.from + t * BA.grow);
      const im = this.art(c.def.art, c.x + Math.cos(c.ang) * r * t * 0.7, c.y + Math.sin(c.ang) * r * t * 0.7, c.col[i % c.col.length], sz, sz, c.ang);
      if (!im) continue;
      im.setAlpha(0);
      s.tweens.add({ targets: im, alpha: { from: 1, to: 0 }, scale: im.scale * BA.scale, delay: i * BA.gapMs, duration: BA.ms, ease: 'Quad.Out', onComplete: () => im.destroy() });
    }
    for (let i = 0; i < 10; i++) {
      const a = c.ang + (Math.random() - 0.5) * arc;
      const p = s.add.image(c.x, c.y, 'fx-dot').setTint(c.col[i % c.col.length]).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.3).setScale(1.4);
      s.tweens.add({ targets: p, x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, scale: 3, alpha: 0, duration: 300 + i * 15, ease: 'Quad.Out', onComplete: () => p.destroy() });
    }
    // 크림슨: 끝에서 진홍 폭발
    if (c.def.blast) {
      const bx = c.x + Math.cos(c.ang) * r;
      const by = c.y + Math.sin(c.ang) * r;
      s.time.delayedCall(220, () => {
        for (const e of this.enemies()) if (Math.hypot(e.x - bx, e.y - by) <= R.blastR * c.k + e.def.radius) this.damage(c.a, e, c.dm * R.blastCoef);
        const b = this.art('fx-impact-star', bx, by, c.col[1] ?? c.col[0], 40);
        if (b) s.tweens.add({ targets: b, displayWidth: R.blastR * 2.4 * c.k, displayHeight: R.blastR * 2.4 * c.k, alpha: 0, duration: 300, onComplete: () => b.destroy() });
      });
    }
    s.time.delayedCall(360, c.done);
  }

  private roar(c: Ctx): void {
    const R = STRIKE_RULES.roar;
    const r = R.r * c.k * (c.def.wide ? 1.2 : 1);
    for (const e of this.enemies()) {
      const d = Math.hypot(e.x - c.x, e.y - c.y);
      if (d > r + e.def.radius) continue;
      this.damage(c.a, e, c.dm * R.coef);
      // 넉백: 일반 몹은 드래곤 반대쪽으로 밀림
      if (e.active && e.def.rank === 'normal') {
        const a = Math.atan2(e.y - c.y, e.x - c.x);
        e.x += Math.cos(a) * R.knock;
        e.y += Math.sin(a) * R.knock;
      }
    }
    const s = this.s;
    // 충격파 그림 2겹이 바깥으로 + 화면 흔들림
    for (let i = 0; i < 2; i++) {
      const im = this.art(c.def.art, c.x, c.y, c.col[i], 30);
      if (!im) continue;
      s.tweens.add({ targets: im, displayWidth: r * 2.2, displayHeight: r * 2.2, alpha: { from: 0.95, to: 0 }, angle: 30, delay: i * 90, duration: 360, ease: 'Cubic.Out', onComplete: () => im.destroy() });
    }
    s.time.delayedCall(460, c.done);
  }

  private blades(c: Ctx): void {
    const R = STRIKE_RULES.blades;
    const n = c.def.n ?? 3;
    const w = R.w * c.k * (c.def.wide ? 1.6 : 1);
    const len = R.len * c.k;
    const s = this.s;
    for (let i = 0; i < n; i++) {
      const a = c.ang + (i - (n - 1) / 2) * R.spread;
      // 직선 안 적(한 번씩)
      for (const e of this.enemies()) {
        const dx = e.x - c.x;
        const dy = e.y - c.y;
        const along = dx * Math.cos(a) + dy * Math.sin(a);
        const side = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
        if (along > 0 && along < len && side < w / 2 + e.def.radius) this.damage(c.a, e, c.dm * R.coef);
      }
      // 칼날 그림이 끝까지 날아감
      const im = this.art(c.def.art, c.x, c.y, c.col[i % c.col.length], w * 2.2, w * 1.4, a);
      if (!im) continue;
      s.tweens.add({ targets: im, x: c.x + Math.cos(a) * len, y: c.y + Math.sin(a) * len, alpha: { from: 1, to: 0.2 }, duration: 260, ease: 'Quad.In', onComplete: () => im.destroy() });
    }
    s.time.delayedCall(300, c.done);
  }

  private storm(c: Ctx): void {
    const R = STRIKE_RULES.storm;
    const r = R.r * c.k * (c.def.wide ? 1.2 : 1);
    const s = this.s;
    const im = this.art(c.def.art, c.tx, c.ty, c.col[1] ?? c.col[0], r * 0.6);
    if (im) {
      const lk = c.def.look;
      im.setAlpha(0.9 * (lk?.alpha ?? 1));
      s.tweens.add({ targets: im, displayWidth: r * 2.2 * (lk?.size ?? 1), displayHeight: r * 2.2 * (lk?.size ?? 1), duration: 220, ease: 'Back.Out' });
      s.tweens.add({ targets: im, angle: 360, duration: R.ticks * R.tickMs, repeat: 0 });
    }
    let t = 0;
    const tick = () => {
      for (const e of this.enemies()) {
        if (Math.hypot(e.x - c.tx, e.y - c.ty) > r + e.def.radius) continue;
        this.damage(c.a, e, c.dm * R.coef);
        if (c.def.slow && e.active) e.slow(R.slow, R.tickMs + 200);
      }
      if (++t < R.ticks) s.time.delayedCall(R.tickMs, tick);
      else {
        if (im) s.tweens.add({ targets: im, alpha: 0, duration: 200, onComplete: () => im.destroy() });
        c.done();
      }
    };
    s.time.delayedCall(120, tick);
  }

  private barrage(c: Ctx): void {
    const R = STRIKE_RULES.barrage;
    const n = c.def.n ?? 4;
    const r = R.r * c.k * (c.def.wide ? 1.3 : 1);
    const s = this.s;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const d = i === 0 ? 0 : R.around * c.k * (0.5 + Math.random() * 0.5);
      const bx = c.tx + Math.cos(a) * d;
      const by = c.ty + Math.sin(a) * d;
      s.time.delayedCall(i * R.gapMs, () => {
        // 떨어지는 포탄·번개(위에서 내려와 터짐)
        const drop = this.art(c.def.art, bx, by - 120, c.col[i % c.col.length], r * 0.9);
        if (drop) s.tweens.add({ targets: drop, y: by, duration: 110, ease: 'Quad.In', onComplete: () => s.tweens.add({ targets: drop, displayWidth: r * 2.4, displayHeight: r * 2.4, alpha: 0, duration: 200, onComplete: () => drop.destroy() }) });
        s.time.delayedCall(110, () => {
          for (const e of this.enemies()) if (Math.hypot(e.x - bx, e.y - by) <= r + e.def.radius) this.damage(c.a, e, c.dm * R.coef);
        });
      });
    }
    s.time.delayedCall(n * R.gapMs + 340, c.done);
  }

  private vines(c: Ctx): void {
    const R = STRIKE_RULES.vines;
    const r = R.r * c.k * (c.def.wide ? 1.2 : 1);
    const s = this.s;
    for (const e of this.enemies()) {
      if (Math.hypot(e.x - c.tx, e.y - c.ty) > r + e.def.radius) continue;
      this.damage(c.a, e, c.dm * R.coef);
      if (e.active) e.slow(R.slow, R.slowMs);
    }
    // 덩굴(가시) 7갈래가 땅에서 솟음
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const d = i === 0 ? 0 : r * 0.65;
      const v = this.art(c.def.art, c.tx + Math.cos(a) * d, c.ty + Math.sin(a) * d + 10, c.col[i % c.col.length], 18, 6);
      if (!v) continue;
      v.setOrigin(0.5, 1);
      s.tweens.add({ targets: v, displayHeight: 64 * c.k, displayWidth: 24, duration: 160, delay: i * 25, ease: 'Back.Out', yoyo: true, hold: 260, onComplete: () => v.destroy() });
    }
    s.time.delayedCall(700, c.done);
  }

  destroy(): void {
    for (const r of this.ring.values()) r.destroy();
    this.ring.clear();
    this.slots.clear();
  }
}

interface Ctx {
  a: Slot;
  def: StrikeDef;
  x: number;
  y: number;
  tx: number;
  ty: number;
  ang: number;
  k: number;
  dm: number;
  col: readonly number[];
  done: () => void;
}

/** 표시용 이름(도감·카드 설명에 쓸 때) */
export const strikeName = (id: DragonId): string => DRAGONS[id].short;
