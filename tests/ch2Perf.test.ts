/**
 * 챕터 2 성능 · 메모리 점검(2팀 ch2-perf 12/24, docs/CH2_PERF.md): 판에서 읽은 그림은 판이 끝나면 내리고,
 * 챕터 2가 안 열린 사람의 첫 화면은 챕터 2 그림을 받지 않으며, 로비를 안 거친 연속 판에서 앞 드래곤 필살기 캐시가 쌓이지 않는다.
 */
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
import { Defense } from '../src/dev/defense';
import { ART_FILES, LAZY_ART, MENU_LAZY } from '../src/ui/art';
import { releaseOtherUlt, ultOwner } from '../src/ui/artMemory';

type Rec = { imgs: string[]; auds: string[] };
function fakeLoadScene(): { scene: never; rec: Rec } {
  const rec: Rec = { imgs: [], auds: [] };
  const load = { image: (k: string) => rec.imgs.push(k), audio: (k: string) => rec.auds.push(k), spritesheet: (k: string) => rec.imgs.push(k), video: (k: string) => rec.imgs.push(k), once() {}, on() {}, start() {} };
  const none = { getKeys: () => [] as string[], remove() {} };
  return { scene: { load, textures: { exists: () => false, getTextureKeys: () => [], remove() {} }, cache: { audio: { ...none, exists: () => false }, video: none }, sys: {} } as never, rec };
}

describe('챕터 2 판에서 읽은 그림은 판이 끝나면 내림', () => {
  for (const [stage, diff, ids] of [[1, 'easy', ['red', 'blue', 'yellow']], [20, 'easy', ['red', 'gears', 'bahamut']], [20, 'hard', ['blue', 'yellow', 'red']]] as const) {
    it(`${diff} 2-${stage}: 읽은 그림이 모두 내림 목록(extraArt)에 있음`, () => {
      const d = new Defense({ ids: ids as never, stage, diff } as never);
      const f = fakeLoadScene();
      d.preload(f.scene);
      const extra = new Set((d as unknown as { extraArt: string[] }).extraArt);
      expect(f.rec.imgs.length).toBeGreaterThan(100);
      expect(f.rec.imgs.filter((k) => !extra.has(k))).toEqual([]);
      // 단계 배경은 그 단계 것 하나만(옛 풀밭 ch2-bg는 단계 배경이 있으면 안 읽음)
      expect(f.rec.imgs.filter((k) => /^ch2-stagebg-|^ch2-bg$/.test(k))).toHaveLength(1);
    });
  }
});

describe('챕터 2가 안 열린 사람의 첫 화면', () => {
  it('타이틀 · 로비가 처음에 읽는 그림(preloadArt)에 챕터 2 그림이 없음', () => {
    const eager = Object.entries(ART_FILES).filter(([k, f]) => f && !LAZY_ART.test(k) && !MENU_LAZY.test(k));
    const ch2 = eager.filter(([k, f]) => /ch2/.test(k + f) || /-s(2[1-9]|3\d|40)$/.test(k) || /stage\/.*-(2[1-9]|3\d|40)\./.test(f));
    expect(ch2).toEqual([]);
  });
});

describe('로비를 안 거친 연속 판: 앞 출격 드래곤 필살기 캐시 내림', () => {
  it('키 주인', () => {
    expect(ultOwner('ult-red')).toBe('red');
    expect(ultOwner('ult-red-sfx')).toBe('red');
    expect(ultOwner('ult-nd2a-ko')).toBe('nd2a');
    expect(ultOwner('ult-fx-blue')).toBe('blue');
    expect(ultOwner('ultx-gears-ring')).toBe('gears');
    expect(ultOwner('ult-bloom-petal')).toBe('bloom');
    expect(ultOwner('ult-bg')).toBe(null);
    expect(ultOwner('top-red')).toBe(null);
    expect(ultOwner('sfx-explode')).toBe(null);
  });
  it('이번 메인 것과 공통 배경은 남기고 나머지만 내림', () => {
    const make = (keys: string[]) => {
      const m = new Set(keys);
      return { m, c: { getKeys: () => [...m], remove: (k: string) => m.delete(k) } };
    };
    const vid = make(['ult-red', 'ult-blue']);
    const aud = make(['ult-red-sfx', 'ult-blue-sfx', 'ult-blue-ko', 'sfx-explode', 'bgm-battle']);
    const tex = make(['ult-bg', 'ult-fx-red', 'ult-fx-blue', 'ult-bloom-petal', 'top-blue', 'ch2-wall']);
    const scene = { cache: { video: vid.c, audio: aud.c }, textures: { getTextureKeys: () => [...tex.m], remove: (k: string) => tex.m.delete(k) } } as never;
    expect(releaseOtherUlt(scene, 'red')).toBe(5);
    expect([...vid.m]).toEqual(['ult-red']);
    expect([...aud.m]).toEqual(['ult-red-sfx', 'sfx-explode', 'bgm-battle']);
    expect([...tex.m]).toEqual(['ult-bg', 'ult-fx-red', 'top-blue', 'ch2-wall']);
  });
});
