/**
 * 챕터 2 진화 상자(개발 1팀, 2026-12-21, 제작자 1안).
 * 기획: docs/plan/기획팀_챕터2_진화상자_카드구조.md 1~3절 · 기획팀_레벨업_새로고침_진화상자_확정.md 2절. 수치 [임시].
 * - 진화 준비(강화 최대 + 짝 패시브, defenseLevelUp evoReady)된 드래곤이 있을 때 엘리트 · 중간 보스를 잡으면 진화 상자(판당 3개)
 * - 상자는 자동으로 열림(1.2초, 게임 멈춤). 준비된 진화가 둘 이상이면 초상을 골라요. 봇은 연출 없이 첫 번째로
 * - 진화 효과: 별창(관통 무제한) · 파편 폭풍(분열 2배)은 강화 계산(apply)에서, 폭주 심장 · 대지 진동 · 용살자는 여기서
 * - 진화한 드래곤의 3타는 각성과 같은 크기 ×1.35 · 피해 ×1.3
 */
import Phaser from 'phaser';
import { ensureSoftFx, SOFT_GLOW, SOFT_RING } from '../ui/softFx';
import { M } from '../data/stats';
import { markTip, tipSeen } from '../systems/Settings';
import { playSfx } from '../systems/Sfx';
import type { Enemy } from '../objects/Enemy';
import type { DragonUp, EvoPair, LevelUps } from './defenseLevelUp';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export const EVO_RULES = {
  maxPerRun: 3,
  /** 폭주 심장: 치명타가 나면 1초 공격 속도 ×1.5 */
  frenzyMs: 1000, frenzyHaste: 1.5,
  /** 대지 진동: 4번째 공격마다 방어선 앞 가로 띠(기본 공격 피해 ×1.2) + 0.4초 멈춤 */
  quakeEvery: 4, quakeCoef: 1.2, quakeStunMs: 400, quakeBandM: 2.2,
  /** 용살자: 엘리트 · 보스에게 피해 +25% */
  slayerMult: 1.25,
  /** 에픽 피해(같은 강화 3장째): 3타 피해 ×2.0 → ×2.5 */
  epicStrike: 1.25,
};

export const EVO_ART: Record<string, string> = Object.fromEntries(
  ['ch2-evo-chest-closed', 'ch2-evo-chest-open', 'ch2-evo-pillar', 'ch2-evo-spark-1', 'ch2-evo-spark-2', 'ch2-card-frame-epic', 'ch2-evo-shard-1', 'ch2-evo-shard-2', 'ch2-evo-shard-3', 'ch2-evo-shard-4', 'ch2-evo-shard-5', 'ch2-evo-shard-6']
    .map((k) => [k, `art/ch2/evo/${k}.webp`]),
);

export interface EvoHost {
  s: Any;
  lv: LevelUps;
  t: () => number;
  wave: () => number;
  /** 연출 없이 바로(봇) */
  instant: boolean;
  /** 드래곤 i(0 메인)의 화면 위치 */
  pos: (i: number) => { x: number; y: number };
  lineY: () => number;
  basicAtk: (i: number) => number;
}

export class DefenseEvo {
  chests = 0;
  private busy = false;
  private readyWave = -1;
  private missed = 0;
  private readonly done: { w: number; id: string; dragon: string }[] = [];
  private readonly frenzyUntil = [0, 0, 0];
  private readonly baseInterval: (number | null)[] = [null, null, null];
  private readonly fires = [0, 0, 0];
  private readonly marks = new Map<number, Phaser.GameObjects.Image>();

  constructor(private readonly h: EvoHost) {}

  private evoOf(i: number): string | undefined {
    const d = this.h.lv.ds[i];
    return d ? this.h.lv.evolved.get(d.id) : undefined;
  }

  isEvolved(i: number): boolean {
    return !!this.evoOf(i);
  }

  /** 진화 준비된 [드래곤 칸, 진화] */
  ready(): { i: number; d: DragonUp; e: EvoPair }[] {
    const out: { i: number; d: DragonUp; e: EvoPair }[] = [];
    this.h.lv.ds.forEach((d, i) => {
      for (const e of this.h.lv.evoReady(d)) out.push({ i, d, e });
    });
    return out;
  }

