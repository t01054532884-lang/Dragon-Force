import { describe, expect, it } from 'vitest';
import { defaultProgress, mergeSides, sanitize, type PlayerProgress } from '../src/systems/Progress';
import { ch2ChestClaimable, ch2ChestState, claimCh2Chest, settleCh2, type Ch2RunInput } from '../src/systems/chapter2Reward';

const base = (): PlayerProgress => {
  const p = defaultProgress(0);
  const ds = { ...p.dragons };
  for (const id of ['red', 'yellow', 'bahamut'] as const) ds[id] = { ...ds[id], unlocked: true };
  return { ...p, dragons: ds };
};
const run = (o: Partial<Ch2RunInput> = {}): Ch2RunInput => ({
  runId: 'r1', stage: 5, clear: true, ids: ['red', 'yellow', 'bahamut'], sec: 330,
  normalKills: 1200, eliteKills: 3, bossKilled: true, chest: { elite: true, mid: true, clear: true }, ...o,
});

describe('챕터 2 단계 상자(로비에서 받기, 12/22)', () => {
  it('판 끝에는 도달만, 로비에서 칸마다 받음: 쉬움 10 · 15 · 50, 5단계 100% 칸 레드 조각 5', () => {
    const a = settleCh2(base(), run(), 1).progress;
    expect(ch2ChestState(a, 5)).toEqual({ reached: [true, true, true], claimed: [false, false, false], rubies: [10, 15, 50] });
    expect(ch2ChestClaimable(a)).toBe(3);
    const r0 = a.rubies;
    const c1 = claimCh2Chest(a, 5, 'easy', 0);
    expect(c1.ok).toBe(true);
    expect(c1.progress.rubies - r0).toBe(10);
    expect(c1.gold).toBe(200);
    const c3 = claimCh2Chest(c1.progress, 5, 'easy', 2);
    expect(c3.rubies).toBe(50);
    expect(c3.fragments).toBe(5);
    expect(c3.progress.dragons.red.fragments).toBe(c1.progress.dragons.red.fragments + 5);
    expect(ch2ChestState(c3.progress, 5).claimed).toEqual([true, false, true]);
    expect(ch2ChestClaimable(c3.progress)).toBe(1);
  });
  it('두 번 받기 · 도달 전 받기는 안 됨(저장 그대로)', () => {
    const a = settleCh2(base(), run({ clear: false, bossKilled: false, chest: { elite: true, mid: false, clear: false } }), 1).progress;
    expect(claimCh2Chest(a, 5, 'easy', 1).ok).toBe(false);
    expect(claimCh2Chest(a, 5, 'easy', 1).progress).toBe(a);
    const c = claimCh2Chest(a, 5, 'easy', 0);
    const again = claimCh2Chest(c.progress, 5, 'easy', 0);
    expect(again.ok).toBe(false);
    expect(again.progress.rubies).toBe(c.progress.rubies);
    // 다시 깨도 받은 칸은 다시 안 생김
    const b = settleCh2(c.progress, run({ runId: 'r2' }), 2).progress;
    expect(ch2ChestState(b, 5).claimed).toEqual([true, false, false]);
    expect(ch2ChestClaimable(b)).toBe(2);
  });
  it('쉬움과 어려움 상자는 따로: 어려움 15 · 25 · 75', () => {
    const a = settleCh2(base(), run({ diff: 'hard' }), 1).progress;
    expect(ch2ChestState(a, 5, 'easy').reached).toEqual([false, false, false]);
    expect(ch2ChestState(a, 5, 'hard').rubies).toEqual([15, 25, 75]);
    expect(ch2ChestClaimable(a, 'hard')).toBe(3);
    expect(ch2ChestClaimable(a, 'easy')).toBe(0);
    const c = claimCh2Chest(a, 5, 'hard', 2);
    expect(c.rubies).toBe(75);
    expect(c.fragments).toBe(10);
    expect(claimCh2Chest(c.progress, 5, 'easy', 2).ok).toBe(false);
  });
  it('예전 저장: 판 끝에 이미 받은 칸(chests)은 받은 것으로, reach 없어도 됨', () => {
    const raw = JSON.parse(JSON.stringify(base()));
    raw.ch2 = { cleared: [5], chests: [51, 52, 53] };
    const p = sanitize(raw);
    expect(ch2ChestState(p, 5)).toEqual({ reached: [true, true, true], claimed: [true, true, true], rubies: [10, 15, 50] });
    expect(ch2ChestClaimable(p)).toBe(0);
  });
  it('클라우드 합치기: 다른 기기에서 도달한 칸은 받을 수 있고, 받은 칸은 다시 못 받음', () => {
    const a = claimCh2Chest(settleCh2(base(), run(), 1).progress, 5, 'easy', 0).progress; // 이 기기: 도달 3 · 25% 받음
    const b = settleCh2(base(), run({ stage: 6, runId: 'x' }), 1).progress; // 다른 기기: 2-6 도달
    const m = mergeSides(a, b);
    expect(ch2ChestState(m, 5).claimed).toEqual([true, false, false]);
    expect(ch2ChestState(m, 6).reached).toEqual([true, true, true]);
    expect(claimCh2Chest(m, 5, 'easy', 0).ok).toBe(false);
    expect(claimCh2Chest(m, 6, 'easy', 1).ok).toBe(true);
    expect(ch2ChestClaimable(m)).toBe(5);
  });
});
