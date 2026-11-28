import { describe, expect, it } from 'vitest';
import { WINTER_2026 as EV } from '../src/data/events';
import { landingRotation, slotUnderPointer, wheelSpans } from '../src/ui/wheelMath';

// 겨울 축제 룰렛(1.0.5): 판이 멈춘 칸 = 실제로 지급된 보상 칸
describe('룰렛 판 각도', () => {
  const spans = wheelSpans(EV.roulette.map((r) => r.weight));
  it('칸은 한 바퀴를 빈틈없이 나눈다', () => {
    expect(spans[0].a0).toBeCloseTo(-Math.PI / 2);
    expect(spans.at(-1)!.a1).toBeCloseTo(Math.PI * 1.5);
  });
  it('어느 각도에서 시작해도, 칸 안 어느 자리로 멈춰도 화살표 아래는 당첨 칸', () => {
    for (const from of [0, 1.3, 5.9, 40.2, -3]) {
      EV.roulette.forEach((_, i) => {
        for (const frac of [-0.3, 0, 0.3]) {
          const to = landingRotation(spans, i, from, 6, frac);
          expect(to - from).toBeGreaterThanOrEqual(Math.PI * 12);
          expect(slotUnderPointer(spans, to)).toBe(i);
        }
      });
    }
  });
});
