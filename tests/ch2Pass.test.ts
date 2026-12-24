import { afterEach, describe, expect, it, vi } from 'vitest';
// 12/28 업데이트 규칙을 시험: 출시 스위치(src/data/release.ts, 1.2.0은 false)를 이 파일에서만 켬 — 꺼진 동작은 tests/ch2Release.test.ts
vi.mock('../src/data/release', () => ({ CH2_PASS_RELEASED: true }));
import { C2_REWARDS, C2_WINDOW, CH2_PASS, c2PopupDue, pickPassPopup, type C2Item } from '../src/data/ch2Pass';
import { DRAGON_ORDER, DRAGON_RELEASED, DRAGONS, type DragonId } from '../src/data/dragons';
import { C2_SLOT_IDS, c2NewDragons, c2SlotDragon } from '../src/data/ch2PassSlots';
import { canBuy, IAP_PRODUCTS, iapPeriodKey, iapProduct, passSaleOf } from '../src/data/iap';
import { ND_PASS, ND_WINDOW, ndEnd } from '../src/data/ndPass';
import { applyRemotePassEnds } from '../src/data/passes';
import { passEnd, passOpen, passStart } from '../src/data/passWindow';
import { c2CellState, c2Level, c2Rec, c2Visible, chooseC2Pick, claimC2, grantVerifiedC2Pass, syncC2 } from '../src/systems/Ch2Pass';
import { ch2Unlocked } from '../src/systems/chapter2Unlock';
import { ch2QuitGold, settleCh2 } from '../src/systems/chapter2Reward';
import { accountXp } from '../src/systems/AccountLevel';
import { emptyRec, restorePassFlags } from '../src/systems/passRecs';
import { grantVerifiedNdPass, ndLevel, ndRec, syncNd } from '../src/systems/NdPass';
import { ch2PassEligible, PASS_MARK, defaultProgress, downloadPlan, loadProgress, mergeSides, passRunStats, sanitize, saveProgress, settleRun, type PlayerProgress } from '../src/systems/Progress';

// 챕터 2 패스 · 패스 기록 id별(2팀 ch2-pass 2026-12-24, 기준 dragon-force-110 docs/plan v0.2 4절)
const DAY = 86_400_000;
const T = CH2_PASS.start + 3_600_000; // 챕터 2 패스 첫날
const ND_T = ND_PASS.start + 3_600_000; // nd1 기간 안
const memStore = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
};
/** 챕터 2가 열린 계정: 드래곤 3마리 + 쉬움 20단계 */
function opened(now = T - 10 * DAY): PlayerProgress {
  const p = defaultProgress(now);
  const dragons = { ...p.dragons };
  for (const id of DRAGON_ORDER.slice(0, 3)) dragons[id] = { ...dragons[id], unlocked: true };
  return { ...p, dragons, difficulty: { ...p.difficulty, easy: { ...p.difficulty.easy, cleared: [...p.difficulty.easy.cleared, 20] } } };
}
const sum = (rows: C2Item[][], f: (it: C2Item) => number) => rows.flat().reduce((s, it) => s + f(it), 0);
const ch2Run = (runId: string, ids: DragonId[], o: Partial<{ clear: boolean; sec: number; normalKills: number; eliteKills: number }> = {}) => ({
  runId, stage: 1, clear: o.clear ?? true, ids, sec: o.sec ?? 120, normalKills: o.normalKills ?? 50, eliteKills: o.eliteKills ?? 2, bossKilled: true, chest: { elite: true, mid: true, clear: true },
});
const ch1Run = (dragonId: DragonId) => ({ stageId: 1, cleared: true, elapsedMs: 60_000, normalKills: 0, eliteKills: 0, difficulty: 'easy' as const, dragonId, outcome: 'clear' as const });

afterEach(() => {
  applyRemotePassEnds(null); // 원격 종료일 초기화
  for (const k of Object.keys(CH2_PASS.slots) as (keyof typeof CH2_PASS.slots)[]) CH2_PASS.slots[k] = null;
});

