import { describe, expect, it } from 'vitest';
import { WINTER_2026 as EV } from '../src/data/events';
import {
  claimAllGiftsWithEssence, defaultProgress, eventState, loadProgress, SAVE_KEY, saveProgress, settleRun, spinRoulette,
  type PlayerProgress, type RunRecord, type Store,
} from '../src/systems/Progress';
import { pendingGifts } from '../src/systems/Mailbox';

// 1.1.0 전체 흐름 한 바퀴(관리자팀 12/10): 새 저장 · 1.0.9 저장 이어받기 → 룰렛 누적 보상이 선물함으로, 한 번만
const KST = (s: string) => Date.parse(`${s}+09:00`);
const DEC12 = KST('2026-12-12T12:00:00');
const mem = (): Store => {
  const d = new Map<string, string>();
  return { getItem: (k) => d.get(k) ?? null, setItem: (k, v) => void d.set(k, v) };
};
const run = (): RunRecord => ({ stageId: 1, cleared: false, elapsedMs: 120_000, normalKills: 50, eliteKills: 0, dragonId: 'red', outcome: 'dead' });
const battles = (p: PlayerProgress, n: number, tag: string) => {
  let q = p;
  for (let i = 0; i < n; i++) q = settleRun(q, `${tag}${i}`, 10, undefined, run(), DEC12).progress;
  return q;
};
const spinAll = (p: PlayerProgress) => {
  let q = p;
  for (;;) {
    const r = spinRoulette(q, DEC12);
    if (!r.ok) return q;
    q = r.progress;
  }
};
const msGifts = (p: PlayerProgress) => p.mailbox.gifts.filter((g) => g.id.startsWith(`roulette-ms:${EV.id}:`)).map((g) => `${g.id.split(':').slice(2).join(':')}/${g.kind}/${g.amount}`).sort();

describe('1.1.0 흐름: 새 저장', () => {
  it('룰렛 30회 → 누적 보상 5·10·20·30(+영웅 정수)이 선물함에, 모두 받기 한 번만', () => {
    let p = spinAll(battles(defaultProgress(DEC12), 150, 'n'));
    expect(eventState(p).spinsUsed).toBe(30);
    expect(msGifts(p)).toEqual(['10/rubies/200', '20/rubies/400', '30/rubies/700', '30:essence/epicEssence/1', '5/rubies/100'].sort());
    const rubies = p.rubies;
    const c = claimAllGiftsWithEssence(p, DEC12, () => 0.5);
    p = c.progress;
    expect(p.rubies - rubies).toBe(100 + 200 + 400 + 700);
    expect(c.essences).toHaveLength(1);
    expect(pendingGifts(p.mailbox, DEC12).filter((g) => g.id.startsWith('roulette-ms:'))).toEqual([]);
    // 다시 받기·다시 돌리기: 더 안 들어옴
    const again = claimAllGiftsWithEssence(p, DEC12, () => 0.5);
    expect(again.progress.rubies).toBe(p.rubies);
    expect(spinRoulette(p, DEC12).ok).toBe(false);
  });
});

describe('1.1.0 흐름: 1.0.9 저장 이어받기', () => {
  /** 1.0.9 모양 저장: 룰렛 12회(5·10 누적은 1.0.9가 바로 지급함), 1.1.0 새 칸(dailyPopDay·열쇠 buys·epicEssence) 없음 */
  const save109 = () => {
    let p = spinAll(battles(defaultProgress(DEC12), 60, 'o')); // 12회
    expect(eventState(p).spinsUsed).toBe(12);
    // 1.0.9는 누적 보상을 바로 줬음 → 선물함에 없고 milestones에만 기록
    p = { ...p, mailbox: { ...p.mailbox, gifts: p.mailbox.gifts.filter((g) => !g.id.startsWith('roulette-ms:')) } };
    const raw = JSON.parse(JSON.stringify(p)) as Record<string, unknown>;
    return raw;
  };
  it('불러온 뒤 5·10은 다시 안 주고, 20·30만 선물함으로', () => {
    const s = mem();
    s.setItem(SAVE_KEY, JSON.stringify(save109()));
    let p = loadProgress(s);
    expect(eventState(p).milestones).toEqual([5, 10]);
    p = spinAll(battles(p, 90, 'm'));
    expect(eventState(p).spinsUsed).toBe(30);
    expect(msGifts(p)).toEqual(['20/rubies/400', '30/rubies/700', '30:essence/epicEssence/1'].sort());
    // 저장 → 다시 불러와도 선물 그대로(영웅 정수 선물이 보정에서 빠지지 않음)
    saveProgress(s, p);
    expect(msGifts(loadProgress(s))).toEqual(msGifts(p));
  });
});
