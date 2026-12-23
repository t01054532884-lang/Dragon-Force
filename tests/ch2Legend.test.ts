import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { Distance: { Between: (a: number, b: number, c: number, d: number) => Math.hypot(c - a, d - b) } } } }));
import { AuroraBands, applyLegendStart, LEGEND_START } from '../src/dev/defenseLegend';
import { DRAGONS, type BasicLevel, type DragonId } from '../src/data/dragons';

const lv1 = (id: DragonId) => JSON.parse(JSON.stringify((DRAGONS[id].basic as { levels: BasicLevel[] }).levels[0])) as BasicLevel;

// 기획 드래곤 개성 2-1절 ②: 전설 시작 모양(챕터 2만, 챕터 1 데이터는 그대로)
describe('전설 시작 모양', () => {
  it('아케인 2갈래 25% · 오로라 6초 띠 40% · 보이드 4번째 1.4m 80% · 크로노 엘리트 · 보스 +3% 3번', () => {
    const a = lv1('arcane'), au = lv1('aurora'), v = lv1('void'), c = lv1('chrono');
    const t: Record<string, unknown> = {};
    expect(applyLegendStart('arcane', a, {})).toBe(true);
    expect(a.split).toMatchObject({ count: 2, coef: 0.3 });
    applyLegendStart('aurora', au, {});
    expect(au.band).toMatchObject({ every: 6000, coef: 0.5 });
    applyLegendStart('void', v, {});
    expect(v.explodeEvery).toBe(4);
    expect(v.explosion?.coef).toBe(1.0);
    applyLegendStart('chrono', c, t);
    expect(t).toEqual({}); // 12/24 멈춘 초침: 시계 표식은 고유 ② 초읽기에만
    expect(c.hold).toMatchObject({ every: 4, shots: 3, pierce: 2, ms: 600 });
  });
  it('바하무트 · 영웅 이하는 시작 모양 없음, 챕터 1 데이터는 그대로', () => {
    for (const id of ['bahamut', 'red', 'yellow', 'forge', 'crystal', 'gears'] as DragonId[]) {
      const L = lv1(id);
      const before = JSON.stringify(L);
      expect(applyLegendStart(id, L, {})).toBe(false);
      expect(JSON.stringify(L)).toBe(before);
    }
    applyLegendStart('arcane', lv1('arcane'), {});
    expect((DRAGONS.arcane.basic as { levels: BasicLevel[] }).levels[0].split).toBeUndefined();
    expect(LEGEND_START.void.explosion.radius).toBeLessThan(110); // 진화 2.2m보다 작게
  });
  it('극광 띠: 사거리 안 가장 앞선 적 높이의 띠 안 적만 한 번씩, 6초마다', () => {
    const hits: string[] = [];
    const mk = (uid: string, x: number, y: number) => ({ uid, x, y, active: true, def: { radius: 10 } });
    const enemies = [mk('front', 0, 400), mk('same', 300, 405), mk('far', 0, 200), mk('out', 0, -900)];
    const L = lv1('aurora');
    applyLegendStart('aurora', L, {});
    const ba = { L, spec: { range: 600 }, traits: { intervalMult: 1 }, hasteMult: 1, h: { player: { x: 0, y: 700 }, enemies: () => enemies, hit: (e: { uid: string }) => hits.push(e.uid) } };
    const scene = { textures: { exists: () => false }, add: {}, tweens: { add: () => undefined } };
    const b = new AuroraBands(scene as never, () => [{ id: 'aurora', ba: ba as never }], () => ({ x: 0, width: 720 }));
    b.update(1300); // 첫 띠는 1.2초 뒤
    expect(hits.sort()).toEqual(['front', 'same']);
    b.update(5000);
    expect(b.stat.bands).toBe(1);
    b.update(1100);
    expect(b.stat.bands).toBe(2);
  });
});
