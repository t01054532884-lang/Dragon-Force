import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Math: { Clamp: (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)) }, BlendModes: { ADD: 1 } } }));
import { reachWall } from '../src/dev/defenseWarnFx';

// 2팀 12/23: 부채꼴·직선 예고는 성벽에 닿을 때만 띠 — defense.ts patternHit와 같은 식
describe('부채꼴·직선 예고가 성벽 판정과 같음', () => {
  const ly = 800;
  it('사거리 안이고 아래를 향하면 닿음, x는 patternHit와 같음', () => {
    const a = { kind: 'coneHit', x: 300, y: 500, angle: Math.PI / 2, half: 0.5, r: 320, ms: 900, damage: 1 } as const;
    const w = reachWall(a, ly)!;
    expect(w).not.toBeNull();
    expect(w.x).toBeCloseTo(300 + (Math.cos(a.angle) * 300) / Math.sin(a.angle));
  });
  it('사거리가 모자라면 안 닿음(예고 없음)', () => {
    expect(reachWall({ kind: 'coneHit', x: 300, y: 300, angle: Math.PI / 2, half: 0.5, r: 320, ms: 900, damage: 1 }, ly)).toBeNull();
    expect(reachWall({ kind: 'lineHit', x: 300, y: 300, angle: Math.PI / 2, length: 400, width: 60, ms: 900, damage: 1 }, ly)).toBeNull();
  });
  it('위를 향하면 안 닿음', () => {
    expect(reachWall({ kind: 'lineHit', x: 300, y: 600, angle: -Math.PI / 2, length: 900, width: 60, ms: 900, damage: 1 }, ly)).toBeNull();
  });
  it('defense.ts patternHit 식이 그대로(판정 값 안 바뀜)', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/dev/defense.ts', 'utf8');
    expect(src).toContain("else if (act.kind === 'coneHit') { hit = ly - act.y <= act.r && Math.sin(act.angle) > 0;");
    expect(src).toContain("else if (act.kind === 'lineHit') { hit = ly - act.y <= act.length && Math.sin(act.angle) > 0;");
  });
});
