import Phaser from 'phaser';
import { ENEMIES, type EnemyKind } from '../data/enemies';
import type { Enemy } from '../objects/Enemy';
import { CH1_SHAPE_ART, swarmLink, swarmMark, warnLine } from '../fx/ch1ShapeArt';
import { BattleFx } from '../fx/BattleFx';

/**
 * 21~30단계 잡몹 새 움직임 패턴(1.0.7 제작자 12/4 "1~20과 너무 비슷하면 재미가 떨어진다 — 이전과 다르면 된다").
 * 그림은 그 단계 잡몹을 그대로 쓰고 움직임·등장 방식만 새로(크레딧 0). 보스전에도 섞인다(간격만 길게).
 * - rush 돌진 떼: 경고선 0.6초 → 가장자리에서 5~8마리가 2.5배 속도로 일직선 돌진, 화면 밖으로 나가면 바로 정리(보상 없음). 체력 ×0.5
 * - ring 포위 고리: 플레이어 둘레 원에 예고 0.5초 → 8~12마리가 한꺼번에 나타나 조여 옴
 * - dart 급가속: 0.7초 거의 멈춤 → 0.35초 2배 속도로 튀어 옴을 반복. 체력 ×0.7
 * - split 분열: 쓰러지면 작고 빠른 2마리로 갈라짐(작은 건 체력 ×0.3·1.5배 속도·보상 없음)
 * 지역별 섞기: 폭풍 해협(21~24) 돌진 떼·급가속 / 신기루 사막(25~28) 포위 고리·분열·급가속 / 균열의 핵(29~30) 넷 모두.
 * 즉사 금지(일반 몹 한 방 35%, GameScene HIT_CAP_S2_NORMAL)는 그대로. 전장 적 170 이상이면 건너뜀(상한 220).
 */
import { SWARM, swarmModes, type SwarmMode } from '../data/swarms';
export { SWARM, swarmModes, type SwarmMode };

interface Tag { mode: SwarmMode; vx?: number; vy?: number; t?: number }
export interface SwarmHost {
  scene: Phaser.Scene;
  stageId: number;
  player(): { x: number; y: number };
  enemyCount(): number;
  bossActive(): boolean;
  /** 보스전 패턴 몹 빈도 배율(1.0.9 S2_BOSS_EASE.adds, 어려움·매우 어려움만) */
  bossAdds?(): number;
  spawn(kind: EnemyKind, x: number, y: number, hpMult: number): Enemy;
  hpMult(): number;
  dmgMult(): number;
  normalKinds(): EnemyKind[];
  rng(): number;
  /** 화면(카메라) 보이는 영역 — 돌진 떼 정리·예고선 */
  view(): Phaser.Geom.Rectangle;
}

export class S2Swarms {
  private next = SWARM.firstMs;
  private turn = 0;
  private readonly modes: SwarmMode[];
  private readonly tags = new WeakMap<Enemy, Tag>();
  /** 측정용: 패턴별 발동 횟수 */
  readonly count: Record<string, number> = {};
  constructor(private h: SwarmHost) {
    this.modes = swarmModes(h.stageId);
  }
  get active(): boolean {
    return this.modes.length > 0;
  }

  update(elapsed: number): void {
    if (!this.modes.length || elapsed < this.next) return;
    const boss = this.h.bossActive();
    const [a, b] = SWARM.everyMs;
    this.next = elapsed + (boss ? SWARM.bossEveryMs / Math.max(0.05, this.h.bossAdds?.() ?? 1) : a + this.h.rng() * (b - a));
    if (this.h.enemyCount() >= SWARM.maxEnemies || !this.h.normalKinds().length) return;
    const m = this.modes[this.turn++ % this.modes.length];
    this.count[m] = (this.count[m] ?? 0) + 1;
    if (m === 'rush') this.rush();
    else if (m === 'ring') this.ring();
    else if (m === 'dart') this.edgeGroup('dart', SWARM.dart.count, SWARM.dart.hp);
    else this.edgeGroup('split', SWARM.split.count, 1);
  }

