import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SWARM } from '../src/data/swarms';

// 챕터 2 동시 적 상한(관리자팀 12/22): 140, 넘치면 미룸(버리지 않음), 챕터 1은 170 그대로
describe('챕터 2 동시 적 상한', () => {
  const src = readFileSync('src/dev/defense.ts', 'utf8');
  it('챕터 2는 140, 챕터 1 상한은 170 그대로', () => {
    expect(src).toMatch(/export const CH2_MAX_ENEMIES = 140;/);
    expect(SWARM.maxEnemies).toBe(170);
  });
  it('상한에 닿으면 큐에서 빼지 않고 다음 프레임으로(엘리트는 안 막힘)', () => {
    const i = src.indexOf('countActive() >= CH2_MAX_ENEMIES && !this.queue[0].elite');
    expect(i).toBeGreaterThan(0);
    const after = src.slice(i, i + 200);
    expect(after).toMatch(/break;/);
    expect(after.indexOf('break;')).toBeLessThan(after.indexOf('queue.shift') < 0 ? 999 : after.indexOf('queue.shift'));
  });
});
