import { describe, expect, it } from 'vitest';
import { ND_PASS, ND_REMOTE_MAX_DAYS, ND_REWARDS, ndEnd, ndOpen, ndPaidShown, ndValuePct, setNdRemoteEnd } from '../src/data/ndPass';
import { canBuy, iapPeriodKey, iapProduct } from '../src/data/iap';
import { choosePick, claimNd, grantVerifiedNdPass, ndCellState, ndLevel, ndPointsTo, ndRec, pickLocked, syncNd } from '../src/systems/NdPass';
import { defaultProgress, sanitize, settleRun, type PlayerProgress } from '../src/systems/Progress';
import { applyServerGrant } from '../src/systems/Purchases';

// 신규 드래곤 패스(1.0.5, docs/NEW_DRAGON_PASS.md)
const T0 = ND_PASS.start + 3_600_000; // 기간 첫날
const DAY = 86_400_000;
const withXp = (p: PlayerProgress, clears: number): PlayerProgress => ({ ...p, lifetime: { ...p.lifetime, runs: p.lifetime.runs + clears, clears: p.lifetime.clears + clears } });
const started = () => syncNd(defaultProgress(T0 - 10 * DAY), T0);
const maxed = (p: PlayerProgress) => withXp(p, Math.ceil(ndPointsTo(ND_PASS.levels) / 100) + 1);

describe('신규 드래곤 패스 데이터', () => {
  it('63일(1.1.3 53일 → 12/24 63일) · 20레벨 · 합계 9,025P', () => {
    expect(ndEnd() - ND_PASS.start).toBe(63 * DAY);
    expect(ndPointsTo(20)).toBe(9025);
    expect(ND_REWARDS.free.length).toBe(20);
    expect(ND_REWARDS.pass.length).toBe(20);
  });
  it('기간 연장(제작자 2026-12-17 · 12/24): 2027-02-01 0시(KST)에 끝남(1/31 밤까지) — 1/22 이후에도 열림, 판매도 그때까지', () => {
    const end = Date.parse('2027-02-01T00:00:00+09:00');
    expect(ndOpen(Date.parse('2027-01-22T00:00:00+09:00'))).toBe(true);
    expect(ndEnd()).toBe(end);
    expect(ndOpen(Date.parse('2026-12-22T00:00:00+09:00'))).toBe(true);
    expect(ndOpen(end - 1)).toBe(true);
    expect(ndOpen(end)).toBe(false);
    expect(canBuy(ND_PASS.productId.pass, [], end - 1)).toEqual({ ok: true });
    expect(canBuy(ND_PASS.productId.pass, [], end)).toEqual({ ok: false, reason: 'closed' });
  });
  it('원격 종료일(version.json ndPassEnd): 같은 패스 id면 늦추기만, 최대 62일, 이상한 값·다른 id·이른 날짜는 무시 — 앱과 서버 canBuy가 함께 따름', () => {
    const base = Date.parse('2027-02-01T00:00:00+09:00');
    const later = Date.parse('2027-02-22T00:00:00+09:00');
    try {
      expect(setNdRemoteEnd({ id: 'nd1', end: '2027-02-22T00:00:00+09:00' })).toBe(later);
      expect(ndOpen(later - 1)).toBe(true);
      expect(ndOpen(later)).toBe(false);
      expect(canBuy(ND_PASS.productId.bahamut, [], later - 1)).toEqual({ ok: true });
      expect(canBuy(ND_PASS.productId.bahamut, [], later)).toEqual({ ok: false, reason: 'closed' });
      expect(setNdRemoteEnd({ id: 'nd1', end: '2026-12-01T00:00:00+09:00' })).toBe(base); // 줄이기 불가
      expect(setNdRemoteEnd({ id: 'nd2', end: '2027-02-22T00:00:00+09:00' })).toBe(base); // 다음 회차 값
      expect(setNdRemoteEnd({ id: 'nd1', end: 'not a date' })).toBe(base);
      expect(setNdRemoteEnd('2027-02-22')).toBe(base);
      expect(setNdRemoteEnd(undefined)).toBe(base); // 못 받음 = 앱 상수
      expect(setNdRemoteEnd({ id: 'nd1', end: '2030-01-01T00:00:00+09:00' })).toBe(base + ND_REMOTE_MAX_DAYS * DAY);
    } finally {
      setNdRemoteEnd(null);
    }
    expect(ndEnd()).toBe(base);
  });
  it('유료 줄(영웅 고르기·신규 패스·구매 버튼): 결제 앱에서 현금 칸이 켜지면 — 토스도 보임(1.1.2는 iOS 고정이라 빠졌음), 웹은 무료 줄만', () => {
    expect(ndPaidShown('ios', true)).toBe(true);
    expect(ndPaidShown('toss', true)).toBe(true);
    expect(ndPaidShown('toss', false)).toBe(false); // 토스 결제 미지원·꺼짐
    expect(ndPaidShown('android', true)).toBe(true);
    expect(ndPaidShown('web', true)).toBe(false);
    expect(ndPaidShown('web', true, true)).toBe(true); // 개발 서버 ?dev=1
  });
  it('무료 줄 기어스 조각 60(희귀 해금량) · 신규 패스 줄 고른 영웅 조각 100(5·10·15·20레벨) · 루비 1,500', () => {
    const sum = (t: 'free' | 'pass', k: string) => ND_REWARDS[t].filter((i) => i.kind === k).reduce((s, i) => s + i.n, 0);
    expect(sum('free', 'dragonFrag')).toBe(60);
    expect(sum('pass', 'pickFrag')).toBe(100);
    expect(ND_REWARDS.pass.map((i, k) => (i.kind === 'pickFrag' ? k + 1 : 0)).filter(Boolean)).toEqual([5, 10, 15, 20]);
    expect(sum('pass', 'rubies')).toBe(1500);
    expect(sum('pass', 'dragonTicket')).toBe(5);
    expect(sum('free', 'dragonTicket')).toBe(2);
  });
  it('가치(%)는 드래곤 패스와 같은 방식의 계산값', () => {
    expect(ndValuePct('pass')).toBe(450); // 12/21 장비 개봉권 환산 200(전에는 420)
    expect(ndValuePct('bahamut')).toBe(840); // 12/24: 846.59% → 10% 단위 내림 // 11/30: 전설 해금 = 상자 전설 기대 비용(관리자팀 승인), tests/ndPopup.test.ts 참고
  });
});

