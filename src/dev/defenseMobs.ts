/**
 * 챕터 2 몹 고유 행동(원거리형 · 자폭형)과 상황 웨이브 A~E(개발 1팀, 2026-12-21).
 * 기획: docs/plan/기획팀_챕터2_몹행동_원거리자폭_시너지점검.md 1절 · 기획팀_챕터2_자리상황웨이브_2-1초반30초.md 1절. 수치는 chapter2.ts MOB_RULES [임시].
 * defense.ts는 웨이브 큐를 만든 뒤 shape()로 잡몹 자리를 바꾸고(총수 그대로), 생성·방어선 닿음·처치·매 프레임에 이 클래스를 부른다.
 */
import Phaser from 'phaser';
import { ENEMIES, type EnemyKind } from '../data/enemies';
import { M } from '../data/stats';
import { MOB_RULES, bomberKind, dragonTags, type Ch2Boss, type Ch2Sit, type Ch2Tag, type Ch2Wave } from '../data/chapter2';
import { markTip, tipSeen } from '../systems/Settings';
import { playSfx } from '../systems/Sfx';
import type { Enemy } from '../objects/Enemy';
import type { DefenseControl } from './defenseControl';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
type Role = 'chase' | 'rush' | 'tank' | 'ranged' | 'charge' | 'mage';

/** 웨이브 큐 한 칸(defense.ts queue와 같은 모양) */
export interface MobQ {
  at: number;
  kind: EnemyKind | '__warn__' | '__sit__';
  x: number;
  rush?: boolean;
  elite?: boolean;
  boss?: Ch2Boss;
  bomber?: boolean;
  sit?: Ch2Sit;
}

export interface MobHost {
  s: Any;
  view: Phaser.Geom.Rectangle;
  lineY: () => number;
  lineMax: () => number;
  t: () => number;
  wave: () => number;
  stage: number;
  ids: readonly string[];
  ctl: () => DefenseControl | undefined;
  /** 2.5D 원근 배율(그 y에서 화면 크기) */
  depthK: (y: number) => number;
  /** 메인 드래곤 기본 공격력(자리 배율 빼고) */
  basicAtk: () => number;
  hurtWall: (dmg: number, x: number, src: Enemy) => void;
  chaseKinds: () => readonly EnemyKind[];
}

interface SitLog { w: number; kind: Ch2Sit['kind']; at: number; swaps0: number; swapped?: boolean; wall: number }

const SIT_TEXT: Record<Ch2Sit['kind'], string> = { A: '대군', B: '대군', C: '방패 부대!', D: '저격수!', E: '자폭병 접근!' };
const RED = 0xff3b3b;
const GOLD = 0xffc83d;

export class DefenseMobs {
  private readonly bombers = new Map<Enemy, { size: number; tint: boolean }>();
  private readonly ranged = new Map<Enemy, { glow?: Phaser.GameObjects.Image; beam?: Phaser.GameObjects.Image; hit?: Phaser.GameObjects.Image }>();
  /** 원거리형 조준 빛줄기(12/22 관리자팀: 막대 도형 대신 이펙트) — 적마다 빛줄기 그림 1장 + 맞을 자리 작은 빛 1장. 그림은 캔버스로 한 번만 만듦 */
  private readonly marks = new Map<Enemy, { o: Phaser.GameObjects.Text; until: number }>();
  private readonly sits: SitLog[] = [];
  private wants: { slot: number; tags: Ch2Tag[]; until: number }[] = [];
  private beepT = 0;
  private blink = 0;
  readonly log = { ranged: 0, bomber: 0, bomberHits: 0, bomberKills: 0, bomberKillDist: 0, rangedMarks: 0 };

  constructor(private readonly h: MobHost) {}

  static preloadKeys(stage: number): string[] {
    return [`art-e-${bomberKind(stage)}`];
  }

  private get bKind(): EnemyKind {
    return bomberKind(this.h.stage);
  }

  /** 신규 C 사냥감 우선순위(기획 v1.0 2-4절): 사격 3 · 술사 2 · 자폭 1 · 나머지 0 */
  huntRank(e: Enemy): number {
    if (this.bombers.has(e)) return 1;
    if (e.rank !== 'normal') return 0;
    const b = e.def.behavior;
    return b === 'ranged' ? 3 : b === 'summoner' ? 2 : 0;
  }

