import { describe, expect, it } from 'vitest';
import { decideSync, ownUploadLanded, paidTxMissing, pickSide, readMeta, saveHash, type CloudMeta } from '../src/systems/cloudSync';
import { defaultProgress, type PlayerProgress } from '../src/systems/Progress';

// 1.0.5(제작자 2026-11-29): "서버 기록과 이 기기 기록이 달라요" 고르기 창을 일반 사용자에게 띄우지 않는다
const base = (o: Partial<PlayerProgress> = {}): PlayerProgress => ({ ...defaultProgress(0), ...o });
const played = (runs: number, clears: number, o: Partial<PlayerProgress> = {}) => {
  const p = base(o);
  return { ...p, lifetime: { ...p.lifetime, runs, clears } };
};

describe('응답을 못 받은 내 업로드(앱이 꺼짐) → 고르기 아님', () => {
  const text = JSON.stringify({ a: 1, gold: 500 });
  const m: CloudMeta = { uid: 'u1', rev: 4, dirty: true, syncedAt: 0, pending: saveHash(text) };
  it('서버 다음 버전이 바로 그 저장이면 내 업로드', () => {
    expect(ownUploadLanded(m, 'u1', { rev: 5, save: text })).toBe(true);
  });
  it('다른 기기가 쓴 저장·버전이 둘 이상 앞섬·다른 계정은 아님', () => {
    expect(ownUploadLanded(m, 'u1', { rev: 5, save: text + ' ' })).toBe(false);
    expect(ownUploadLanded(m, 'u1', { rev: 6, save: text })).toBe(false);
    expect(ownUploadLanded(m, 'u2', { rev: 5, save: text })).toBe(false);
    expect(ownUploadLanded({ ...m, pending: undefined }, 'u1', { rev: 5, save: text })).toBe(false);
  });
  it('예전(1.0.4까지)에는 같은 상황이 고르기였다 — 원인 재현', () => {
    expect(decideSync(m, 'u1', { rev: 5 }, true)).toBe('choose');
  });
  it('지문은 기기 기억에 저장·복원된다', () => {
    expect(readMeta(JSON.stringify(m))?.pending).toBe(m.pending);
    expect(readMeta(JSON.stringify({ uid: 'u1', rev: 1, dirty: false, syncedAt: 0 }))?.pending).toBeUndefined();
  });
});

describe('둘 다 바뀌었으면 진행도가 많은 쪽을 자동 선택', () => {
  it('계정 경험치(판·클리어 누적)가 먼저', () => {
    expect(pickSide(played(30, 10), played(20, 12))).toBe('local');
    expect(pickSide(played(5, 1), played(9, 3))).toBe('remote');
  });
  it('경험치가 같으면 클리어 단계 수 → 드래곤 수', () => {
    const a = played(10, 5);
    const b = { ...played(10, 5), difficulty: { ...a.difficulty, easy: { ...a.difficulty.easy, cleared: [1, 2, 3] } } };
    expect(pickSide(a, b)).toBe('remote');
    const c = { ...a, dragons: { ...a.dragons, blue: { ...a.dragons.blue, unlocked: true } } };
    expect(pickSide(c, a)).toBe('local');
  });
  it('완전히 같으면 same(→ 조용히 서버 기록)', () => {
    expect(pickSide(played(3, 1), played(3, 1))).toBe('same');
  });
});

describe('결제 지급은 어느 쪽을 골라도 잃지 않음', () => {
  it('고르지 않은 쪽에만 있는 결제 거래 번호만 다시 받기 목록에', () => {
    const chosen = base({ txIds: ['iap:111', 'box:abc'] });
    const other = base({ txIds: ['iap:111', 'iap:222', 'pkg:starter_pack:333', 'pass:2026-12:premium:444', 'ndpass:nd1:bahamut:555', 'skinkey:666', 'rubypass:777', 'box:zzz', 'run:1'] });
    expect(paidTxMissing(chosen, other)).toEqual(['222', '333', '444', '555', '666', '777']);
  });
  it('고른 쪽 거래 기록이 가득 차 있으면(잘렸을 수 있음) 두 번 주지 않게 비움', () => {
    const full = base({ txIds: Array.from({ length: 50 }, (_, i) => `box:${i}`) });
    expect(paidTxMissing(full, base({ txIds: ['iap:9'] }))).toEqual([]);
  });
});
