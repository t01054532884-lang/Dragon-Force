import { describe, expect, it } from 'vitest';
import { HoldWalk, bindHoldWalk, type WalkBody } from '../src/systems/holdWalk';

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

/** 장면 · 물리 이벤트를 흉내 낸 작은 판: 화면마다 상태에 맞춰 속도를 정하고(Enemy.step), 1/60초 걸음마다 충돌로 깎인다 */
type State = 'walk' | 'knock' | 'freeze' | 'pull';
function emitter() {
  const m = new Map<string, Set<() => void>>();
  return {
    on: (e: string, f: () => void) => (m.get(e) ?? m.set(e, new Set()).get(e)!).add(f),
    off: (e: string, f: () => void) => m.get(e)?.delete(f),
    emit: (e: string) => m.get(e)?.forEach((f) => f()),
    count: (e: string) => m.get(e)?.size ?? 0,
  };
}
function field(frameMs: number, state: State, ch2: boolean, ms = 3000) {
  const STEP = 1000 / 60;
  const ev = emitter(), world = emitter();
  const b = body(0);
  const pos = { x: 0, y: 0 };
  const off = bindHoldWalk(ev, world, () => [b], () => ch2);
  const setState = () => {
    if (state === 'walk') b.velocity.set(0, 90);
    else if (state === 'knock') b.velocity.set(0, -300); // 넉백 속도(knockVel)
    else b.velocity.set(0, 0); // 멈춤 · 빙결 · 끌어당기기(위치로 옮김)
  };
  setState();
  ev.emit('postupdate'); // 이미 한 화면을 지난 적
  let acc = 0;
  for (let t = 0; t < ms; t += frameMs) {
    acc += frameMs;
    while (acc >= STEP - 1e-9) {
      acc -= STEP;
      pos.x += (b.velocity.x * STEP) / 1000;
      pos.y += (b.velocity.y * STEP) / 1000;
      b.velocity.set(b.velocity.x * 0.5 + 15, b.velocity.y * 0.5); // 충돌: 깎이고 옆으로 밀림
      world.emit('worldstep');
    }
    // Enemy.step: 상태마다 속도
    setState();
    if (state === 'pull') pos.y -= (260 * frameMs) / 1000; // 끌어당기기: 위치로 옮김(Signature)
    ev.emit('postupdate');
  }
  off();
  return { pos, left: ev.count('postupdate') + world.count('worldstep') };
}

describe('12/28 걷는 속도 되돌리기: 상태 · 챕터 1', () => {
  it('넉백 중인 적은 걷는 속도가 아니라 넉백 속도를 지킨다(30fps도 60fps만큼 밀림)', () => {
    const k60 = field(1000 / 60, 'knock', true).pos.y, k30 = field(1000 / 30, 'knock', true).pos.y;
    expect(k60).toBeLessThan(0);
    expect(Math.abs(k30 / k60 - 1)).toBeLessThan(0.02);
  });

  it('멈춤 · 빙결 중인 적은 충돌에 밀려도 걷지 않는다(속도 0으로 되돌림)', () => {
    const f30 = field(1000 / 30, 'freeze', true).pos, f60 = field(1000 / 60, 'freeze', true).pos;
    expect(Math.abs(f30.y)).toBeLessThan(1e-9);
    expect(Math.abs(f30.x - f60.x)).toBeLessThan(Math.abs(f60.x) * 0.02 + 1e-9);
  });

  it('끌어당기기(위치로 옮김)는 그대로, 걷는 속도를 더하지 않는다', () => {
    const p30 = field(1000 / 30, 'pull', true).pos.y, p60 = field(1000 / 60, 'pull', true).pos.y;
    expect(Math.abs(p30 / p60 - 1)).toBeLessThan(0.02);
  });

  it('챕터 1(디펜스 아님)은 되돌리지 않아 고치기 전과 똑같다', () => {
    for (const f of [1000 / 60, 1000 / 30]) {
      const before = run(f, false);
      // 챕터 1: on()이 거짓 → 결과가 고치기 전(run(f, false))과 같아야 함
      const ev = emitter(), world = emitter();
      const b = body(0);
      bindHoldWalk(ev, world, () => [b], () => false);
      let y = 0, acc = 0;
      for (let t = 0; t < 6000; t += f) {
        acc += f;
        while (acc >= 1000 / 60 - 1e-9) {
          acc -= 1000 / 60;
          y += (b.velocity.y * (1000 / 60)) / 1000;
          b.velocity.y *= 0.5;
          world.emit('worldstep');
        }
        b.velocity.set(0, 90);
        ev.emit('postupdate');
      }
      expect(y).toBe(before);
    }
  });

  it('장면이 끝나면 이벤트를 모두 뗀다(다시 시작해도 쌓이지 않음)', () => {
    expect(field(1000 / 30, 'walk', true).left).toBe(0);
  });
});