  /** 엘리트 · 중간 보스 처치 보상: 상자를 줬으면 true(아니면 원래 보상) */
  tryChest(x: number, y: number): boolean {
    const r = this.ready();
    if (!r.length) return false;
    if (this.chests >= EVO_RULES.maxPerRun || this.busy) {
      this.missed++;
      return false;
    }
    this.chests++;
    if (this.h.instant) this.apply(r[0]);
    else this.open(x, y, r);
    return true;
  }

  private after(ms: number, fn: () => void): void {
    this.h.s.tweens.addCounter({ from: 0, to: 1, duration: ms, onComplete: fn });
  }

  /** 상자 연출: 흔들림 0.4초 → 열림 + 빛기둥 + 조각 → (고르기) → 드래곤 금빛 + 반짝이 → 진화 */
  private open(x: number, y: number, r: { i: number; d: DragonUp; e: EvoPair }[]): void {
    const s = this.h.s;
    this.busy = true;
    const prevMode = s.mode;
    s.mode = 'evo';
    s.physics.pause();
    s.time.paused = true;
    s.releaseStick?.();
    const D = 1150;
    const objs: Phaser.GameObjects.GameObject[] = [];
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      objs.push(o);
      return o;
    };
    // 화면 기준(카메라가 옮겨져 있음): 가운데 x = 카메라 왼쪽 + 360
    const cam = s.cameras.main;
    const ox = cam.scrollX;
    const cx = Phaser.Math.Clamp(x, ox + 120, ox + 600);
    const cy = Phaser.Math.Clamp(y, cam.scrollY + 440, this.h.lineY() - 160);
    const has = (k: string) => s.textures.exists(k);
    const chest = has('ch2-evo-chest-closed') ? add(s.add.image(cx, cy, 'ch2-evo-chest-closed').setDepth(D)) : null;
    chest?.setScale(130 / chest.height);
    playSfx(s, 'sfx-chest-shake', { vol: 0.8 });
    if (chest) s.tweens.add({ targets: chest, angle: { from: -6, to: 6 }, duration: 70, yoyo: true, repeat: 2 });
    this.after(400, () => {
      if (chest && has('ch2-evo-chest-open')) chest.setTexture('ch2-evo-chest-open').setAngle(0);
      playSfx(s, 'sfx-somnir-awaken', { vol: 0.7 });
      s.cameras.main.flash(160, 255, 236, 170);
      if (has('ch2-evo-pillar')) {
        const p = add(s.add.image(cx, cy + 30, 'ch2-evo-pillar').setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(D - 1).setScale(0.6, 0));
        s.tweens.add({ targets: p, scaleY: 1.2, duration: 250, ease: 'Quad.Out', onComplete: () => s.tweens.add({ targets: p, alpha: 0, delay: 300, duration: 500 }) });
      }
      for (let k = 0; k < 12; k++) {
        const key = `ch2-evo-shard-${1 + (k % 6)}`;
        if (!has(key)) continue;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
        const dist = 90 + Math.random() * 90;
        const sh = add(s.add.image(cx, cy - 20, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(D + 1).setScale(0.5));
        s.tweens.add({ targets: sh, x: cx + Math.cos(a) * dist, y: cy - 20 + Math.sin(a) * dist + 30, alpha: 0, angle: 180, duration: 600, ease: 'Quad.Out' });
      }
      const go = (pick: { i: number; d: DragonUp; e: EvoPair }) => this.glow(pick, add, D, () => {
        objs.forEach((o) => o.destroy());
        this.apply(pick);
        this.busy = false;
        s.mode = prevMode === 'evo' ? 'play' : prevMode;
        s.physics.resume();
        s.time.paused = false;
        s.openNext?.();
      });
      // 12/21 관리자팀: 준비된 드래곤이 하나여도 고르는 화면을 보여 줌(눌러서 진화, 상자에서 무엇이 나왔는지 보이게)
      this.choose(r.slice(0, 3), ox + 360, cy, add, D, go);
    });
  }

