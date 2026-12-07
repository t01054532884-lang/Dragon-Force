import { describe, expect, it } from 'vitest';
import {
  claimAttendance, defaultProgress, eventState, grantXmasCatchup, loadProgress, mergeSides, SAVE_KEY, saveProgress,
  XMAS_CATCHUP_ID, xmasCatchupDays, xmasCatchupRelease, type PlayerProgress, type Store,
} from '../src/systems/Progress';
import { claimOne, pendingGifts } from '../src/systems/Mailbox';
import { WINTER_2026 } from '../src/data/events';

// iOS 크리스마스 출석 보정(1.0.9, 제작자 12/6 확정 1안): 12/10 ~ 출시 전날 못 받은 날 루비 합계를 선물함으로 1회
const KST = (s: string) => Date.parse(`${s}+09:00`);
const at = (d: string) => KST(`${d}T12:00:00`);
const mem = (): Store => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};
/** 그날 출석 받기(토스 등에서 받은 기록) */
const attend = (p: PlayerProgress, ...days: string[]) => days.reduce((q, d) => {
  const r = claimAttendance(q, at(d));
  if (!r.ok) throw new Error(d);
  return r.progress;
}, p);
const gift = (p: PlayerProgress) => p.mailbox.gifts.find((g) => g.id === XMAS_CATCHUP_ID);

describe('iOS 크리스마스 출석 보정', () => {
  it('출시 12/12: 12/10·12/11 → 100+150 = 250', () => {
    const r = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-12'), null);
    expect(r.days).toEqual([1, 2]);
    expect(r.rubies).toBe(250);
    expect(gift(r.progress)).toMatchObject({ kind: 'rubies', amount: 250, title: '크리스마스 출석 보정', expiresAt: null });
    expect(r.progress.mailbox.granted).toContain(XMAS_CATCHUP_ID);
  });

  it('출시 12/20: 12/10~12/19 열흘 → 2,300', () => {
    const r = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-20'), null);
    expect(r.days).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(r.rubies).toBe(2300);
  });

  it('출시일 상수가 있으면 그날 기준(늦게 연 사람도 출시 전날까지만)', () => {
    const r = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-28'), '2026-12-20T00:00:00+09:00');
    expect(r.rubies).toBe(2300);
    // 출시일보다 먼저 연 사람(TestFlight)은 처음 연 날 기준
    expect(xmasCatchupRelease(at('2026-12-12'), '2026-12-20T00:00:00+09:00')).toBe(KST('2026-12-12T00:00:00'));
  });

  it('12/31 이후 처음 열어도 12/10~12/31 범위만(최대 5,650)', () => {
    const r = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2027-01-05'), null);
    expect(r.days.length).toBe(22);
    expect(r.rubies).toBe(5650);
  });

  it('이미 받은 날(토스·클라우드 병합 기록)은 빼고 계산', () => {
    const p = attend(defaultProgress(at('2026-12-01')), '2026-12-10', '2026-12-12', '2026-12-16');
    const r = grantXmasCatchup(p, at('2026-12-20'), null);
    expect(r.days).toEqual([2, 4, 5, 6, 8, 9, 10]);
    expect(r.rubies).toBe(2300 - 100 - 200 - 500);
    expect(eventState(r.progress).attendance).toEqual(eventState(p).attendance); // 출석한 날 목록은 그대로
  });

  it('두 번 열어도(저장 후 다시 읽어도) 한 번만', () => {
    const s = mem();
    const first = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-20'), null);
    saveProgress(s, first.progress);
    const again = grantXmasCatchup(loadProgress(s), at('2026-12-21'), null);
    expect(again.done).toBe(false);
    expect(again.rubies).toBe(0);
    expect(again.progress.mailbox.gifts.filter((g) => g.id === XMAS_CATCHUP_ID).length).toBe(1);
    // 받은 뒤에도 다시 생기지 않음
    const c = claimOne(again.progress, XMAS_CATCHUP_ID, at('2026-12-21'));
    expect(c.ok).toBe(true);
    expect(c.progress.rubies - again.progress.rubies).toBe(2300);
    expect(grantXmasCatchup(c.progress, at('2026-12-22'), null).done).toBe(false);
    expect(pendingGifts(c.progress.mailbox, at('2026-12-22')).some((g) => g.id === XMAS_CATCHUP_ID)).toBe(false);
  });

  it('출석 시작 전에 처음 열면 0 — 표시만 남겨 나중에 다시 계산하지 않음', () => {
    const r = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-08'), null);
    expect(r).toMatchObject({ rubies: 0, done: true });
    expect(gift(r.progress)).toBeUndefined();
    expect(grantXmasCatchup(r.progress, at('2026-12-20'), null).done).toBe(false);
  });

  it('모든 날을 이미 받았으면 선물 없음', () => {
    const p = attend(defaultProgress(at('2026-12-01')), '2026-12-10', '2026-12-11');
    expect(xmasCatchupDays(p, KST('2026-12-12T00:00:00'))).toEqual([]);
    expect(gift(grantXmasCatchup(p, at('2026-12-12'), null).progress)).toBeUndefined();
  });
});

