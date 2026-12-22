import { describe, expect, it } from 'vitest';
import { DRAGON_BOX, type BoxId } from '../src/data/economy';
import { RUNE_BOX } from '../src/data/runes';
import { groupResults } from '../src/data/boxGroups';
import { MYTHIC_UID_PREFIX } from '../src/data/equipment';
import { defaultProgress, openAllCount, openBox, OPEN_ALL_MAX, ticketsOf, type BoxResult, type PlayerProgress } from '../src/systems/Progress';

// 1.1.4 무료 개봉권 모두 열기: 보장·보상이 1회씩 여는 것, 10회와 똑같아야 함
const seeded = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const FIELD = { dragon: 'legacyTickets', equipment: 'equipTickets', rune: 'runeTickets' } as const;
const withTickets = (box: BoxId, n: number, summon: Partial<PlayerProgress['summon']> = {}): PlayerProgress => {
  const p = defaultProgress(0);
  return { ...p, summon: { ...p.summon, ...summon, [FIELD[box]]: n } };
};
const ok = <T,>(r: { ok: boolean }) => {
  expect(r.ok).toBe(true);
  return r as unknown as { progress: PlayerProgress; results: BoxResult[]; cost: number } & T;
};
// 결과 비교용: 장비 uid(시각·순번 포함)는 빼고 본다
const plain = (rs: BoxResult[]) => rs.map((r) => (r.kind === 'equipment' ? { kind: r.kind, itemId: r.item.itemId, rarity: r.item.rarity } : r));
const isRarePlus = (r: BoxResult) => r.kind === 'essence' && r.rarity !== 'common';

describe('개봉권 모두 열기', () => {
  for (const box of ['dragon', 'equipment', 'rune'] as const) {
    for (const n of [2, 5, 10, 23]) {
      it(`${box} ${n}장: 한 번에 열기 = 1회씩 ${n}번(결과·보장 진행·남은 개봉권 같음)`, () => {
        const start = withTickets(box, n, { tenPity: 7, runePity: 6 });
        const all = ok(openBox(start, box, openAllCount(start, box), 'ticket', seeded(42)));
        const rnd = seeded(42);
        let cur = start;
        const one: BoxResult[] = [];
        for (let i = 0; i < n; i++) {
          const r = ok(openBox(cur, box, 1, 'ticket', rnd));
          cur = r.progress;
          one.push(...r.results);
        }
        expect(all.results).toHaveLength(n);
        expect(plain(all.results)).toEqual(plain(one));
        expect(all.progress.summon).toEqual(cur.summon);
        expect(ticketsOf(all.progress, box)).toBe(0);
        expect(all.cost).toBe(0);
      });
    }
  }

  it('10장 모두 열기 = 기존 무료 개봉권 10회', () => {
    const start = withTickets('dragon', 10, { tenPity: 3, legendaryPity: 85 });
    const all = ok(openBox(start, 'dragon', openAllCount(start, 'dragon'), 'ticket', seeded(7)));
    const ten = ok(openBox(start, 'dragon', 10, 'ticket', seeded(7)));
    expect(all.results).toEqual(ten.results);
    expect(all.progress.summon).toEqual(ten.progress.summon);
  });

  it('드래곤: 모두 열기 안에서도 10회째 희귀 이상 정수 보장이 지켜짐(어느 10연속에도 있음)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const start = withTickets('dragon', 57);
      const r = ok(openBox(start, 'dragon', openAllCount(start, 'dragon'), 'ticket', seeded(seed)));
      let since = 0;
      for (const res of r.results) {
        since = isRarePlus(res) ? 0 : since + 1;
        expect(since).toBeLessThan(DRAGON_BOX.rareGuarantee);
      }
    }
  });

  it('드래곤: 보장 진행도 9에서 모두 열기 → 첫 장이 보장 정수', () => {
    const start = withTickets('dragon', 5, { tenPity: DRAGON_BOX.rareGuarantee - 1 });
    const r = ok(openBox(start, 'dragon', openAllCount(start, 'dragon'), 'ticket', seeded(3)));
    expect(isRarePlus(r.results[0])).toBe(true);
  });

  it('룬: 모두 열기 안에서도 10회째 보장 묶음(10개 이상)이 지켜짐(어느 10연속에도 있음)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const start = withTickets('rune', 57);
      const r = ok(openBox(start, 'rune', openAllCount(start, 'rune'), 'ticket', seeded(seed)));
      let since = 0;
      for (const res of r.results) {
        since = res.kind === 'special' && res.count >= 10 ? 0 : since + 1;
        expect(since).toBeLessThan(RUNE_BOX.guaranteeEvery);
      }
    }
  });

  it(`한 번에 최대 ${OPEN_ALL_MAX}장, 나머지는 남음`, () => {
    const start = withTickets('equipment', OPEN_ALL_MAX + 25);
    expect(openAllCount(start, 'equipment')).toBe(OPEN_ALL_MAX);
    const r = ok(openBox(start, 'equipment', openAllCount(start, 'equipment'), 'ticket', seeded(5)));
    expect(r.results).toHaveLength(OPEN_ALL_MAX);
    expect(ticketsOf(r.progress, 'equipment')).toBe(25);
  });

  it('개봉권 부족·잘못된 장수는 실패, 루비는 1회·10회만', () => {
    const p = withTickets('dragon', 3);
    expect(openBox(p, 'dragon', 4, 'ticket', seeded(1))).toMatchObject({ ok: false, reason: 'tickets' });
    expect(openBox(p, 'dragon', 0, 'ticket', seeded(1))).toMatchObject({ ok: false });
    expect(openBox({ ...p, rubies: 99_999 }, 'dragon', 5, 'ruby', seeded(1))).toMatchObject({ ok: false, reason: 'count' });
  });
});

