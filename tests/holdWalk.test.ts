import { describe, expect, it } from 'vitest';
import { HoldWalk, type WalkBody } from '../src/systems/holdWalk';

/** Arcade 고정 걸음(1/60초)을 흉내: 화면마다 걷는 속도를 정하고, 쌓인 시간만큼 물리 걸음. 걸음마다 뭉친 적은 충돌로 속도가 깎인다 */
function body(vy: number): WalkBody & { y: number } {
  const b = { enable: true, y: 0, gameObject: { active: true }, velocity: { x: 0, y: vy, set(x: number, y: number) { b.velocity.x = x; b.velocity.y = y; } } };
  return b;
}

function run(frameMs: number, fix: boolean, ms = 6000): number {
  const STEP = 1000 / 60;
  const speed = 90; // px/s
  const b = body(0);
  const hold = new HoldWalk();
  let acc = 0;
  for (let t = 0; t < ms; t += frameMs) {
    // 물리(장면 update 앞): 쌓인 시간만큼 걸음
    acc += frameMs;
    while (acc >= STEP - 1e-9) {
      acc -= STEP;
      b.y += (b.velocity.y * STEP) / 1000;
      b.velocity.y *= 0.5; // 뭉친 무리: 충돌로 속도가 깎임
      if (fix) hold.restore(); // WORLD_STEP
    }
    // 장면 update: 이번 화면의 걷는 속도
    b.velocity.set(0, speed);
    if (fix) hold.record([b]); // POST_UPDATE
  }
  return b.y;
}

describe('12/28 챕터 2: 30fps에서 적 무리 걷는 속도', () => {
  it('고치기 전에는 30fps 무리가 늦게 내려온다(원인 재현)', () => {
    const y60 = run(1000 / 60, false);
    const y30 = run(1000 / 30, false);
    expect(y30 / y60).toBeLessThan(0.8);
  });

  it('고친 뒤에는 1/60 · 1/30 · 1/10초 모두 2% 안', () => {
    const y60 = run(1000 / 60, true);
    for (const f of [1000 / 30, 1000 / 10]) expect(Math.abs(run(f, true) / y60 - 1)).toBeLessThan(0.02);
  });

  it('60fps 결과는 고치기 전과 같다', () => {
    expect(Math.abs(run(1000 / 60, true) / run(1000 / 60, false) - 1)).toBeLessThan(0.01);
  });

  it('사라진 적 · 꺼진 몸은 되돌리지 않는다', () => {
    const hold = new HoldWalk();
    const a = body(50), gone = body(70), off = body(80);
    hold.record([a, gone, off, null, undefined]);
    a.velocity.set(0, 1); gone.velocity.set(0, 2); off.velocity.set(0, 3);
    gone.gameObject!.active = false;
    off.enable = false;
    hold.restore();
    expect([a.velocity.y, gone.velocity.y, off.velocity.y]).toEqual([50, 2, 3]);
  });

  it('비우면 되돌리지 않는다(챕터 1)', () => {
    const hold = new HoldWalk();
    const a = body(50);
    hold.record([a]);
    hold.clear();
    a.velocity.set(0, 5);
    hold.restore();
    expect(a.velocity.y).toBe(5);
  });
});