describe('상품·구매 제한(서버 canBuy)', () => {
  const led = (...ids: string[]) => ids.map((productId) => ({ productId, periodKey: 'nd1' }));
  it('두 상품: ₩11,000 · ₩33,000, 기간 키 nd1', () => {
    expect(iapProduct(ND_PASS.productId.pass)?.krw).toBe(11_000);
    expect(iapProduct(ND_PASS.productId.bahamut)?.krw).toBe(33_000);
    expect(iapPeriodKey('ndpass', T0)).toBe('nd1');
  });
  it('기간 밖에는 못 산다', () => {
    expect(canBuy(ND_PASS.productId.pass, [], ND_PASS.start - 1)).toEqual({ ok: false, reason: 'closed' });
    expect(canBuy(ND_PASS.productId.bahamut, [], ndEnd())).toEqual({ ok: false, reason: 'closed' });
    expect(canBuy(ND_PASS.productId.pass, [], T0)).toEqual({ ok: true });
  });
  it('신규 패스는 1번, 신규 패스 뒤 바하무트 패스는 가능, 바하무트 패스 뒤에는 둘 다 막힘', () => {
    expect(canBuy(ND_PASS.productId.pass, led(ND_PASS.productId.pass), T0).ok).toBe(false);
    expect(canBuy(ND_PASS.productId.bahamut, led(ND_PASS.productId.pass), T0).ok).toBe(true);
    expect(canBuy(ND_PASS.productId.pass, led(ND_PASS.productId.bahamut), T0).ok).toBe(false);
    expect(canBuy(ND_PASS.productId.bahamut, led(ND_PASS.productId.bahamut), T0).ok).toBe(false);
    // 환불된 거래는 세지 않음
    expect(canBuy(ND_PASS.productId.pass, [{ productId: ND_PASS.productId.pass, periodKey: 'nd1', refunded: true }], T0).ok).toBe(true);
  });
});

describe('지급', () => {
  it('신규 패스: 줄이 열리고 같은 거래는 한 번만', () => {
    const r = grantVerifiedNdPass(started(), 't1', 'pass', T0);
    expect(r.ok && ndRec(r.progress).pass).toBe(true);
    if (!r.ok) return;
    expect(grantVerifiedNdPass(r.progress, 't1', 'pass', T0).ok).toBe(false);
  });
  it('바하무트 패스: 즉시 해금 + 신규 패스 줄, 이미 있으면 조각 160', () => {
    const r = grantVerifiedNdPass(started(), 't2', 'bahamut', T0);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.progress.dragons.bahamut.unlocked).toBe(true);
    expect(ndRec(r.progress).pass && ndRec(r.progress).top).toBe(true);
    const had = started();
    had.dragons.bahamut = { ...had.dragons.bahamut, unlocked: true };
    const r2 = grantVerifiedNdPass(had, 't3', 'bahamut', T0);
    expect(r2.ok && r2.progress.dragons.bahamut.fragments).toBe(160);
  });
  it('신규 패스를 산 뒤 바하무트 패스: 바하무트 해금만 더(줄은 이미 열림)', () => {
    const a = grantVerifiedNdPass(started(), 'a', 'pass', T0);
    if (!a.ok) throw new Error();
    const b = grantVerifiedNdPass(a.progress, 'b', 'bahamut', T0);
    expect(b.ok && b.progress.dragons.bahamut.unlocked && ndRec(b.progress).top).toBe(true);
  });
  it('서버 지급 경로(applyServerGrant)로도 같은 결과', () => {
    const g = { id: 'x', productId: ND_PASS.productId.bahamut, transactionId: 'tx9', purchasedAt: T0, grant: iapProduct(ND_PASS.productId.bahamut)!.grant };
    const r = applyServerGrant(started(), g, T0);
    expect(r.ok && r.progress.dragons.bahamut.unlocked).toBe(true);
  });
});

