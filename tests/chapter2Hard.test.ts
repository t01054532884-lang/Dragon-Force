import { describe, expect, it } from 'vitest';
import { defaultProgress, mergeSides, sanitize, type PlayerProgress } from '../src/systems/Progress';
import { CH2_DIFF, ch2Stage } from '../src/data/chapter2';
import { ch2ChestReward, settleCh2, type Ch2RunInput } from '../src/systems/chapter2Reward';
import { CH2_HARD_OPEN_SEEN, CH2_HARD_UNLOCK_AT, ch2HardOpenBanner, ch2HardUnlocked, ch2MaxOpen, ch2Save, ch2StageOpen, markCh2HardOpenSeen } from '../src/systems/chapter2Unlock';

const open = (easy: number[] = [], hard: number[] = []): PlayerProgress => {
  const p = defaultProgress(0);
  const ds = { ...p.dragons };
  for (const id of ['red', 'yellow', 'bahamut'] as const) ds[id] = { ...ds[id], unlocked: true };
  return { ...p, dragons: ds, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: [20] } }, ch2: { ...p.ch2, cleared: easy, hard: { cleared: hard, chests: [], reach: [] } } };
};
const run = (o: Partial<Ch2RunInput> = {}): Ch2RunInput => ({
  runId: 'h1', stage: 1, diff: 'hard', clear: true, ids: ['red', 'yellow', 'bahamut'], sec: 330,
  normalKills: 1200, eliteKills: 3, bossKilled: true, chest: { elite: true, mid: true, clear: true }, ...o,
});

describe('챕터 2 어려움 뼈대', () => {
  it('권장 = 쉬움 × 1.5, 저장 키 ch2:hard:<n>', () => {
    expect(ch2Stage(1, 'hard').recCp).toBe(Math.round(ch2Stage(1).recCp * 1.5));
    expect(ch2Stage(20, 'hard').recCp).toBe(Math.round(ch2Stage(20).recCp * 1.5));
    expect(ch2Stage(3, 'hard').saveKey).toBe('ch2:hard:3');
    expect(ch2Stage(3).saveKey).toBe('ch2:easy:3');
    expect(ch2Stage(3).diff).toBe('easy');
  });
  it('어려움은 쉬움 2-10을 깨야 2-1부터 차례로', () => {
    const nine = Array.from({ length: 9 }, (_, i) => i + 1);
    expect(ch2HardUnlocked(open(nine))).toBe(false);
    expect(ch2MaxOpen(open(nine), 'hard')).toBe(0);
    expect(ch2StageOpen(open(nine), 1, 'hard')).toBe(false);
    const ten = [...nine, CH2_HARD_UNLOCK_AT];
    expect(ch2HardUnlocked(open(ten))).toBe(true);
    expect(ch2MaxOpen(open(ten), 'hard')).toBe(1);
    expect(ch2StageOpen(open(ten, [1, 2]), 3, 'hard')).toBe(true);
    expect(ch2StageOpen(open(ten, [1, 2]), 4, 'hard')).toBe(false);
    // 쉬움 진행은 어려움 기록과 따로
    expect(ch2MaxOpen(open(ten, [1, 2, 3, 4, 5]))).toBe(11);
  });
  it('어려움 열림 배너는 한 번', () => {
    const p = open(Array.from({ length: 10 }, (_, i) => i + 1));
    expect(ch2HardOpenBanner(p)).toBe(true);
    const seen = markCh2HardOpenSeen(p);
    expect(seen.mailbox.granted).toContain(CH2_HARD_OPEN_SEEN);
    expect(ch2HardOpenBanner(seen)).toBe(false);
  });
  it('어려움 보상: 상자 15 · 25 · 75 / 360 · 540 · 900, 레드 조각 10', () => {
    expect([1, 2, 3].map((t) => ch2ChestReward(1, t as 1 | 2 | 3, 'hard').rubies)).toEqual([15, 25, 75]);
    expect([1, 2, 3].map((t) => ch2ChestReward(1, t as 1 | 2 | 3, 'hard').gold)).toEqual([360, 540, 900]);
    expect(ch2ChestReward(5, 3, 'hard').fragments).toBe(10);
    // 20단계 합: 상자 2,300 + 첫 클리어 1,950
    const chest = Array.from({ length: 20 }, (_, i) => [1, 2, 3].reduce((s, t) => s + ch2ChestReward(i + 1, t as 1 | 2 | 3, 'hard').rubies, 0)).reduce((a, b) => a + b, 0);
    const first = Array.from({ length: 20 }, (_, i) => CH2_DIFF.hard.firstRubies(i + 1)).reduce((a, b) => a + b, 0);
    expect(chest).toBe(2300);
    expect(first).toBe(1950);
  });
  it('어려움 최초 클리어: 카드 3장 · 첫 클리어 루비 · 어려움 기록만 · 선물 2배', () => {
    const p = open(Array.from({ length: 10 }, (_, i) => i + 1), [1, 2, 3, 4]);
    const a = settleCh2(p, run({ stage: 5 }), 1);
    expect(a.paid).toBe(true);
    expect(a.progress.dragons.red.cards - p.dragons.red.cards).toBe(3);
    expect(ch2Save(a.progress, 'hard').cleared).toContain(5);
    expect(a.progress.ch2.cleared).not.toContain(11);
    expect(a.progress.ch2.cleared).toEqual(p.ch2.cleared);
    expect(a.progress.mailbox.granted).toContain('clear:ch2:hard:5');
    const t = a.progress.mailbox.gifts.find((g) => g.id === 'ch2:hard:5:tickets');
    expect(t?.amount).toBe(6);
    expect(t?.title).toBe('무료 드래곤 개봉권 6장');
    // 루비 = 첫 클리어 200(상자는 로비에서 받음)
    expect(a.progress.rubies - p.rubies).toBe(200);
    expect(ch2Save(a.progress, 'hard').reach).toEqual([51, 52, 53]);
    // 반복: 카드 2장, 첫 클리어 루비 없음
    const b = settleCh2(a.progress, run({ runId: 'h2', stage: 5 }), 2);
    expect(b.progress.dragons.red.cards - a.progress.dragons.red.cards).toBe(2);
    expect(b.progress.rubies).toBe(a.progress.rubies);
  });
  it('예전 저장(ch2.hard 없음)은 빈 기록, 두 기기 합치면 어려움도 합침', () => {
    const raw = JSON.parse(JSON.stringify(open([1, 2])));
    delete raw.ch2.hard;
    delete raw.ch2.reach;
    const s = sanitize(raw);
    expect(s.ch2.hard).toEqual({ cleared: [], chests: [], reach: [] });
    const a = open([1], [1, 2]);
    const b = open([1, 2], [3]);
    const m = mergeSides(a, b);
    expect(m.ch2.cleared).toEqual([1, 2]);
    expect(m.ch2.hard?.cleared).toEqual([1, 2, 3]);
  });
});
