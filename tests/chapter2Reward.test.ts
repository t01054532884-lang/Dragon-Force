import { describe, expect, it } from 'vitest';
import { defaultProgress } from '../src/systems/Progress';
import { ch2ChestReward, ch2ChestState, settleCh2, type Ch2RunInput } from '../src/systems/chapter2Reward';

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

describe('챕터 2 포기(관리자팀 12/22: 챕터 1 규칙 — 30초 전 골드 없음, 그 뒤 정산값의 50%)', () => {
  const gold = (r: ReturnType<typeof settleCh2>) => r.rewards.find((l) => l.kind === 'gold')?.amount ?? 0;
  const lose = (o: Partial<Ch2RunInput>) => run({ clear: false, bossKilled: false, chest: { elite: false, mid: false, clear: false }, normalKills: 40, eliteKills: 0, ...o });

  it('29초 포기 = 골드 0, 31초 포기 = 성벽 무너짐(같은 시간)과 같은 50%', () => {
    expect(gold(settleCh2(base(), lose({ quit: true, sec: 29, ms: 29_400 }), 1))).toBe(0);
    const q31 = gold(settleCh2(base(), lose({ quit: true, sec: 31, ms: 31_000 }), 1));
    const d31 = gold(settleCh2(base(), lose({ sec: 31, ms: 31_000 }), 1));
    expect(q31).toBeGreaterThan(0);
    expect(q31).toBe(d31);
  });

  it('29.6초는 반올림하면 30초지만 정확한 ms로 재서 0', () => {
    expect(gold(settleCh2(base(), lose({ quit: true, sec: 30, ms: 29_600 }), 1))).toBe(0);
  });

  it('성벽 무너짐은 30초 전이어도 50%(지금 그대로)', () => {
    expect(gold(settleCh2(base(), lose({ sec: 20, ms: 20_000 }), 1))).toBeGreaterThan(0);
  });

  it('엘리트 처치 뒤 포기: 엘리트 골드가 50%로 들어가고, 도달한 25% 상자는 그대로 기록', () => {
    const noElite = gold(settleCh2(base(), lose({ quit: true, sec: 160, ms: 160_000 }), 1));
    const r = settleCh2(base(), lose({ quit: true, sec: 160, ms: 160_000, eliteKills: 1, chest: { elite: true, mid: false, clear: false } }), 1);
    expect(gold(r)).toBeGreaterThan(noElite);
    expect(ch2ChestState(r.progress, 1).reached).toEqual([true, false, false]);
  });

  it('ch2QuitGold(확인 창 금액) = 실제 포기 정산 금액', async () => {
    const { ch2QuitGold } = await import('../src/systems/chapter2Reward');
    for (const ms of [12_000, 29_900, 30_000, 95_000]) {
      const inp = { stage: 3, ids: ['red', 'yellow', 'bahamut'] as Ch2RunInput['ids'], sec: Math.round(ms / 1000), ms, normalKills: 90, eliteKills: 1, bossKilled: false, chest: { elite: true, mid: false, clear: false } };
      expect(ch2QuitGold(base(), inp)).toBe(gold(settleCh2(base(), { ...inp, runId: 'x', clear: false, quit: true }, 1)));
    }
  });
});