  /** 적 이동 뒤(GameScene.updateEnemies): 패턴 몹이면 속도를 덮어씀. 화면 밖으로 나간 돌진 떼는 true(보상 없이 정리) */
  steer(e: Enemy, delta: number, held: boolean): boolean {
    const t = this.tags.get(e);
    if (!t || held) return false;
    const body = e.body as Phaser.Physics.Arcade.Body;
    if (t.mode === 'rush') {
      body.setVelocity(t.vx!, t.vy!);
      t.t = (t.t ?? 0) + delta;
      const v = this.h.view();
      const out = e.x < v.x - 120 || e.x > v.right + 120 || e.y < v.y - 120 || e.y > v.bottom + 120;
      return (t.t > 900 && out) || t.t > 3500; // 벽에 막혀도 3.5초면 정리
    }
    const p = this.h.player();
    const ang = Math.atan2(p.y - e.y, p.x - e.x);
    const base = e.def.speed * e.speedMult;
    if (t.mode === 'dart') {
      t.t = ((t.t ?? 0) + delta) % (SWARM.dart.restMs + SWARM.dart.burstMs);
      const sp = t.t < SWARM.dart.restMs ? base * 0.12 : base * SWARM.dart.speed;
      body.setVelocity(Math.cos(ang) * sp, Math.sin(ang) * sp);
    } else if (t.mode === 'mini') {
      const sp = base * SWARM.split.miniSpeed;
      body.setVelocity(Math.cos(ang) * sp, Math.sin(ang) * sp);
    }
    return false;
  }

  /** 쓰러질 때(GameScene.killEnemy): 분열 몹이면 작은 2마리 */
  onKill(e: Enemy): void {
    if (this.tags.get(e)?.mode !== 'split') return;
    for (let k = 0; k < 2; k++) {
      const a = this.h.rng() * Math.PI * 2;
      const m = this.make(e.kind, e.x + Math.cos(a) * 24, e.y + Math.sin(a) * 24, SWARM.split.miniHp, 'mini');
      m.setScale(m.scaleX * SWARM.split.miniScale, m.scaleY * SWARM.split.miniScale);
    }
  }

  /** 패턴으로 나온 몹인가 */
  tagged(e: Enemy): boolean {
    return this.tags.has(e);
  }
  /** 분열로 생긴 작은 몹: 보상 없음(경험치·드롭·웨이브 처치 수 제외) */
  isMini(e: Enemy): boolean {
    return this.tags.get(e)?.mode === 'mini';
  }

  private make(kind: EnemyKind, x: number, y: number, hp: number, mode: SwarmMode, tag: Partial<Tag> = {}): Enemy {
    const e = this.h.spawn(kind, x, y, this.h.hpMult() * hp);
    e.damageMult = this.h.dmgMult();
    this.tags.set(e, { mode, ...tag });
    return e;
  }
  private fastKind(): EnemyKind {
    const ks = this.h.normalKinds();
    return ks.slice().sort((a, b) => (ENEMIES[b]?.speed ?? 0) - (ENEMIES[a]?.speed ?? 0))[0];
  }
  private pickKind(): EnemyKind {
    const ks = this.h.normalKinds();
    return ks[Math.floor(this.h.rng() * ks.length)];
  }
  private between([a, b]: [number, number]): number {
    const n = a + Math.floor(this.h.rng() * (b - a + 1));
    return BattleFx.quality < 1 ? Math.max(2, Math.round(n * 0.6)) : n;
  }

