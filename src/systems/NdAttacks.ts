import Phaser from 'phaser';
import { ndArtReady } from '../ui/art';
import { M } from '../data/stats';
import { ND_LAVA_CAP, type BasicLevel } from '../data/dragons';
import type { Enemy } from '../objects/Enemy';
import type { CombatHost } from './CombatHost';
import type { HitSpec } from './Damage';

/**
 * 챕터 2 신규 드래곤 시제품(기획 v1.0 1 · 2절, 관리자팀 12/24 승인) — 코드 id nd2b · nd2c.
 * - B(snag): 사슬로 가장 가까운(챕터 2는 가장 앞선) 적 + 둘레 2마리를 낚아 한 점에서 부딪쳐 폭발
 * - C(swarm): 날개 무리를 쏘아 보내 사냥감을 물고, 무리 전체 need번 물면 본체가 내리쳐 무리 폭발
 * 프레임마다 update로 진행(타이머 · 트윈 없음) → 봇의 고정 걸음 판에서도 같은 시드 = 같은 결과.
 * 그림은 임시(기존 탄 그림 · 선). 출시 전 교체 목록: docs/plan/신규드래곤_임시그림_목록.md
 */
export interface NdHost {
  h: CombatHost;
  range: () => number;
  /** 지금 공격 주기(ms, 공속 특성 · 가속 포함). C는 날개마다 물기 간격 */
  interval: () => number;
  area: (r: number) => number;
  hit: (e: Enemy, spec: HitSpec) => boolean | void;
  /** 챕터 2 디펜스(방어선이 화면 아래). 첫 대상 = 가장 앞선 적, 끌려오는 적은 아래로 안 움직임 */
  ch2: () => boolean;
  /** 챕터 2 C 사냥감 우선순위(클수록 먼저: 사격 3 · 술사 2 · 자폭 1 · 나머지 0) */
  huntRank?: (e: Enemy) => number;
  /** 고유 특성: B 충돌 폭발 · C 무리 폭발 피해 +x(별 배율 포함) */
  blastBonus?: () => number;
  texture: string;
  color: number;
}

/** 측정용(봇 legend 기록) */
export interface NdStat {
  throws: number; caught: number; singles: number; blasts: number; blastHits: number;
  cycles: number; cycleMs: number; bites: number; preyChanges: number; firstPrey: number; firstPreyRanked: number;
  /** A: 던진 덩어리 · 깔린 웅덩이 · 분화 횟수 · 분화 1번당 맞은 적 · 분화 전에 사라진 웅덩이 · 동시에 깔린 웅덩이 최대 */
  lumps?: number; pools?: number; erupts?: number; eruptHits?: number; expired?: number; poolPeak?: number;
}

interface Caught { e: Enemy; fx: number; fy: number }
interface Snag { t: number; groups: { caught: Caught[]; px: number; py: number; coef: number; boss: boolean }[]; g: Phaser.GameObjects.Graphics; links: { chain: Phaser.GameObjects.TileSprite; hook: Phaser.GameObjects.Image; sparked: boolean }[] }

type Phase = 'launch' | 'fly' | 'bite' | 'slam' | 'rest' | 'return' | 'orbit';
interface Swarm {
  x: number; y: number; prey: Enemy | null; phase: Phase; t: number; bites: number; biteT: number; wings: number; born: number;
  imgs: Phaser.GameObjects.Image[]; temp: number[];
}

/**
 * 전투 그림(관리자팀 12/24 62장, 저장소에는 아직 없음 — 없으면 선 · 원으로 그림).
 * 판에 나온 드래곤 것만 그 자리에서 읽고 destroy()에서 내림(메모리, 관리자팀 12/24).
 */
export const ND_FX_FILES: Record<'nd2a' | 'nd2b' | 'nd2c', Record<string, string>> = {
  nd2a: { 'proj-nd2a': 'proj/proj-nd2a.webp', 'fx-nd2a-pool': 'fx/fx-nd2a-pool.webp', 'fx-nd2a-erupt': 'fx/fx-nd2a-erupt.webp', 'fx-nd2a-shard': 'fx/fx-nd2a-shard.webp', 'fx-nd2a-scorch': 'fx/fx-nd2a-scorch.webp', 'fx-nd2a-path': 'fx/fx-nd2a-path.webp' },
  nd2b: { 'proj-nd2b': 'proj/proj-nd2b.webp', 'fx-nd2b-chain': 'fx/fx-nd2b-chain.webp', 'fx-nd2b-spark': 'fx/fx-nd2b-spark.webp', 'fx-nd2b-impact': 'fx/fx-nd2b-impact.webp' },
  nd2c: { 'proj-nd2c': 'proj/proj-nd2c.webp', 'fx-nd2c-bite': 'fx/fx-nd2c-bite.webp', 'fx-nd2c-burst': 'fx/fx-nd2c-burst.webp' },
};
const ND_WING_PX = 40; // 날개 한 마리 그림 크기(px, 폰 화면에서 알아보게)
/**
 * 판 시작 때(장면 preload) 출격 드래곤의 신규 그림을 미리: 전투 그림 · 전용 스킬 그림(필살기 그림은 preloadUlt). 파일이 없으면 안 읽음.
 * 로비로 돌아가면 artMemory LOBBY_UNUSED(fx- · sigart- · ult-fx- · proj-nd2*)가 내림
 */