describe('챕터 2 패스 데이터(임시값, 기획 4-1 · 4-2)', () => {
  it('42일 · 30레벨 · 30레벨까지 17,400P · 하루 600P면 약 29일', () => {
    expect(passEnd(C2_WINDOW) - CH2_PASS.start).toBe(42 * DAY);
    expect(passRunStats({ pts: 0, runs: 0 }).total).toBe(17_400);
    expect(Math.ceil(17_400 / 600)).toBe(29);
    for (const t of ['free', 'pass', 'myth'] as const) expect(C2_REWARDS[t]).toHaveLength(30);
    expect(CH2_PASS.newDragonBonus).toBe(0.2); // 관리자팀 12/24: +30%가 아니라 +20%
    expect(CH2_PASS.rate).toEqual({ ch2: 1, ch1: 0.5 });
  });
  it('보상 줄 합계가 기획표와 같음', () => {
    const n = (kind: string) => (it: C2Item) => (it.kind === kind ? it.n : 0);
    const slot = (s: string) => (it: C2Item) => (it.kind === 'slotFrag' && it.slot === s ? it.n : 0);
    expect(sum(C2_REWARDS.free.slice(0, 20), slot('A'))).toBe(60); // 20레벨 = 희귀 해금량
    expect(sum(C2_REWARDS.free, slot('A'))).toBe(70);
    expect(sum(C2_REWARDS.free, slot('D'))).toBe(40);
    expect(sum(C2_REWARDS.free, n('rubies'))).toBe(300); // 14레벨 루비 30(전술 카드 조각 대신)
    expect(sum(C2_REWARDS.free, n('gold'))).toBe(22_500); // 5레벨 1,500 · 24레벨 3,500
    expect(sum(C2_REWARDS.free, n('dragonTicket'))).toBe(2);
    expect(sum(C2_REWARDS.pass, n('restFrag'))).toBe(100);
    expect(sum(C2_REWARDS.pass, n('rubies'))).toBe(1_850); // 19레벨 100 + 깃발 대신 100(C2_DECO_READY 기본 false)
    expect(sum(C2_REWARDS.pass, n('gold'))).toBe(41_000); // 12 · 28레벨 3,000씩
    expect(sum(C2_REWARDS.pass, n('dragonTicket'))).toBe(6);
    expect(sum(C2_REWARDS.pass, n('equipTicket'))).toBe(6);
    expect(sum(C2_REWARDS.pass, n('runeTicket'))).toBe(6);
    expect(C2_REWARDS.myth.filter((c) => c.length).length).toBe(4); // 꾸미기 4개, 전투력 물건 없음
  });
  it('상품 id · 가격은 비어 있고 상품표에 없음(구매 버튼 꺼짐)', () => {
    expect(CH2_PASS.productId).toEqual({ pass: '', myth: '' });
    expect(IAP_PRODUCTS.some((p) => p.kind === 'c2pass')).toBe(false);
  });
});

