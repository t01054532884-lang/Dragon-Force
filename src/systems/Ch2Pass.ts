import type { DragonId } from '../data/dragons';
import { C2_REWARDS, C2_WINDOW, CH2_PASS, CH2_PASS_RELEASED, type C2Item, type C2Slot, type C2Track } from '../data/ch2Pass';
import { c2SlotDragon } from '../data/ch2PassSlots';
import type { PassItem } from '../data/pass';
import { passEnd, passOpen } from '../data/passWindow';
import { giveFragments } from './NdPass';
import { grantPassItem } from './Pass';
import { ch2PassEligible, addFragments, withTx, type PassRec, type PlayerProgress, type Result } from './Progress';
import { emptyRec, passRec, withPassRec } from './passRecs';
import { grantPassSkin } from './Skins';
import { PASS_DECO_SKIN } from '../data/passDeco';

/**
 * 챕터 2 패스 규칙(ch2-pass, 데이터 src/data/ch2Pass.ts). 저장: PlayerProgress.passes.c2p1.
 * - 보임: 기간 안 + 챕터 2가 열린 계정. 점수는 판마다(Progress.c2AfterRun — 챕터 2 100% · 챕터 1 50% · 새 드래곤 +20%).
 * - 칸 키: 'free-3' · 'pass-12' · 'myth-1', 구매 즉시 보상은 'pass-0'(고른 영웅 해금) · 'myth-0'(E 해금).
 * - 새 드래곤 A~E가 정해지기 전(CH2_PASS.slots null)과 아직 없는 보상(전술 카드 조각 · 요새 재료 · 꾸미기)은 'soon' — 받을 수 없음.
 */
export const c2Rec = (p: Pick<PlayerProgress, 'passes'>): PassRec => passRec(p, CH2_PASS.id);
const setC2 = (p: PlayerProgress, patch: Partial<PassRec>): PlayerProgress => withPassRec(p, { ...c2Rec(p), ...patch, id: CH2_PASS.id });

/** 로비 · 패스 메뉴에 보이나 */
export const c2Visible = (p: PlayerProgress, now: number): boolean => CH2_PASS_RELEASED && passOpen(C2_WINDOW, now) && ch2PassEligible(p); // 출시 스위치(ch2-release)
export const c2DaysLeft = (now: number) => Math.max(0, Math.ceil((passEnd(C2_WINDOW) - now) / 86_400_000));

/** 보이는 계정이 처음 열면 기록 시작(0점). 바뀐 게 없으면 같은 객체 */
export function syncC2(p: PlayerProgress, now: number): PlayerProgress {
  if (c2Rec(p).id === CH2_PASS.id || !c2Visible(p, now)) return p;
  return withPassRec(p, emptyRec(CH2_PASS.id));
}

export function c2Level(p: PlayerProgress): { points: number; level: number; inLevel: number; need: number; maxed: boolean } {
  const rec = c2Rec(p);
  const points = rec.id === CH2_PASS.id ? rec.pts : 0;
  let level = 1;
  let left = points;
  while (level < CH2_PASS.levels && left >= CH2_PASS.levelCost(level)) {
    left -= CH2_PASS.levelCost(level);
    level++;
  }
  const maxed = level >= CH2_PASS.levels;
  return { points, level, inLevel: maxed ? 0 : left, need: maxed ? 0 : CH2_PASS.levelCost(level), maxed };
}

export const c2Key = (t: C2Track, lv: number) => `${t}-${lv}`;
const owns = (rec: PassRec, t: C2Track) => t === 'free' || (t === 'pass' ? rec.pass || rec.top : rec.top);

/** 고르지 않은 영웅 칸(B를 골랐으면 C) */
export const restSlot = (pick: string | null): C2Slot | null => (pick ? (CH2_PASS.heroSlots.find((s) => s !== pick) ?? null) : null);