export function preloadNdArt(scene: Phaser.Scene, id: string): void {
  if (id !== 'nd2a' && id !== 'nd2b' && id !== 'nd2c') return;
  const files: Record<string, string> = { ...ND_FX_FILES[id], [`sigart-${id}`]: `sigfx/sigart-${id}.webp` };
  for (const [k, f] of Object.entries(files)) if (ndArtReady(f) && !scene.textures.exists(k)) scene.load.image(k, `art/${f}`);
}
const CHAIN_H = 20;
const A_TIME = { start: 150, fly: 450, tick: 500, scorch: 500 } as const;
interface Pool { x: number; y: number; r: number; left: number; acc: number; img: Phaser.GameObjects.Image | null; path: boolean; rot: number; len: number; erupting: boolean } // 사슬 굵기(px). 그림 1024×128을 늘이지 않고 같은 배율로 반복
const B_TIME = { latch: 300, pull: 200 } as const; // 0.3초에 걸림, 0.2초 당김 → 0.5초에 충돌
const C_TIME = { launch: 250, slam: 150, rest: 400, retarget: 300 } as const;
const C_SPEED = 12 * M; // 날개 무리 비행 속도(px/초)
const B_SAFE = 2.5 * M; // 챕터 1: 충돌 지점이 드래곤 몸 이 거리 안이면 밖으로
const B_BOSS = 1.5;
const C_WING_MAX = 7;

export class NdAttack {
  readonly stat: NdStat = { throws: 0, caught: 0, singles: 0, blasts: 0, blastHits: 0, cycles: 0, cycleMs: 0, bites: 0, preyChanges: 0, firstPrey: 0, firstPreyRanked: 0, lumps: 0, pools: 0, erupts: 0, eruptHits: 0, expired: 0, poolPeak: 0 };
  private snags: Snag[] = [];
  private busy = new Map<number, number>(); // 끌려가는 적 uid → 남은 ms
  private swarms: Swarm[] = [];
  private orbitA = 0;

  /** 이 공격이 읽어 온 그림 키(destroy에서 내림) */
  private loaded: string[] = [];
  private fxId: 'nd2a' | 'nd2b' | 'nd2c' | null = null;

  /** A 웅덩이 · 길 조각(오래된 것부터). 분화 차례를 기다리는 것은 erupting */
  private pools: Pool[] = [];
  private lumps: { img: Phaser.GameObjects.Image | null; t: number; fx: number; fy: number; tx: number; ty: number; L: BasicLevel }[] = [];
  private eruptQ: { at: number; p: Pool; L: BasicLevel }[] = [];
  private eruptClock = 0;
  /** 그림 재사용(웅덩이 · 분화 · 굳은 자국 · 파편 · 덩어리): 키마다 쉬는 그림 묶음 */
  private spare = new Map<string, Phaser.GameObjects.Image[]>();

  /** C 전용 스킬 포식 돌격: 남은 ms · 모든 무리가 노리는 적(체력이 가장 많은 적), 그동안 물기 속도 ×2 */
  private rushLeft = 0;
  private rushTarget: Enemy | null = null;
  /** 전용 스킬(Signature)이 같은 전투 주체의 공격을 찾는 표(챕터 2 보조 드래곤도 저마다 host가 달라 따로 잡힘) */
  private static byHost = new WeakMap<object, NdAttack>();

  constructor(private readonly n: NdHost) {
    NdAttack.byHost.set(n.h, this);
  }

  /** 포식 돌격 시작(기획 v1.0 6절 C: 무리 전부가 체력이 가장 많은 적에게 ms 동안, 물기 속도 ×2). 공격이 아직 없거나 적이 없으면 false */
  static rush(h: object, ms: number): boolean {
    const a = NdAttack.byHost.get(h);
    return !!a && a.startRush(ms);
  }

  private startRush(ms: number): boolean {
    const list = this.alive();
    if (!list.length) return false;
    const t = list.reduce((b, e) => (e.hp > b.hp ? e : b));
    this.rushTarget = t;
    this.rushLeft = ms;
    for (const sw of this.swarms) {
      if (sw.phase === 'slam') continue; // 내리치는 중인 무리는 폭발 뒤에 따라감
      if (sw.prey !== t) { sw.prey = t; if (sw.phase === 'bite' || sw.phase === 'return') { sw.phase = 'fly'; sw.t = 0; } }
    }
    return true;
  }

  private get rushing(): boolean {
    return this.rushLeft > 0 && !!this.rushTarget?.active;
  }

  /** 판에 나온 드래곤 그림만 지금 읽기(이미 있으면 그대로). 실패하면 조용히 선 · 원으로 */
  private ensureArt(id: 'nd2a' | 'nd2b' | 'nd2c'): void {
    if (this.fxId) return;
    this.fxId = id;
    const sc = this.n.h.scene;
    let queued = 0;
    for (const [k, f] of Object.entries(ND_FX_FILES[id])) {
      if (sc.textures.exists(k) || !ndArtReady(f)) continue; // 파일이 없으면 선 · 원으로
      sc.load.image(k, `art/${f}`);
      this.loaded.push(k);
      queued++;
    }
    if (queued && !sc.load.isLoading()) sc.load.start();
    sc.events.once('shutdown', () => this.destroy()); // 판이 끝나면(장면 종료) 그림 내리기 — BasicAttack.destroy는 따로 안 불림
  }

  private has(k: string): boolean {
    return this.n.h.scene.textures.exists(k);
  }

  /** 그림 한 장 잠깐 보였다 사라짐(보기만, 판정과 무관) */
  private flash(k: string, x: number, y: number, size: number, ms: number, depth = 8.4, rot = 0): void {
    const sc = this.n.h.scene;
    const im = sc.add.image(x, y, k).setDepth(depth).setDisplaySize(size, size).setRotation(rot);
    sc.tweens.add({ targets: im, alpha: 0, scaleX: im.scaleX * 1.25, scaleY: im.scaleY * 1.25, duration: ms, ease: 'Quad.Out', onComplete: () => im.destroy() });
  }

