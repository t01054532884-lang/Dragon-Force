import { describe, expect, it } from 'vitest';
import { EVOLUTIONS, NEW_ACTIVES, vulnValue, VULN } from '../src/data/skills10';
import { ACTIVE_SLOTS, evoBoosted, evoMaterialFor, evolutionsReady, OFFER_RULES, rollOffer, UPGRADES } from '../src/data/upgrades';

// 1.0.5 전투 스킬 10종 · 진화 16종 · 카드 제시 규칙 · 취약(기획팀 v0.3, 축소안 2 집중 확인 2·5번)

/** 시드 고정 난수 */
function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}
const L = (o: Record<string, number>) => new Map(Object.entries(o));

describe('진화 16종 구성', () => {
  it('16종, 액티브 16종 각각 하나씩, 패시브 8종이 각각 둘', () => {
    expect(EVOLUTIONS).toHaveLength(16);
    const actives = UPGRADES.filter((u) => u.kind === 'active').map((u) => u.id);
    expect(actives).toHaveLength(16);
    expect(new Set(EVOLUTIONS.map((e) => e.base))).toEqual(new Set(actives));
    const passives = UPGRADES.filter((u) => u.kind === 'passive').map((u) => u.id);
    for (const p of passives) expect(EVOLUTIONS.filter((e) => e.passive === p)).toHaveLength(2);
  });
  it('기획서 짝: 도탄 구슬 = 용의 눈, 역류 파동 = 마력 확장, 얼음 파편 = 탐욕의 보석, 화염 브레스 = 폭풍의 날개', () => {
    const pair = (b: string) => EVOLUTIONS.find((e) => e.base === b)!.passive;
    expect(pair('ricochet')).toBe('eye');
    expect(pair('reverse')).toBe('reach');
    expect(pair('ice')).toBe('greed');
    expect(pair('breath')).toBe('wings');
  });
  it('새 액티브 10종, 보석 탄환·질풍 회피 없음', () => {
    expect(NEW_ACTIVES.map((u) => u.id)).toEqual(['venom', 'chain', 'aegis', 'gaze', 'fang', 'cyclone', 'ricochet', 'wyrmling', 'fault', 'reverse']);
    expect(UPGRADES.some((u) => /보석 탄환|질풍 회피/.test(u.name))).toBe(false);
  });
});

describe('진화 조건(Lv.5 + 짝 패시브 Lv.2 — 1.0.5 예비안)', () => {
  it('조건 전에는 진화 카드가 나오지 않음', () => {
    for (const lv of [L({ fang: 4, amp: 3 }), L({ fang: 5, amp: 1 }), L({ fang: 5 })]) {
      expect(evolutionsReady(lv)).toEqual([]);
      for (let s = 1; s <= 50; s++) expect(rollOffer({ levels: lv, playerLevel: 12, basicEverOffered: true }, rng(s)).some((u) => u.kind === 'evolve')).toBe(false);
    }
  });
  it('조건을 채우면 매번 진화 카드 1장(가중치 밖)', () => {
    const lv = L({ fang: 5, amp: 3, basic: 3 });
    for (let s = 1; s <= 50; s++) {
      const offer = rollOffer({ levels: lv, playerLevel: 12, basicEverOffered: true }, rng(s));
      expect(offer.filter((u) => u.kind === 'evolve').map((u) => u.id)).toEqual(['evo-fang']);
      expect(offer).toHaveLength(3);
    }
  });
  it('같은 패시브로 두 진화: 한 번에 1장, 고른 뒤 다음 레벨업에 다른 하나', () => {
    const lv = L({ chain: 5, ricochet: 5, eye: 3, basic: 3 });
    expect(evolutionsReady(lv).map((e) => e.id)).toEqual(['evo-chain', 'evo-ricochet']);
    const first = rollOffer({ levels: lv, playerLevel: 12, basicEverOffered: true }, rng(7)).filter((u) => u.kind === 'evolve');
    expect(first.map((u) => u.id)).toEqual(['evo-chain']);
    lv.set('evo-chain', 1);
    const second = rollOffer({ levels: lv, playerLevel: 13, basicEverOffered: true }, rng(8)).filter((u) => u.kind === 'evolve');
    expect(second.map((u) => u.id)).toEqual(['evo-ricochet']);
    lv.set('evo-ricochet', 1);
    expect(rollOffer({ levels: lv, playerLevel: 14, basicEverOffered: true }, rng(9)).some((u) => u.kind === 'evolve')).toBe(false);
  });
  it('어려움 시작 스킬 고르기에는 진화 카드 없음', () => {
    const lv = L({ fang: 5, amp: 3 });
    expect(rollOffer({ levels: lv, playerLevel: 2, basicEverOffered: false, start: true }, rng(3)).some((u) => u.kind === 'evolve')).toBe(false);
  });
  it('강화 상자로는 진화 못 함: 진화 카드는 카드 목록(UPGRADES)에 없어 상자 후보가 될 수 없음', () => {
    expect(UPGRADES.some((u) => u.kind === 'evolve')).toBe(false);
  });
});