describe('패스 기록 id별: nd1 예전 저장 이어받기', () => {
  const oldSave = () => ({
    ...defaultProgress(ND_T), passes: undefined,
    ndPass: { id: 'nd1', baseXp: 120, bonusXp: 75, claimed: ['free-1', 'pass-1'], pass: true, bahamut: true, pick: 'forge' },
  });
  it('옛 저장(ndPass만) → passes.nd1에 구매 · 받은 칸 · 고른 영웅 그대로', () => {
    const p = sanitize(oldSave() as unknown as Record<string, unknown>);
    expect(ndRec(p)).toEqual({ id: 'nd1', baseXp: 120, bonusXp: 75, claimed: ['free-1', 'pass-1'], pass: true, top: true, pick: 'forge', pts: 0, runs: 0 });
    expect(Object.keys(p.passes)).toEqual(['nd1']);
  });
  it('저장할 때 예전 칸 ndPass에도 같이 적음 → 이전 버전 앱이 읽어도 구매가 보이고, 다시 읽으면 같은 값', () => {
    const s = memStore();
    const p = sanitize(oldSave() as unknown as Record<string, unknown>);
    saveProgress(s, p);
    const raw = JSON.parse(s.m.get('dragon-force:progress')!);
    expect(raw.ndPass).toEqual({ id: 'nd1', baseXp: 120, bonusXp: 75, claimed: ['free-1', 'pass-1'], pass: true, bahamut: true, pick: 'forge' });
    expect(raw.passes.nd1.top).toBe(true);
    expect(loadProgress(s).passes).toEqual(p.passes);
  });
  it('이전 버전 앱이 ndPass만 고쳐 올린 저장(passes.nd1은 옛 값) → 합침(구매 · 받은 칸 살림)', () => {
    const p = sanitize(oldSave() as unknown as Record<string, unknown>);
    const raw = {
      ...JSON.parse(JSON.stringify(p)),
      passes: { nd1: { ...ndRec(p), claimed: ['free-1'], pass: false, top: false } }, // 이 버전에서 마지막으로 적은 값(구매 전)
      ndPass: { id: 'nd1', baseXp: 120, bonusXp: 90, claimed: ['free-1', 'free-2'], pass: true, bahamut: false, pick: 'forge' }, // 예전 앱이 그 뒤에 구매 · 받기
    };
    const q = sanitize(raw);
    expect(ndRec(q)).toMatchObject({ pass: true, top: false, bonusXp: 90, claimed: ['free-1', 'free-2'] });
  });
  it('클라우드: 서버 기록이 옛 모양이어도 이어받고, 두 쪽을 합칠 때 다른 쪽 구매를 살림', () => {
    const remote = sanitize(oldSave() as unknown as Record<string, unknown>);
    const local = defaultProgress(ND_T);
    expect(ndRec(downloadPlan(remote, local, undefined, true).progress).top).toBe(true);
    // 기기 쪽을 골랐는데 구매는 서버 쪽에만 있음 → 살림
    const chosen = syncNd(defaultProgress(ND_T), ND_T);
    const m = mergeSides(chosen, remote);
    expect(ndRec(m)).toMatchObject({ pass: true, top: true });
    expect(ndRec(m).claimed).toEqual(expect.arrayContaining(['free-1', 'pass-1']));
    // 서버 쪽을 고르고 기기 쪽 기록과 합침(downloadPlan mergeWith)
    const g = grantVerifiedNdPass(chosen, 'tx', 'pass', ND_T);
    if (!g.ok) throw new Error();
    const plain = sanitize({ ...defaultProgress(ND_T) } as unknown as Record<string, unknown>);
    expect(ndRec(downloadPlan(plain, local, g.progress, true).progress).pass).toBe(true);
  });
  it('챕터 2 패스 기록은 nd1과 따로 저장되고 다시 읽어도 그대로', () => {
    const s = memStore();
    const p = syncC2(opened(), T);
    const g = grantVerifiedC2Pass(p, 'c2tx', 'pass', T);
    if (!g.ok) throw new Error();
    saveProgress(s, g.progress);
    const q = loadProgress(s);
    expect(c2Rec(q)).toMatchObject({ id: 'c2p1', pass: true, top: false });
    expect(ndRec(q).id).toBe('');
    expect(JSON.parse(s.m.get('dragon-force:progress')!).ndPass.id).toBe(''); // nd1 칸은 빈 기록
  });
});

