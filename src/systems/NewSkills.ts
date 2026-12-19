import Phaser from 'phaser';
import type { Enemy } from '../objects/Enemy';
import { cooldownMult, M } from '../data/stats';
import { SKILL10, SKILL10_BOSS_MULT, SKILL10_CROWD_MULT } from '../data/skills10';
import type { CombatHost } from './CombatHost';
import { angleBetween, segDist } from './geom';
import { relink } from './fxBudget';
import { playSfx, SKILL10_CAST_VOL, SKILL10_SFX, SKILL_SFX } from './Sfx';

/**
 * 1.0.5 전투 스킬 10종 + 그 진화 10종(기획팀 v0.3). 수치는 src/data/skills10.ts.
 * 그림(제작자 GPT v2 — fx-venom-trail·fx-shadow-chain·fx-scale-shard·fx-fang-jaw·fx-cyclone·fx-wyrmling·fx-fault-crack·fx-rock-pillar·fx-ricochet-orb)이
 * 있으면 그림, 없으면 도형. 빛줄기·고리·보호막은 도형(공용 그래픽 한 장에 매 프레임 다시 그림).
 * 모든 시간은 update()의 delta로만 흐른다(카드 고르는 동안 멈춤). 재사용 대기 × 고대의 시계, 범위 × 마력 확장.
 */

type Id = 'venom' | 'chain' | 'aegis' | 'gaze' | 'fang' | 'cyclone' | 'ricochet' | 'wyrmling' | 'fault' | 'reverse';
const TICK = 250; // 지속 피해 판정 간격(ms)
/** fx-reverse-ring 그림에서 고리 띠 가운데의 반지름 비율(그림 반쪽 너비 대비) */
const REV_RING_BAND = 0.82;

type Vis = Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
interface Seg { x: number; y: number; r: number; left: number; boom: boolean; img?: Phaser.GameObjects.Image }
interface Link { e: Enemy; left: number; ts?: Phaser.GameObjects.TileSprite }
interface Shard { o: Vis; vx: number; vy: number; left: number; coef: number }
interface Sweep { t: number; dur: number; beams: number; turns: number; r: number; hit: Set<number>; lv: number; prev: number }
interface Cyc { x: number; y: number; r: number; dps: number; left: number; tx: number; ty: number; retarget: number; merged: boolean; img?: Phaser.GameObjects.Image }
interface Orb { o: Vis; vx: number; vy: number; left: number; hits: number; last: Enemy | null; mult: number; extra: boolean; lv: number }
interface Baby { o: Vis; cd: number; state: 'follow' | 'dive' | 'back'; target: Enemy | null; x: number; y: number }
interface Ring { cx: number; cy: number; r0: number; t: number; delay: number; hit: Set<number>; lv: number; evo: boolean; img?: Phaser.GameObjects.Image }
interface Puddle { x: number; y: number; r: number; left: number; img?: Phaser.GameObjects.Image }
interface Pillar { x: number; y: number; r: number; left: number; block: boolean; img?: Phaser.GameObjects.Image }
interface Later { left: number; run: () => void }

export class NewSkills {
  private cd: Record<Id, number> = { venom: 0, chain: 0, aegis: 0, gaze: 0, fang: 0, cyclone: 0, ricochet: 0, wyrmling: 0, fault: 0, reverse: 0 };
  private g: Phaser.GameObjects.Graphics;
  private tick = 0;
  private segs: Seg[] = [];
  private lastDrop: { x: number; y: number } | null = null;
  private dropN = 0; // 12/20: 독 띠 조각 번호(하나 걸러 폭발)
  private links: Link[] = [];
  private shards: Shard[] = [];
  private sweeps: Sweep[] = [];
  private cycs: Cyc[] = [];
  private orbs: Orb[] = [];
  private babies: Baby[] = [];
  private rings: Ring[] = [];
  private pillars: Pillar[] = [];
  private puddles: Puddle[] = [];
  private puddleAt = new Map<number, number>();
  private clock = 0;
  private later: Later[] = [];
  private bites = new Map<number, number>();
  private fangHealed = 0;
  /** 석화된 일반 적 수(측정용) */
  petrified = 0;
  private nestKills = 0;
  private fault = { draw: [] as { pts: { x: number; y: number }[]; left: number }[] };
  /** 비늘 방벽 보호막(남은 양·남은 시간) */
  shield = 0;
  private shieldLeft = 0;

  constructor(private h: CombatHost) {
    this.g = h.scene.add.graphics().setDepth(7.8);
  }

  /** 그림이 있으면 그 그림(크기 w×h), 없으면 null */
  private art(key: string, x: number, y: number, w: number, h = w): Phaser.GameObjects.Image | null {
    const sc = this.h.scene;
    return sc.textures.exists(key) ? sc.add.image(x, y, key).setDisplaySize(w, h) : null;
  }

  /** 1.0.5 E안(임시): 일반 적 피해 ×SKILL10_CROWD_MULT, 엘리트·보스 피해 ×SKILL10_BOSS_MULT(태그 앞부분이 스킬 아이디: venom-pool → venom) */
  private hit(e: Enemy, spec: { source: 'active'; coef: number; tag: string }): boolean | void {
    const id = spec.tag.split('-')[0];
    const m = e.rank === 'normal' ? (SKILL10_CROWD_MULT[spec.tag] ?? SKILL10_CROWD_MULT[id] ?? 1) : (SKILL10_BOSS_MULT[id] ?? 1);
    return this.h.hit(e, m === 1 ? spec : { ...spec, coef: spec.coef * m });
  }