describe('카드 제시 규칙', () => {
  it('액티브 6칸이 다 차면 새 액티브가 나오지 않음', () => {
    const lv = L({ breath: 2, ice: 2, lightning: 2, meteor: 2, orb: 2, wind: 2, basic: 3 });
    expect(ACTIVE_SLOTS).toBe(6);
    for (let s = 1; s <= 200; s++) {
      const offer = rollOffer({ levels: lv, playerLevel: 15, basicEverOffered: true }, rng(s));
      expect(offer.some((u) => u.kind === 'active' && (lv.get(u.id) ?? 0) === 0)).toBe(false);
    }
  });
  it('레벨 6부터 보유 스킬(액티브·기본 공격) 강화 1장 보장', () => {
    const lv = L({ fang: 2, basic: 3 });
    for (let s = 1; s <= 100; s++) {
      const offer = rollOffer({ levels: lv, playerLevel: 6, basicEverOffered: true }, rng(s));
      expect(offer.some((u) => u.id === 'fang' || u.id === 'basic')).toBe(true);
    }
    // 기본 공격이 최대면 보유 액티브 강화
    const lv2 = L({ fang: 2, basic: 7 });
    for (let s = 1; s <= 100; s++) expect(rollOffer({ levels: lv2, playerLevel: 6, basicEverOffered: true }, rng(s)).some((u) => u.id === 'fang')).toBe(true);
  });
  it('액티브 4개 이상이면 강화가 새 액티브보다 자주(새 20 / 강화 45)', () => {
    expect(OFFER_RULES.focusWeights).toEqual({ newActive: 20, upActive: 45, basic: 15, passive: 20 });
    const lv = L({ breath: 2, ice: 2, fang: 2, chain: 2, basic: 3 });
    let up = 0;
    let fresh = 0;
    for (let s = 1; s <= 400; s++) {
      for (const u of rollOffer({ levels: lv, playerLevel: 5, basicEverOffered: true }, rng(s))) {
        if (u.kind !== 'active') continue;
        if ((lv.get(u.id) ?? 0) > 0) up++;
        else fresh++;
      }
    }
    expect(up).toBeGreaterThan(fresh * 1.5);
  });
  it('짝 패시브 "진화 재료" 표시: 보유 액티브 Lv.1부터 · 패시브 Lv.3 미만 · 아직 진화 안 함', () => {
    const amp = UPGRADES.find((u) => u.id === 'amp')!;
    expect(evoMaterialFor(amp, L({ fang: 1 }))).toBe('용의 이빨');
    expect(evoMaterialFor(amp, L({}))).toBeNull();
    expect(evoMaterialFor(amp, L({ fang: 5, amp: 3 }))).toBeNull();
    expect(evoMaterialFor(amp, L({ fang: 5, 'evo-fang': 1, meteor: 2 }))).toBe('드래곤 메테오'); // 이빨은 진화 끝, 메테오 Lv.2의 재료
    expect(evoMaterialFor(amp, L({ fang: 5, 'evo-fang': 1 }))).toBeNull();
  });
});

