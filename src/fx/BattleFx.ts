import Phaser from 'phaser';
import { DEBRIS_FALLBACK, DEBRIS_KEYS, HIT_FEEL } from './hitFeel';
import { CH2_DEBRIS } from '../dev/ch2NewArt';
import { ensureCh2Art } from '../ui/lazyArt';

// 전투 연출(8단계 v2.0 7장 "레드 드래곤 전투 연출"). 보이기만 하는 층 — 판정·좌표·피해는 건드리지 않는다.
// 시간 값은 기획서 7.2·7.4 표의 초기 제안 값, 개수 상한은 13.1 Standard(장식 파티클 160 · 충격 링 12).
// 그리기 순서(깊이): 장식 꼬리·폭발 채움은 위험 예고(깊이 4) 아래(3.9), 적중 불꽃은 적(6) 바로 위(6.5).

export const FX = {
  muzzleMs: 80, // 발사점 섬광 60~90
  recoilMs: 100, // 드래곤 반동 80~120(그림 층만)
  hitMs: 150, // 일반 적중 120~180
  hitSparks: 5, // 4~8
  critSparks: 8,
  explodeMs: 280, // Lv.7 폭발 220~320
  explodeSparks: 10, // 8~12
  dieMs: 190, // 일반 적 처치 150~220
  dieSparks: 5, // 4~6
  bossDieMs: 900, // 보스 처치 700~1000
  playerHitMs: 110, // 드래곤 피격 80~120
  shakeMs: 130, // 큰 피해 흔들림 100~160
  shakeGapMs: 300, // 연속 흔들림 최소 간격
  levelRingMs: 420, // 레벨업 링 350~500
  emberEveryMs: 260, // 화상 불씨(동시 2~4)
  maxParts: 160,
  maxRings: 12,
  maxTrails: 24,
} as const;

/**
 * 보스 처치 폭죽(2026-11-27 제작자 결정, 1.0.4): 금색 고리·노란 원 대신 작은 폭죽 몇 개.
 * 보스 둘레 count곳에서 gapMs 간격으로 하나씩 터지고, 불꽃이 원형으로 퍼졌다가 아래로 살짝 떨어지며 사라진다.
 * 마지막 폭죽까지 totalMs 안에 끝남(클리어 슬로모션과 상관없이 실제 시간 기준). 불꽃은 풀에서 다시 씀(최대 maxSparks).
 */
export const FIREWORK = {
  count: 4,
  gapMs: 150,
  sparkMs: 440, // (count−1)×gap + sparkMs = 890ms ≤ 0.9초
  sparks: 12,
  fall: 22, // 끝날 때 아래로 떨어지는 거리(px)
  maxSparks: 60,
  colors: [0xffc94d, 0xffffff, 0xff8a2a] as const, // 금·흰·주황(폭죽마다 한 색)
} as const;

interface FwSpark {
  img: Phaser.GameObjects.Image;
  x0: number;
  y0: number;
  dx: number;
  dy: number;
  size: number;
  start: number;
}

const FIRE = [0xffe08a, 0xffb347, 0xff7a1a];