  private isRangedKind(k: string): boolean {
    return ENEMIES[k as EnemyKind]?.behavior === 'ranged';
  }

  // ───────── 웨이브 큐 바꾸기(총수 그대로) ─────────
  /**
   * 잡몹 자리를 원거리·자폭·상황 모양으로 바꿈. wi는 0부터.
   * 잡몹 = 돌진·엘리트·자폭이 아니고 잡몹 종류인 칸(방패 뒤 잡몹 포함).
   */
  shape(q: MobQ[], w: Ch2Wave, wi: number, pick: (r: Role) => EnemyKind, rnd: () => number, span: number): void {
    const chase = new Set<string>(this.h.chaseKinds());
    const taken = new Set<MobQ>();
    const pool = () => q.filter((e) => !taken.has(e) && !e.rush && !e.elite && !e.bomber && e.kind !== '__warn__' && e.kind !== '__sit__' && chase.has(e.kind));
    /** 남은 잡몹 칸 중 n개를 시간 순으로 고르게 */
    const take = (n: number): MobQ[] => {
      const p = pool().sort((a, b) => a.at - b.at);
      const out: MobQ[] = [];
      if (n <= 0 || !p.length) return out;
      const m = Math.min(n, p.length);
      for (let k = 0; k < m; k++) out.push(p[Math.floor(((k + 0.5) / m) * p.length)]);
      for (const e of out) taken.add(e);
      return out;
    };
    const mobs = q.filter((e) => e.kind !== '__warn__' && e.kind !== '__sit__').length;
    const mix = w.mix;
    const sits = w.sits ?? [];
    const V = this.h.view;
    const sideX = (side: 'left' | 'right') => V.x + V.width * (side === 'left' ? 1 / 6 : 5 / 6);
    // 원거리: 목표 수 - 이미 있는 원거리
    if (mix && (mix.rangedFixed || mix.ranged)) {
      const have = q.filter((e) => e.kind !== '__warn__' && e.kind !== '__sit__' && !e.elite && this.isRangedKind(e.kind)).length;
      const need = mix.rangedFixed ?? Math.round(mobs * (mix.ranged ?? 0)) - have;
      for (const e of take(need)) e.kind = pick('ranged');
    }
    // 자폭: E 상황이 있으면 그쪽에 섞음
    const hasE = sits.some((s) => s.kind === 'E');
    const bomberN = mix ? (mix.bomberFixed ?? Math.round(mobs * (mix.bomber ?? 0))) : 0;
    if (bomberN > 0 && !hasE) {
      const list = take(bomberN);
      const T = span * (0.3 + rnd() * 0.4);
      const cx = V.x + V.width * (0.25 + rnd() * 0.5);
      list.forEach((e, k) => {
        e.kind = this.bKind;
        e.bomber = true;
        if (mix?.bomberPack) {
          // 대규모 웨이브: 6마리 한 덩어리
          e.at = T + Math.floor(k / 3) * 200;
          e.x = cx + ((k % 3) - 1) * 40;
        }
      });
    }
    // 상황
    for (const sit of sits) {
      const T = sit.at;
      const warn = (s: Ch2Sit, at: number) => q.push({ at: Math.max(0, at - MOB_RULES.sitWarnMs), kind: '__sit__', x: 0, sit: s });
      if (sit.kind === 'A' || sit.kind === 'B') {
        const list = take(MOB_RULES.sitSwarm);
        const half = sit.side === 'alt' ? Math.ceil(list.length / 2) : list.length;
        const first: 'left' | 'right' = sit.side === 'right' ? 'right' : 'left';
        list.forEach((e, k) => {
          const second = k >= half;
          const side = second ? (first === 'left' ? 'right' : 'left') : first;
          const kk = second ? k - half : k;
          e.at = T + (second ? 10000 : 0) + Math.floor(kk / 5) * 260;
          e.x = sideX(side) + ((kk % 5) - 2) * 34 + (rnd() - 0.5) * 10;
        });
        warn(sit, T);
        if (sit.side === 'alt') warn({ ...sit, side: first === 'left' ? 'right' : 'left', hint: false }, T + 10000);
        if (sit.kind === 'B' && sit.elite) q.push({ at: T, kind: sit.elite.kind, x: sideX(first === 'left' ? 'right' : 'left'), elite: true, boss: sit.elite });
      } else if (sit.kind === 'C') {
        const wall = take(MOB_RULES.sitShield);
        wall.forEach((e, k) => {
          e.kind = pick('tank');
          e.at = T;
          e.x = V.x + 110 + (k + 0.5) * ((V.width - 220) / wall.length);
        });
        take(MOB_RULES.sitShieldBehind).forEach((e, k) => {
          e.at = T + 700 + k * 60;
          e.x = V.centerX + (rnd() - 0.5) * (V.width - 260);
        });
        warn(sit, T);
      } else if (sit.kind === 'D') {
        const front = take(MOB_RULES.sitFront);
        front.forEach((e, k) => {
          e.at = T + Math.floor(k / 7) * 300;
          e.x = V.x + 60 + ((k % 7) + 0.5) * ((V.width - 120) / 7);
        });
        const snipers = take(MOB_RULES.sitSniper);
        snipers.forEach((e, k) => {
          e.kind = pick('ranged');
          e.at = T + 1500 + k * 120;
          e.x = V.x + V.width * (0.2 + (0.6 * (k + 0.5)) / snipers.length);
        });
        warn(sit, T);
      } else if (sit.kind === 'E') {
        const nb = Math.max(MOB_RULES.sitBombers, bomberN);
        for (let p = 0; p < 2; p++) {
          const side: 'left' | 'right' = p === 0 ? 'left' : 'right';
          const at0 = T + p * MOB_RULES.sitRushGap;
          take(MOB_RULES.sitRush).forEach((e, k) => {
            e.kind = pick('rush');
            e.rush = true;
            e.at = at0 + Math.floor(k / 4) * 220;
            e.x = sideX(side) + ((k % 4) - 1.5) * 30;
          });
          take(p === 0 ? Math.ceil(nb / 2) : Math.floor(nb / 2)).forEach((e, k) => {
            e.kind = this.bKind;
            e.bomber = true;
            e.at = at0 + 400 + k * 300;
            e.x = sideX(side) + (rnd() - 0.5) * 80;
          });
        }
        warn(sit, T);
      }
    }
    void wi;
  }