describe('보이는 사람 · 점수', () => {
  it('챕터 2가 열린 계정에만 보임(ch2Unlocked와 같은 조건)', () => {
    const lock = defaultProgress(T);
    expect(c2Visible(lock, T)).toBe(false);
    expect(syncC2(lock, T)).toBe(lock);
    const p = opened();
    expect(c2Visible(p, T)).toBe(true);
    expect(c2Visible(p, CH2_PASS.start - 1)).toBe(false);
    expect(c2Visible(p, passEnd(C2_WINDOW))).toBe(false);
    const twoDragons = { ...p, dragons: { ...p.dragons, [DRAGON_ORDER[2]]: { ...p.dragons[DRAGON_ORDER[2]], unlocked: false } } };
    for (const q of [lock, p, twoDragons]) expect(ch2PassEligible(q)).toBe(ch2Unlocked(q));
  });
  it('챕터 2 판 100%(클리어 100 + 엘리트 2 × 10 + 일반 50 ÷ 60 = 0, 관리자팀 12/24 ch2-pass-pts = 120점)', () => {
    const r = settleCh2(opened(), ch2Run('c1', DRAGON_ORDER.slice(0, 3)), T);
    expect(c2Level(r.progress).points).toBe(120);
    expect(c2Rec(r.progress).runs).toBe(1);
    // 진 판(30초 이상): 30 + 처치(일반 20마리는 60마리가 안 돼 0)
    const f = settleCh2(opened(), ch2Run('c2', DRAGON_ORDER.slice(0, 3), { clear: false, sec: 90, eliteKills: 1, normalKills: 20 }), T);
    expect(c2Level(f.progress).points).toBe(30 + 10 + 0);
  });
  it('챕터 1 판 50%(클리어 100 → 50점), nd1은 자기 규칙 그대로', () => {
    const r = settleRun(opened(), 'r1', 0, undefined, ch1Run('red'), T).progress;
    expect(c2Level(r).points).toBe(50);
  });
  it('새 드래곤을 한 마리라도 넣은 판 +20%(설정값)', () => {
    CH2_PASS.slots.A = DRAGON_ORDER[1]; // 시험용으로 A 칸에 기존 드래곤을 넣어 봄
    const r = settleCh2(opened(), ch2Run('c3', DRAGON_ORDER.slice(0, 3)), T);
    expect(c2Level(r.progress).points).toBe(Math.floor(120 * 1.2));
    const c1 = settleRun(opened(), 'r2', 0, undefined, ch1Run(DRAGON_ORDER[1]), T).progress;
    expect(c2Level(c1).points).toBe(Math.floor(100 * 0.5 * 1.2));
  });
  it('챕터 2가 잠긴 계정 · 기간 밖 판은 점수 없음', () => {
    expect(c2Rec(settleRun(defaultProgress(T), 'r3', 0, undefined, ch1Run('red'), T).progress).id).toBe('');
    expect(c2Rec(settleCh2(opened(), ch2Run('c4', DRAGON_ORDER.slice(0, 3)), CH2_PASS.start - DAY).progress).id).toBe('');
  });
  it('한 판이 두 패스 모두에 들어가고 각자 자기 보너스만(겹치는 기간 가정)', () => {
    // nd1 기간 안의 날짜로 두 패스가 겹치게: 챕터 2 패스 종료일은 원격 값으로 못 당기므로 시작 전 nd1만 확인
    const p = syncNd(opened(ND_T - DAY), ND_T);
    const a = settleRun(p, 'r4', 0, undefined, ch1Run('gears'), ND_T).progress;
    expect(ndLevel(a).points).toBe(150); // nd1: 기어스 +50%
    expect(c2Rec(a).id).toBe(''); // 챕터 2 패스는 아직 시작 전
    // 챕터 2 판도 nd1에 100%(관리자팀 12/24 (a)): 계정 경험치는 그대로, nd1 bonusXp에 runXp를 더함
    const s = settleCh2(p, ch2Run('c5', DRAGON_ORDER.slice(0, 3)), ND_T).progress;
    expect(ndLevel(s).points).toBe(120);
    expect(accountXp(s)).toBe(accountXp(p));
    // 신규 드래곤(nd1 대상)을 넣은 판은 챕터 1과 같이 +50%
    const g = settleCh2(p, ch2Run('c6', [DRAGON_ORDER[0], 'gears', DRAGON_ORDER[1]]), ND_T).progress;
    expect(ndLevel(g).points).toBe(120 + Math.floor(120 * 0.5));
    // 진 판 = 30 + 처치(웨이브 수는 안 씀, (b))
    const l = settleCh2(p, ch2Run('c7', DRAGON_ORDER.slice(0, 3), { clear: false, sec: 90, eliteKills: 1, normalKills: 20 }), ND_T).progress;
    expect(ndLevel(l).points).toBe(30 + 10 + 0);
    // nd1 기간 밖이면 nd1 그대로
    const out = settleCh2(opened(), ch2Run('c8', DRAGON_ORDER.slice(0, 3)), T).progress;
    expect(ndRec(out).bonusXp).toBe(ndRec(opened()).bonusXp);
  });
  it('포기 골드 미리 보기(quit-preview)는 두 패스 모두 쌓지 않음', () => {
    const p = syncNd(opened(ND_T - DAY), ND_T);
    const pv = settleCh2(p, { ...ch2Run('quit-preview', DRAGON_ORDER.slice(0, 3), { clear: false, sec: 120 }), quit: true }, ND_T).progress;
    expect(pv.passes).toEqual(p.passes);
    const pv2 = settleCh2(opened(), { ...ch2Run('quit-preview', DRAGON_ORDER.slice(0, 3), { clear: false, sec: 120 }), quit: true }, T).progress;
    expect(c2Rec(pv2).id).toBe('');
    expect(ch2QuitGold(p, { stage: 1, ids: DRAGON_ORDER.slice(0, 3), sec: 120, normalKills: 50, eliteKills: 2, bossKilled: false, chest: { elite: true, mid: false, clear: false } })).toBeGreaterThanOrEqual(0);
  });
});