  private rush(): void {
    const sc = this.h.scene;
    const p = this.h.player();
    const v = this.h.view();
    const ang = this.h.rng() * Math.PI * 2;
    const far = Math.hypot(v.width, v.height) * 0.55;
    const sx = p.x - Math.cos(ang) * far, sy = p.y - Math.sin(ang) * far;
    const len = far * 2;
    // 경고선: 돌진 방향으로 붉은 띠(0.6초 깜박)
    if (CH1_SHAPE_ART.rush) {
      const band = warnLine(sc, sx, sy, ang, len, 90, SWARM.rush.warnMs, 0xff4d4d).setDepth(3);
      sc.time.delayedCall(SWARM.rush.warnMs, () => band.destroy());
    } else {
    const warn = sc.add.rectangle(sx, sy, len, 90, 0xff3d3d, 0.18).setOrigin(0, 0.5).setRotation(ang).setDepth(3);
    const edge = sc.add.rectangle(sx, sy, len, 4, 0xff6e6e, 0.8).setOrigin(0, 0.5).setRotation(ang).setDepth(3);
    sc.tweens.add({ targets: [warn, edge], alpha: { from: 0.2, to: 1 }, duration: 150, yoyo: true, repeat: 1, onComplete: () => { warn.destroy(); edge.destroy(); } });
    }
    const kind = this.fastKind();
    const n = this.between(SWARM.rush.count);
    sc.time.delayedCall(SWARM.rush.warnMs, () => {
      const sp = Math.min(SWARM.rush.maxSpeed, (ENEMIES[kind]?.speed ?? 100) * SWARM.rush.speed);
      const px = -Math.sin(ang), py = Math.cos(ang);
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * 34, back = (i % 2) * 40;
        this.make(kind, sx + px * off - Math.cos(ang) * back, sy + py * off - Math.sin(ang) * back, SWARM.rush.hp, 'rush', { vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t: 0 });
      }
    });
  }

  private ring(): void {
    const sc = this.h.scene;
    const p = this.h.player();
    const n = this.between(SWARM.ring.count);
    const r = SWARM.ring.radius;
    const kind = this.pickKind();
    const pts = Array.from({ length: n }, (_, i) => ({ x: p.x + Math.cos((i / n) * Math.PI * 2) * r, y: p.y + Math.sin((i / n) * Math.PI * 2) * r }));
    // 12/23: 나올 자리에 경고 그림만(ch1ShapeArt, 그림이 없으면 예전 원 + 고리)
    const art = pts.map((q) => swarmMark(sc, q.x, q.y, SWARM.ring.warnMs));
    if (art.every(Boolean)) {
      // 표시 사이를 흐린 빛으로 이음(포위 느낌). 깜빡임 · 커짐은 swarmMark가 함
      const links = pts.map((q, i) => swarmLink(sc, q.x, q.y, pts[(i + 1) % n].x, pts[(i + 1) % n].y)).filter((l): l is Phaser.GameObjects.Image => !!l);
      sc.time.delayedCall(SWARM.ring.warnMs, () => {
        art.forEach((m) => m!.destroy());
        links.forEach((l) => l.destroy());
        pts.forEach((q) => this.make(kind, q.x, q.y, 1, 'ring'));
      });
      return;
    }
    art.forEach((a) => a?.destroy());
    const marks = pts.map((q) => sc.add.circle(q.x, q.y, 18, 0xff5252, 0.25).setStrokeStyle(3, 0xff8a80, 0.9).setDepth(3));
    const circle = sc.add.circle(p.x, p.y, r, 0, 0).setStrokeStyle(4, 0xff8a80, 0.6).setDepth(3);
    sc.tweens.add({ targets: [...marks, circle], alpha: { from: 0.3, to: 1 }, duration: 125, yoyo: true, repeat: 1 });
    sc.time.delayedCall(SWARM.ring.warnMs, () => {
      marks.forEach((m) => m.destroy());
      circle.destroy();
      pts.forEach((q) => this.make(kind, q.x, q.y, 1, 'ring'));
    });
  }

  private edgeGroup(mode: 'dart' | 'split', count: [number, number], hp: number): void {
    const v = this.h.view();
    const p = this.h.player();
    const ang = this.h.rng() * Math.PI * 2;
    const far = Math.hypot(v.width, v.height) * 0.5;
    const cx = p.x + Math.cos(ang) * far, cy = p.y + Math.sin(ang) * far;
    const kind = mode === 'dart' ? this.fastKind() : this.pickKind();
    const n = this.between(count);
    for (let i = 0; i < n; i++) this.make(kind, cx + (this.h.rng() - 0.5) * 120, cy + (this.h.rng() - 0.5) * 120, hp, mode, { t: this.h.rng() * 500 });
  }
}