  // ───────── 생성 ─────────
  /** 화면 동시 수 상한(원거리 8 · 자폭 6): 넘으면 잠깐 미룸 */
  allow(q: MobQ): boolean {
    if (q.bomber) return this.count(this.bombers) < MOB_RULES.bomberMax;
    if (!q.elite && this.isRangedKind(q.kind)) return this.count(this.ranged) < MOB_RULES.rangedMax;
    return true;
  }

  private count(m: Map<Enemy, unknown>): number {
    let n = 0;
    for (const e of m.keys()) if (e.active) n++;
    else m.delete(e);
    return n;
  }

  /** 체력·속도 배율(생성 전에) */
  mods(q: MobQ): { hp: number; speed: number } {
    const c = ENEMIES[this.h.chaseKinds()[0]];
    if (q.bomber) {
      const b = ENEMIES[this.bKind];
      return { hp: (MOB_RULES.bomberHp * (c?.hp ?? b.hp)) / b.hp, speed: (MOB_RULES.bomberSpeed * (c?.speed ?? b.speed)) / b.speed };
    }
    if (!q.elite && this.isRangedKind(q.kind)) return { hp: MOB_RULES.rangedHp, speed: 1 };
    return { hp: 1, speed: 1 };
  }

  onSpawn(e: Enemy, q: MobQ): void {
    const s = this.h.s;
    if (q.bomber) {
      // 곧장 방어선으로(쏘기·거리 유지 없음): 정의를 복사해 행동만 바꿈
      (e as Any).def = { ...e.def, behavior: 'chase', shot: undefined, keep: undefined, summon: undefined, noReward: false, xp: Math.max(1, e.def.xp) };
      const tint = this.h.stage <= 5;
      const size = tint ? MOB_RULES.bomberSize : 1;
      (e as Any).sizeMult = size;
      if (tint) e.setTint(MOB_RULES.bomberTint);
      this.bombers.set(e, { size, tint });
      this.log.bomber++;
      this.tipOnce('ch2-bomber', '가까이 오기 전에!', '#ff8a3c');
      return;
    }
    if (!q.elite && this.isRangedKind(q.kind)) {
      this.ranged.set(e, {});
      this.log.ranged++;
      this.tipOnce('ch2-focus', '적을 탭하면 집중 공격!', '#9be7ff');
    }
    void s;
  }

