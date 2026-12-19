import { describe, expect, it } from 'vitest';
import { FxBudget, METEOR_FX, relink } from '../src/systems/fxBudget';

// 1.1.0 (12/17 유저 제보): 쿨감이 쌓이면 메테오 예고 원·그림자 사슬이 안 사라지고 겹쳐 화면을 덮던 것
describe('전투 그림 개수 상한', () => {
  it('상한까지만 만들고, 지우면 다시 만들 수 있음', () => {
    const b = new FxBudget(3);
    expect([b.take(), b.take(), b.take(), b.take()]).toEqual([true, true, true, false]);
    expect(b.count).toBe(3);
    b.release();
    expect(b.take()).toBe(true);
    for (let i = 0; i < 10; i++) b.release();
    expect(b.count).toBe(0); // 지우기를 더 불러도 음수가 되지 않음
  });

  it('쿨감 누적 메테오(1.3초마다 2개, 예고 0.7초 + 불바닥 0.7초)를 1분 돌려도 예고·불바닥은 각각 3개를 넘지 않음', () => {
    const marks = new FxBudget(METEOR_FX.marks);
    const grounds = new FxBudget(METEOR_FX.grounds);
    const events: { at: number; run: () => void }[] = [];
    let maxMarks = 0;
    let maxGrounds = 0;
    for (let t = 0; t < 60_000; t += 1300) {
      for (let i = 0; i < 2; i++) {
        const m = marks.take();
        events.push({ at: t + 700, run: () => {
          if (m) marks.release();
          if (grounds.take()) events.push({ at: t + 1400, run: () => grounds.release() });
        } });
      }
      // 시간 순서대로 지난 일 처리
      events.sort((a, b) => a.at - b.at);
      while (events.length && events[0].at <= t + 1300) events.shift()!.run();
      maxMarks = Math.max(maxMarks, marks.count);
      maxGrounds = Math.max(maxGrounds, grounds.count);
    }
    expect(maxMarks).toBeLessThanOrEqual(METEOR_FX.marks);
    expect(maxGrounds).toBeLessThanOrEqual(METEOR_FX.grounds);
  });

  it('12/20 제보: 쿨감 0.05배(0.135초마다 2개)를 1분 돌려도 운석 4·착탄 연출 4·파편 그림 12를 넘지 않고, 넘는 파편도 모두 날아감', () => {
    const rocks = new FxBudget(METEOR_FX.rocks);
    const impacts = new FxBudget(METEOR_FX.impacts);
    const shards = new FxBudget(METEOR_FX.shards);
    const events: { at: number; run: () => void }[] = [];
    let maxR = 0;
    let maxI = 0;
    let maxS = 0;
    let flying = 0;
    let made = 0;
    const step = 135;
    for (let t = 0; t < 60_000; t += step) {
      for (let i = 0; i < 2; i++) {
        const r = rocks.take();
        events.push({ at: t + 700, run: () => {
          if (r) rocks.release();
          if (impacts.take()) events.push({ at: t + 700 + 640, run: () => impacts.release() });
          for (let k = 0; k < 6; k++) {
            made++;
            flying++;
            const shown = shards.take();
            events.push({ at: t + 700 + 520, run: () => {
              flying--;
              if (shown) shards.release();
            } });
          }
        } });
      }
      events.sort((a, b) => a.at - b.at);
      while (events.length && events[0].at <= t + step) events.shift()!.run();
      maxR = Math.max(maxR, rocks.count);
      maxI = Math.max(maxI, impacts.count);
      maxS = Math.max(maxS, shards.count);
    }
    expect(maxR).toBeLessThanOrEqual(METEOR_FX.rocks);
    expect(maxI).toBeLessThanOrEqual(METEOR_FX.impacts);
    expect(maxS).toBeLessThanOrEqual(METEOR_FX.shards);
    expect(made).toBeGreaterThan(5000); // 그림을 줄여도 파편 수(판정)는 그대로
    expect(flying).toBeGreaterThan(METEOR_FX.shards); // 끝난 시점에도 그림보다 많은 파편이 날고 있음
  });

  it('예고 표시는 옅고 범위보다 작음', () => {
    expect(METEOR_FX.markAlpha).toBeLessThanOrEqual(0.25);
    expect(METEOR_FX.markScale).toBeLessThan(1);
  });
});

describe('그림자 사슬 다시 걸기', () => {
  it('유지 중에 다시 걸면 빠진 적의 사슬 그림은 지울 목록으로(예전엔 그 자리에 멈춘 채 남음)', () => {
    const old = [{ e: 'A', ts: 'imgA', left: 1500 }, { e: 'B', ts: 'imgB', left: 1500 }];
    const r = relink(old, ['B', 'C'], 4000);
    expect(r.links).toEqual([{ e: 'B', left: 4000, ts: 'imgB' }, { e: 'C', left: 4000 }]);
    expect(r.drop).toEqual(['imgA']);
  });

  it('같은 적이면 그림을 이어 쓰고 지우지 않음', () => {
    const r = relink([{ e: 'A', ts: 'imgA' }], ['A'], 3000);
    expect(r.links).toEqual([{ e: 'A', left: 3000, ts: 'imgA' }]);
    expect(r.drop).toEqual([]);
  });

  it('쿨감 누적(대기 2.5초 < 유지 4초)으로 20번 다시 걸어도 남는 그림은 사슬 수만큼', () => {
    let links: { e: number; ts?: number; left: number }[] = [];
    const alive = new Set<number>();
    let nextImg = 0;
    for (let cast = 0; cast < 20; cast++) {
      const r = relink(links, [cast % 5, (cast + 2) % 5], 4000);
      for (const d of r.drop) alive.delete(d);
      links = r.links.map((k) => {
        if (k.ts != null) return k as { e: number; ts: number; left: number };
        const ts = nextImg++;
        alive.add(ts);
        return { ...k, ts };
      });
      expect(alive.size).toBe(links.length);
    }
    expect(alive.size).toBe(2);
  });
});