/** 드래곤별 적중 불꽃 색(기획 8장 속성 팔레트). 첫 색이 충격 링 */
export const PALETTE: Record<string, readonly number[]> = {
  red: FIRE,
  blue: [0xc9f0ff, 0x8fd3ff, 0x4fc3f7],
  yellow: [0xfff59d, 0xffe066, 0xffc107],
  green: [0xc5e1a5, 0x8bc34a, 0x7cb342],
  white: [0xffffff, 0xfff3c4, 0xffe082],
  black: [0xd1b3ff, 0x9e7bc8, 0x7e57c2],
  stone: [0xe0c9a6, 0xb08d57, 0x8d6e63],
  wind: [0xd7fff4, 0xb2fff0, 0x63d9cd],
  water: [0xb3e5fc, 0x4fc3f7, 0x26c6da],
  arcane: [0xf3d1ff, 0xcf8eff, 0xb693ff],
  // 신규 9종(2026-11-22): 맞힌 자리 불꽃 색
  sand: [0xf1e0c0, 0xd8b27a, 0xc8643c],
  steel: [0xffffff, 0xc9d0d6, 0xff8a2a],
  bloom: [0xf8bbd0, 0xf48fb1, 0x9ccc65],
  howl: [0xdde6ff, 0x8fa8ff, 0x2f4fd6],
  crimson: [0xffcdd2, 0xff5c7a, 0x8e1b3a],
  mirror: [0xffffff, 0x9be7ff, 0xff8de8],
  chrono: [0xf3e5c8, 0xe0a14a, 0x9c5b2e],
  void: [0xbfe9ff, 0x7c4dff, 0x3a3d45],
  aurora: [0x7cf2c4, 0x7ab8ff, 0xff8de8],
  // 12/23: 빠져 있던 5종 — 레드 색으로 나오고, 챕터 2 '연쇄 폭발'에서 판이 멈췄음
  gears: [0xe0f2f1, 0x80cbc4, 0x26a69a],
  silva: [0xdcedc8, 0x9ccc65, 0x558b2f],
  forge: [0xffe0b2, 0xff8a50, 0xd84315],
  crystal: [0xffffff, 0x80deea, 0xffd54f],
  bahamut: [0xffecb3, 0xffb300, 0x7e57c2],
};
/** 1.0.8: 기본공격 탄 그림 → 속성 폭발 그림(public/art/fx). 없는 속성은 빛 + 입자 */
export const ELEMENT_ART: Record<string, string> = {
  'bolt-fire': 'fx-fire-ground', fireball: 'fx-fire-ground', 'bolt-ice': 'fx-ice-crystal', 'bolt-poison': 'fx-poison-cloud', 'bolt-light': 'fx-light-shield',
  'bolt-dark': 'fx-shadow-orb', 'bolt-rock': 'fx-rock-wave', 'bolt-sand': 'fx-rock-wave', 'bolt-hammer': 'fx-rock-wave', 'bolt-wind': 'fx-cyclone', 'bolt-arcane': 'fx-arcane-orb',
  'bolt-water': 'fx-wave', 'bolt-breath': 'fx-fire-ground',
};
const DEPTH_UNDER = 3.9; // 위험 예고(4)보다 아래
const DEPTH_OVER = 6.5; // 적(6) 바로 위, 드래곤(10)·적 탄 아래

/** 다시 쓰는 장식 입자 하나 */
interface LivePart {
  img: Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
  /** 0 빛 점 · 1 파편 · 2 고리(s0 = 처음 반지름, dx = 늘어날 반지름) · 3 그림 한 장 pop(x0/y0 = 처음 배율, s0 = 처음 투명도) · 4 처치 잔상 */
  kind: 0 | 1 | 2 | 3 | 4 | 5;
  /** kind 5: [처음 배율 x, 늘 배율 x, 처음 배율 y, 늘 배율 y, 투명도 변화] */
  g?: number[];
  t: number;
  ms: number;
  x0: number;
  y0: number;
  dx: number;
  dy: number;
  s0: number;
  a0: number;
  da: number;
}

export class BattleFx {
  /**
   * 연출 품질(2026-11-26 최적화): 1 = 보통, 0.4 = 가벼움. 전투 중 실제 프레임이 계속 낮으면 GameScene이 낮춘다.
   * 입자·고리·꼬리 개수 상한에만 곱한다 — 판정·피해와 무관.
   */
  static quality = 1;
  private parts = 0;
  private rings = 0;
  private trails = 0;
  private lastShake = -1e9;
  /** 보스 처치 폭죽 불꽃 풀(쉬는 것) · 날고 있는 것 */
  private fwPool: Phaser.GameObjects.Image[] = [];
  private fwLive: FwSpark[] = [];

  constructor(private scene: Phaser.Scene) {
    BattleFx.textures(scene);
  }

