import { describe, expect, it } from 'vitest';
import { DRAGONS, DRAGON_RELEASED, ND_LAVA_CAP } from '../src/data/dragons';
import { M } from '../src/data/stats';
import { UNIQUE } from '../src/dev/defenseUnique';

// 챕터 2 신규 A 시제품(기획 v1.0 3절, 관리자팀 12/24): 덩어리 → 웅덩이 → 4개면 분화. 숫자는 [임시]
describe('신규 A 깔고 터뜨린다', () => {
  const A = DRAGONS.nd2a;
  const lv = (n: number) => A.basic.levels[n - 1];

  it('희귀 · 불 · 출시 꺼짐, Lv.1 = 덩어리 80% · 웅덩이 지름 2m · 0.5초마다 12% · 8초 · 4개면 0.12초 간격 분화 75% · 1.4m', () => {
    expect(A.rarity).toBe('rare');
    expect(DRAGON_RELEASED.nd2a).toBe(false);
    const L = lv(1);
    expect(L.coef).toBe(0.8);
    expect(L.interval).toBe(1700);
    expect(L.lava).toMatchObject({ blast: 1.0 * M, pool: 2 * M, tick: 0.12, life: 8000, need: 4, gap: 120, erupt: { radius: 1.4 * M, coef: 0.75 } });
  });

  it('Lv.3 웅덩이 2.4m · Lv.4 덩어리 2개(각 65%) · Lv.6 간격 1.5초 · Lv.7 파편 3개(35%)', () => {
    expect(lv(3).lava!.pool).toBe(2.4 * M);
    expect(lv(4).shots).toBe(2);
    expect(lv(4).coef).toBe(0.65);
    expect(lv(6).interval).toBe(1500);
    expect(lv(7).lava!.shards).toEqual({ count: 3, coef: 0.35 });
  });

  it('고유 ① 용암길(덩어리 −20%) · ② 연쇄 분화(3개 · 반경 +25%)', () => {
    const base = () => ({ ...lv(1), lava: { ...lv(1).lava! } });
    const path = UNIQUE.find((u) => u.id === 'nd2a-path')!;
    const chain = UNIQUE.find((u) => u.id === 'nd2a-chain')!;
    const L1 = base();
    path.apply(L1 as never, 0 as never, 1 as never);
    expect(L1.lava.path).toBe(true);
    expect(L1.coef).toBeCloseTo(0.64);
    const L2 = base();
    chain.apply(L2 as never, 0 as never, 1 as never);
    expect(L2.lava.need).toBe(3);
    expect(L2.lava.erupt.radius).toBeCloseTo(1.4 * M * 1.25);
  });

  it('프레임 보호: 웅덩이 · 길 조각 · 쉬는 그림 상한', () => {
    expect(ND_LAVA_CAP.pools).toBeGreaterThanOrEqual(4);
    expect(ND_LAVA_CAP.pools).toBeLessThanOrEqual(8);
    expect(ND_LAVA_CAP.paths).toBe(6); // 기획 3-4절: 길 조각 최대 6
    expect(ND_LAVA_CAP.spare).toBeLessThanOrEqual(16);
  });
});