describe('모두 열기 결과 묶기', () => {
  it('같은 카드·조각·룬·골드는 개수를 더하고, 장비는 ×N, 정수는 하나씩', () => {
    const rs: BoxResult[] = [
      { kind: 'card', dragonId: 'red', rarity: 'common', count: 2 },
      { kind: 'essence', dragonId: 'blue', rarity: 'rare', isNew: true, fragments: 0, guaranteed: 'rare' },
      { kind: 'card', dragonId: 'red', rarity: 'common', count: 3 },
      { kind: 'essence', dragonId: 'blue', rarity: 'rare', isNew: false, fragments: 20, guaranteed: null },
      { kind: 'gold', gold: 100 },
      { kind: 'gold', gold: 250 },
    ];
    const g = groupResults(rs);
    expect(g).toHaveLength(4);
    expect(g[0]).toEqual({ res: { kind: 'card', dragonId: 'red', rarity: 'common', count: 5 }, times: 2 });
    expect(g.filter((x) => x.res.kind === 'essence')).toHaveLength(2);
    expect(g[3]).toEqual({ res: { kind: 'gold', gold: 350 }, times: 2 });
    expect(rs[0]).toEqual({ kind: 'card', dragonId: 'red', rarity: 'common', count: 2 }); // 원본은 그대로
  });

  it('실제 30장 결과를 묶어도 보상 합계가 같음', () => {
    const start = withTickets('dragon', 30);
    const r = ok(openBox(start, 'dragon', 30, 'ticket', seeded(9)));
    const sum = (list: BoxResult[]) => list.reduce((a, x) => a + (x.kind === 'card' || x.kind === 'fragment' ? x.count : 0), 0);
    const g = groupResults(r.results);
    expect(sum(g.map((x) => x.res))).toBe(sum(r.results));
    expect(g.reduce((a, x) => a + x.times, 0)).toBe(30);
  });
  it('결과 묶기: 같은 장비라도 신화와 전설은 따로(신화가 전설 칸에 숨지 않음)', () => {
    const eq = (uid: string) => ({ kind: 'equipment', item: { uid, itemId: 'claw_basic', rarity: 'legendary', level: 1, locked: false } }) as unknown as BoxResult;
    const g = groupResults([eq('e1'), eq('m1'), eq('e2')].map((r, i) => (i === 1 ? ({ ...r, item: { ...(r as { item: object }).item, uid: `${MYTHIC_UID_PREFIX}1` } } as unknown as BoxResult) : r)));
    expect(g.map((x) => x.times)).toEqual([2, 1]);
  });
});