describe('칸 · 받기 · 구매', () => {
  const maxed = (p: PlayerProgress) => ({ ...p, passes: { ...p.passes, c2p1: { ...c2Rec(p), pts: 17_400 } } });
  it('새 드래곤이 정해지기 전 그 칸은 "soon"(받을 수 없음), 골드 · 루비 칸은 받기', () => {
    const p = maxed(syncC2(opened(), T));
    expect(c2Level(p).level).toBe(30);
    expect(c2CellState(p, 'free', 1, T)).toBe('ready');
    expect(c2CellState(p, 'free', 3, T)).toBe('soon'); // A 조각
    expect(c2CellState(p, 'free', 5, T)).toBe('ready'); // 전술 카드 조각 대신 골드 1,500(12/24 빈 보상 대체)
    expect(c2CellState(p, 'pass', 1, T)).toBe('buy');
    expect(c2CellState(p, 'myth', 2, T)).toBe('none');
    const r = claimC2(p, T);
    if (!r.ok) throw new Error();
    expect(r.progress.gold - p.gold).toBe(22_500); // 무료 줄 골드 전부(전술 카드 조각 대신 골드 1,500 · 3,500 포함, A · D 칸은 남음)
    expect(c2CellState(r.progress, 'free', 3, T)).toBe('soon');
  });
  it('신규 패스: 고른 영웅 즉시 해금은 드래곤이 정해지면 받음, 이미 가졌으면 해금량 조각', () => {
    const p = syncC2(opened(), T);
    const k = chooseC2Pick(p, 'B', T);
    if (!k.ok) throw new Error();
    const g = grantVerifiedC2Pass(k.progress, 'tx1', 'pass', T);
    if (!g.ok) throw new Error();
    expect(c2CellState(g.progress, 'pass', 0, T)).toBe('soon');
    expect(chooseC2Pick(g.progress, 'C', T).ok).toBe(false); // 산 뒤엔 못 바꿈
    expect(grantVerifiedC2Pass(g.progress, 'tx1', 'pass', T).ok).toBe(false);
    const fresh = DRAGON_ORDER.find((id) => !g.progress.dragons[id].unlocked)!;
    CH2_PASS.slots.B = fresh;
    const r = claimC2(g.progress, T, { t: 'pass', lv: 0 });
    expect(r.ok && r.progress.dragons[fresh].unlocked).toBe(true);
    CH2_PASS.slots.B = DRAGON_ORDER[0]; // 이미 가진 드래곤
    const r2 = claimC2(g.progress, T, { t: 'pass', lv: 0 });
    expect(r2.ok && r2.progress.dragons[DRAGON_ORDER[0]].fragments - g.progress.dragons[DRAGON_ORDER[0]].fragments).toBe(CH2_PASS.unlockFrag.epic);
  });
  it('기간이 끝나면 레벨 칸은 못 받지만 구매 즉시 보상은 받음', () => {
    const p = maxed(syncC2(opened(), T));
    const g = grantVerifiedC2Pass(p, 'tx2', 'myth', T);
    if (!g.ok) throw new Error();
    CH2_PASS.slots.E = DRAGON_ORDER.find((id) => !g.progress.dragons[id].unlocked)!;
    const end = passEnd(C2_WINDOW);
    expect(c2CellState(g.progress, 'free', 1, end)).toBe('ended');
    expect(c2CellState(g.progress, 'myth', 0, end)).toBe('ready');
  });
});

describe('서버 구매 확인 · 원격 종료일 id별', () => {
  it('장부 기간 키는 패스 id(nd1 장부가 다른 패스를 막지 않음)', () => {
    expect(iapPeriodKey('ndpass', T)).toBe('nd1');
    expect(iapPeriodKey('ndpass', T, 'c2p1')).toBe('c2p1');
    const other = [{ productId: ND_PASS.productId.bahamut, periodKey: 'c2p1' }];
    expect(canBuy(ND_PASS.productId.pass, other, ND_T)).toEqual({ ok: true });
    expect(canBuy('', [], T)).toEqual({ ok: false, reason: 'product' }); // 챕터 2 상품은 아직 없음
  });
  it('passEnds는 패스마다 따로, ndPassEnd(예전 칸)는 nd1만', () => {
    const ndBase = ndEnd();
    const c2Base = passEnd(C2_WINDOW);
    applyRemotePassEnds({ passEnds: [{ id: 'c2p1', end: new Date(c2Base + 7 * DAY).toISOString() }] });
    expect(passEnd(C2_WINDOW)).toBe(c2Base + 7 * DAY);
    expect(ndEnd()).toBe(ndBase);
    applyRemotePassEnds({ ndPassEnd: { id: 'nd1', end: new Date(ndBase + 3 * DAY).toISOString() } });
    expect(ndEnd()).toBe(ndBase + 3 * DAY);
    expect(passEnd(C2_WINDOW)).toBe(c2Base);
    expect(passOpen(ND_WINDOW, ndBase + DAY)).toBe(true);
    // 앞당기기 · 다른 id · 상한 넘김
    applyRemotePassEnds({ passEnds: [{ id: 'c2p1', end: new Date(c2Base - DAY).toISOString() }, { id: 'zz', end: '2030-01-01' }, { id: 'c2p1', end: '2031-01-01' }] });
    expect(passEnd(C2_WINDOW)).toBe(c2Base + CH2_PASS.maxExtraDays * DAY);
  });
});