  private tipOnce(id: `ch2-${string}`, text: string, color: string): void {
    if (!this.h.stage || tipSeen(id)) return;
    markTip(id);
    this.h.s.banner?.(text, color);
  }

  /** 원거리형 목표 y: 방어선 위 7m에서 멈추게(Enemy는 목표와 keep + 80 안이면 멈춤) */
  rangedTargetY(e: Enemy): number | null {
    if (!this.ranged.has(e)) return null;
    return this.h.lineY() + 80 - (MOB_RULES.rangedStopM * M - (e.def.keep ?? 0));
  }

  // ───────── 방어선 ─────────
  /** 자폭형이 방어선에 닿음: 최대치 3% 한 번 + 폭발. 자폭형이 아니면 false */
  bomberHit(e: Enemy): boolean {
    if (!this.bombers.has(e)) return false;
    this.bombers.delete(e);
    const s = this.h.s;
    const y = this.h.lineY();
    this.h.hurtWall(this.h.lineMax() * MOB_RULES.bomberWall, e.x, e);
    const r = MOB_RULES.bomberBlastM * M * this.h.depthK(y);
    s.fx.pop?.('fx-fire-ground', e.x, y - 10, r * 0.6, r * 2.2, 520, { depth: 4.95, alpha: 0.95 });
    s.fx.explode(e.x, y - 10, r * 1.2, 0xff5a1a);
    playSfx(s, 'sfx-explode', { pitch: 0.7 });
    this.log.bomberHits++;
    return true;
  }

  /** 원거리 탄이 방어선을 맞힘: 쏜 적 머리 위 "!" 2초 */
  onShotHit(src: Enemy | null | undefined): void {
    if (!src || !src.active || !this.ranged.has(src)) return;
    const s = this.h.s;
    const cur = this.marks.get(src);
    const until = this.h.t() + MOB_RULES.rangedMarkMs;
    if (cur) {
      cur.until = until;
      return;
    }
    const o = s.add.text(src.x, src.y, '!', { fontFamily: 'sans-serif', fontSize: '40px', fontStyle: 'bold', color: '#ff3b3b', stroke: '#2a0000', strokeThickness: 7 }).setOrigin(0.5, 1).setDepth(12.5);
    s.tweens.add({ targets: o, scale: { from: 1.5, to: 1 }, duration: 180, ease: 'Back.Out' });
    this.marks.set(src, { o, until });
    this.log.rangedMarks++;
  }

  // ───────── 처치 ─────────
  /** 자폭형을 방어선 전에 처치: 그 자리 1.2m 폭발(주변 적에게 기본 공격 피해 50%) */
  onKill(e: Enemy): void {
    if (!this.bombers.has(e)) return;
    this.bombers.delete(e);
    const s = this.h.s;
    const r = MOB_RULES.bomberBlastM * M;
    const v = this.h.depthK(e.y);
    s.fx.pop?.('fx-fire-ground', e.x, e.y, r * 0.5 * v, r * 2 * v, 480, { depth: 4.95, alpha: 0.9 });
    s.fx.explode(e.x, e.y, r * v, 0xff7a1a);
    playSfx(s, 'sfx-explode', { pitch: 1.2, vol: 0.7 });
    this.log.bomberKills++;
    this.log.bomberKillDist += Math.max(0, this.h.lineY() - e.y) / M;
    const amt = this.h.basicAtk() * MOB_RULES.bomberBlast;
    for (const t of [...(s.enemies.getChildren() as Enemy[])]) {
      if (!t.active || t === e) continue;
      if (Math.hypot(t.x - e.x, t.y - e.y) <= r + t.def.radius) s.hitEnemy(t, { source: 'active', coef: 0, flat: amt, tag: 'syn:bomberBlast' });
    }
  }