  private get me() { return this.n.h.player; }

  private alive(): Enemy[] {
    const { x, y } = this.me;
    const r = this.n.range();
    return this.n.h.enemies().filter((e) => e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) <= r + e.def.radius);
  }

  /** 챕터 1 = 드래곤에게 가장 가까운 적, 챕터 2 = 가장 앞선(방어선에 가장 가까운, y가 큰) 적 */
  private first(list: Enemy[]): Enemy | undefined {
    const { x, y } = this.me;
    if (this.n.ch2()) return list.reduce<Enemy | undefined>((b, e) => (!b || e.y > b.y ? e : b), undefined);
    return list.reduce<Enemy | undefined>((b, e) => (!b || Phaser.Math.Distance.Squared(x, y, e.x, e.y) < Phaser.Math.Distance.Squared(x, y, b.x, b.y) ? e : b), undefined);
  }

  // ───────── B: 낚아채 부딪친다 ─────────
  /** 사슬을 던짐. 사거리 안에 적이 없으면 false(준비된 채로 기다림) */
  fireSnag(L: BasicLevel): boolean {
    const S = L.snag!;
    const list = this.alive().filter((e) => !this.busy.has(e.uid));
    const f0 = this.first(list);
    if (!f0) return false;
    const radius = this.n.area(S.radius);
    // 둘레 대상은 드래곤 사거리와 상관없이 첫 대상 둘레(기획 1-4절)
    const all = this.n.h.enemies().filter((e) => e.active && !this.busy.has(e.uid));
    const groups: Snag['groups'] = [];
    const used = new Set<number>();
    const chains = Math.max(1, S.chains ?? 1);
    let head: Enemy | undefined = f0;
    for (let c = 0; c < chains && head; c++) {
      const h0: Enemy = head;
      const near = all
        .filter((e) => e !== h0 && !used.has(e.uid) && e.rank !== 'boss' && Phaser.Math.Distance.Between(h0.x, h0.y, e.x, e.y) <= radius)
        .sort((a, b) => Phaser.Math.Distance.Squared(h0.x, h0.y, a.x, a.y) - Phaser.Math.Distance.Squared(h0.x, h0.y, b.x, b.y))
        .slice(0, Math.max(0, S.count - 1));
      const caught = [h0, ...near];
      caught.forEach((e) => used.add(e.uid));
      const boss = h0.rank === 'boss';
      let px: number;
      let py: number;
      if (boss) [px, py] = [h0.x, h0.y]; // 보스는 안 끌려옴: 보스 자리가 충돌 지점
      else if (this.n.ch2()) [px, py] = [caught.reduce((a, e) => a + e.x, 0) / caught.length, Math.min(...caught.map((e) => e.y))]; // 아래(방어선 쪽)로는 0m
      else {
        [px, py] = [caught.reduce((a, e) => a + e.x, 0) / caught.length, caught.reduce((a, e) => a + e.y, 0) / caught.length];
        const d = Phaser.Math.Distance.Between(this.me.x, this.me.y, px, py);
        if (d < B_SAFE) {
          const a = d > 1 ? Phaser.Math.Angle.Between(this.me.x, this.me.y, px, py) : Phaser.Math.Angle.Between(this.me.x, this.me.y, h0.x, h0.y);
          [px, py] = [this.me.x + Math.cos(a) * B_SAFE, this.me.y + Math.sin(a) * B_SAFE];
        }
      }
      groups.push({ caught: caught.map((e) => ({ e, fx: e.x, fy: e.y })), px, py, coef: c === 0 ? 1 : S.chainCoef ?? 1, boss });
      if (chains > 1 && c === 0 && S.chainCoef) groups[0].coef = S.chainCoef; // 두 갈래: 두 폭발 모두 각 chainCoef
      // 다음 사슬: 첫 무리 둘레(radius) 밖에서 가장 앞선 적
      head = this.first(list.filter((e) => !used.has(e.uid) && Phaser.Math.Distance.Between(f0.x, f0.y, e.x, e.y) > radius));
    }
    for (const g of groups) for (const c of g.caught) this.busy.set(c.e.uid, B_TIME.latch + B_TIME.pull + 200);
    this.ensureArt('nd2b');
    const sc = this.n.h.scene;
    const art = this.has('fx-nd2b-chain') && this.has('proj-nd2b');
    const links = art ? groups.flatMap((gr) => gr.caught.map(() => {
      const chain = sc.add.tileSprite(this.me.x, this.me.y, 1, CHAIN_H, 'fx-nd2b-chain').setOrigin(0, 0.5).setDepth(8.2);
      chain.setTileScale(CHAIN_H / 128, CHAIN_H / 128);
      const hook = sc.add.image(this.me.x, this.me.y, 'proj-nd2b').setDepth(8.3).setDisplaySize(CHAIN_H * 2.2, CHAIN_H * 2.2);
      return { chain, hook, sparked: false };
    })) : [];
    this.snags.push({ t: 0, groups, g: sc.add.graphics().setDepth(8), links });
    this.stat.throws++;
    this.n.h.onFire?.(Phaser.Math.Angle.Between(this.me.x, this.me.y, f0.x, f0.y));
    return true;
  }

  private updateSnags(delta: number, L: BasicLevel): void {
    for (const [uid, ms] of this.busy) {
      if (ms - delta <= 0) this.busy.delete(uid);
      else this.busy.set(uid, ms - delta);
    }
    const S = L.snag;
    for (const sn of this.snags) {
      sn.t += delta;
      const g = sn.g.clear();
      const k = Phaser.Math.Clamp((sn.t - B_TIME.latch) / B_TIME.pull, 0, 1);
      let li = 0;
      for (const gr of sn.groups) {
        for (const c of gr.caught) {
          const link = sn.links[li++];
          if (sn.t < B_TIME.latch) {
            // 사슬이 날아감(거리와 상관없이 0.2초, 0.1초에 출발)
            const f = Phaser.Math.Clamp((sn.t - 100) / 200, 0, 1);
            const ex = this.me.x + (c.e.x - this.me.x) * f;
            const ey = this.me.y + (c.e.y - this.me.y) * f;
            if (link) this.drawLink(link, ex, ey, f > 0);
            else g.lineStyle(4, 0x8d8d8d, 0.95).lineBetween(this.me.x, this.me.y, ex, ey);
            continue;
          }
          if (link && !link.sparked) {
            link.sparked = true; // 걸리는 순간 불꽃
            if (this.has('fx-nd2b-spark')) this.flash('fx-nd2b-spark', c.e.x, c.e.y, 56, 220, 8.5);
          }
          if (c.e.active && c.e.rank !== 'boss') {
            const nx = c.fx + (gr.px - c.fx) * k;
            const ny = this.n.ch2() ? Math.min(c.fy, c.fy + (gr.py - c.fy) * k) : c.fy + (gr.py - c.fy) * k;
            c.e.setPosition(nx, ny);
          }
          if (sn.t < B_TIME.latch + B_TIME.pull) {
            if (link) this.drawLink(link, c.e.x, c.e.y, true);
            else g.lineStyle(4, 0x8d8d8d, 0.95).lineBetween(this.me.x, this.me.y, c.e.x, c.e.y);
          }
        }
      }
      if (sn.t >= B_TIME.latch + B_TIME.pull && S) {
        for (const gr of sn.groups) this.collide(gr, S, L);
        sn.t = Infinity;
      }
    }
    const done = this.snags.filter((s) => s.t === Infinity);
    done.forEach((s) => (s.g.destroy(), s.links.forEach((l) => (l.chain.destroy(), l.hook.destroy()))));
    if (done.length) this.snags = this.snags.filter((s) => s.t !== Infinity);
  }

  /** 사슬 한 줄: 드래곤 → (x, y) 반복 그림 + 끝에 갈고리(그림은 오른쪽을 봄) */
  private drawLink(l: Snag['links'][number], x: number, y: number, show: boolean): void {
    const a = Phaser.Math.Angle.Between(this.me.x, this.me.y, x, y);
    const d = Phaser.Math.Distance.Between(this.me.x, this.me.y, x, y);
    l.chain.setVisible(show && d > 2).setPosition(this.me.x, this.me.y).setRotation(a).setSize(Math.max(1, d), CHAIN_H);
    l.hook.setVisible(show).setPosition(x, y).setRotation(a);
  }

  private collide(gr: Snag['groups'][number], S: NonNullable<BasicLevel['snag']>, L: BasicLevel): void {
    const n = Math.min(5, gr.caught.filter((c) => c.e.active).length || 1);
    const mult = (1 + S.bonusPer * n) * gr.coef * (1 + (this.n.blastBonus?.() ?? 0));
    const r = this.n.area(S.blast);
    let hits = 0;
    for (const e of this.n.h.enemies()) {
      if (!e.active || Phaser.Math.Distance.Between(gr.px, gr.py, e.x, e.y) >= r + e.def.radius) continue;
      this.n.hit(e, { source: 'basic', coef: L.coef * mult * (e.rank === 'boss' ? B_BOSS : 1), levelMod: L.levelMod, tag: 'basic-snag' });
      hits++;
    }
    this.stat.caught += gr.caught.length;
    if (gr.caught.length === 1) this.stat.singles++;
    this.stat.blasts++;
    this.stat.blastHits += hits;
    if (this.has('fx-nd2b-impact')) {
      this.flash('fx-nd2b-impact', gr.px, gr.py, r * 2.2, 360, 4.95); // 적 · 드래곤 아래 층(챕터 2 폭발 규칙과 같음)
      this.n.h.fx?.elementBurst(this.n.texture, gr.px, gr.py, r * 0.6, this.n.color);
    } else {
      this.n.h.fx?.explode(gr.px, gr.py, r, this.n.color);
      this.n.h.fx?.elementBurst(this.n.texture, gr.px, gr.py, r, this.n.color);
    }
  }

  // ───────── C: 떼로 물어뜯는다 ─────────
  /** 사냥감 고르기. skip = 다른 무리가 무는 적(두 무리는 서로 다른 사냥감, 없으면 같은 적도 됨) */
  private prey(from: { x: number; y: number } | null, skip?: Set<number>): Enemy | undefined {
    if (this.rushing) return this.rushTarget!; // 포식 돌격: 두 무리도 같은 적
    const all = this.alive();
    const free = skip ? all.filter((e) => !skip.has(e.uid)) : all;
    const list = free.length ? free : all;
    if (!list.length) return undefined;
    if (this.n.ch2() && this.n.huntRank) {
      const top = Math.max(...list.map((e) => this.n.huntRank!(e)));
      const best = list.filter((e) => this.n.huntRank!(e) === top);
      return this.first(best);
    }
    if (from) return list.reduce<Enemy | undefined>((b, e) => (!b || Phaser.Math.Distance.Squared(from.x, from.y, e.x, e.y) < Phaser.Math.Distance.Squared(from.x, from.y, b.x, b.y) ? e : b), undefined);
    return this.first(list);
  }

  private wingCount(L: BasicLevel, group: number, groups: number): number {
    const w = Math.min(C_WING_MAX, L.swarm!.wings + L.shots - 1);
    if (groups === 1) return w;
    return group === 0 ? Math.ceil(w / 2) : Math.floor(w / 2);
  }

  private syncSwarms(L: BasicLevel): void {
    const groups = Math.max(1, L.swarm!.groups ?? 1);
    while (this.swarms.length < groups) this.swarms.push({ x: this.me.x, y: this.me.y, prey: null, phase: 'orbit', t: 0, bites: 0, biteT: 0, wings: 0, born: 0, imgs: [], temp: [] });
    this.swarms.forEach((sw, i) => (sw.wings = this.wingCount(L, i, groups)));
  }

  private updateSwarms(delta: number, L: BasicLevel): void {
    const C = L.swarm!;
    this.ensureArt('nd2c');
    this.syncSwarms(L);
    const range = this.n.range();
    if (this.rushLeft > 0) {
      this.rushLeft -= delta;
      if (this.rushLeft > 0 && !this.rushTarget?.active) this.startRush(this.rushLeft); // 대상이 쓰러지면 남은 시간 동안 다음으로 체력이 많은 적
    }
    for (const sw of this.swarms) {
      const taken = new Set(this.swarms.filter((o) => o !== sw && o.prey?.active).map((o) => o.prey!.uid));
      sw.t += delta;
      sw.temp = sw.temp.map((ms) => ms - delta).filter((ms) => ms > 0);
      const prey = sw.prey;
      if (prey && !prey.active) {
        // 사냥감이 쓰러짐: 쓰러진 자리에서 가장 가까운 적으로(물기 수는 이어서)
        const at = { x: prey.x, y: prey.y };
        sw.prey = this.prey(at, taken) ?? null;
        if (sw.prey && sw.phase === 'bite') { sw.phase = 'fly'; this.stat.preyChanges++; }
      }
      const fly = (tx: number, ty: number): boolean => {
        const d = Phaser.Math.Distance.Between(sw.x, sw.y, tx, ty);
        const step = (C_SPEED * delta) / 1000;
        if (d <= step) { sw.x = tx; sw.y = ty; return true; }
        sw.x += ((tx - sw.x) / d) * step;
        sw.y += ((ty - sw.y) / d) * step;
        return false;
      };
      switch (sw.phase) {
        case 'orbit':
        case 'rest': {
          if (sw.phase === 'rest' && sw.t < C_TIME.rest) break;
          const p = this.prey(null, taken);
          if (!p) {
            this.orbitA += delta / 600;
            sw.x = this.me.x + Math.cos(this.orbitA) * 1.2 * M;
            sw.y = this.me.y + Math.sin(this.orbitA) * 1.2 * M;
            sw.phase = 'orbit';
            break;
          }
          sw.prey = p;
          sw.x = this.me.x;
          sw.y = this.me.y;
          sw.phase = 'launch';
          sw.t = 0;
          sw.born = 0;
          this.stat.firstPrey++;
          if ((this.n.huntRank?.(p) ?? 0) > 0) this.stat.firstPreyRanked++;
          this.n.h.onFire?.(Phaser.Math.Angle.Between(this.me.x, this.me.y, p.x, p.y)); // 본체가 날개를 펼쳐 쏘아 보냄
          break;
        }
        case 'launch':
          sw.born += delta;
          if (sw.t >= C_TIME.launch) { sw.phase = 'fly'; sw.t = 0; }
          break;
        case 'fly':
        case 'return': {
          sw.born += delta;
          if (sw.phase === 'return') {
            if (fly(this.me.x, this.me.y)) { sw.phase = 'orbit'; sw.t = 0; }
            break;
          }
          if (!sw.prey) { sw.phase = 'return'; break; }
          if (fly(sw.prey.x, sw.prey.y)) { sw.phase = 'bite'; sw.t = 0; sw.biteT = this.n.interval() / Math.max(1, sw.wings + sw.temp.length); } // 닿는 순간 첫 물기
          break;
        }
        case 'bite': {
          sw.born += delta;
          const p = sw.prey;
          if (!p) { sw.phase = 'return'; break; }
          if (!(this.rushing && p === this.rushTarget) && Phaser.Math.Distance.Between(this.me.x, this.me.y, p.x, p.y) > range + p.def.radius) { sw.phase = 'return'; sw.prey = null; break; } // 사거리 밖으로
          sw.x = p.x;
          sw.y = p.y;
          const wings = sw.wings + sw.temp.length;
          const gap = this.n.interval() / Math.max(1, wings) / (this.rushing && p === this.rushTarget ? 2 : 1); // 날개마다 bite ms, 날개끼리 엇갈림(포식 돌격 중 ×2)
          sw.biteT += delta;
          while (sw.biteT >= gap && sw.bites < C.need && p.active) {
            sw.biteT -= gap;
            sw.bites++;
            this.stat.bites++;
            this.n.hit(p, { source: 'basic', coef: L.coef, levelMod: L.levelMod, tag: 'basic-swarm' });
            if (sw.bites % 2 === 0 && this.has('fx-nd2c-bite')) this.flash('fx-nd2c-bite', p.x + Phaser.Math.Between(-10, 10), p.y + Phaser.Math.Between(-10, 10), 40, 160, 8.5); // 이빨 섬광(두 번에 한 번)
          }
          if (sw.bites >= C.need) { sw.phase = 'slam'; sw.t = 0; this.n.h.onFire?.(Phaser.Math.Angle.Between(this.me.x, this.me.y, sw.x, sw.y)); } // 본체 날개 내리치기
          break;
        }
        case 'slam':
          sw.born += delta;
          if (sw.prey?.active) { sw.x = sw.prey.x; sw.y = sw.prey.y; }
          if (sw.t >= C_TIME.slam) {
            this.burst(sw, L);
            sw.phase = 'rest';
            sw.t = 0;
          }
          break;
      }
      this.drawSwarm(sw);
    }
  }

  private burst(sw: Swarm, L: BasicLevel): void {
    const C = L.swarm!;
    const r = this.n.area(C.blast);
    let hits = 0;
    for (const e of this.n.h.enemies()) {
      if (!e.active || Phaser.Math.Distance.Between(sw.x, sw.y, e.x, e.y) >= r + e.def.radius) continue;
      this.n.hit(e, { source: 'basic', coef: C.blastCoef * (1 + (this.n.blastBonus?.() ?? 0)), levelMod: L.levelMod, tag: 'basic-swarm-burst' });
      hits++;
    }
    this.stat.blasts++;
    this.stat.blastHits += hits;
    this.stat.cycles++;
    this.stat.cycleMs += sw.born + C_TIME.rest;
    const art = this.has('fx-nd2c-burst');
    sw.bites = 0;
    sw.prey = null;
    if (C.nest && sw.wings + sw.temp.length < C_WING_MAX) sw.temp.push(5000); // 진화 둥지: 5초짜리 날개 +1(최대 7)
    if (art) this.flash('fx-nd2c-burst', sw.x, sw.y, r * 2.2, 340, 4.95);
    else this.n.h.fx?.explode(sw.x, sw.y, r, this.n.color);
    this.n.h.fx?.elementBurst(this.n.texture, sw.x, sw.y, r * (art ? 0.6 : 1), this.n.color);
  }

  /** 무리 하나 = 위치 하나 + 그림 여러 장(판정 물체 없음) */
  private drawSwarm(sw: Swarm): void {
    const want = sw.wings + sw.temp.length;
    const s = this.n.h.scene;
    const real = s.textures.exists('proj-nd2c');
    const tex = real ? 'proj-nd2c' : s.textures.exists(this.n.texture) ? this.n.texture : 'fx-dot';
    if (real && sw.imgs[0] && sw.imgs[0].texture.key !== 'proj-nd2c') { sw.imgs.forEach((i) => i.destroy()); sw.imgs = []; } // 그림이 늦게 읽히면 바꿔 낌
    while (sw.imgs.length < want) {
      const im = s.add.image(sw.x, sw.y, tex).setDepth(8.3).setDisplaySize(real ? ND_WING_PX : 18, real ? ND_WING_PX : 18);
      if (!real) im.setTint(this.n.color);
      sw.imgs.push(im);
    }
    while (sw.imgs.length > want) sw.imgs.pop()!.destroy();
    const t = s.time.now / 160;
    sw.imgs.forEach((im, i) => {
      const a = t + (i / Math.max(1, want)) * Math.PI * 2;
      const rr = sw.phase === 'bite' || sw.phase === 'slam' ? 18 : 28;
      // 맴도는 방향(접선)을 보게. 날아갈 때는 무리 전체가 사냥감 쪽
      const face = sw.phase === 'fly' && sw.prey ? Phaser.Math.Angle.Between(sw.x, sw.y, sw.prey.x, sw.prey.y) : a + Math.PI / 2;
      im.setPosition(sw.x + Math.cos(a) * rr, sw.y + Math.sin(a) * rr * 0.7).setRotation(face);
      im.setAlpha(sw.phase === 'slam' ? 1 : 0.92);
    });
  }

  // ───────── A: 깔고 터뜨린다 ─────────
  /** 그림 하나 빌리기(쉬는 것이 있으면 다시 씀). 그림이 없으면 null */
  private take(key: string, depth: number): Phaser.GameObjects.Image | null {
    if (!this.has(key)) return null;
    const list = this.spare.get(key);
    const im = list?.pop() ?? this.n.h.scene.add.image(0, 0, key);
    this.n.h.scene.tweens.killTweensOf(im);
    return im.setVisible(true).setActive(true).setAlpha(1).setScale(1).setRotation(0).setDepth(depth);
  }

  private give(im: Phaser.GameObjects.Image | null): void {
    if (!im) return;
    this.n.h.scene.tweens.killTweensOf(im);
    const list = this.spare.get(im.texture.key) ?? [];
    if (list.length >= ND_LAVA_CAP.spare) { im.destroy(); return; }
    im.setVisible(false).setActive(false);
    list.push(im);
    this.spare.set(im.texture.key, list);
  }

  /** 잠깐 보였다 사라지는 그림(다 쓰면 쉬는 묶음으로) */
  private pop(key: string, x: number, y: number, size: number, ms: number, depth: number, rot = 0): void {
    const im = this.take(key, depth);
    if (!im) return;
    im.setPosition(x, y).setDisplaySize(size, size).setRotation(rot);
    this.n.h.scene.tweens.add({ targets: im, alpha: 0, scaleX: im.scaleX * 1.15, scaleY: im.scaleY * 1.15, duration: ms, ease: 'Quad.Out', onComplete: () => this.give(im) });
  }

  /** 던질 곳: 챕터 1 가장 가까운 적, 챕터 2 앞에서 5마리 중 둘레 2m 안 적이 가장 많은 적(기획 v1.0 3-4절) */
  private lavaTarget(): Enemy | undefined {
    const list = this.alive();
    if (!list.length) return undefined;
    if (!this.n.ch2()) return this.first(list);
    const front = [...list].sort((a, b) => b.y - a.y).slice(0, 5);
    const all = this.n.h.enemies().filter((e) => e.active);
    const near = (e: Enemy) => all.filter((o) => Phaser.Math.Distance.Between(e.x, e.y, o.x, o.y) < 2 * M).length;
    return front.reduce((b, e) => (near(e) > near(b) ? e : b));
  }

  /** 덩어리 던지기(L.shots개, 두 번째부터 1m씩 옆). 적이 없으면 false */
  fireLava(L: BasicLevel): boolean {
    const t = this.lavaTarget();
    if (!t) return false;
    this.ensureArt('nd2a');
    for (let k = 0; k < L.shots; k++) {
      const off = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * M;
      this.lumps.push({ img: null, t: -A_TIME.start, fx: this.me.x, fy: this.me.y, tx: t.x + off, ty: t.y + (this.n.ch2() ? -Math.abs(off) * 0.3 : 0), L });
      this.stat.lumps = (this.stat.lumps ?? 0) + 1;
    }
    this.n.h.onFire?.(Phaser.Math.Angle.Between(this.me.x, this.me.y, t.x, t.y));
    return true;
  }

  private updateLava(delta: number): void {
    const sc = this.n.h.scene;
    // 1) 날아가는 덩어리(포물선 0.45초)
    for (const l of this.lumps) {
      l.t += delta;
      if (l.t < 0) continue;
      if (!l.img) {
        l.img = this.take('proj-nd2a', 8.3);
        l.img?.setDisplaySize(34, 34);
      }
      const f = Math.min(1, l.t / A_TIME.fly);
      const x = l.fx + (l.tx - l.fx) * f;
      const y = l.fy + (l.ty - l.fy) * f - Math.sin(f * Math.PI) * 60; // 위로 솟았다 떨어짐
      l.img?.setPosition(x, y).setRotation(f * 6).setDisplaySize(34 + Math.sin(f * Math.PI) * 14, 34 + Math.sin(f * Math.PI) * 14);
    }
    const landed = this.lumps.filter((l) => l.t >= A_TIME.fly);
    this.lumps = this.lumps.filter((l) => l.t < A_TIME.fly);
    for (const l of landed) {
      this.give(l.img);
      this.land(l.tx, l.ty, l.fx, l.fy, l.L);
    }
    // 2) 웅덩이 지속 피해 · 사라짐
    const expired: Pool[] = [];
    for (const p of this.pools) {
      p.left -= delta;
      p.acc += delta;
      if (p.left <= 0 && !p.erupting) { expired.push(p); continue; }
      while (p.acc >= A_TIME.tick) {
        p.acc -= A_TIME.tick;
        const tick = this.lastL?.lava?.tick ?? 0;
        for (const e of this.inPool(p)) this.n.hit(e, { source: 'basic', coef: tick, levelMod: this.lastL?.levelMod ?? 1, tag: p.path ? 'basic-path' : 'basic-pool' });
      }
    }
    for (const p of expired) { this.stat.expired = (this.stat.expired ?? 0) + 1; this.dropPool(p, true); }
    // 3) 분화(0.12초 간격, 오래된 것부터)
    this.eruptClock += delta;
    while (this.eruptQ.length && this.eruptQ[0].at <= this.eruptClock) {
      const q = this.eruptQ.shift()!;
      this.erupt(q.p, q.L);
    }
    void sc;
  }

  private lastL: BasicLevel | null = null;

  /** 떨어진 자리: 폭발 + 웅덩이(+ 고유 ① 길 조각). 웅덩이 수가 need에 닿으면 분화 차례 잡기 */
  private land(x: number, y: number, fx: number, fy: number, L: BasicLevel): void {
    const A = L.lava!;
    this.lastL = L;
    const r = this.n.area(A.blast);
    for (const e of this.n.h.enemies()) {
      if (e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) < r + e.def.radius) this.n.hit(e, { source: 'basic', coef: L.coef, levelMod: L.levelMod, tag: 'basic-lump' });
    }
    this.n.h.fx?.elementBurst(this.n.texture, x, y, r * 0.8, this.n.color); // 떨어짐: 용암 튐(분화 기둥 그림은 분화 때만)
    this.addPool({ x, y, r: this.n.area(A.pool / 2), path: false, rot: 0, len: 0 }, A.life);
    if (A.path) {
      // 고유 ① 용암길: 굴러간 길(떨어진 자리에서 던진 방향으로 2m, 폭 1.2m)도 용암 — 웅덩이 수에는 안 셈
      const a = Phaser.Math.Angle.Between(fx, fy, x, y);
      this.addPool({ x, y, r: 0.6 * M, path: true, rot: a, len: 2 * M }, A.life);
    }
    const live = this.pools.filter((p) => !p.path && !p.erupting);
    if (live.length >= A.need) {
      // 이번 차례: 오래된 웅덩이부터 + 그 사이 깔린 길 조각도 함께
      const set = this.pools.filter((p) => !p.erupting);
      set.forEach((p, i) => { p.erupting = true; this.eruptQ.push({ at: this.eruptClock + i * A.gap, p, L }); });
    }
  }

  private addPool(o: { x: number; y: number; r: number; path: boolean; rot: number; len: number }, life: number): void {
    // 상한: 웅덩이 · 길 조각 따로. 넘으면 가장 오래된(분화 차례가 아닌) 것부터 굳어 사라짐
    const same = this.pools.filter((p) => p.path === o.path && !p.erupting);
    const cap = o.path ? ND_LAVA_CAP.paths : ND_LAVA_CAP.pools;
    if (same.length >= cap) this.dropPool(same[0], true);
    let img: Phaser.GameObjects.Image | null;
    if (o.path) {
      img = this.take('fx-nd2a-path', 2.605); // 웅덩이 아래에 깔려 웅덩이를 가리지 않게
      img?.setPosition(o.x + (Math.cos(o.rot) * o.len) / 2, o.y + (Math.sin(o.rot) * o.len) / 2).setRotation(o.rot).setDisplaySize(o.len, o.r * 2);
    } else {
      img = this.take('fx-nd2a-pool', 2.61) ?? this.take('fx-fire-ground', 2.61);
      img?.setPosition(o.x, o.y).setDisplaySize(o.r * 2.3, o.r * 2.3 * 0.8) // 그림 가장자리 바위까지 맞는 범위보다 조금 크게.setRotation(Math.random() * 6.28);
    }
    if (img) { const sx = img.scaleX, sy = img.scaleY; img.setScale(sx * 0.3, sy * 0.3).setAlpha(0.95); this.n.h.scene.tweens.add({ targets: img, scaleX: sx, scaleY: sy, duration: 160, ease: 'Back.Out' }); }
    this.pools.push({ ...o, left: life, acc: 0, img, erupting: false });
    if (!o.path) this.stat.pools = (this.stat.pools ?? 0) + 1;
    this.stat.poolPeak = Math.max(this.stat.poolPeak ?? 0, this.pools.filter((p) => !p.path).length);
  }

  private inPool(p: Pool): Enemy[] {
    const out: Enemy[] = [];
    for (const e of this.n.h.enemies()) {
      if (!e.active) continue;
      if (!p.path) { if (Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y) < p.r + e.def.radius) out.push(e); continue; }
      // 길 조각: 선분까지 거리
      const dx = e.x - p.x, dy = e.y - p.y;
      const along = dx * Math.cos(p.rot) + dy * Math.sin(p.rot);
      const side = Math.abs(-dx * Math.sin(p.rot) + dy * Math.cos(p.rot));
      if (along > -e.def.radius && along < p.len + e.def.radius && side < p.r + e.def.radius) out.push(e);
    }
    return out;
  }

  /** 웅덩이 없애기. cool = 굳은 자국 0.5초 */
  private dropPool(p: Pool, cool: boolean): void {
    this.pools = this.pools.filter((o) => o !== p);
    this.eruptQ = this.eruptQ.filter((q) => q.p !== p);
    if (p.img) {
      const im = p.img;
      p.img = null;
      this.n.h.scene.tweens.add({ targets: im, alpha: 0, duration: 260, onComplete: () => this.give(im) });
    }
    if (cool && !p.path) this.pop('fx-nd2a-scorch', p.x, p.y, p.r * 2, A_TIME.scorch, 2.6);
  }

  /** 분화 한 곳: 용암 기둥 반경 erupt.radius 피해 erupt.coef(고유 특성 · 폭발 카드 반영), Lv.7 파편 */
  private erupt(p: Pool, L: BasicLevel): void {
    const A = L.lava!;
    const r = this.n.area(A.erupt.radius) * (p.path ? 0.7 : 1);
    const coef = A.erupt.coef * (1 + (this.n.blastBonus?.() ?? 0));
    const cx = p.path ? p.x + (Math.cos(p.rot) * p.len) / 2 : p.x;
    const cy = p.path ? p.y + (Math.sin(p.rot) * p.len) / 2 : p.y;
    let hits = 0;
    const hit: Enemy[] = [];
    for (const e of this.n.h.enemies()) {
      if (!e.active || Phaser.Math.Distance.Between(cx, cy, e.x, e.y) >= r + e.def.radius) continue;
      this.n.hit(e, { source: 'basic', coef, levelMod: L.levelMod, tag: 'basic-erupt' });
      hit.push(e);
      hits++;
    }
    if (!p.path) { this.stat.erupts = (this.stat.erupts ?? 0) + 1; this.stat.eruptHits = (this.stat.eruptHits ?? 0) + hits; }
    if (this.has('fx-nd2a-erupt')) this.pop('fx-nd2a-erupt', cx, cy - r * 0.6, r * 2.4, 420, 8.4);
    else this.n.h.fx?.explode(cx, cy, r, this.n.color);
    this.n.h.fx?.elementBurst(this.n.texture, cx, cy, r * 0.5, this.n.color);
    if (A.shards && !p.path) {
      // 진화: 분화마다 옆 적에게 용암 파편(맞은 적 말고 가까운 적부터)
      const others = this.n.h.enemies().filter((e) => e.active && !hit.includes(e)).sort((a, b) => Phaser.Math.Distance.Squared(cx, cy, a.x, a.y) - Phaser.Math.Distance.Squared(cx, cy, b.x, b.y)).slice(0, A.shards.count);
      for (const e of others) {
        this.n.hit(e, { source: 'basic', coef: A.shards.coef, levelMod: L.levelMod, tag: 'basic-shard' });
        this.pop('fx-nd2a-shard', e.x, e.y, 30, 220, 8.5, Phaser.Math.Angle.Between(cx, cy, e.x, e.y));
      }
    }
    this.dropPool(p, true);
  }

  update(delta: number, L: BasicLevel): void {
    if (L.lava || this.pools.length || this.lumps.length) this.updateLava(delta);
    if (L.snag || this.snags.length) this.updateSnags(delta, L);
    if (L.swarm) this.updateSwarms(delta, L);
  }

  destroy(): void {
    this.snags.forEach((s) => (s.g.destroy(), s.links.forEach((l) => (l.chain.destroy(), l.hook.destroy()))));
    this.snags = [];
    this.swarms.forEach((sw) => sw.imgs.forEach((i) => i.destroy()));
    this.swarms = [];
    this.lumps.forEach((l) => l.img?.destroy());
    this.pools.forEach((p) => p.img?.destroy());
    this.lumps = [];
    this.pools = [];
    this.eruptQ = [];
    this.spare.forEach((list) => list.forEach((i) => i.destroy()));
    this.spare.clear();
    const tx = this.n.h.scene.textures;
    for (const k of this.loaded) if (tx.exists(k)) tx.remove(k); // 이 판에만 읽은 그림 내리기
    this.loaded = [];
  }
}
