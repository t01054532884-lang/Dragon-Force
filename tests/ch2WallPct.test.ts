import { describe, expect, it, vi } from 'vitest';

// defense.ts는 Phaser 장면 · 화면 모듈을 많이 읽음 → 무엇을 꺼내도 빈 함수 · 빈 클래스가 나오는 가짜로 바꿔 hurtWall만 돌림
vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  const store = new Map<string, string>();
  g.window ??= g;
  g.localStorage ??= { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) };
  g.location ??= { search: '', href: 'http://localhost/', hostname: 'localhost' };
  g.navigator ??= { userAgent: 'node', language: 'ko' };
  g.document ??= { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {}, documentElement: { style: {} } };
  g.addEventListener ??= () => {};
});
vi.mock('phaser', () => {
  const deep = (): unknown => new Proxy(function () {} as unknown as object, { get: (_t, k) => (k === 'prototype' ? {} : k === Symbol.toPrimitive ? () => 0 : deep()), construct: () => ({}), apply: () => deep() });
  return { default: deep() };
});
import { Defense, wallPct } from '../src/dev/defense';

// 12/24 관리자팀: 챕터 2 결과가 "패배인데 방어선 100%" — 캡처는 시험용 강제 종료(d.end(false, 'dead'), 성벽 그대로)라서였는지 확인
describe('챕터 2 방어선 % (결과 화면)', () => {
  it('식: 0 아래는 0, 소수 첫째 자리', () => {
    expect(wallPct(0, 1000)).toBe(0);
    expect(wallPct(-70, 1000)).toBe(0);
    expect(wallPct(1000, 1000)).toBe(100); // 성벽을 안 맞은 채 강제로 끝내면 100%(캡처가 이 경우)
    expect(wallPct(123.4, 1000)).toBe(12.3);
  });

  it('실제 패배: 성벽 체력이 0 이하가 될 때만 "line"으로 끝나고, 그때 방어선은 0%', () => {
    const ends: [boolean, string | undefined][] = [];
    const d = Object.assign(Object.create(Defense.prototype), {
      s: { elapsed: 0, hitEnemy() {}, popText() {}, dmgNums: { add() {} } },
      subs: [], opts: { ids: ['red', 'blue', 'yellow'] },
      wallK: () => ({ thorns: 0, always: 1, alwaysWeak: 1 }),
      barrierLeft: 0, lastScaleLeft: 0, lastScaleUsed: true,
      defPassive: { scale: 0 }, fort: { dmgCut: 0 },
      lineMax: 1000, lineHp: 150, finalBoss: null, recent: [], t: 0,
      wallBy: new Map(), wallByPat: new Map(), wallLog: { contact: 0, ranged: 0, elite: 0, pattern: 0, bomber: 0 },
      waveWall: [], wave: 0, wallHitFx() {},
      end: (c: boolean, r?: string) => ends.push([c, r]),
    }) as unknown as { hurtWall(dmg: number, kind: string, x: number): void; t: number; lineHp: number; lineMax: number };
    d.hurtWall(100, 'contact', 360); // 한 방 상한 12% 안
    expect(d.lineHp).toBe(50);
    expect(ends).toEqual([]); // 아직 남아 있으면 안 끝남
    d.t = 2000; // 최근 1초 합 상한(17%)을 비우고
    d.hurtWall(100, 'contact', 360);
    expect(d.lineHp).toBeLessThanOrEqual(0);
    expect(ends).toEqual([[false, 'line']]);
    expect(wallPct(d.lineHp, d.lineMax)).toBe(0);
  });
});