  /** 부드러운 빛 점(입자) 텍스처 한 번만 */
  static textures(scene: Phaser.Scene): void {
    if (scene.textures.exists('fx-dot')) return;
    const g = scene.add.graphics();
    for (let r = 16; r > 0; r -= 2) g.fillStyle(0xffffff, 0.08 + (1 - r / 16) * 0.5).fillCircle(16, 16, r);
    g.generateTexture('fx-dot', 32, 32);
    g.destroy();
  }

  private part(x: number, y: number, color: number, size: number, depth: number, ms: number, dx = 0, dy = 0): void {
    if (this.parts >= FX.maxParts * BattleFx.quality) return; // 넘치면 장식만 생략(판정과 무관)
    this.parts++;
    // 2026-12-24 ch2-perf2: 입자마다 트윈을 만들던 것(챕터 2 전투 중 초당 150개 넘게) → 그림을 다시 쓰고 한 프레임에 한 번 같이 움직임.
    // 움직임은 예전 트윈과 같음(Quad.Out · 같은 시간 · 트윈 일시정지 · 느리게 연출 그대로 따름)
    const p = this.takeImg(this.dotPool, 'fx-dot').setTint(color).setDepth(depth).setBlendMode(Phaser.BlendModes.ADD).setPosition(x, y).setRotation(0).setAlpha(1);
    p.setDisplaySize(size, size);
    this.addLive({ img: p, kind: 0, t: 0, ms, x0: x, y0: y, dx, dy, s0: p.scaleX, a0: 0, da: 0 });
  }

  /**
   * ch2-perf2: 그림 한 장이 Quad.Out으로 움직이며(위치 · 배율 · 투명도 · 회전) 사라짐 — 장식마다 트윈을 만들던 곳이 대신 부른다.
   * 장식 상한(maxParts)과 따로 센다(예전 트윈도 상한 없이 만들었음).
   */
  drift(key: string, x: number, y: number, o: { depth: number; tint?: number; alpha: number; w0: number; w1: number; tx: number; ty: number; a1?: number; rot1?: number; ms: number }): void {
    const im = this.takeImg(this.driftPool, key).setPosition(x, y).setDepth(o.depth).setRotation(0).setAlpha(o.alpha).setBlendMode(Phaser.BlendModes.NORMAL);
    if (o.tint !== undefined) im.setTint(o.tint);
    else im.clearTint();
    im.setDisplaySize(o.w0, o.w0);
    const fw = im.frame.realWidth || im.width, fh = im.frame.realHeight || im.height;
    this.addLive({ img: im, kind: 5, t: 0, ms: o.ms, x0: x, y0: y, dx: o.tx - x, dy: o.ty - y, s0: o.alpha, a0: 0, da: o.rot1 ?? 0, g: [o.w0 / fw, (o.w1 - o.w0) / fw, o.w0 / fh, (o.w1 - o.w0) / fh, (o.a1 ?? 0) - o.alpha] });
  }