  private lv(id: Id): number {
    return this.h.level(id);
  }
  private evo(id: Id): boolean {
    return this.h.level(`evo-${id}`) > 0;
  }
  private area(px: number): number {
    return px * this.h.stats.areaMult;
  }
  private cool(ms: number): number {
    return ms * cooldownMult(this.h.stats);
  }
  private live(): Enemy[] {
    return this.h.enemies().filter((e) => e.active);
  }
  private dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  private nearest(x: number, y: number, list: Enemy[], max = Infinity, skip?: Enemy): Enemy | null {
    let best: Enemy | null = null;
    let bd = max;
    for (const e of list) {
      if (e === skip) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    return best;
  }

  update(delta: number): void {
    const enemies = this.live();
    this.clock += delta;
    this.tick += delta;
    const doTick = this.tick >= TICK;
    if (doTick) this.tick -= TICK;
    this.later = this.later.filter((l) => ((l.left -= delta) > 0 ? true : (l.run(), false)));

    // 쿨다운형 발동
    const fire: [Id, (lv: number, en: Enemy[]) => boolean, (lv: number) => number][] = [
      ['chain', (l, en) => this.castChain(l, en), (l) => SKILL10.chain.interval(l)],
      ['aegis', (l) => this.castAegis(l), (l) => SKILL10.aegis.interval(l)],
      ['gaze', (l, en) => this.castGaze(l, en), () => SKILL10.gaze.interval()],
      ['fang', (l, en) => this.castFang(l, en), (l) => SKILL10.fang.interval(l)],
      ['cyclone', (l, en) => this.castCyclone(l, en), () => SKILL10.cyclone.interval()],
      ['ricochet', (l, en) => this.castRicochet(l, en), (l) => SKILL10.ricochet.interval(l)],
      ['fault', (l, en) => this.castFault(l, en), () => SKILL10.fault.interval()],
      ['reverse', (l, en) => this.castReverse(l, en), () => SKILL10.reverse.interval()],
    ];
    for (const [id, cast, interval] of fire) {
      const l = this.lv(id);
      if (l === 0) continue;
      this.cd[id] -= delta;
      if (this.cd[id] > 0) continue;
      if (cast(l, enemies)) {
        this.cd[id] = Math.max(this.cd[id], -100) + this.cool(interval(l));
        const sk = SKILL_SFX[id];
        if (sk) playSfx(this.h.scene, sk, { vol: id in SKILL10_CAST_VOL ? SKILL10_CAST_VOL[id] : 0.7, maxMs: 700 });
        this.h.onSkill?.();
      }
    }

    this.updateVenom(delta, enemies, doTick);
    this.updateChains(delta, enemies, doTick);
    this.updateAegis(delta);
    this.updateShards(delta, enemies);
    this.updateSweeps(delta, enemies);
    this.updateCyclones(delta, enemies, doTick);
    this.updateOrbs(delta, enemies);
    this.updateBabies(delta, enemies);
    this.updateRings(delta, enemies);
    this.updatePillars(delta, enemies);
    this.draw(delta);
  }

  // ───────── 🐍 맹독 궤적 ─────────
  private updateVenom(delta: number, enemies: Enemy[], doTick: boolean): void {
    const l = this.lv('venom');
    const S = SKILL10.venom;
    if (l > 0) {
      const p = this.h.player;
      if (!this.lastDrop || this.dist(p, this.lastDrop) >= S.dropEvery) {
        const from = this.lastDrop;
        this.lastDrop = { x: p.x, y: p.y };
        if (this.segs.length < 80) {
          const r = this.area(S.width(l)) / 2 + 6;
          const img = from ? this.art('fx-venom-trail', (p.x + from.x) / 2, (p.y + from.y) / 2, S.dropEvery * 1.8, r * 2.6) : null;
          img?.setRotation(Math.atan2(p.y - from!.y, p.x - from!.x)).setDepth(4.4).setAlpha(0.9);
          this.segs.push({ x: p.x, y: p.y, r, left: S.lifeMs(l), boom: this.dropN++ % 2 === 0, img: img ?? undefined });
        }
      }
    }
    const evo = this.evo('venom');
    this.segs = this.segs.filter((s) => {
      s.left -= delta;
      if (s.img) s.img.setAlpha(Math.min(0.9, s.left / 500));
      if (s.left > 0) return true;
      s.img?.destroy();
      if (evo && s.boom) this.blast(s.x, s.y, 1.2 * M, 1.0, 'venom-plague', 0x7cb342, (e) => e.poison(0.2, 3000, 3));
      return false;
    });
    // 엘리트·보스 발밑 웅덩이(보스 피해 보강): 독 띠 3m 안, 같은 대상 4초에 1번, 따라다니지 않음
    const P = S.puddle;
    this.puddles = this.puddles.filter((pd) => {
      pd.left -= delta;
      if (pd.img) pd.img.setAlpha(Math.min(0.85, pd.left / 300));
      if (pd.left > 0) return true;
      pd.img?.destroy();
      return false;
    });
    if (l > 0 && doTick && this.segs.length) {
      for (const e of enemies) {
        if (e.rank === 'normal' || this.clock - (this.puddleAt.get(e.uid) ?? -1e9) < P.everyMs) continue;
        if (!this.segs.some((s) => Math.hypot(s.x - e.x, s.y - e.y) < P.range + e.def.radius)) continue;
        this.puddleAt.set(e.uid, this.clock);
        const r = this.area(P.radius);
        const img = this.art('fx-venom-trail', e.x, e.y, r * 2.2, r * 1.4)?.setDepth(4.4).setAlpha(0.85) ?? undefined;
        this.puddles.push({ x: e.x, y: e.y, r, left: P.ms, img });
      }
    }
    if (l > 0 && doTick && this.puddles.length) {
      const pc = S.dps(l) * (TICK / 1000) * P.mult;
      for (const e of enemies) {
        if (e.rank === 'normal') continue;
        if (this.puddles.some((pd) => Math.hypot(pd.x - e.x, pd.y - e.y) < pd.r + e.def.radius)) this.hit(e, { source: 'active', coef: pc, tag: 'venom-pool' });
      }
    }
    if (!doTick || !this.segs.length || l === 0) return;
    const coef = S.dps(l) * (TICK / 1000);
    for (const e of enemies) {
      const r = e.def.radius;
      if (this.segs.some((s) => Math.abs(s.x - e.x) < s.r + r && Math.abs(s.y - e.y) < s.r + r && Math.hypot(s.x - e.x, s.y - e.y) < s.r + r)) {
        if (S.poison(l)) e.poison(0.2, 3000, 3);
        this.hit(e, { source: 'active', coef, tag: 'venom' });
      }
    }
  }

  // ───────── ⛓️ 그림자 사슬 ─────────
  private castChain(l: number, enemies: Enemy[]): boolean {
    const S = SKILL10.chain;
    const p = this.h.player;
    const pool = enemies.filter((e) => this.dist(p, e) < this.area(S.range())).sort((a, b) => b.hp - a.hp);
    if (!pool.length) return false;
    // 1.1.0: 예전 사슬 그림을 버리지 않으면 쿨감이 쌓였을 때(대기 < 유지 시간) 그 자리에 멈춘 채 남았음 → 같은 적은 이어 쓰고 나머지는 지움
    // 12/20: 진화(끝날 때 300% 폭발) — 쿨감으로 유지 시간이 끝나기 전에 다시 걸면 폭발이 안 나갔음 → 다시 걸리는 사슬도 여기서 한 번 끝난 것으로 침
    if (this.evo('chain')) for (const k of this.links) if (k.e.active) this.blast(k.e.x, k.e.y, 2 * M, 3.0, 'chain-burst', 0x8e5bd0);
    const { links, drop } = relink(this.links, pool.slice(0, S.chains(l)), S.linkMs(l));
    for (const ts of drop) ts.destroy();
    this.links = links;
    return true;
  }

  private updateChains(delta: number, enemies: Enemy[], doTick: boolean): void {
    if (!this.links.length) return;
    const l = this.lv('chain');
    const S = SKILL10.chain;
    const evo = this.evo('chain');
    const p = this.h.player;
    this.links = this.links.filter((k) => {
      k.left -= delta;
      const gone = !k.e.active || (!evo && this.dist(p, k.e) > this.area(S.range()) * 1.6);
      if (k.left <= 0 && evo && k.e.active) this.blast(k.e.x, k.e.y, 2 * M, 3.0, 'chain-burst', 0x8e5bd0);
      const keep = k.left > 0 && !gone;
      if (!keep) k.ts?.destroy();
      return keep;
    });
    if (!doTick) return;
    const t = TICK / 1000;
    for (const k of this.links) {
      if (S.vuln(l) > 0) k.e.expose('chain', S.vuln(l), TICK + 100);
      this.hit(k.e, { source: 'active', coef: S.dps(l) * t, tag: 'chain' });
      for (const e of enemies) {
        if (e === k.e || !e.active) continue;
        if (segDist(e.x, e.y, p.x, p.y, k.e.x, k.e.y) < e.def.radius + 10) {
          if (evo && e.rank === 'normal') e.root(500);
          this.hit(e, { source: 'active', coef: S.lineDps() * t, tag: 'chain-line' });
        }
      }
    }
  }

  // ───────── 🧱 비늘 방벽 ─────────
  private castAegis(l: number): boolean {
    this.shield = this.h.stats.maxHp * SKILL10.aegis.shield(l);
    this.shieldLeft = SKILL10.aegis.shieldMs();
    return true;
  }

  /** 받는 피해(상한 계산 뒤)를 보호막이 먼저 받는다. 남은 피해를 돌려준다 */
  absorb(dmg: number): number {
    if (this.shield <= 0 || dmg <= 0) return dmg;
    const used = Math.min(this.shield, dmg);
    this.shield -= used;
    if (this.shield <= 0.01) this.breakShield(true);
    return dmg - used;
  }

  private breakShield(broken: boolean): void {
    this.shield = 0;
    this.shieldLeft = 0;
    const l = this.lv('aegis');
    if (l === 0) return;
    const evo = this.evo('aegis');
    if (evo && broken) this.h.invuln?.(600);
    playSfx(this.h.scene, SKILL10_SFX.shatter);
    const n = SKILL10.aegis.shards(l);
    for (let ring = 0; ring < (evo && broken ? 2 : 1); ring++) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * (Math.PI / n);
        this.shard(this.h.player.x, this.h.player.y, a, 520 - ring * 120, SKILL10.aegis.shardCoef(l), 0x9ad0ff);
      }
    }
  }

  private updateAegis(delta: number): void {
    if (this.shieldLeft <= 0) return;
    this.shieldLeft -= delta;
    if (this.shieldLeft <= 0 && this.shield > 0) this.breakShield(false);
  }

  private shard(x: number, y: number, a: number, speed: number, coef: number, color: number): void {
    if (this.shards.length > 60) return;
    const o: Vis = this.art('fx-scale-shard', x, y, 26, 20)?.setRotation(a).setDepth(9) ?? this.h.scene.add.circle(x, y, 6, color, 1).setDepth(9).setStrokeStyle(2, 0xffffff, 0.9);
    this.shards.push({ o, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, left: 700, coef });
  }

  private updateShards(delta: number, enemies: Enemy[]): void {
    const dt = delta / 1000;
    this.shards = this.shards.filter((s) => {
      s.left -= delta;
      s.o.x += s.vx * dt;
      s.o.y += s.vy * dt;
      const hit = s.left > 0 && enemies.find((e) => e.active && Math.hypot(s.o.x - e.x, s.o.y - e.y) < e.def.radius + 8);
      if (hit) this.hit(hit, { source: 'active', coef: s.coef, tag: 'aegis' });
      if (hit || s.left <= 0) {
        s.o.destroy();
        return false;
      }
      return true;
    });
  }

  // ───────── 👁️ 석화의 눈길 ─────────
  private castGaze(l: number, enemies: Enemy[]): boolean {
    const S = SKILL10.gaze;
    const r = this.area(S.radius(l));
    if (!enemies.some((e) => this.dist(this.h.player, e) < r + e.def.radius)) return false;
    const turns = this.evo('gaze') ? 2 : 1;
    this.sweeps.push({ t: 0, dur: S.sweepMs() * turns, beams: S.beams(l), turns, r, hit: new Set(), lv: l, prev: 0 });
    return true;
  }

  private updateSweeps(delta: number, enemies: Enemy[]): void {
    if (!this.sweeps.length) return;
    const S = SKILL10.gaze;
    const p = this.h.player;
    const petrify = this.evo('gaze') ? 2500 : 0;
    this.sweeps = this.sweeps.filter((sw) => {
      sw.t = Math.min(sw.dur, sw.t + delta);
      const a1 = (sw.t / sw.dur) * Math.PI * 2 * sw.turns;
      const a0 = sw.prev;
      sw.prev = a1;
      for (const e of enemies) {
        const d = this.dist(p, e);
        if (d > sw.r + e.def.radius) continue;
        const ang = Math.atan2(e.y - p.y, e.x - p.x);
        for (let b = 0; b < sw.beams; b++) {
          const off = (b / sw.beams) * Math.PI * 2;
          if (!angleBetween(ang, a0 + off, a1 + off)) continue;
          // 두 바퀴(진화)면 바퀴마다 한 번씩
          // 12/20: 빔 위치(a1+off)로 바퀴를 세면 빔 2개일 때 같은 바퀴에 두 번 맞는 적이 생겼음 → 쓸기 진행(a1) 기준
          const key = e.uid * 4 + Math.min(sw.turns - 1, Math.floor(a1 / (Math.PI * 2)));
          if (sw.hit.has(key)) continue;
          sw.hit.add(key);
          const ms = petrify || S.petrifyMs(sw.lv);
          if (e.rank === 'normal') {
            this.petrified++;
            e.root(ms);
            e.expose('gaze', S.vuln(sw.lv), ms);
          } else e.root(ms); // 엘리트·보스: 15% 둔화 1초(속박 규칙)
          this.hit(e, { source: 'active', coef: S.coef(sw.lv), tag: 'gaze' });
        }
      }
      return sw.t < sw.dur;
    });
  }

  // ───────── 🦷 용의 이빨 ─────────
  private castFang(l: number, enemies: Enemy[]): boolean {
    const S = SKILL10.fang;
    const p = this.h.player;
    const range = S.range();
    const near = enemies.filter((e) => this.dist(p, e) < range + e.def.radius);
    if (!near.length) return false;
    const byDist = (a: Enemy, b: Enemy) => this.dist(p, a) - this.dist(p, b);
    // 처형: 체력 40% 이하 일반 적(Lv.5는 한 번에 2마리까지, E안 기획서 5-1-2)
    const execs = S.execute(l) ? near.filter((e) => e.rank === 'normal' && e.hp <= e.maxHp * S.executeAt()).sort(byDist).slice(0, S.double(l) ? 2 : 1) : [];
    if (execs.length) {
      for (const e of execs) this.bite(e, l, true);
      return true;
    }
    const big = near.filter((e) => e.rank !== 'normal').sort(byDist)[0];
    const target = big ?? near.filter((e) => e.rank === 'normal').sort((a, b) => b.hp - a.hp)[0];
    if (!target) return false;
    this.bite(target, l, false);
    if (S.double(l)) this.later.push({ left: 300, run: () => target.active && this.bite(target, l, false) });
    return true;
  }

  private bite(e: Enemy, l: number, execute: boolean): void {
    const S = SKILL10.fang;
    this.jawFx(e.x, e.y);
    if (execute && this.h.kill) {
      this.h.kill(e, 'fang');
      return;
    }
    let coef = S.coef(l);
    if (this.evo('fang') && e.rank !== 'normal') {
      const n = (this.bites.get(e.uid) ?? 0) + 1;
      this.bites.set(e.uid, n);
      if (n % 3 === 0) coef *= 2;
      // 흡혈: 준 피해(어림)의 2%, 판당 최대 HP 30%까지
      const heal = Math.min(this.h.stats.attack * coef * this.h.stats.skillDamageMult * 0.02, this.h.stats.maxHp * 0.3 - this.fangHealed);
      if (heal > 0 && this.h.heal) {
        // 12/20: 체력이 가득일 때도 한도를 깎았음 → 실제로 찬 만큼만
        const got = this.h.heal(heal / this.h.stats.maxHp);
        this.fangHealed += typeof got === 'number' ? got : heal;
      }
    }
    e.expose('fang', S.vuln(l), S.vulnMs());
    this.hit(e, { source: 'active', coef, tag: 'fang' });
  }

  private jawFx(x: number, y: number): void {
    const sc = this.h.scene;
    const jaw = this.art('fx-fang-jaw', x, y, 96, 114);
    if (jaw) {
      jaw.setDepth(9).setScale(jaw.scaleX * 1.4, jaw.scaleY * 0.6).setAlpha(0.95);
      const sx = jaw.scaleX / 1.4;
      const sy = jaw.scaleY / 0.6;
      sc.tweens.add({ targets: jaw, scaleX: sx, scaleY: sy, duration: 110, ease: 'Back.Out', onComplete: () => sc.tweens.add({ targets: jaw, alpha: 0, duration: 200, delay: 60, onComplete: () => jaw.destroy() }) });
      return;
    }
    for (const s of [-1, 1]) {
      const j = sc.add.triangle(x, y + s * 40, -26, 0, 26, 0, 0, s * -22, 0xf5f5f5, 1).setDepth(9).setStrokeStyle(3, 0x5d4037, 1);
      sc.tweens.add({ targets: j, y, duration: 120, ease: 'Quad.In', onComplete: () => sc.tweens.add({ targets: j, alpha: 0, duration: 140, onComplete: () => j.destroy() }) });
    }
  }

  // ───────── 🌀 떠도는 회오리 ─────────
  private castCyclone(l: number, enemies: Enemy[]): boolean {
    if (!enemies.length) return false;
    const S = SKILL10.cyclone;
    const evo = this.evo('cyclone');
    const cap = evo ? 3 : S.count(l) * 2;
    const p = this.h.player;
    for (let i = 0; i < S.count(l) && this.cycs.length < cap; i++) {
      const a = Math.random() * Math.PI * 2;
      this.cycs.push({ x: p.x + Math.cos(a) * 80, y: p.y + Math.sin(a) * 80, r: this.area(S.radius(l)), dps: S.dps(l), left: S.lifeMs(), tx: p.x, ty: p.y, retarget: 0, merged: false });
    }
    return true;
  }

  private updateCyclones(delta: number, enemies: Enemy[], doTick: boolean): void {
    if (!this.cycs.length) return;
    const l = this.lv('cyclone');
    const S = SKILL10.cyclone;
    const dt = delta / 1000;
    // 진화(폭풍 군단): 둘이 닿으면 합체(반지름 ×1.5, 초당 피해 ×1.6, 남은 시간 = 긴 쪽 + 2초), 합체한 것은 다시 합체하지 않음
    if (this.evo('cyclone')) {
      for (let i = 0; i < this.cycs.length; i++) for (let j = i + 1; j < this.cycs.length; j++) {
        const a = this.cycs[i];
        const b = this.cycs[j];
        if (a.merged || b.merged || a.left <= 0 || b.left <= 0 || this.dist(a, b) > a.r + b.r) continue; // 12/20: 흡수된 것(피해 0)이 다시 합체하던 것 막음
        a.x = (a.x + b.x) / 2;
        a.y = (a.y + b.y) / 2;
        a.r *= 1.5;
        a.dps *= 1.6;
        a.left = Math.max(a.left, b.left) + 2000;
        a.merged = true;
        b.left = 0;
        b.dps = 0;
      }
    }
    for (const c of this.cycs) {
      c.left -= delta;
      if ((c.retarget -= delta) <= 0 && enemies.length) {
        c.retarget = 1000;
        // 적이 많은 쪽: 무작위 6마리 중 주변 적이 가장 많은 적
        let best = enemies[0];
        let bn = -1;
        for (let k = 0; k < 6; k++) {
          const e = enemies[Math.floor(Math.random() * enemies.length)];
          const n = enemies.filter((o) => Math.abs(o.x - e.x) < 150 && Math.abs(o.y - e.y) < 150).length;
          if (n > bn) {
            bn = n;
            best = e;
          }
        }
        c.tx = best.x;
        c.ty = best.y;
      }
      const d = Math.hypot(c.tx - c.x, c.ty - c.y) || 1;
      c.x += ((c.tx - c.x) / d) * S.speed() * dt;
      c.y += ((c.ty - c.y) / d) * S.speed() * dt;
      if (!c.img && c.left > 0) c.img = this.art('fx-cyclone', c.x, c.y, c.r * 2.1) ?.setDepth(8.1).setAlpha(0.7) ?? undefined;
      if (c.img) c.img.setPosition(c.x, c.y).setDisplaySize(c.r * 2.1, c.r * 2.1).setRotation(c.img.rotation - 7 * dt).setAlpha(Math.min(0.7, c.left / 400));
      // 약하게 끌어당김(일반 적만)
      for (const e of enemies) {
        if (e.rank !== 'normal') continue;
        const ed = Math.hypot(c.x - e.x, c.y - e.y);
        if (ed < c.r * 1.8 && ed > 4) e.setPosition(e.x + ((c.x - e.x) / ed) * S.pull() * dt, e.y + ((c.y - e.y) / ed) * S.pull() * dt);
      }
    }
    if (doTick) {
      // 겹쳐도 한 번만: 적마다 닿은 회오리 중 가장 큰 초당 피해
      const t = TICK / 1000;
      for (const e of enemies) {
        let best = 0;
        for (const c of this.cycs) if (c.left > 0 && Math.hypot(c.x - e.x, c.y - e.y) < c.r + e.def.radius) best = Math.max(best, c.dps);
        if (best > 0) this.hit(e, { source: 'active', coef: best * t, tag: 'cyclone' });
      }
    }
    this.cycs = this.cycs.filter((c) => {
      if (c.left > 0) return true;
      c.img?.destroy();
      if (c.dps > 0 && S.endBurst(l) > 0) this.blast(c.x, c.y, (c.r * 1.2) / this.h.stats.areaMult, S.endBurst(l), 'cyclone', 0xc8f7e1); // c.r에 범위 배율이 이미 들어 있음(blast가 또 곱함)
      return false;
    });
  }

  // ───────── 🔮 도탄 구슬 ─────────
  private castRicochet(l: number, enemies: Enemy[]): boolean {
    const S = SKILL10.ricochet;
    const p = this.h.player;
    const t = this.nearest(p.x, p.y, enemies, 10 * M);
    if (!t) return false;
    const evo = this.evo('ricochet');
    for (let i = 0; i < S.orbs(l); i++) {
      const a = Math.atan2(t.y - p.y, t.x - p.x) + (i - (S.orbs(l) - 1) / 2) * 0.35;
      const o: Vis = this.art('fx-ricochet-orb', p.x, p.y, 28)?.setDepth(9).setBlendMode(Phaser.BlendModes.ADD) ?? this.h.scene.add.circle(p.x, p.y, 9, 0xb388ff, 1).setDepth(9).setStrokeStyle(3, 0xffffff, 0.95);
      this.orbs.push({ o, vx: Math.cos(a) * S.speed(), vy: Math.sin(a) * S.speed(), left: S.lifeMs(), hits: evo ? 7 : S.hits(l), last: null, mult: 1, extra: evo, lv: l });
    }
    return true;
  }

  private updateOrbs(delta: number, enemies: Enemy[]): void {
    if (!this.orbs.length) return;
    const S = SKILL10.ricochet;
    const dt = delta / 1000;
    const A = this.h.arena;
    const evo = this.evo('ricochet');
    this.orbs = this.orbs.filter((b) => {
      b.left -= delta;
      b.o.x += b.vx * dt;
      b.o.y += b.vy * dt;
      // 벽(전장 경계)만 반사 — 기둥·바위 같은 장애물은 통과(끼이지 않게, 기획서 4-3)
      if (A && this.h.outside?.(b.o.x, b.o.y, 10)) {
        const nx = b.o.x - A.x;
        const ny = b.o.y - A.y;
        const nl = Math.hypot(nx, ny) || 1;
        const dot = (b.vx * nx + b.vy * ny) / nl;
        if (dot > 0) {
          b.vx -= (2 * dot * nx) / nl;
          b.vy -= (2 * dot * ny) / nl;
        }
        // 안쪽으로 조금 밀어 넣어 다음 프레임에 다시 걸리지 않게
        b.o.x -= (nx / nl) * 8;
        b.o.y -= (ny / nl) * 8;
        b.last = null;
        b.hits--;
        if (evo) b.mult = Math.min(1.5, b.mult + 0.1);
      } else {
        const hit = enemies.find((e) => e.active && e !== b.last && Math.hypot(b.o.x - e.x, b.o.y - e.y) < e.def.radius + 9);
        if (hit) {
          this.hit(hit, { source: 'active', coef: S.coef(b.lv) * b.mult, tag: 'ricochet' });
          playSfx(this.h.scene, SKILL10_SFX.bounce, { vol: 0.45, pitch: 0.9 + b.mult * 0.15 });
          b.hits--;
          b.last = hit;
          if (evo) b.mult = Math.min(1.5, b.mult + 0.1);
          const next = this.nearest(b.o.x, b.o.y, enemies.filter((e) => e.active), this.area(S.redirect()), hit);
          const sp = Math.hypot(b.vx, b.vy);
          if (next) {
            const a = Math.atan2(next.y - b.o.y, next.x - b.o.x);
            b.vx = Math.cos(a) * sp;
            b.vy = Math.sin(a) * sp;
          } else {
            // 입사각 반사(적 중심 기준)
            const nx = b.o.x - hit.x;
            const ny = b.o.y - hit.y;
            const nl = Math.hypot(nx, ny) || 1;
            const dot = (b.vx * nx + b.vy * ny) / nl;
            if (dot < 0) {
              b.vx -= (2 * dot * nx) / nl;
              b.vy -= (2 * dot * ny) / nl;
            }
          }
        }
      }
      // 무한 반사: 마지막 충돌 뒤 가까운 적에게 한 번 더
      if (b.hits <= 0 && b.extra) {
        b.extra = false;
        const next = this.nearest(b.o.x, b.o.y, enemies.filter((e) => e.active), 8 * M, b.last ?? undefined);
        if (next) {
          b.hits = 1;
          const a = Math.atan2(next.y - b.o.y, next.x - b.o.x);
          const sp = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(a) * sp;
          b.vy = Math.sin(a) * sp;
        }
      }
      if (b.hits <= 0 || b.left <= 0) {
        b.o.destroy();
        return false;
      }
      return true;
    });
  }

  // ───────── 🐣 새끼 용 ─────────
  private updateBabies(delta: number, enemies: Enemy[]): void {
    const l = this.lv('wyrmling');
    const S = SKILL10.wyrmling;
    const want = l > 0 ? S.count(l) : 0;
    const p = this.h.player;
    while (this.babies.length < want) {
      const o: Vis = this.art('fx-wyrmling', p.x, p.y, 46, 42)?.setDepth(9.5) ?? this.h.scene.add.circle(p.x, p.y, 11, 0xffb74d, 1).setDepth(9.5).setStrokeStyle(3, 0x5d4037, 1);
      this.babies.push({ o, cd: 800 + this.babies.length * 700, state: 'follow', target: null, x: p.x, y: p.y });
    }
    if (!want) return;
    const dt = delta / 1000;
    const nest = this.evo('wyrmling') ? 1 + Math.min(0.5, Math.floor(this.nestKills / 10) * 0.1) : 1;
    this.babies.forEach((b, i) => {
      const home = { x: p.x + Math.cos(i * 2.1 + 0.6) * 46, y: p.y - 30 + Math.sin(i * 2.1 + 0.6) * 22 };
      if (b.state === 'follow') {
        b.x += (home.x - b.x) * Math.min(1, dt * 8);
        b.y += (home.y - b.y) * Math.min(1, dt * 8);
        if ((b.cd -= delta) <= 0) {
          const t = this.nearest(b.x, b.y, enemies, this.area(S.range()));
          if (t) {
            b.target = t;
            b.state = 'dive';
          } else b.cd = 300;
        }
      } else if (b.state === 'dive') {
        const t = b.target;
        if (!t || !t.active) {
          b.state = 'back';
        } else {
          const d = Math.hypot(t.x - b.x, t.y - b.y) || 1;
          b.x += ((t.x - b.x) / d) * 760 * dt;
          b.y += ((t.y - b.y) / d) * 760 * dt;
          if (d < t.def.radius + 12) {
            if (S.status(l)) this.status(t);
            if (this.hit(t, { source: 'active', coef: S.coef(l) * nest, tag: 'wyrmling' })) this.nestKills++;
            playSfx(this.h.scene, SKILL10_SFX.bite, { vol: 0.5, pitch: 1.5 }); // 새끼 용: 이빨 소리를 작고 높게
            b.state = 'back';
          }
        }
      } else {
        const d = Math.hypot(home.x - b.x, home.y - b.y) || 1;
        b.x += ((home.x - b.x) / d) * 700 * dt;
        b.y += ((home.y - b.y) / d) * 700 * dt;
        if (d < 14) {
          b.state = 'follow';
          b.cd = this.cool(S.interval());
        }
      }
      const mvx = b.x - b.o.x;
      const mvy = b.y - b.o.y;
      if (b.o instanceof Phaser.GameObjects.Image && mvx * mvx + mvy * mvy > 0.5) b.o.setRotation(Math.atan2(mvy, mvx) + Math.PI / 2); // 그림은 위(머리)가 앞
      b.o.setPosition(b.x, b.y);
    });
  }

  /** 새끼 용 Lv.5: 출격 드래곤 속성 상태이상(불 → 화상, 독·숲 → 중독, 그 밖 → 둔화) */
  private status(e: Enemy): void {
    const el = this.h.element ?? '';
    if (el === 'fire' || el === 'dragonking' || el === 'forge') e.burn(0.2, 3000, 3);
    else if (el === 'poison' || el === 'forest') e.poison(0.2, 3000, 3);
    else e.slow(0.3, 1500);
  }

  // ───────── 🪨 대지 균열 ─────────
  private castFault(l: number, enemies: Enemy[]): boolean {
    const S = SKILL10.fault;
    const p = this.h.player;
    const len = this.area(S.length(l));
    const near = enemies.filter((e) => this.dist(p, e) < len);
    if (!near.length) return false;
    // 적 많은 방향: 8방향 중 그 방향 부채꼴(±25°)에 가장 많은 쪽
    let dir = 0;
    let bn = -1;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const n = near.filter((e) => Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(e.y - p.y, e.x - p.x) - a)) < 0.44).length;
      if (n > bn) {
        bn = n;
        dir = a;
      }
    }
    const evo = this.evo('fault');
    const n = evo ? 3 : S.branches(l);
    const spread = n === 1 ? [0] : n === 2 ? [-0.3, 0.3] : [-0.44, 0, 0.44];
    const hit = new Set<number>();
    for (const off of spread) {
      const a = dir + off;
      const ex = p.x + Math.cos(a) * len;
      const ey = p.y + Math.sin(a) * len;
      for (const e of enemies) {
        if (hit.has(e.uid) || !e.active) continue;
        if (segDist(e.x, e.y, p.x, p.y, ex, ey) < S.width() / 2 + e.def.radius) {
          hit.add(e.uid);
          if (S.slow(l) > 0) e.slow(S.slow(l), 2000);
          this.hit(e, { source: 'active', coef: S.coef(l) * (e.rank === 'normal' ? 1 : S.bossMult), tag: 'fault' });
        }
      }
      // 끝 돌기둥: 밀쳐냄(진화면 3초 동안 적을 막음)
      const pr = S.pillarR();
      for (const e of enemies) if (e.active && Math.hypot(e.x - ex, e.y - ey) < pr + e.def.radius + 20) e.knock(e.x - ex, e.y - ey, 420, 160);
      const pimg = this.art('fx-rock-pillar', ex, ey - pr * 0.3, pr * 2.4, pr * 2.2)?.setDepth(8.4) ?? undefined;
      this.pillars.push({ x: ex, y: ey, r: pr, left: evo ? 3000 : 600, block: evo, img: pimg });
      const crack = this.art('fx-fault-crack', p.x, p.y, len, 64);
      if (crack) {
        crack.setOrigin(0, 0.5).setRotation(a).setDepth(4.5);
        this.h.scene.tweens.add({ targets: crack, alpha: 0, delay: 250, duration: 350, onComplete: () => crack.destroy() });
      }
      const pts = [{ x: p.x, y: p.y }];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const j = s < 8 ? (s % 2 ? 1 : -1) * 16 : 0;
        pts.push({ x: p.x + Math.cos(a) * len * t - Math.sin(a) * j, y: p.y + Math.sin(a) * len * t + Math.cos(a) * j });
      }
      if (!crack) this.fault.draw.push({ pts, left: 500 });
    }
    this.h.scene.cameras.main.shake(90, 0.003);
    return true;
  }

  private updatePillars(delta: number, enemies: Enemy[]): void {
    this.fault.draw = this.fault.draw.filter((d) => (d.left -= delta) > 0);
    this.pillars = this.pillars.filter((pl) => {
      pl.left -= delta;
      if (pl.img) pl.img.setAlpha(Math.min(1, pl.left / 250));
      if (pl.left <= 0) pl.img?.destroy();
      if (pl.block) {
        for (const e of enemies) {
          if (e.rank !== 'normal' && e.rank !== 'elite') continue;
          const d = Math.hypot(e.x - pl.x, e.y - pl.y);
          const min = pl.r + e.def.radius;
          if (d < min && d > 0.01) e.setPosition(pl.x + ((e.x - pl.x) / d) * min, pl.y + ((e.y - pl.y) / d) * min);
        }
      }
      return pl.left > 0;
    });
  }

  // ───────── 🌊 역류 파동 ─────────
  private castReverse(l: number, enemies: Enemy[]): boolean {
    const S = SKILL10.reverse;
    const p = this.h.player;
    const r0 = this.area(S.radius(l));
    if (!enemies.some((e) => this.dist(p, e) < r0 + e.def.radius)) return false;
    const evo = this.evo('reverse');
    const n = evo ? 3 : S.rings(l);
    for (let i = 0; i < n; i++) this.rings.push({ cx: p.x, cy: p.y, r0, t: 0, delay: i * S.gapMs(), hit: new Set(), lv: l, evo });
    // 시작 섬광(드래곤 쪽 작은 금빛 번쩍임 — 우리 편 스킬 표시, 보기만)
    const sc = this.h.scene;
    this.h.fx?.burst(p.x, p.y, [0xffe082, 0xfff3c4, 0xffb300], 8, 40, 12); // 1.0.8: 금빛 원 대신 금빛 입자
    return true;
  }

  private updateRings(delta: number, enemies: Enemy[]): void {
    if (!this.rings.length) return;
    const S = SKILL10.reverse;
    const dur = S.shrinkMs();
    this.rings = this.rings.filter((rg) => {
      if (rg.delay > 0) {
        rg.delay -= delta;
        return true;
      }
      const rPrev = rg.r0 * (1 - rg.t / dur);
      rg.t = Math.min(dur, rg.t + delta);
      const rNow = rg.r0 * (1 - rg.t / dur);
      // 고리 그림(fx-reverse-ring, 금빛 용 문양 + 안쪽 물결 화살표): 그림의 띠 가운데(반지름의 약 82%)가 판정 고리에 오게
      if (!rg.img && rg.t < dur) rg.img = this.art('fx-reverse-ring', rg.cx, rg.cy, 8)?.setDepth(7.9) ?? undefined;
      if (rg.img) {
        const k = rg.t / dur;
        rg.img.setDisplaySize(Math.max(4, (rNow / REV_RING_BAND) * 2), Math.max(4, (rNow / REV_RING_BAND) * 2)).setRotation(k * 1.2).setAlpha(k < 0.85 ? 0.8 : 0.8 * (1 - k) / 0.15);
        if (rg.t >= dur) rg.img.destroy();
      }
      // 고리가 이번 프레임에 지나간 띠(rNow ~ rPrev) 안의 적, 고리 하나당 한 번만
      for (const e of enemies) {
        if (rg.hit.has(e.uid)) continue;
        const d = Math.hypot(e.x - rg.cx, e.y - rg.cy);
        if (d > rPrev + e.def.radius || d < rNow - e.def.radius) continue;
        rg.hit.add(e.uid);
        const inner = rg.evo ? 1 + 0.5 * (1 - Math.min(1, d / rg.r0)) : 1;
        this.hit(e, { source: 'active', coef: S.coef(rg.lv) * inner * (e.rank === 'normal' ? 1 : S.bossMult), tag: 'reverse' });
      }
      return rg.t < dur;
    });
  }

  /** 원형 폭발(진화 효과 공통) */
  private blast(x: number, y: number, r: number, coef: number, tag: string, color: number, also?: (e: Enemy) => void): void {
    const rr = this.area(r);
    for (const e of this.live()) {
      if (Math.hypot(e.x - x, e.y - y) < rr + e.def.radius) {
        also?.(e);
        this.hit(e, { source: 'active', coef, tag });
      }
    }
    const sc = this.h.scene;
    playSfx(sc, SKILL10_SFX.burst, { vol: 0.6 });
    // 1.0.8: 색 원 대신 스킬 그림(독구름·암흑 구체·회오리)이 터지며 퍼짐 + 같은 색 입자
    const key = tag === 'venom-plague' ? 'fx-poison-cloud' : tag === 'chain-burst' ? 'fx-shadow-orb' : tag === 'cyclone' ? 'fx-cyclone' : '';
    if (!(key && this.h.fx?.pop(key, x, y, rr * 0.5, rr * 2.2, 300, { depth: 8.5, spin: 0.8 }))) {
      const c = sc.add.circle(x, y, rr * 0.4, color, 0.55).setDepth(8.5);
      sc.tweens.add({ targets: c, radius: rr, alpha: 0, duration: 260, onComplete: () => c.destroy() });
    }
    this.h.fx?.burst(x, y, [color, 0xffffff], 8, rr * 0.9, 12);
  }

  // ───────── 그리기(공용 그래픽 한 장) ─────────
  private spin = 0;
  private shieldImg?: Phaser.GameObjects.Image;
  private draw(delta: number): void {
    const g = this.g.clear();
    this.spin += delta / 1000;
    const p = this.h.player;
    // 독 띠
    if (this.segs.length) {
      g.fillStyle(0x76d275, 0.32);
      for (const s of this.segs) if (!s.img) g.fillCircle(s.x, s.y, s.r * Math.min(1, s.left / 400 + 0.4));
    }
    for (const pd of this.puddles) if (!pd.img) g.fillStyle(0x76d275, 0.4).fillCircle(pd.x, pd.y, pd.r);
    // 사슬
    for (const k of this.links) {
      const len = Math.hypot(k.e.x - p.x, k.e.y - p.y);
      if (!k.ts && this.h.scene.textures.exists('fx-shadow-chain')) {
        // 사슬 그림을 길이만큼 이어 붙임(TileSprite: 높이 28px에 맞춰 무늬 크기 조정)
        const src = this.h.scene.textures.get('fx-shadow-chain').getSourceImage() as HTMLImageElement;
        k.ts = this.h.scene.add.tileSprite(p.x, p.y, Math.max(1, len), 28, 'fx-shadow-chain').setOrigin(0, 0.5).setDepth(8.3);
        k.ts.setTileScale(28 / src.height, 28 / src.height);
      }
      if (k.ts) {
        k.ts.setPosition(p.x, p.y).setSize(Math.max(1, len), 28).setRotation(Math.atan2(k.e.y - p.y, k.e.x - p.x));
        k.ts.tilePositionX -= delta * 0.05;
        continue;
      }
      g.lineStyle(7, 0x2a1640, 0.9).lineBetween(p.x, p.y, k.e.x, k.e.y);
      g.lineStyle(3, 0xb388ff, 1).lineBetween(p.x, p.y, k.e.x, k.e.y);
    }
    // 보호막
    // 1.0.8: 파란 원 대신 보호막 그림(하늘색, 숨 쉬듯). 그림이 없으면 예전 원
    if (this.shield > 0 && this.h.scene.textures.exists('fx-light-shield')) {
      if (!this.shieldImg) this.shieldImg = this.h.scene.add.image(p.x, p.y, 'fx-light-shield').setDepth(10.5).setTint(0xb3e0ff).setBlendMode(Phaser.BlendModes.ADD);
      const k = 1 + 0.05 * Math.sin(this.spin * 5);
      this.shieldImg.setPosition(p.x, p.y).setDisplaySize(96 * k, 96 * k).setAlpha(0.55).setVisible(true);
    } else {
      this.shieldImg?.setVisible(false);
      if (this.shield > 0) {
        g.lineStyle(4, 0x9ad0ff, 0.85).strokeCircle(p.x, p.y, 40);
        g.fillStyle(0x9ad0ff, 0.12).fillCircle(p.x, p.y, 40);
      }
    }
    // 석화 빛줄기
    for (const sw of this.sweeps) {
      for (let b = 0; b < sw.beams; b++) {
        const a = sw.prev + (b / sw.beams) * Math.PI * 2;
        g.lineStyle(10, 0xfff59d, 0.35).lineBetween(p.x, p.y, p.x + Math.cos(a) * sw.r, p.y + Math.sin(a) * sw.r);
        g.lineStyle(3, 0xffffff, 0.95).lineBetween(p.x, p.y, p.x + Math.cos(a) * sw.r, p.y + Math.sin(a) * sw.r);
      }
    }
    // 회오리
    for (const c of this.cycs) {
      if (c.img) continue;
      g.fillStyle(0xc8f7e1, 0.22).fillCircle(c.x, c.y, c.r);
      g.lineStyle(3, 0xe8fff6, 0.85);
      for (let k = 0; k < 3; k++) g.beginPath().arc(c.x, c.y, c.r * (0.4 + k * 0.25), this.spin * 6 + k, this.spin * 6 + k + 2.2).strokePath();
    }
    // 대지 균열·돌기둥
    for (const d of this.fault.draw) {
      g.lineStyle(9, 0x4e342e, Math.min(1, d.left / 300)).strokePoints(d.pts as unknown as Phaser.Math.Vector2[]);
      g.lineStyle(3, 0xffb74d, Math.min(1, d.left / 300)).strokePoints(d.pts as unknown as Phaser.Math.Vector2[]);
    }
    for (const pl of this.pillars) {
      if (pl.img) continue;
      g.fillStyle(0x8d6e63, 0.95).fillCircle(pl.x, pl.y, pl.r * 0.8);
      g.lineStyle(3, 0x3e2723, 1).strokeCircle(pl.x, pl.y, pl.r * 0.8);
    }
    // 역류 고리
    for (const rg of this.rings) {
      if (rg.delay > 0) continue;
      const r = rg.r0 * (1 - rg.t / SKILL10.reverse.shrinkMs());
      // 안쪽으로 빨려 드는 잔광: 고리 바깥에 뒤따르는 금빛 띠 2겹 + 안쪽으로 흐르는 빛줄기(보기만, 판정 없음)
      g.lineStyle(10, 0xffb300, 0.16).strokeCircle(rg.cx, rg.cy, r * 1.12 + 6);
      g.lineStyle(6, 0xffd54f, 0.1).strokeCircle(rg.cx, rg.cy, r * 1.25 + 12);
      const streaks = 14;
      for (let k = 0; k < streaks; k++) {
        const a = (k / streaks) * Math.PI * 2 + this.spin * 0.8;
        const ph = ((this.spin * 2.2 + k * 0.37) % 1);
        const r1 = r * (1.3 - ph * 0.3) + 10;
        const r2 = r1 - 18 - r * 0.08;
        g.lineStyle(3, 0xffe082, 0.55 * (1 - ph)).lineBetween(rg.cx + Math.cos(a) * r1, rg.cy + Math.sin(a) * r1, rg.cx + Math.cos(a) * r2, rg.cy + Math.sin(a) * r2);
      }
      if (rg.img) continue;
      g.lineStyle(12, 0xff8f00, 0.25).strokeCircle(rg.cx, rg.cy, r);
      g.lineStyle(4, 0xfff3c4, 0.95).strokeCircle(rg.cx, rg.cy, r);
    }
  }

  /** 장면이 끝날 때(오브젝트는 장면과 함께 지워지지만 목록도 비움) */
  destroy(): void {
    for (const s of this.shards) s.o.destroy();
    for (const o of this.orbs) o.o.destroy();
    for (const b of this.babies) b.o.destroy();
    for (const s of this.segs) s.img?.destroy();
    for (const pd of this.puddles) pd.img?.destroy();
    for (const k of this.links) k.ts?.destroy();
    for (const c of this.cycs) c.img?.destroy();
    for (const pl of this.pillars) pl.img?.destroy();
    for (const rg of this.rings) rg.img?.destroy();
    this.shieldImg?.destroy();
    this.g.destroy();
  }
}
