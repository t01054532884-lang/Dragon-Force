import { describe, expect, it, vi } from 'vitest';

// defense.ts는 Phaser 장면 · 화면 모듈을 많이 읽음 → 무엇을 꺼내도 빈 함수 · 빈 클래스가 나오는 가짜로 바꿔 순간이동 보정 식만 돌림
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
import { tpLanding } from '../src/dev/defense';
import { Enemy } from '../src/objects/Enemy';

// 12/28: 어려움 2-10 꿈 파수꾼이 순간이동으로 화면(720px) 밖 x 1910(화면 오른쪽 끝 1760 밖)에 서서, 드래곤이 닿지 못한 채 100초 넘게 진자로 성벽을 쳤다
describe('챕터 2 순간이동 도착 자리', () => {
  const view = { x: 1040, y: 0, right: 1760 }; // 실제 판: 전장 가운데 1400 ± 360(카메라 = 전장 가운데 - 360)
  const stopY = 1584; // 엘리트 멈춤 줄(방어선 1784 - 4m)

  it('화면 오른쪽 · 왼쪽 밖이면 화면 안 끝으로', () => {
    expect(tpLanding(view, 40, stopY, 1910, 1500)).toEqual({ x: 1760 - 52, y: 1500 });
    expect(tpLanding(view, 40, stopY, 700, 1500)).toEqual({ x: 1040 + 52, y: 1500 });
  });

  it('멈춤 줄 아래(방어선 쪽)로는 가지 않고, 화면 위 끝 밖으로도 가지 않는다', () => {
    expect(tpLanding(view, 40, stopY, 1300, 1750).y).toBe(stopY);
    expect(tpLanding(view, 40, stopY, 1300, -100).y).toBe(52);
  });

  it('화면 안 · 멈춤 줄 위면 그대로(바뀌는 것은 밖으로 나간 순간이동만)', () => {
    expect(tpLanding(view, 40, stopY, 1400, 1400)).toEqual({ x: 1400, y: 1400 });
  });

  it('챕터 1은 보정 없음(기본값 null — 디펜스가 시작할 때만 켜고 끝나면 되돌림)', () => {
    expect(Enemy.tpClamp).toBeNull();
  });
});