describe('원격 시작일(passEnds 줄의 start, c2p1만)', () => {
  it('시작일을 받으면 끝나는 날도 시작 + 42일로 따라가고, end는 그보다 늦을 때만 늘림', () => {
    const s = Date.parse('2027-03-08T00:00:00+09:00');
    applyRemotePassEnds({ passEnds: [{ id: 'c2p1', start: '2027-03-08T00:00:00+09:00' }] });
    expect(passStart(C2_WINDOW)).toBe(s);
    expect(passEnd(C2_WINDOW)).toBe(s + 42 * DAY);
    expect(passOpen(C2_WINDOW, CH2_PASS.start + DAY)).toBe(false); // 상수 시작일엔 아직 안 열림
    expect(passOpen(C2_WINDOW, s + DAY)).toBe(true);
    applyRemotePassEnds({ passEnds: [{ id: 'c2p1', start: '2027-03-08T00:00:00+09:00', end: new Date(s + 49 * DAY).toISOString() }] });
    expect(passEnd(C2_WINDOW)).toBe(s + 49 * DAY);
    applyRemotePassEnds({ passEnds: [{ id: 'c2p1', start: '2027-03-08T00:00:00+09:00', end: new Date(CH2_PASS.start + 50 * DAY).toISOString() }] });
    expect(passEnd(C2_WINDOW)).toBe(s + 42 * DAY); // 받은 시작 + 42일보다 이른 end는 무시
  });
  it('잘못된 값 · 범위 밖 · 다른 id면 상수, nd1은 start를 받지 않음', () => {
    for (const start of ['abc', '2020-01-01', '2029-01-01', 123]) {
      applyRemotePassEnds({ passEnds: [{ id: 'c2p1', start }] });
      expect(passStart(C2_WINDOW)).toBe(CH2_PASS.start);
      expect(passEnd(C2_WINDOW)).toBe(CH2_PASS.start + 42 * DAY);
    }
    applyRemotePassEnds({ passEnds: [{ id: 'nd1', start: '2026-12-10T00:00:00+09:00' }], ndPassEnd: { id: 'nd1', start: '2026-12-10T00:00:00+09:00' } });
    expect(passStart(ND_WINDOW)).toBe(ND_PASS.start);
    applyRemotePassEnds(null);
    expect(passStart(C2_WINDOW)).toBe(CH2_PASS.start);
  });
  it('서버도 같은 함수(구매 기간 확인 canBuy가 받은 시작일을 따름)', () => {
    CH2_PASS.productId.pass = 'test_c2_pass';
    try {
      applyRemotePassEnds({ passEnds: [{ id: 'c2p1', start: '2027-03-08T00:00:00+09:00' }] });
      const at = CH2_PASS.start + DAY;
      expect(passOpen(C2_WINDOW, at)).toBe(false);
      expect(canBuy('test_c2_pass', [], at)).toEqual(iapProduct('test_c2_pass') ? { ok: false, reason: 'closed' } : { ok: false, reason: 'product' });
    } finally {
      CH2_PASS.productId.pass = '';
    }
  });
});