  /** 준비된 진화 초상 탭으로 고르기(하나여도 보여 줌) */
  private choose(r: { i: number; d: DragonUp; e: EvoPair }[], cx: number, cy: number, add: <T extends Phaser.GameObjects.GameObject>(o: T) => T, D: number, go: (p: { i: number; d: DragonUp; e: EvoPair }) => void): void {
    const s = this.h.s;
    const title = add(s.add.text(cx, cy - 210, r.length === 1 ? '눌러서 진화해요' : '진화할 드래곤을 골라요', { fontFamily: 'sans-serif', fontSize: '30px', fontStyle: 'bold', color: '#ffe08a', stroke: '#2a1a00', strokeThickness: 6 }).setOrigin(0.5).setDepth(D + 3));
    void title;
    let picked = false;
    r.forEach((p, k) => {
      const x = cx + (k - (r.length - 1) / 2) * 200;
      const y = cy - 110;
      const key = `top-${p.d.id}`;
      // 12/22: 원 도형 → 흐린 어두운 바탕 + 흐린 금빛 고리(누르는 자리는 바탕 그림의 원)
      ensureSoftFx(s);
      const ring = add(s.add.image(x, y, SOFT_GLOW).setTint(0x1b1530).setAlpha(0.95).setDisplaySize(176, 176).setDepth(D + 2));
      ring.setInteractive(new Phaser.Geom.Circle(64, 64, 54), Phaser.Geom.Circle.Contains);
      add(s.add.image(x, y, SOFT_RING).setTint(0xffd54f).setDisplaySize(168, 168).setDepth(D + 2.1));
      const img = s.textures.exists(key) ? add(s.add.image(x, y - 6, key).setDisplaySize(112, 112).setDepth(D + 3)) : null;
      add(s.add.text(x, y + 92, p.e.name, { fontFamily: 'sans-serif', fontSize: '22px', fontStyle: 'bold', color: '#ffffff', stroke: '#000000', strokeThickness: 5 }).setOrigin(0.5).setDepth(D + 3));
      ring.on('pointerdown', () => {
        if (picked) return;
        picked = true;
        go(p);
      });
      img?.setInteractive({ useHandCursor: true }).on('pointerdown', () => ring.emit('pointerdown'));
    });
  }

