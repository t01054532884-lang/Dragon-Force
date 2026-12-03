import { describe, expect, it } from 'vitest';
import { limitStep } from '../src/systems/frameLimit';

// 화면 hz로 60초 돌렸을 때 게임 시간(초)과 게임이 돈 횟수(초당)
const run = (hz: number, limit = 62) => {
  const st = { acc: 0 };
  const dt = 1000 / hz;
  let game = 0, calls = 0;
  for (let f = 0; f < hz * 60; f++) {
    const out = limitStep(st, dt, 1000 / limit);
    if (out > 0) { game += out; calls++; }
  }
  return { speed: game / 60000, fps: calls / 60 };
};

// Phaser 4.2.1 stepLimitFPS 원래 계산(남은 시간을 넘기고도 다시 쌓음)
const phaserOrig = (hz: number, limit = 62) => {
  const lr = 1000 / limit, dt = 1000 / hz;
  let acc = 0, game = 0;
  for (let f = 0; f < hz * 60; f++) { acc += dt; if (acc >= lr) { game += acc; acc %= lr; } }
  return game / 60000;
};

describe('프레임 상한 시간 계산(1.0.7 속도 버그)', () => {
  it('원래 Phaser 계산은 60Hz에서 약 1.5배 빠르다(버그 재현)', () => {
    expect(phaserOrig(60)).toBeGreaterThan(1.45);
    expect(phaserOrig(120)).toBeGreaterThan(1.2);
  });
  it.each([30, 60, 90, 120, 144, 240])('%iHz에서 게임 시간 = 실제 시간', (hz) => {
    expect(run(hz).speed).toBeCloseTo(1, 2);
  });
  it('초당 게임 횟수: 60Hz 60 · 120Hz 60 · 144Hz 72 · 30Hz 30', () => {
    expect(run(60).fps).toBeCloseTo(60, 0);
    expect(run(120).fps).toBeCloseTo(60, 0);
    expect(run(144).fps).toBeCloseTo(72, 0);
    expect(run(30).fps).toBeCloseTo(30, 0);
  });
});