  // ───────── 매 프레임 ─────────
  update(dt: number): void {
    const s = this.h.s;
    const t = this.h.t();
    const ly = this.h.lineY();
    this.blink += dt;
    const red = Math.floor(this.blink / 120) % 2 === 0;
    let nearest = Infinity;
    for (const [e, b] of this.bombers) {
      if (!e.active) {
        this.bombers.delete(e);
        continue;
      }
      const d = ly - e.y;
      const close = d < MOB_RULES.bomberWarnM * M;
      (e as Any).sizeMult = b.size * (close ? MOB_RULES.bomberSwell : 1);
      if (close) {
        nearest = Math.min(nearest, d);
        e.setTint(red ? 0xff2a2a : b.tint ? MOB_RULES.bomberTint : 0xffffff);
      } else if (b.tint && e.tintTopLeft === 0xffffff) e.setTint(MOB_RULES.bomberTint); // 상태 색이 풀리면 다시 주황
    }
    // 삐 소리: 가장 가까운 자폭형 기준으로 빨라짐(0.45초 → 0.12초)
    if (nearest < Infinity) {
      this.beepT -= dt;
      if (this.beepT <= 0) {
        const k = Phaser.Math.Clamp(nearest / (MOB_RULES.bomberWarnM * M), 0, 1);
        this.beepT = 120 + 330 * k;
        playSfx(s, 'sfx-roulette-tick', { pitch: 1.9, vol: 0.45 });
      }
    } else this.beepT = 0;
    // 원거리형: 쏘기 0.5초 전 몸이 빛남(같은 그림을 주황 · 빨강으로 1.3배 겹침) + 성벽까지 조준선. 판정 · 시간은 그대로
    if (this.ranged.size) ensureAimTextures(s);
    for (const [e, r] of this.ranged) {
      if (!e.active) {
        r.glow?.destroy();
        r.beam?.destroy();
        r.hit?.destroy();
        this.ranged.delete(e);
        continue;
      }
      const left = (e as Any).patternLeft as number | undefined;
      const on = left !== undefined && left < MOB_RULES.rangedGlowMs && ly - e.y < (MOB_RULES.rangedStopM + 3) * M;
      const skin = ((e as Any).skin ?? e) as Phaser.GameObjects.Image;
      if (on && !r.glow) {
        r.glow = s.add.image(skin.x, skin.y, skin.texture.key).setTintMode(Phaser.TintModes.FILL).setTint(0xff6a00, 0xff6a00, 0xe53935, 0xe53935).setAlpha(0).setDepth(skin.depth - 0.01);
      }
      if (r.glow) {
        if (!on) {
          r.glow.destroy();
          r.glow = undefined;
          r.beam?.destroy();
          r.hit?.destroy();
          r.beam = r.hit = undefined;
        } else {
          const a = 1 - Math.max(0, left!) / MOB_RULES.rangedGlowMs;
          r.glow.setPosition(skin.x, skin.y).setScale(skin.scaleX * (1.3 + 0.1 * a), skin.scaleY * (1.3 + 0.1 * a)).setFlipX(skin.flipX).setAlpha(0.5 + 0.45 * a);
          // 조준 빛줄기(2팀 12/22): 적 쪽 옅고 성벽 쪽 진하게, 가운데 밝고 가장자리 흐리게, 주황 → 빨강. 성벽 윗선에서 멈추고 맞을 자리에 작은 빛. 드래곤(깊이 10) 뒤
          const endY = ly - AIM.wallTop;
          const len = Math.max(0, endY - e.y);
          r.beam ??= s.add.image(e.x, e.y, AIM.beamKey).setOrigin(0.5, 0).setDepth(6).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffa040, 0xffa040, 0xff2a1a, 0xff2a1a);
          r.hit ??= s.add.image(e.x, endY, AIM.dotKey).setDepth(6).setBlendMode(Phaser.BlendModes.ADD).setTint(0xff3a1f);
          r.beam!.setPosition(e.x, e.y).setDisplaySize(AIM.beamW * (1 + 0.5 * a), len).setAlpha(0.55 + 0.45 * a).setVisible(len > 8);
          r.hit!.setPosition(e.x, endY).setDisplaySize(AIM.dotSize * (0.7 + 0.6 * a), AIM.dotSize * 0.6 * (0.7 + 0.6 * a)).setAlpha(0.5 + 0.5 * a).setVisible(len > 8);
        }
      }
    }
    for (const [e, m] of this.marks) {
      if (!e.active || t > m.until) {
        m.o.destroy();
        this.marks.delete(e);
        continue;
      }
      const skin = ((e as Any).skin ?? e) as Phaser.GameObjects.Image;
      m.o.setPosition(e.x, skin.y - skin.displayHeight * 0.5 - 6);
    }
    // 상황 로그: 예고 뒤 10초 안에 자리를 바꿨는지
    const swaps = this.h.ctl()?.stat.swaps ?? 0;
    for (const l of this.sits) if (l.swapped === undefined && t - l.at >= MOB_RULES.sitSwapMs) l.swapped = swaps > l.swaps0;
    this.wants = this.wants.filter((w) => w.until > t);
  }

  /** 방어선 피해가 날 때마다(상황 창 20초 합) */
  onWall(dmg: number): void {
    const t = this.h.t();
    for (const l of this.sits) if (t - l.at < MOB_RULES.sitWallMs) l.wall += dmg;
  }

  // ───────── 상황 예고 ─────────
  sitWarn(sit: Ch2Sit): void {
    const s = this.h.s;
    const t = this.h.t();
    const V = this.h.view;
    const side = sit.side === 'right' ? 'right' : 'left';
    const xs = (sd: 'left' | 'right') => V.x + V.width * (sd === 'left' ? 1 / 6 : 5 / 6);
    const text = sit.kind === 'A' || sit.kind === 'B' ? (side === 'left' ? '왼쪽에서 대군!' : '오른쪽에서 대군!') : SIT_TEXT[sit.kind];
    s.banner?.(text, sit.kind === 'B' ? '#ffd54f' : '#ff7a6b');
    playSfx(s, 'sfx-warn');
    const slotOf = (sd: 'left' | 'right') => (sd === 'left' ? 0 : 2);
    if (sit.kind === 'A' || sit.kind === 'B') {
      this.arrow(xs(side), RED);
      this.want(slotOf(side), ['광역'], t);
      if (sit.kind === 'B') {
        this.arrow(xs(side === 'left' ? 'right' : 'left'), GOLD);
        this.want(1, ['단일'], t);
      }
    } else if (sit.kind === 'C') {
      this.arrow(V.centerX, RED);
      this.want(1, ['방패 깨기'], t);
    } else if (sit.kind === 'D') {
      this.arrow(V.centerX, RED);
      this.want(1, ['단일'], t);
    } else {
      this.arrow(xs('left'), RED);
      this.arrow(xs('right'), RED);
      this.want(0, ['제어', '광역'], t);
    }
    if (sit.hint) this.dragHint(slotOf(side));
    this.sits.push({ w: this.h.wave() + 1, kind: sit.kind, at: t, swaps0: this.h.ctl()?.stat.swaps ?? 0, wall: 0 });
  }

  private want(slot: number, tags: Ch2Tag[], t: number): void {
    this.wants.push({ slot, tags, until: t + MOB_RULES.sitSwapMs });
  }

  /** 화면 위 끝 붉은(엘리트는 금색) 화살표 3초 */
  private arrow(x: number, color: number): void {
    const s = this.h.s;
    if (!s.textures.exists('ch2-focus-arrow')) return;
    const y = this.h.view.y + 170;
    const a = s.add.image(x, y, 'ch2-focus-arrow').setOrigin(0.5, 0.5).setTint(color).setTintMode(Phaser.TintModes.FILL).setScale(1.5).setDepth(880).setAlpha(0.95);
    s.tweens.add({ targets: a, y: y + 26, duration: 300, yoyo: true, repeat: 4, ease: 'Sine.InOut', onComplete: () => a.destroy() });
  }

  /** 2-1 첫 한쪽 몰림: "드래곤을 끌어 자리를 바꿔 보세요" + 가운데 드래곤이 그쪽 칸으로 끌려가는 그림(손가락 그림 오면 같이) */
  private dragHint(slot: number): void {
    const s = this.h.s;
    if (tipSeen('ch2-drag')) return;
    markTip('ch2-drag');
    const ctl = this.h.ctl() as Any;
    if (!ctl) return;
    const ds = ctl.ds as { obj: Phaser.GameObjects.Image }[];
    const from = ds[ctl.seg.indexOf(1)]?.obj;
    const to = ds[ctl.seg.indexOf(slot)]?.obj;
    if (!from || !to) return;
    s.time.delayedCall(1100, () => s.banner?.('드래곤을 끌어 자리를 바꿔 보세요', '#ffffff'));
    const ghost = s.add.image(from.x, from.y, from.texture.key).setScale(from.scaleX, from.scaleY).setAlpha(0).setDepth(890);
    const finger = s.textures.exists('ch2-hint-finger') ? s.add.image(from.x, from.y, 'ch2-hint-finger').setOrigin(0.2, 0.15).setDepth(891).setAlpha(0) : null;
    const loop = (n: number) => {
      if (n <= 0 || !ghost.active) {
        ghost.destroy();
        finger?.destroy();
        return;
      }
      ghost.setPosition(from.x, from.y).setAlpha(0.6);
      finger?.setPosition(from.x, from.y).setAlpha(1);
      s.tweens.add({ targets: finger ? [ghost, finger] : ghost, x: `+=${to.x - from.x}`, y: `+=${to.y - from.y}`, duration: 900, ease: 'Sine.InOut', onComplete: () => {
        s.tweens.add({ targets: finger ? [ghost, finger] : ghost, alpha: 0, duration: 250, onComplete: () => loop(n - 1) });
      } });
    };
    loop(3);
  }

  /** 봇: 예고가 뜨면 태그가 맞는 드래곤을 그 칸으로(10초 동안). [칸, 태그] 목록 */
  botWants(): { slot: number; tags: Ch2Tag[] }[] {
    return this.wants;
  }

  static hasTag(id: string, tags: Ch2Tag[]): boolean {
    const own = dragonTags(id);
    return tags.some((t) => own.includes(t));
  }

  result(): Record<string, unknown> {
    const swapped = this.sits.filter((l) => l.swapped !== undefined);
    const lm = Math.max(1, this.h.lineMax());
    return {
      ranged: this.log.ranged,
      rangedMarks: this.log.rangedMarks,
      bomber: this.log.bomber,
      bomberHits: this.log.bomberHits,
      bomberKills: this.log.bomberKills,
      bomberKillDistM: this.log.bomberKills ? Math.round((this.log.bomberKillDist / this.log.bomberKills) * 10) / 10 : null,
      sits: this.sits.map((l) => ({ w: l.w, kind: l.kind, swapped: l.swapped ?? null, wallPct: Math.round((l.wall / lm) * 1000) / 10 })),
      sitSwapRate: swapped.length ? Math.round((swapped.filter((l) => l.swapped).length / swapped.length) * 100) : null,
    };
  }

  destroy(): void {
    for (const r of this.ranged.values()) r.glow?.destroy();
    for (const r of this.ranged.values()) {
      r.beam?.destroy();
      r.hit?.destroy();
    }
    for (const m of this.marks.values()) m.o.destroy();
    this.ranged.clear();
    this.marks.clear();
    this.bombers.clear();
  }
}