/** 칸 보상 목록(0레벨 = 구매 즉시 보상) */
export type C2CellItem = C2Item | { kind: 'unlock'; slot: C2Slot | 'pick' };
export function c2Items(t: C2Track, lv: number): C2CellItem[] {
  if (lv === 0) return t === 'pass' ? [{ kind: 'unlock', slot: 'pick' }] : t === 'myth' ? [{ kind: 'unlock', slot: CH2_PASS.mythSlot }] : [];
  return C2_REWARDS[t][lv - 1] ?? [];
}

/** 보상 하나의 대상 드래곤(조각 · 해금). 아직 정해지지 않았으면 null, 드래곤이 아닌 보상이면 undefined */
function targetOf(rec: PassRec, it: C2CellItem): DragonId | null | undefined {
  if (it.kind === 'slotFrag') return c2SlotDragon(it.slot);
  if (it.kind === 'restFrag') { const s = restSlot(rec.pick); return s ? c2SlotDragon(s) : null; }
  if (it.kind === 'unlock') { const s = it.slot === 'pick' ? (rec.pick as C2Slot | null) : it.slot; return s ? c2SlotDragon(s) : null; }
  return undefined;
}
const resolvable = (rec: PassRec, it: C2CellItem) => it.kind !== 'soon' && targetOf(rec, it) !== null;

export type C2CellState = 'none' | 'claimed' | 'ended' | 'locked' | 'buy' | 'pick' | 'soon' | 'ready';
/** 칸 상태: 보상 없음 · 받음 · 기간 끝 · 레벨 부족 · 구매 필요 · 영웅 고르기 필요 · 준비 중(드래곤 · 보상이 아직 없음) · 받기 가능 */
export function c2CellState(p: PlayerProgress, t: C2Track, lv: number, now: number): C2CellState {
  const items = c2Items(t, lv);
  if (!items.length) return 'none';
  const rec = c2Rec(p);
  if (rec.claimed.includes(c2Key(t, lv))) return 'claimed';
  if (lv > 0 && now >= passEnd(C2_WINDOW)) return 'ended'; // 구매 즉시 보상(0레벨)은 기간이 끝나도 받음(nd1 바하무트와 같음)
  if (lv > 0 && c2Level(p).level < lv) return 'locked';
  if (!owns(rec, t)) return 'buy';
  if (items.some((it) => it.kind === 'restFrag' || (it.kind === 'unlock' && it.slot === 'pick')) && !rec.pick) return 'pick';
  if (!items.every((it) => resolvable(rec, it))) return 'soon';
  return 'ready';
}

const TRACKS: C2Track[] = ['free', 'pass', 'myth'];
export const claimableC2 = (p: PlayerProgress, now: number) =>
  !CH2_PASS_RELEASED ? [] : TRACKS.flatMap((t) => Array.from({ length: CH2_PASS.levels + 1 }, (_, lv) => ({ t, lv }))).filter((c) => c2CellState(p, c.t, c.lv, now) === 'ready');

export type C2Got = C2CellItem & { dragonId?: DragonId; unlocked?: boolean; fragments?: number };

/** 드래곤 해금(이미 있으면 그 등급 해금량만큼 조각 — 기획 4-4) */
function unlockDragon(p: PlayerProgress, id: DragonId, slot: C2Slot): { progress: PlayerProgress; unlocked: boolean; fragments: number } {
  const d = p.dragons[id];
  if (d.unlocked) {
    const n = CH2_PASS.unlockFrag[CH2_PASS.slotRarity[slot]];
    return { progress: addFragments(p, id, n), unlocked: false, fragments: n };
  }
  return { progress: { ...p, dragons: { ...p.dragons, [id]: { ...d, unlocked: true } } }, unlocked: true, fragments: 0 };
}