describe('예전 앱이 passes를 지운 저장(관리자팀 12/24 (c))', () => {
  /** 이 버전 전 앱의 읽기 · 저장 흉내: 모르는 칸 passes를 버리고 나머지(claimed 포함)는 그대로 다시 저장 */
  const oldAppRoundTrip = (s: ReturnType<typeof memStore>) => {
    const raw = JSON.parse(s.getItem('dragon-force:progress')!);
    delete raw.passes;
    s.setItem('dragon-force:progress', JSON.stringify(raw));
  };
  it('구매 · 받은 칸 · 고른 영웅 · 점수가 claimed 예비 사본으로 되살아나고, 같은 칸을 두 번 못 받음', () => {
    const g = grantVerifiedC2Pass(syncC2(opened(), T), 'tx-old', 'pass', T);
    if (!g.ok) throw new Error('grant');
    const withPts = { ...g.progress, passes: { ...g.progress.passes, c2p1: { ...c2Rec(g.progress), pts: 1_000, runs: 7 } } };
    const c = claimC2(withPts, T, { t: 'free', lv: 1 });
    if (!c.ok) throw new Error('claim');
    const s = memStore();
    saveProgress(s, c.progress);
    oldAppRoundTrip(s);
    const q = loadProgress(s);
    expect(c2Rec(q)).toEqual(c2Rec(c.progress));
    expect(q.claimed.some((x) => x.startsWith(PASS_MARK))).toBe(false); // 메모리에는 예비 사본 없음
    expect(q.claimed).toEqual(c.progress.claimed);
    expect(claimC2(q, T, { t: 'free', lv: 1 }).ok).toBe(false);
    // 다시 저장해도 예비 사본은 패스마다 한 줄
    saveProgress(s, q);
    const raw = JSON.parse(s.getItem('dragon-force:progress')!) as { claimed: string[] };
    expect(raw.claimed.filter((x) => x.startsWith(PASS_MARK + '{"id":"c2p1"')).length).toBe(1);
  });
  it('예비 사본도 없으면 서버 장부(iapHistory)로 산 표시만 되살림(환불 · 다른 상품은 무시)', () => {
    const p = opened(T);
    const sale = (id: string) => (id === 'c2_line' ? { passId: 'c2p1', kind: 'line' as const } : id === 'c2_top' ? { passId: 'c2p1', kind: 'top' as const } : null);
    const a = restorePassFlags(p, [{ productId: 'c2_line' }, { productId: 'ruby_1' }], sale, 0);
    expect(a.restored).toEqual(['c2p1:line']);
    expect(c2Rec(a.progress)).toMatchObject({ id: 'c2p1', pass: true, top: false, claimed: [] });
    const b = restorePassFlags(a.progress, [{ productId: 'c2_top', refunded: true }], sale, 0);
    expect(b.restored).toEqual([]);
    const c = restorePassFlags(a.progress, [{ productId: 'c2_top' }, { productId: 'c2_line' }], sale, 0);
    expect(c.restored).toEqual(['c2p1:top']);
    expect(c2Rec(c.progress)).toMatchObject({ pass: true, top: true });
    // nd1 기록이 통째로 없을 때는 지금 계정 경험치부터(점수가 부풀지 않음)
    const nd = restorePassFlags(p, [{ productId: 'nd_line' }], (id) => (id === 'nd_line' ? { passId: 'nd1', kind: 'line' } : null), 777);
    expect(ndRec(nd.progress)).toMatchObject({ id: 'nd1', pass: true, baseXp: 777 });
    // 상품 id가 빈 지금은 장부에 무엇이 있어도 패스로 보지 않음
    expect(passSaleOf('')).toBe(null);
  });
  it('환불 · 취소된 패스 구매는 되살리지 않음(관리자팀 12/24)', () => {
    // 서버 장부: 스토어 취소(RevenueCat CANCELLATION) · 토스 환불 모두 refunded=true로 적힘(functions rcWebhook · tossVerify),
    // 다른 계정으로 옮겨 간 구매는 장부 uid가 바뀌어 이 계정 iapHistory에 아예 안 나옴
    const p = opened(T);
    const sale = (id: string) => (id === 'c2_line' ? { passId: 'c2p1', kind: 'line' as const } : id === 'c2_top' ? { passId: 'c2p1', kind: 'top' as const } : null);
    // 환불만 있음 → 아무것도 안 켬
    const a = restorePassFlags(p, [{ productId: 'c2_line', refunded: true }, { productId: 'c2_top', refunded: true }], sale, 0);
    expect(a.restored).toEqual([]);
    expect(a.progress).toBe(p);
    expect(c2Rec(a.progress).id).toBe('');
    // 신화는 환불, 신규 패스는 유효 → 신규 패스 줄만
    const b = restorePassFlags(p, [{ productId: 'c2_top', refunded: true }, { productId: 'c2_line', refunded: false }], sale, 0);
    expect(c2Rec(b.progress)).toMatchObject({ pass: true, top: false });
    // 같은 상품을 환불 뒤 다시 산 경우(환불 한 줄 + 유효 한 줄) → 켬
    const c = restorePassFlags(p, [{ productId: 'c2_top', refunded: true }, { productId: 'c2_top' }], sale, 0);
    expect(c2Rec(c.progress)).toMatchObject({ pass: true, top: true });
    // 되살리기는 켜기만 함: 이미 켜진 저장에서 환불 줄을 봐도 끄지 않음(빼기는 서버 revoke 지급 쪽 몫)
    const owned = { ...p, passes: { ...p.passes, c2p1: { ...emptyRec('c2p1'), pass: true } } };
    expect(restorePassFlags(owned, [{ productId: 'c2_line', refunded: true }], sale, 0).progress).toBe(owned);
  });
});

