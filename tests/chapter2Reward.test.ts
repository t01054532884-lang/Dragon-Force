import { describe, expect, it } from 'vitest';
import { defaultProgress } from '../src/systems/Progress';
import { ch2ChestReward, settleCh2, type Ch2RunInput } from '../src/systems/chapter2Reward';

const run = (o: Partial<Ch2RunInput> = {}): Ch2RunInput => ({
  runId: 'r1', stage: 1, clear: true, ids: ['red', 'yellow', 'bahamut'], sec: 330,
  normalKills: 1200, eliteKills: 3, bossKilled: true, chest: { elite: true, mid: true, clear: true }, ...o,
});
const base = () => {
  const p = defaultProgress(0);
  const ds = { ...p.dragons };
  for (const id of ['red', 'yellow', 'bahamut'] as const) ds[id] = { ...ds[id], unlocked: true };
  return { ...p, dragons: ds };
};

describe('챕터 2 클리어 보상', () => {
  it('단계 상자 루비는 절반(10·15·50), 골드는 그대로, 5단계마다 레드 조각 5', () => {
    expect([1, 2, 3].map((t) => ch2ChestReward(1, t as 1 | 2 | 3).rubies)).toEqual([10, 15, 50]);
    expect([1, 2, 3].map((t) => ch2ChestReward(1, t as 1 | 2 | 3).gold)).toEqual([200, 300, 500]);
    expect(ch2ChestReward(5, 3).fragments).toBe(5);
    expect(ch2ChestReward(4, 3).fragments).toBe(0);
  });
  it('최초 클리어: 카드 2장씩 · 상자는 도달만(루비 0) · 행동력 선물 · 기록, 같은 runId는 한 번만', () => {
    const p = base();
    const a = settleCh2(p, run(), 1);
    expect(a.paid).toBe(true);
    expect(a.progress.rubies - p.rubies).toBe(0);
    expect(a.progress.ch2.reach).toEqual([11, 12, 13]);
    expect(a.progress.dragons.red.cards - p.dragons.red.cards).toBe(2);
    expect(a.progress.ch2.cleared).toContain(1);
    expect(a.progress.mailbox.granted).toContain('clear:ch2:easy:1');
    expect(a.progress.gold).toBeGreaterThan(p.gold);
    expect(settleCh2(a.progress, run(), 2).paid).toBe(false);
  });
  it('반복 클리어: 카드 1장, 상자·선물 다시 안 줌', () => {
    const a = settleCh2(base(), run(), 1).progress;
    const b = settleCh2(a, run({ runId: 'r2' }), 2);
    expect(b.progress.dragons.red.cards - a.dragons.red.cards).toBe(1);
    expect(b.progress.rubies).toBe(a.rubies);
    expect(b.rewards.some((x) => x.kind === 'gift')).toBe(false);
  });
  it('실패: 카드 0, 도달한 상자 칸만 기록', () => {
    const f = settleCh2(base(), run({ clear: false, bossKilled: false, chest: { elite: true, mid: false, clear: false } }), 1);
    expect(f.progress.dragons.red.cards).toBe(base().dragons.red.cards);
    expect(f.progress.rubies - base().rubies).toBe(0);
    expect(f.progress.ch2.reach).toEqual([11]);
    expect(f.progress.ch2.cleared).toEqual([]);
  });
  it('2-20 최초: 룬 10회권 + 영웅 정수 선물(챕터 1 선물 id와 따로)', () => {
    const a = settleCh2(base(), run({ stage: 20 }), 1);
    expect(a.progress.mailbox.granted).toEqual(expect.arrayContaining(['ch2:easy:20:runeTickets', 'ch2:easy:20:epicEssence', 'clear:ch2:easy:20']));
    expect(a.progress.mailbox.granted).not.toContain('rune10:easy:20');
  });
});

describe('챕터 2 미션', () => {
  it('클리어·처치·출전이 미션에 잡힘(실패는 클리어만 0), 같은 runId는 한 번만', () => {
    const p = base();
    const a = settleCh2(p, run({ normalKills: 320, eliteKills: 3 }), 1);
    const b = settleCh2(p, run({ clear: false, bossKilled: false, normalKills: 50, eliteKills: 1 }), 1);
    expect(JSON.stringify(a.progress.missions)).not.toBe(JSON.stringify(p.missions));
    expect(JSON.stringify(b.progress.missions)).not.toBe(JSON.stringify(p.missions));
    expect(JSON.stringify(a.progress.missions)).not.toBe(JSON.stringify(b.progress.missions));
    expect(settleCh2(a.progress, run({ normalKills: 320, eliteKills: 3 }), 2).progress.missions).toEqual(a.progress.missions);
  });
});
