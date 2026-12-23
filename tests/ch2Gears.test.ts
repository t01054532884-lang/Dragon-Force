import { describe, expect, it } from 'vitest';
import { GEARS_FIELD, gearsSpots } from '../src/dev/defenseGears';
import { M } from '../src/data/stats';

// 기어스 전장 포탑(기획 개성 3절): 방어선 앞 6m 줄, 가로로 고르게, 칸 나눔
describe('기어스 전장 포탑 자리', () => {
  const view = { x: 1000, width: 720 };
  it('2대 = 1/3 · 2/3, 칸은 왼쪽 반 · 오른쪽 반, 방어선 앞 6m', () => {
    const s = gearsSpots(2, view, 1784);
    expect(s.map((p) => p.x)).toEqual([1240, 1480]);
    expect(s.every((p) => p.y === 1784 - 6 * M)).toBe(true);
    expect(s[0].x1).toBe(1360);
    expect(s[1].x0).toBe(1360);
    expect(s[0].x0).toBe(-Infinity); // 화면 끝 칸은 바깥 적도 자기 칸
    expect(s[1].x1).toBe(Infinity);
  });
  it('3 · 4대는 칸 가운데에 고르게', () => {
    expect(gearsSpots(3, view, 0).map((p) => p.x)).toEqual([1120, 1360, 1600]);
    expect(gearsSpots(4, view, 0).map((p) => p.x)).toEqual([1090, 1270, 1450, 1630]);
  });
  it('사거리 9m는 24종 최고(크리스탈 13m는 드래곤 자리 기준, 포탑은 6m 앞)', () => {
    expect(GEARS_FIELD.range + GEARS_FIELD.ahead).toBeGreaterThan(13 * M);
    expect(GEARS_FIELD.maxTurrets).toBe(4);
    expect(GEARS_FIELD.depth).toBeLessThan(5); // 적(5~6)보다 아래
    expect(GEARS_FIELD.bulletDepth).toBeLessThan(4); // 적 예고(4~)보다 아래
  });
});