describe('새 드래곤 칸 A~E ↔ nd2a~nd2e(공개 전 "준비 중")', () => {
  const D = DRAGONS as Record<string, unknown>;
  const R = DRAGON_RELEASED as Record<string, boolean>;
  afterEach(() => {
    delete D.nd2a;
    delete R.nd2a;
  });
  it('칸 이름표는 A=nd2a … E=nd2e', () => {
    expect(C2_SLOT_IDS).toEqual({ A: 'nd2a', B: 'nd2b', C: 'nd2c', D: 'nd2d', E: 'nd2e' });
  });
  it('드래곤 표에 없거나 공개 스위치가 꺼져 있으면 null → 그 칸은 "soon", 보너스도 없음', () => {
    expect(c2SlotDragon('A')).toBe(null);
    D.nd2a = { ...DRAGONS.red, id: 'nd2a' };
    R.nd2a = false;
    expect(c2SlotDragon('A')).toBe(null);
    expect(c2NewDragons()).toEqual([]);
    const lv = C2_REWARDS.free.findIndex((row) => row.some((it) => it.kind === 'slotFrag' && it.slot === 'A'));
    if (lv >= 0) expect(c2CellState({ ...syncC2(opened(), T), passes: { c2p1: { ...emptyRec('c2p1'), pts: 17_400 } } }, 'free', lv + 1, T)).toBe('soon');
  });
  it('공개되면 그 드래곤으로 이어지고 새 드래곤 보너스에도 들어감', () => {
    D.nd2a = { ...DRAGONS.red, id: 'nd2a' };
    R.nd2a = true;
    expect(c2SlotDragon('A')).toBe('nd2a');
    expect(c2NewDragons()).toEqual(['nd2a']);
    const r = settleCh2(opened(), ch2Run('slot1', [DRAGON_ORDER[0], 'nd2a' as DragonId, DRAGON_ORDER[1]]), T);
    expect(c2Level(r.progress).points).toBe(Math.floor(120 * 1.2));
  });
  it('직접 지정(CH2_PASS.slots)이 있으면 그것이 먼저', () => {
    CH2_PASS.slots.B = DRAGON_ORDER[2];
    expect(c2SlotDragon('B')).toBe(DRAGON_ORDER[2]);
  });
});

describe('로비 팝업(한 번에 하나)', () => {
  it('nd1이 7일 이하 남고 안 산 계정이면 nd1, 아니면 챕터 2 패스', () => {
    expect(pickPassPopup({ nd1Due: true, nd1DaysLeft: 7, c2Due: true })).toBe('nd1');
    expect(pickPassPopup({ nd1Due: true, nd1DaysLeft: 8, c2Due: true })).toBe('c2');
    expect(pickPassPopup({ nd1Due: false, nd1DaysLeft: 3, c2Due: true })).toBe('c2'); // nd1을 샀거나 가린 계정
    expect(pickPassPopup({ nd1Due: true, nd1DaysLeft: 20, c2Due: false })).toBe('nd1'); // 챕터 2가 안 열린 계정
    expect(pickPassPopup({ nd1Due: false, nd1DaysLeft: 20, c2Due: false })).toBe(null);
  });
  it('챕터 2 패스 팝업: 보이는 계정 · 안 산 계정 · 가리기 3일은 따로', () => {
    const o = { now: T, visible: true, purchased: false, payments: true, tutorial: false, hideUntil: 0, shownThisRun: false };
    expect(c2PopupDue(o)).toBe(true);
    expect(c2PopupDue({ ...o, visible: false })).toBe(false);
    expect(c2PopupDue({ ...o, purchased: true })).toBe(false);
    expect(c2PopupDue({ ...o, hideUntil: T + 1 })).toBe(false);
  });
});