  /** 다시 쓰는 장식 그림: 쉬던 것을 꺼내 맨 위로(새로 만든 것과 같은 그리기 순서), 없으면 새로 */
  private dotPool: Phaser.GameObjects.Image[] = [];
  private debrisPool: Phaser.GameObjects.Image[] = [];
  private popPool: Phaser.GameObjects.Image[] = [];
  private ghostPool: Phaser.GameObjects.Image[] = [];
  private ringPool: Phaser.GameObjects.Arc[] = [];
  private driftPool: Phaser.GameObjects.Image[] = [];
  private live: LivePart[] = [];
  private liveOn = false;
  private takeImg(pool: Phaser.GameObjects.Image[], key: string): Phaser.GameObjects.Image {
    let im = pool.pop();
    while (im && !im.active) im = pool.pop(); // 장면이 다시 시작되며 지워진 것은 버림
    if (!im) return this.scene.add.image(0, 0, key);
    if (im.texture.key !== key) im.setTexture(key);
    this.scene.children.bringToTop(im);
    return im.setVisible(true);
  }
  private addLive(l: LivePart): void {
    this.live.push(l);
    if (this.liveOn) return;
    this.liveOn = true;
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.updateLive, this);
    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.stopLive, this);
  }
  private stopLive(): void {
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.updateLive, this);
    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.stopLive, this);
    this.liveOn = false;
  }
  /** 장식 입자 한꺼번에 갱신: 트윈과 같은 시계(트윈 관리자의 일시정지 · 속도)를 따른다 */
  private updateLive(_time: number, delta: number): void {
    const tm = this.scene.tweens as unknown as { paused?: boolean; timeScale: number };
    if (tm.paused) return;
    const dt = delta * tm.timeScale;
    let w = 0;
    const L = this.live;
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      const im = l.img;
      if (!im.active) {
        if (l.kind === 2) this.rings--;
        else if (l.kind !== 5) this.parts--;
        continue;
      }
      l.t += dt;
      const k = Math.min(1, l.t / l.ms);
      if (l.kind === 0) {
        const e = k * (2 - k); // Quad.Out
        im.setPosition(l.x0 + l.dx * e, l.y0 + l.dy * e).setScale(l.s0 * (1 - e)).setAlpha(1 - e);
      } else if (l.kind === 2) {
        const e = k * (2 - k);
        (im as Phaser.GameObjects.Arc).setRadius(l.s0 + l.dx * e).setAlpha(1 - e);
      } else if (l.kind === 3) {
        const q = 1 - k;
        const e = 1 - q * q * q; // Cubic.Out
        const a = l.t <= l.ms * 0.45 ? 1 : Math.max(0, 1 - (l.t - l.ms * 0.45) / (l.ms * 0.55));
        im.setScale(l.x0 + l.dx * e, l.y0 + l.dy * e).setRotation(l.a0 + l.da * e).setAlpha(l.s0 * a);
      } else if (l.kind === 5) {
        const e = k * (2 - k);
        const g = l.g as number[];
        im.setPosition(l.x0 + l.dx * e, l.y0 + l.dy * e).setScale(g[0] + g[1] * e, g[2] + g[3] * e).setAlpha(l.s0 + g[4] * e).setRotation(l.da * e);
      } else if (l.kind === 4) {
        const e = k * k; // Quad.In
        im.setScale(l.x0 * (1 - 0.8 * e), l.y0 * (1 - 0.8 * e)).setAlpha(l.s0 * (1 - e));
      } else {
        // 파편: x Quad.Out · y와 회전 Quad.In · 220ms 뒤 160ms 동안 투명해짐(직선)
        const eo = k * (2 - k);
        const ei = k * k;
        im.setPosition(l.x0 + l.dx * eo, l.y0 + l.dy * ei).setRotation(l.a0 + l.da * ei).setAlpha(l.t <= 220 ? 1 : Math.max(0, 1 - (l.t - 220) / 160));
      }
      if (k >= 1) {
        im.setVisible(false);
        if (l.kind === 2) {
          this.rings--;
          if (this.ringPool.length < FX.maxRings) this.ringPool.push(im as Phaser.GameObjects.Arc);
          else im.destroy();
          continue;
        }
        if (l.kind === 5) {
          if (this.driftPool.length < FX.maxParts) this.driftPool.push(im as Phaser.GameObjects.Image);
          else im.destroy();
          continue;
        }
        this.parts--;
        const pool = l.kind === 0 ? this.dotPool : l.kind === 1 ? this.debrisPool : l.kind === 3 ? this.popPool : this.ghostPool;
        if (pool.length < FX.maxParts) pool.push(im as Phaser.GameObjects.Image);
        else im.destroy();
        continue;
      }
      L[w++] = l;
    }
    L.length = w;
    if (!w) this.stopLive();
  }

  private ring(x: number, y: number, r0: number, r1: number, color: number, width: number, ms: number, depth = DEPTH_OVER, alpha = 0.9): void {
    if (this.rings >= FX.maxRings * BattleFx.quality) return;
    this.rings++;
    // ch2-perf2: 고리도 다시 쓰기 + 한 번에 갱신(반지름 · 투명도 Quad.Out 같음)
    let c = this.ringPool.pop();
    while (c && !c.active) c = this.ringPool.pop();
    if (c) {
      this.scene.children.bringToTop(c);
      c.setPosition(x, y).setRadius(r0).setAlpha(1).setVisible(true);
    } else c = this.scene.add.circle(x, y, r0);
    c.setStrokeStyle(width, color, alpha).setDepth(depth);
    this.addLive({ img: c, kind: 2, t: 0, ms, x0: x, y0: y, dx: r1 - r0, dy: 0, s0: r0, a0: 0, da: 0 });
  }

  private sparks(x: number, y: number, n: number, dist: number, ms: number, colors: readonly number[] = FIRE, size = 14, depth = DEPTH_OVER): void {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const d = dist * (0.6 + Math.random() * 0.5);
      this.part(x, y, colors[i % colors.length], size * (0.7 + Math.random() * 0.5), depth, ms * (0.8 + Math.random() * 0.4), Math.cos(a) * d, Math.sin(a) * d);
    }
  }

  /** 맵 테마 공격이 터질 때 튀는 입자(적 공격 연출, 2026-11-25) */
  burst(x: number, y: number, colors: readonly number[], n: number, dist: number, size = 16): void {
    this.sparks(x, y, n, dist, 420, colors, size, DEPTH_OVER);
  }

  /** 공격 발생: 입(발사점) 섬광 — 드래곤 앞쪽 */
  muzzle(x: number, y: number, angle: number, reach = 34, colors: readonly number[] = FIRE): void {
    const mx = x + Math.cos(angle) * reach;
    const my = y + Math.sin(angle) * reach;
    this.part(mx, my, colors[0], 34, 10.5, FX.muzzleMs);
    this.part(mx, my, colors[colors.length - 1], 22, 10.5, FX.muzzleMs, Math.cos(angle) * 10, Math.sin(angle) * 10);
  }

  /**
   * 화염탄 꼬리: 투사체를 따라가는 짧은 불꽃(4~8조각). 반환값 stop()은 탄이 사라질 때 부른다.
   * 동시 꼬리 수가 상한을 넘으면 꼬리 없이(탄 자체는 그대로).
   */
  trail(img: Phaser.GameObjects.Image, colors: readonly number[] = FIRE): () => void {
    if (this.trails >= FX.maxTrails * BattleFx.quality) return () => {};
    this.trails++;
    const em = this.scene.add.particles(0, 0, 'fx-dot', {
      follow: img, lifespan: 150, frequency: 26, quantity: 1, maxAliveParticles: 6,
      scale: { start: 0.55, end: 0 }, alpha: { start: 0.75, end: 0 }, tint: [...colors], blendMode: 'ADD',
    }).setDepth(DEPTH_UNDER);
    let done = false;
    return () => {
      if (done) return;
      done = true;
      this.trails--;
      em.stop();
      this.scene.time.delayedCall(170, () => em.destroy());
    };
  }

  /** 일반 적중: 작은 충격 링 + 불꽃 파편(치명타는 파편·빛 조금 더) */
  hit(x: number, y: number, crit: boolean, colors: readonly number[] = FIRE): void {
    this.ring(x, y, 6, crit ? 26 : 20, colors[0], crit ? 4 : 3, FX.hitMs);
    this.sparks(x, y, crit ? FX.critSparks : FX.hitSparks, crit ? 34 : 26, FX.hitMs, colors, 12);
    if (crit) this.part(x, y, 0xffffff, 40, DEPTH_OVER, 80);
  }

  /**
   * 1.0.8 도형 대체 공통: 그림 한 장이 from → to 크기로 커지며 사라짐(그림이 없으면 false — 부른 쪽이 입자만 남김).
   * 상한(maxParts)을 같이 써서 몹이 많을 때 장식이 넘치지 않게.
   */
  pop(key: string, x: number, y: number, from: number, to: number, ms: number, o: { depth?: number; tint?: number; add?: boolean; rot?: number; alpha?: number; spin?: number } = {}): boolean {
    if (!ensureCh2Art(this.scene, key) || this.parts >= FX.maxParts * BattleFx.quality) return false; // 챕터 2에서 빼 둔 그림이면 그때 읽음(2팀 로딩 줄이기)
    this.parts++;
    // ch2-perf2: 트윈 2개 → 다시 쓰는 그림 + 한 번에 갱신(크기 · 회전 Cubic.Out, 45% 뒤 투명해짐 — 같음)
    const a0 = o.alpha ?? 0.95;
    const im = this.takeImg(this.popPool, key).setPosition(x, y).setDepth(o.depth ?? DEPTH_OVER).setRotation(o.rot ?? Math.random() * Math.PI * 2).setAlpha(a0);
    if (o.tint !== undefined) im.setTint(o.tint);
    else im.clearTint();
    im.setBlendMode(o.add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    im.setDisplaySize(from, from);
    const fw = im.frame.realWidth || im.width, fh = im.frame.realHeight || im.height;
    this.addLive({ img: im, kind: 3, t: 0, ms, x0: from / fw, y0: from / fh, dx: (to - from) / fw, dy: (to - from) / fh, s0: a0, a0: im.rotation, da: o.spin ?? 0 });
    return true;
  }

  /** 속성 폭발: 속성 그림(ELEMENT_ART) + 같은 색 입자. 그림이 없는 속성은 부드러운 빛 + 입자(단색 원 없음) */
  elementBurst(dragonTex: string, x: number, y: number, r: number, color: number): void {
    const key = ELEMENT_ART[dragonTex];
    if (!key || !this.pop(key, x, y, r * 0.7, r * 2.2, 320, { depth: 8, spin: 0.6 })) this.part(x, y, color, r * 1.6, 8, 220);
  }

  /** 폭발(Lv.7·최종 고유 공격): 실제 판정 반지름 r까지만 — 크게 부풀리지 않는다 */
  explode(x: number, y: number, r: number, color: number, core = 0xfff3c4): void {
    this.part(x, y, core, r * 0.9, DEPTH_UNDER, 120);
    this.ring(x, y, r * 0.3, r, color, 6, FX.explodeMs, DEPTH_UNDER);
    this.sparks(x, y, FX.explodeSparks, r * 0.9, FX.explodeMs, [color, ...FIRE], 18, DEPTH_UNDER);
  }

  /** 화상 중인 적 주위 작은 불씨(위로 떠오름) */
  ember(x: number, y: number, radius: number): void {
    const ox = (Math.random() - 0.5) * radius * 1.4;
    this.part(x + ox, y - radius * 0.3, FIRE[1 + Math.floor(Math.random() * 2)], 10, DEPTH_OVER, 420, (Math.random() - 0.5) * 8, -26);
  }

  /** 일반 적 처치: 같은 그림이 줄어들며 사라짐 + 잔광 파편 */
  /** 챕터 2 디펜스가 켬: 묶음 처치 때 고리 그림 */
  static massRing = false;
  /** 타격감 P0: 같은 프레임 처치 수(묶음 연출) */
  private dieFrame = -1;
  private dieCount = 0;
  private dieSum = { x: 0, y: 0 };

  /** 처치 연출. 같은 프레임 massKill마리째에 한 번 큰 연출을 내면 'mass'(부른 쪽이 대량 처치 소리) */
  die(e: Phaser.GameObjects.Image, color = 0xffd8a8, colors?: readonly number[]): 'mass' | void {
    const frame = this.scene.game.loop.frame;
    if (frame !== this.dieFrame) {
      this.dieFrame = frame;
      this.dieCount = 0;
      this.dieSum.x = 0;
      this.dieSum.y = 0;
    }
    this.dieCount++;
    this.dieSum.x += e.x;
    this.dieSum.y += e.y;
    let out: 'mass' | void = undefined;
    if (this.dieCount <= HIT_FEEL.debrisPerFrame) this.debris(e.x, e.y, colors ?? [color]);
    else if (this.dieCount === HIT_FEEL.massKill) {
      // 동시 처치: 따로따로 대신 처치 자리들의 가운데에서 한 번 크게
      const cx = this.dieSum.x / this.dieCount;
      const cy = this.dieSum.y / this.dieCount;
      this.debris(cx, cy, colors ?? [color], 2.2);
      // 고리 그림은 챕터 2만(12/23 제작자: 챕터 1에서 도넛 모양 도형처럼 보임)
      if (BattleFx.massRing) this.pop('fx-breath-nova', cx, cy, 30, 150, 360, { tint: (colors ?? [color])[0], add: true, depth: DEPTH_OVER });
      out = 'mass';
    }
    if (this.dieCount > HIT_FEEL.debrisPerFrame) {
      // 묶음 구간: 흰 잔상만(장식 상한 보호)
      this.dieGhost(e);
      return out;
    }
    this.dieGhost(e);
    this.sparks(e.x, e.y, FX.dieSparks, 30, FX.dieMs + 40, [color, 0xffffff], 12);
    return out;
  }

  /** 속성색 파편 그림(조각이 튀었다가 떨어지며 사라짐). 그림이 없으면 건너뜀 */
  private debris(x: number, y: number, colors: readonly number[], k = 1): void {
    const tex = this.scene.textures;
    // 챕터 2 판에서만 읽는 새 파편 그림(ch2-debris-*)이 있으면 그것, 없으면 기존 그림
    const ch2 = CH2_DEBRIS.filter((t) => tex.exists(t));
    const keys = ch2.length ? ch2 : DEBRIS_KEYS.filter((t) => tex.exists(t));
    const pool = keys.length ? keys : DEBRIS_FALLBACK.filter((t) => tex.exists(t));
    if (!pool.length) return;
    const n = Math.round((HIT_FEEL.debrisMin + Math.random() * (HIT_FEEL.debrisMax - HIT_FEEL.debrisMin)) * Math.min(1.5, k));
    for (let i = 0; i < n; i++) {
      if (this.parts >= FX.maxParts * BattleFx.quality) return;
      this.parts++;
      const a = Math.random() * Math.PI * 2;
      const d = (22 + Math.random() * 26) * k;
      const sz = (12 + Math.random() * 10) * Math.min(1.6, k);
      // ch2-perf2: 조각마다 트윈 3개 → 다시 쓰는 그림 + 한 번에 갱신(같은 움직임)
      const im = this.takeImg(this.debrisPool, pool[i % pool.length]).setPosition(x, y).setAlpha(1).setDepth(DEPTH_OVER).setRotation(a).setDisplaySize(sz, sz).setTint(colors[i % colors.length]);
      this.addLive({ img: im, kind: 1, t: 0, ms: 380, x0: x, y0: y, dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.6 + 14, s0: im.scaleX, a0: a, da: (Math.random() - 0.5) * 6 });
    }
  }

  private dieGhost(e: Phaser.GameObjects.Image): void {
    if (this.parts < FX.maxParts * BattleFx.quality) {
      this.parts++;
      // ch2-perf2: 다시 쓰는 그림 + 한 번에 갱신(크기 → 20% · 투명 Quad.In 같음)
      const g = this.takeImg(this.ghostPool, e.texture.key).setPosition(e.x, e.y).setRotation(e.rotation).setScale(e.scaleX, e.scaleY).setDepth(6).setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      g.setAlpha(0.85);
      this.addLive({ img: g, kind: 4, t: 0, ms: FX.dieMs, x0: e.scaleX, y0: e.scaleY, dx: 0, dy: 0, s0: 0.85, a0: 0, da: 0 });
    }
  }

  /** 보스 처치: 중심 소멸 + 충격파 3겹(700~1000ms) */
  bossDie(x: number, y: number, radius: number): void {
    // 보스 둘레 여러 곳에서 작은 폭죽이 차례로 터짐(첫 폭죽은 보스 자리 가까이)
    const n = BattleFx.quality < 1 ? FIREWORK.count - 1 : FIREWORK.count;
    const base = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = base + (i / n) * Math.PI * 2;
      const d = i === 0 ? radius * 0.3 : radius * (0.9 + Math.random() * 0.6);
      const color = FIREWORK.colors[i % FIREWORK.colors.length];
      this.scene.time.delayedCall(i * FIREWORK.gapMs, () => this.firework(x + Math.cos(a) * d, y + Math.sin(a) * d - radius * 0.3, color, Math.max(36, radius * 1.1)));
    }
  }

  /** 작은 폭죽 하나: 가운데 짧은 반짝임 + 불꽃이 원형으로 퍼졌다 떨어짐 */
  private firework(x: number, y: number, color: number, dist: number): void {
    this.part(x, y, 0xffffff, 26, DEPTH_OVER, 140);
    const now = this.scene.time.now;
    const n = Math.round(FIREWORK.sparks * (BattleFx.quality < 1 ? 0.6 : 1));
    for (let i = 0; i < n; i++) {
      if (this.fwLive.length >= FIREWORK.maxSparks) break; // 넘치면 장식만 생략
      const img = this.fwPool.pop() ?? this.scene.add.image(0, 0, 'fx-dot').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH_OVER);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
      const d = dist * (0.75 + Math.random() * 0.35);
      const size = 9 + Math.random() * 5;
      img.setTint(i % 4 === 0 ? 0xffffff : color).setPosition(x, y).setAlpha(1).setDisplaySize(size, size).setVisible(true);
      this.fwLive.push({ img, x0: x, y0: y, dx: Math.cos(a) * d, dy: Math.sin(a) * d, size, start: now });
    }
    if (this.fwLive.length && !this.fwOn) {
      this.fwOn = true;
      this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.updateFireworks, this);
    }
  }

  private fwOn = false;

  /** 실제 시간 기준(클리어 슬로모션과 무관)으로 불꽃 위치·투명도 갱신, 끝난 불꽃은 풀로 */
  private updateFireworks(): void {
    const now = this.scene.time.now;
    this.fwLive = this.fwLive.filter((s) => {
      const t = (now - s.start) / FIREWORK.sparkMs;
      if (t >= 1 || !s.img.active) {
        if (s.img.active) this.fwPool.push(s.img.setVisible(false));
        return false;
      }
      const e = 1 - (1 - t) * (1 - t); // 빠르게 퍼졌다 느려짐
      s.img.setPosition(s.x0 + s.dx * e, s.y0 + s.dy * e + FIREWORK.fall * t * t);
      s.img.setAlpha(t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4);
      const sz = s.size * (1 - t * 0.5);
      s.img.setDisplaySize(sz, sz);
      return true;
    });
    if (!this.fwLive.length) {
      this.fwOn = false;
      this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.updateFireworks, this);
    }
  }

  /** 경험치 획득 반짝임(드래곤 위치) */
  pickup(x: number, y: number): void {
    this.part(x, y - 10, 0x9be7ff, 20, 10.5, 160, 0, -12);
  }

  /** 드래곤 피격: 그림 층만 붉게(흰 번쩍임을 화면 전체에 쓰지 않음) + 큰 피해면 짧은 흔들림 */
  playerHit(skin: Phaser.GameObjects.Image, big: boolean): void {
    skin.setTint(0xff7070);
    this.scene.time.delayedCall(FX.playerHitMs, () => skin.active && skin.clearTint());
    const now = this.scene.time.now;
    if (big && now - this.lastShake >= FX.shakeGapMs) {
      this.lastShake = now;
      this.scene.cameras.main.shake(FX.shakeMs, 0.004); // 720 기준 약 3px
    }
  }

  /** 레벨업: 드래곤 주변 금색 링 2겹 */
  levelUp(x: number, y: number): void {
    this.ring(x, y, 20, 90, 0xffc94d, 6, FX.levelRingMs, 10.5);
    this.scene.time.delayedCall(90, () => this.ring(x, y, 20, 70, 0xfff3c4, 4, FX.levelRingMs - 60, 10.5));
    this.sparks(x, y, 8, 70, FX.levelRingMs, [0xffc94d, 0xffffff], 14, 10.5);
  }
}