describe('레벨·받기', () => {
  it('무료 줄 20레벨까지 받으면 기어스 해금(조각 60 자동 교환)', () => {
    const p = maxed(started());
    expect(ndLevel(p).level).toBe(20);
    const r = claimNd(p, T0 + DAY);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.progress.dragons.gears.unlocked).toBe(true);
    expect(r.items.some((i) => i.unlocked && i.dragonId === 'gears')).toBe(true);
    // 유료 줄은 구매 전이라 그대로
    expect(ndCellState(r.progress, 'pass', 1, T0 + DAY)).toBe('buy');
  });
  it('신규 패스: 영웅을 고르기 전 조각 칸은 "pick", 고르고 20레벨까지 받으면 그 영웅 해금', () => {
    const b = grantVerifiedNdPass(maxed(started()), 'p', 'pass', T0);
    if (!b.ok) throw new Error();
    expect(ndCellState(b.progress, 'pass', 5, T0)).toBe('pick');
    const c = choosePick(b.progress, 'forge', T0);
    if (!c.ok) throw new Error();
    expect(pickLocked(c.progress)).toBe(true);
    expect(choosePick(c.progress, 'silva', T0).ok).toBe(false);
    const r = claimNd(c.progress, T0);
    expect(r.ok && r.progress.dragons.forge.unlocked).toBe(true);
    if (r.ok) expect(r.progress.rubies).toBeGreaterThanOrEqual(c.progress.rubies + 170 + 1500); // 해금 업적 루비가 더해질 수 있음
  });
  it('구매 전에는 영웅을 바꿀 수 있고, 영웅 3종만', () => {
    const a = choosePick(started(), 'silva', T0);
    if (!a.ok) throw new Error();
    expect(choosePick(a.progress, 'crystal', T0).ok).toBe(true);
    expect(choosePick(a.progress, 'bahamut', T0).ok).toBe(false);
  });
  it('기간이 끝나면 받을 수 없음', () => {
    const p = maxed(started());
    expect(ndCellState(p, 'free', 1, ndEnd())).toBe('ended');
    expect(claimNd(p, ndEnd()).ok).toBe(false);
  });
});

describe('포인트: 신규 드래곤으로 싸우면 +50%', () => {
  const run = (dragonId: 'red' | 'gears') => ({ stageId: 1, cleared: true, elapsedMs: 60_000, normalKills: 0, eliteKills: 0, difficulty: 'easy' as const, dragonId, outcome: 'clear' as const });
  it('레드 클리어 100P · 기어스 클리어 150P', () => {
    const p = started();
    const a = settleRun(p, 'r1', 0, undefined, run('red'), T0).progress;
    expect(ndLevel(a).points).toBe(100);
    const b = settleRun(p, 'r2', 0, undefined, run('gears'), T0).progress;
    expect(ndLevel(b).points).toBe(150);
  });
  it('기간 밖 판은 패스를 시작하지 않음', () => {
    const p = defaultProgress(T0 - 10 * DAY);
    const a = settleRun(p, 'r3', 0, undefined, run('gears'), ND_PASS.start - DAY).progress;
    expect(ndRec(a).id).toBe('');
  });
});

describe('저장', () => {
  it('예전 칸 ndPass 보정(이상한 값은 버림) → passes.nd1로', () => {
    const raw = { ...defaultProgress(T0), ndPass: { id: 'nd1', baseXp: -5, bonusXp: 'x', claimed: ['free-1', 3], pass: 'yes', bahamut: true, pick: 'nope' } };
    const p = sanitize(raw as unknown as Record<string, unknown>);
    expect(ndRec(p)).toEqual({ id: 'nd1', baseXp: 0, bonusXp: 0, claimed: ['free-1'], pass: true, top: true, pick: null, pts: 0, runs: 0 });
  });
});