/** 원거리 조준 빛줄기 설정(2팀 12/22, 표시만). wallTop: 방어선(lineY)에서 성벽 윗선까지 위로 px */
const AIM = { beamKey: 'ch2-aim-beam', dotKey: 'ch2-aim-dot', beamW: 26, dotSize: 46, wallTop: 120 };

/** 빛줄기·맞을 자리 빛 그림을 캔버스로 한 번만 만듦(흰색 → 색은 tint). 도형 오브젝트를 매 프레임 그리지 않음 */
function ensureAimTextures(s: Phaser.Scene): void {
  if (!s.textures.exists(AIM.beamKey)) {
    const W = 32;
    const H = 256;
    const c = s.textures.createCanvas(AIM.beamKey, W, H);
    if (c) {
      const ctx = c.getContext();
      const img = ctx.createImageData(W, H);
      for (let y = 0; y < H; y++) {
        const v = 0.2 + 0.8 * Math.pow(y / (H - 1), 1.4); // 적 쪽(위) 옅게 → 성벽 쪽(아래) 진하게
        for (let x = 0; x < W; x++) {
          const d = (x - (W - 1) / 2) / ((W - 1) / 2);
          const h = Math.exp(-d * d * 4.5); // 가운데 밝고 가장자리 흐리게
          const i = (y * W + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
          img.data[i + 3] = Math.round(255 * h * v);
        }
      }
      ctx.putImageData(img, 0, 0);
      c.refresh();
    }
  }
  if (!s.textures.exists(AIM.dotKey)) {
    const N = 64;
    const c = s.textures.createCanvas(AIM.dotKey, N, N);
    if (c) {
      const ctx = c.getContext();
      const g = ctx.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.6)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, N, N);
      c.refresh();
    }
  }
}