  /** 드래곤이 금빛으로 감싸짐 + 반짝이 3~5개(0.5초) */
  private glow(p: { i: number; d: DragonUp; e: EvoPair }, add: <T extends Phaser.GameObjects.GameObject>(o: T) => T, D: number, done: () => void): void {
    const s = this.h.s;
    const { x, y } = this.h.pos(p.i);
    for (let k = 0; k < 4; k++) {
      const key = k % 2 ? 'ch2-evo-spark-2' : 'ch2-evo-spark-1';
      if (!s.textures.exists(key)) continue;
      const a = (k / 4) * Math.PI * 2;
      const sp = add(s.add.image(x + Math.cos(a) * 50, y - 20 + Math.sin(a) * 40, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(D + 2).setScale(0.2));
      s.tweens.add({ targets: sp, scale: 0.7, angle: 90, alpha: { from: 1, to: 0 }, delay: k * 60, duration: 420 });
    }
    // 12/22: 금색 원 도형 → 흐린 금빛 고리 그림이 퍼짐
    ensureSoftFx(s);
    const ring = add(s.add.image(x, y, SOFT_RING).setTint(0xffd54f).setAlpha(0.9).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(48, 48).setDepth(D + 1));
    s.tweens.add({ targets: ring, displayWidth: 220, displayHeight: 220, alpha: 0, duration: 500 });
    this.after(520, done);
  }

  /** 진화 적용: 기록 → 강화 다시 계산(별창 · 파편 폭풍) → 글자 */
  private apply(p: { i: number; d: DragonUp; e: EvoPair }): void {
    const lv = this.h.lv;
    lv.evolved.set(p.d.id, p.e.id);
    lv.apply(p.d);
    this.baseInterval[p.i] = null;
    this.done.push({ w: this.h.wave() + 1, id: p.e.id, dragon: p.d.id });
    this.marks.get(p.i)?.destroy();
    this.marks.delete(p.i);
    this.h.s.banner?.(`${p.d.name} 진화: ${p.e.name}!`, '#ffd54f');
  }

  // ───────── 진화 효과 ─────────
  /** 기본 공격 한 묶음(대지 진동: 4번째마다 가로 띠) */
  onFire(i: number): void {
    if (this.evoOf(i) !== 'quake') return;
    if (++this.fires[i] % EVO_RULES.quakeEvery !== 0) return;
    const s = this.h.s;
    const ly = this.h.lineY();
    const top = ly - EVO_RULES.quakeBandM * M;
    const amt = this.h.basicAtk(i) * EVO_RULES.quakeCoef;
    if (s.textures.exists('fx-rock-wave')) {
      const im = s.add.image(s.cameras.main.scrollX + 360, (top + ly) / 2, 'fx-rock-wave').setDisplaySize(700, ly - top).setDepth(4.9).setAlpha(0.9);
      s.tweens.add({ targets: im, alpha: 0, duration: 420, onComplete: () => im.destroy() });
    }
    for (const e of [...(s.enemies.getChildren() as Enemy[])]) {
      if (!e.active || e.y < top || e.y > ly) continue;
      (e as Any).freeze?.(EVO_RULES.quakeStunMs);
      s.hitEnemy(e, { source: 'active', coef: 0, flat: amt, tag: `evo${i}:quake` });
    }
  }

  /** 적중(폭주 심장: 치명타면 1초 가속) */
  onHit(who: number, crit: boolean): void {
    if (who < 0 || !crit || this.evoOf(who) !== 'frenzy') return;
    this.frenzyUntil[who] = this.h.t() + EVO_RULES.frenzyMs;
  }

  /** 피해 배율(용살자 · 에픽 피해 3타) */
  dmgMult(who: number, e: Enemy, tag: string): number {
    if (who < 0) return 1;
    let k = 1;
    if (this.evoOf(who) === 'slayer' && e.def.rank !== 'normal') k *= EVO_RULES.slayerMult;
    const d = this.h.lv.ds[who];
    if (d && (d.n.damage ?? 0) >= 3 && tag.endsWith('strike')) k *= EVO_RULES.epicStrike;
    return k;
  }

  update(): void {
    const t = this.h.t();
    const s = this.h.s;
    this.h.lv.ds.forEach((d, i) => {
      // 폭주 심장 가속
      if (this.evoOf(i) === 'frenzy') {
        const L = (d.ba as Any).override;
        if (L) {
          if (this.baseInterval[i] == null) this.baseInterval[i] = L.interval;
          L.interval = this.baseInterval[i]! / (t < this.frenzyUntil[i] ? EVO_RULES.frenzyHaste : 1);
        }
      }
      // 진화 준비: 드래곤 머리 위 금빛 반짝이
      const ready = this.h.lv.evoReady(d).length > 0;
      let m = this.marks.get(i);
      if (ready && !m && s.textures.exists('ch2-evo-spark-2')) {
        const im: Phaser.GameObjects.Image = s.add.image(0, 0, 'ch2-evo-spark-2').setBlendMode(Phaser.BlendModes.ADD).setDepth(12.4).setScale(0.45);
        m = im;
        this.marks.set(i, im);
        s.tweens.add({ targets: m, scale: 0.6, angle: 45, duration: 600, yoyo: true, repeat: -1 });
        if (this.readyWave < 0) this.readyWave = this.h.wave() + 1;
        if (!tipSeen('ch2-evo')) {
          markTip('ch2-evo');
          s.banner?.('엘리트를 잡으면 진화!', '#ffd54f');
        }
      } else if (!ready && m) {
        m.destroy();
        this.marks.delete(i);
        m = undefined;
      }
      if (m) {
        const p = this.h.pos(i);
        m.setPosition(p.x + 34, p.y - 46);
      }
    });
  }

  result(): Record<string, unknown> {
    const notEvolved = this.ready().length;
    return {
      evo: this.done.length,
      chests: this.chests,
      firstEvoWave: this.done[0]?.w ?? null,
      firstReadyWave: this.readyWave > 0 ? this.readyWave : null,
      kinds: this.done.map((x) => `${x.dragon}:${x.id}@${x.w}`),
      missed: this.missed + notEvolved,
    };
  }

  destroy(): void {
    for (const m of this.marks.values()) m.destroy();
    this.marks.clear();
  }
}