describe('카드 순서 섞기: 보장 카드가 늘 같은 자리에 나오지 않음', () => {
  it('진화 카드 자리가 시드마다 바뀜', () => {
    const lv = L({ fang: 5, amp: 2, basic: 3 });
    const at = new Set<number>();
    for (let s = 1; s <= 60; s++) at.add(rollOffer({ levels: lv, playerLevel: 12, basicEverOffered: true }, rng(s)).findIndex((u) => u.kind === 'evolve'));
    expect(at.has(-1)).toBe(false);
    expect(at.size).toBeGreaterThan(1);
  });
});

describe('짝 패시브 가중치: 레벨 가장 높은 보유 액티브 2개의 짝만, 패시브 칸 규칙', () => {
  const P = (id: string) => UPGRADES.find((u) => u.id === id)!;
  it('상위 2개 액티브의 짝만 받음', () => {
    // 이빨 Lv.4(짝 amp) · 도탄 Lv.3(짝 eye) · 맹독 Lv.1(짝 wings)
    const lv = L({ fang: 4, ricochet: 3, venom: 1 });
    expect(evoBoosted(P('amp'), lv)).toBe(true);
    expect(evoBoosted(P('eye'), lv)).toBe(true);
    expect(evoBoosted(P('wings'), lv)).toBe(false);
    expect(evoMaterialFor(P('wings'), lv)).not.toBeNull(); // 표시는 Lv.1부터 그대로
  });
  it('패시브 칸이 차면 새 패시브는 안 받고, 가진 패시브는 받음', () => {
    const full = L({ fang: 4, heart: 1, scale: 1, clock: 1, greed: 1 });
    expect(evoBoosted(P('amp'), full)).toBe(false);
    const own = L({ fang: 4, amp: 1, heart: 1, scale: 1, clock: 1 });
    expect(evoBoosted(P('amp'), own)).toBe(true);
    expect(evoBoosted(P('amp'), L({ fang: 4, amp: 2 }))).toBe(false); // 짝 패시브 조건(Lv.2)을 채우면 끝
  });
  it('진화한 액티브는 상위 2개에서 빠짐', () => {
    const lv = L({ fang: 5, 'evo-fang': 1, ricochet: 3, venom: 2 });
    expect(evoBoosted(P('wings'), lv)).toBe(true);
  });
});

describe('취약: 가장 큰 값 하나, 일반 +25% 상한, 엘리트·보스 절반', () => {
  it('여러 출처는 더하지 않고 가장 큰 값', () => {
    expect(vulnValue([0.1, 0.15, 0.08], 'normal')).toBeCloseTo(0.15);
  });
  it('일반 적 상한 25%', () => {
    expect(vulnValue([0.4], 'normal')).toBeCloseTo(VULN.cap);
  });
  it('엘리트·보스는 절반(사슬 10% → 5%, 이빨 15% → 7.5%, 최대 12.5%)', () => {
    expect(vulnValue([0.1], 'boss')).toBeCloseTo(0.05);
    expect(vulnValue([0.1, 0.15], 'elite')).toBeCloseTo(0.075);
    expect(vulnValue([0.5], 'boss')).toBeCloseTo(0.125);
  });
});

import { angleBetween, segDist } from '../src/systems/geom';
describe('도형 계산(사슬 선·석화 빛줄기)', () => {
  it('점과 선분 거리', () => {
    expect(segDist(5, 3, 0, 0, 10, 0)).toBeCloseTo(3);
    expect(segDist(-4, 3, 0, 0, 10, 0)).toBeCloseTo(5);
  });
  it('빛줄기가 지나간 각도(0을 넘어가도)', () => {
    expect(angleBetween(0.5, 0, 1)).toBe(true);
    expect(angleBetween(1.5, 0, 1)).toBe(false);
    expect(angleBetween(0.1, 6.0, 6.6)).toBe(true);
    expect(angleBetween(3, 0, 7)).toBe(true);
  });
});
