import { describe, expect, it, vi } from 'vitest';
// 12/24 관리자팀: 챕터 2 탄 선분 판정 — 느린 기기(긴 걸음)에서도 같은 적을 맞힘, 챕터 1은 예전 그대로

vi.mock('phaser', () => {
  const Between = (a: number, b: number, c: number, d: number) => Math.atan2(d - b, c - a);
  const Wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  return {
    default: {
      BlendModes: { ADD: 1 },
      Math: { Angle: { Between, Wrap, RotateTo: (_a: number, b: number) => b }, Distance: { Between: (a: number, b: number, c: number, d: number) => Math.hypot(c - a, d - b) } },
    },
  };
});
vi.mock('../src/ui/kit', () => ({ ribbon: () => null, text: () => null, badge: () => null, button: () => null }));
vi.mock('../src/ui/kit2', () => ({ plate: () => null }));
import { BasicAttack, sweepHit } from '../src/systems/BasicAttack';
import { DRAGONS, NO_TRAITS, type BasicLevel, type BasicSpec } from '../src/data/dragons';
import { M } from '../src/data/stats';

type Img = { x: number; y: number; rotation: number; active: boolean; setPosition(x: number, y: number): Img; setRotation(r: number): Img; destroy(): void } & Record<string, unknown>;
function img(x: number, y: number): Img {
  const o = { x, y, rotation: 0, active: true, scale: 1 } as Img;
  const self = () => o;
  Object.assign(o, {
    setPosition: (a: number, b: number) => ((o.x = a), (o.y = b), o),
    setRotation: (r: number) => ((o.rotation = r), o),
    setDepth: self, setScale: self, setTint: self, setAlpha: self, setOrigin: self, setDisplaySize: self, setBlendMode: self, setTexture: self,
    destroy: () => void (o.active = false),
  });
  return o;
}
type E = { uid: number; x: number; y: number; active: boolean; rank: string; hp: number; maxHp: number; def: { radius: number } };
const STYLE = { bullet: () => undefined, impact: () => undefined, melee: () => undefined, pulse: () => undefined };
const foe = (uid: number, x: number, y: number, rank = 'normal'): E => ({ uid, x, y, active: true, rank, hp: 1e9, maxHp: 1e9, def: { radius: 12 } });

function shoot(stepMs: number, sweep: boolean, enemies: E[], pierce: number, extra: Partial<BasicLevel> = {}) {
  const hits: number[] = [];
  const host = {
    player: { x: 0, y: 0 }, enemies: () => enemies, level: () => 1, stats: { attack: 100, areaMult: 1 },
    scene: { add: { image: (x: number, y: number) => img(x, y) }, tweens: { add: () => undefined } },
    hit: (e: E) => void hits.push(e.uid), onFire: () => undefined, sweep: () => sweep,
  };
  const prev = BasicAttack.style;
  BasicAttack.style = STYLE as never;
  try {
    const ba = new BasicAttack(host as never, DRAGONS.red.basic as BasicSpec, { ...NO_TRAITS });
    const L = JSON.parse(JSON.stringify((DRAGONS.red.basic as { levels: BasicLevel[] }).levels[0])) as BasicLevel;
    Object.assign(L, { shots: 1, pierce, interval: 1e9, homing: 0, burn: undefined, split: undefined, splash: undefined, chain: 0, blast: undefined, explodeEvery: undefined }, extra);
    ba.override = L;
    ba.update(1); // 첫 발
    for (let t = 0; t < 900; t += stepMs) ba.update(stepMs);
  } finally {
    BasicAttack.style = prev;
  }
  return hits;
}
// 탄 지름보다 좁은 적이 한 줄로(탄이 한 걸음에 둘 이상 지날 수 있게)
const row = () => [foe(1, 60, 0), foe(2, 100, 0), foe(3, 140, 0), foe(4, 180, 0)].map((e) => ((e.def.radius = 5), e));

describe('챕터 2 탄 선분 판정', () => {
  it('1/60 · 1/30 · 1/10초 모두 같은 적을 같은 순서로(관통 2 → 앞 세 마리)', () => {
    const a = shoot(1000 / 60, true, row(), 2);
    expect(a).toEqual([1, 2, 3]);
    expect(shoot(1000 / 30, true, row(), 2)).toEqual(a);
    expect(shoot(100, true, row(), 2)).toEqual(a);
  });

  it('같은 적은 한 탄에 한 번만, 관통이 없으면 첫 적만', () => {
    for (const st of [1000 / 60, 1000 / 30, 100]) {
      const h = shoot(st, true, row(), 0);
      expect(h).toEqual([1]);
      expect(new Set(shoot(st, true, row(), 9)).size).toBe(shoot(st, true, row(), 9).length);
    }
  });

  it('챕터 1(sweep 없음)은 예전 끝점 판정 그대로 — 1/10초면 좁은 적을 빠뜨림', () => {
    expect(shoot(1000 / 60, false, row(), 2)).toEqual(shoot(1000 / 60, false, row(), 2));
    expect(shoot(100, false, row(), 9).length).toBeLessThan(4);
    expect(shoot(100, true, row(), 9)).toEqual([1, 2, 3, 4]);
  });

  it('sweepHit: 처음 닿는 자리(t)와 상자 거르기 · 옆으로 지나가면 안 맞음 · 이미 안에 있으면 t = 0', () => {
    const e = { uid: 1, x: 50, y: 0, active: true, def: { radius: 10 } };
    const h = sweepHit(0, 0, 100, 0, 5, [e] as never, new Set())!;
    expect(h.t).toBeCloseTo(0.35); // 중심 50 − (10 + 5)
    expect(sweepHit(0, 0, 100, 0, 5, [{ ...e, y: 40 }] as never, new Set())).toBeUndefined();
    expect(sweepHit(45, 0, 100, 0, 5, [e] as never, new Set())!.t).toBe(0);
    expect(sweepHit(0, 0, 100, 0, 5, [e] as never, new Set([1]))).toBeUndefined();
  });
  it('튕김 · 분열 · 추적 탄도 걸음과 상관없이 같은 적들을 맞힘', () => {
    const field = () => [foe(1, 80, 0), foe(2, 80, 90), foe(3, 160, 40), foe(4, 40, -100)];
    const uniq = (a: number[]) => [...new Set(a)].sort();
    for (const extra of [{ bounce: 2 }, { split: { count: 2, coef: 0.4 } }, { homing: 6 }] as Partial<BasicLevel>[]) {
      const a = uniq(shoot(1000 / 60, true, field(), 0, extra));
      expect(a.length, JSON.stringify(extra)).toBeGreaterThan(0);
      expect(uniq(shoot(1000 / 30, true, field(), 0, extra)), JSON.stringify(extra)).toEqual(a);
      expect(uniq(shoot(100, true, field(), 0, extra)), JSON.stringify(extra)).toEqual(a);
    }
  });
});