function grantItem(p: PlayerProgress, it: C2CellItem): { progress: PlayerProgress; got: C2Got } {
  const rec = c2Rec(p);
  if (it.kind === 'unlock') {
    const slot = (it.slot === 'pick' ? rec.pick : it.slot) as C2Slot;
    const u = unlockDragon(p, c2SlotDragon(slot)!, slot);
    return { progress: u.progress, got: { ...it, dragonId: c2SlotDragon(slot)!, unlocked: u.unlocked, fragments: u.fragments } };
  }
  if (it.kind === 'slotFrag' || it.kind === 'restFrag') {
    const id = targetOf(rec, it)!;
    const g = giveFragments(p, id, it.n);
    return { progress: g.progress, got: { ...it, dragonId: id, unlocked: g.unlocked } };
  }
  if (it.kind === 'soon') return { progress: p, got: it }; // resolvable에서 걸러짐
  if (it.kind === 'deco') return { progress: grantPassSkin(p, PASS_DECO_SKIN[it.what]), got: it }; // 꾸미기 → 스킨(같은 것은 한 번만)
  return { progress: grantPassItem(p, it as PassItem).progress, got: it };
}

/** 받기 가능한 칸을 모두(only면 그 칸만) */
export function claimC2(p0: PlayerProgress, now: number, only?: { t: C2Track; lv: number }): Result<{ items: C2Got[] }> {
  let p = syncC2(p0, now);
  const list = claimableC2(p, now).filter((c) => !only || (c.t === only.t && c.lv === only.lv));
  if (!list.length) return { ok: false, reason: 'none' };
  const items: C2Got[] = [];
  for (const c of list) {
    for (const it of c2Items(c.t, c.lv)) {
      const g = grantItem(p, it);
      p = g.progress;
      items.push(g.got);
    }
  }
  p = setC2(p, { claimed: [...c2Rec(p).claimed, ...list.map((c) => c2Key(c.t, c.lv))] });
  return { ok: true, progress: p, items };
}

/** 신규 패스로 해금할 영웅 칸 고르기(B · C): 사기 전엔 바꿀 수 있고, 산 뒤 한 번 고르면 끝 */
export function chooseC2Pick(p0: PlayerProgress, slot: C2Slot, now: number): Result {
  if (!CH2_PASS.heroSlots.includes(slot)) return { ok: false, reason: 'hero' };
  const p = syncC2(p0, now);
  if (c2Rec(p).id !== CH2_PASS.id) return { ok: false, reason: 'closed' };
  if (c2PickLocked(p)) return { ok: false, reason: 'locked' };
  return { ok: true, progress: setC2(p, { pick: slot }) };
}
export const c2PickLocked = (p: PlayerProgress) => { const r = c2Rec(p); return !!r.pick && (r.pass || r.top); };

/**
 * 결제 서버가 검증한 구매만(같은 거래 한 번). 신규 패스 = 신규 패스 줄 + 고른 영웅 즉시 해금('pass-0'),
 * 신화 패스 = 신규 패스 줄 + E 즉시 해금('myth-0') + 꾸미기 줄. 즉시 보상은 받을 수 있게 되면 바로(드래곤이 정해지기 전이면 나중에 받기).
 */
export function grantVerifiedC2Pass(p0: PlayerProgress, transactionId: string, kind: 'pass' | 'myth', now: number): Result {
  const p = c2Rec(p0).id === CH2_PASS.id ? p0 : withPassRec(p0, emptyRec(CH2_PASS.id));
  const rec = c2Rec(p);
  if (kind === 'myth' ? rec.top : rec.pass) return { ok: false, reason: 'owned' };
  return withTx(p, `c2pass:${CH2_PASS.id}:${kind}:${transactionId}`, () => {
    let next = setC2(p, { pass: true, top: rec.top || kind === 'myth' });
    for (const lv0 of ['pass', 'myth'] as const) {
      const r = c2CellState(next, lv0, 0, now) === 'ready' ? claimC2(next, now, { t: lv0, lv: 0 }) : null;
      if (r?.ok) next = r.progress;
    }
    return { ok: true, progress: next };
  });
}
