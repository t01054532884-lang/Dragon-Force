import { describe, expect, it } from 'vitest';
import { ACTIVE_SLOTS, EVO_BONUS, evoBonusOffer, UPGRADES } from '../src/data/upgrades';

// 1.0.5 진화 보너스(제작자 제안 11/30): 진화 직후 한 번 더 고르는 창
const actives = UPGRADES.filter((u) => u.kind === 'active');
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

describe('진화 보너스 카드', () => {
  it('칸이 남았으면 아직 없는 액티브만 3장(Lv.1로 얻음)', () => {
    const levels = new Map<string, number>([['basic', 3], [actives[0].id, 5], [actives[1].id, 2], ['evo-x', 1]]);
    const { kind, cards } = evoBonusOffer(levels, rnd);
    expect(kind).toBe('new');
    expect(cards).toHaveLength(EVO_BONUS.cards);
    for (const c of cards) {
      expect(c.kind).toBe('active');
      expect(levels.get(c.id) ?? 0).toBe(0);
    }
    expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
  });

  it('액티브 칸 6개가 다 찼으면 가진 액티브 강화 1장', () => {
    const levels = new Map<string, number>(actives.slice(0, ACTIVE_SLOTS).map((a, i) => [a.id, i === 0 ? 5 : 2]));
    const { kind, cards } = evoBonusOffer(levels, rnd);
    expect(kind).toBe('up');
    expect(cards).toHaveLength(1);
    expect(cards[0].kind).toBe('active');
    expect(levels.get(cards[0].id)!).toBeGreaterThan(0);
    expect(levels.get(cards[0].id)!).toBeLessThan(cards[0].maxLevel);
  });

  it('칸이 다 찼고 모두 최대 레벨이면 골드 카드', () => {
    const levels = new Map<string, number>(actives.slice(0, ACTIVE_SLOTS).map((a) => [a.id, a.maxLevel]));
    const { kind, cards } = evoBonusOffer(levels, rnd);
    expect(kind).toBe('filler');
    expect(cards.map((c) => c.id)).toEqual(['gold']);
  });
});