describe('1.0.9 보정 범위: 12/10 ~ min(처음 연 날 전날, 12/13) — 관리자팀 12/7', () => {
  const fresh = () => defaultProgress(at('2026-12-01'));
  it('상한 상수는 12/14 00:00 KST(제외 경계)', () => {
    expect(Date.parse(WINTER_2026.catchupEndCapKst!)).toBe(KST('2026-12-14T00:00:00'));
  });
  it('12/10에 처음 열면 0', () => {
    expect(grantXmasCatchup(fresh(), at('2026-12-10')).rubies).toBe(0);
  });
  it('12/12에 처음 열면 12/10·11 → 250', () => {
    const r = grantXmasCatchup(fresh(), at('2026-12-12'));
    expect(r.days).toEqual([1, 2]);
    expect(r.rubies).toBe(250);
  });
  it('12/20에 처음 열어도 12/10~13 4일치 → 700(상한)', () => {
    const r = grantXmasCatchup(fresh(), at('2026-12-20'));
    expect(r.days).toEqual([1, 2, 3, 4]);
    expect(r.rubies).toBe(700);
  });
  it('이미 받은 날(토스 등)은 빼고', () => {
    const p = attend(fresh(), '2026-12-11', '2026-12-13');
    const r = grantXmasCatchup(p, at('2026-12-20'));
    expect(r.days).toEqual([1, 3]);
    expect(r.rubies).toBe(100 + 200);
  });
});

describe('클라우드 병합: 출석한 날 합집합 · 보정 지급 여부 OR', () => {
  it('다른 쪽에서 보정을 받았으면(수령) 고른 쪽도 지급한 것으로', () => {
    const ios = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-20'), null).progress;
    const claimed = claimOne(ios, XMAS_CATCHUP_ID, at('2026-12-20')).progress;
    const toss = attend(defaultProgress(at('2026-12-01')), '2026-12-21');
    const m = mergeSides(toss, claimed);
    expect(m.mailbox.granted).toContain(XMAS_CATCHUP_ID);
    expect(grantXmasCatchup(m, at('2026-12-22'), null).done).toBe(false);
  });

  it('고른 쪽에 이미 표시가 있으면 그대로(OR)', () => {
    const ios = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-20'), null).progress;
    const m = mergeSides(ios, defaultProgress(at('2026-12-01')));
    expect(m.mailbox.granted.filter((x) => x === XMAS_CATCHUP_ID).length).toBe(1);
    expect(gift(m)?.amount).toBe(2300);
  });

  it('다른 쪽 보정이 아직 안 받은 상태면 표시를 옮기지 않고, 합친 출석 기록으로 다시 계산(토스에서 받은 날 중복 없음)', () => {
    const iosEarly = grantXmasCatchup(defaultProgress(at('2026-12-01')), at('2026-12-20'), null).progress; // 2,300(토스 기록 모르고 계산)
    const toss = attend(defaultProgress(at('2026-12-01')), '2026-12-10', '2026-12-16');
    const m = mergeSides(toss, iosEarly); // 토스 저장을 고름
    expect(m.mailbox.granted).not.toContain(XMAS_CATCHUP_ID);
    const r = grantXmasCatchup(m, at('2026-12-20'), null);
    expect(r.rubies).toBe(2300 - 100 - 500);
  });

  it('출석한 날은 두 쪽 합집합', () => {
    const a = attend(defaultProgress(at('2026-12-01')), '2026-12-10');
    const b = attend(defaultProgress(at('2026-12-01')), '2026-12-11', '2026-12-10');
    expect([...eventState(mergeSides(a, b)).attendance].sort()).toEqual(['2026-12-10', '2026-12-11']);
    // 고른 쪽에 이벤트 기록이 없어도 다른 쪽 출석한 날은 가져옴(룰렛 기록은 가져오지 않음)
    const fresh = defaultProgress(at('2026-12-01'));
    const m = mergeSides(fresh, b);
    expect(eventState(m).attendance.length).toBe(2);
    expect(eventState(m).spinsUsed).toBe(0);
    expect(m.rubies).toBe(fresh.rubies);
  });
});
