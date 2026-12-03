/**
 * 추천 코드(쿠폰) — 제작자 지시 2026-12-03(1.0.6, iOS·토스·웹 공통). 서버 redeemCode가 판단하고 앱은 돌려받은 보상만 선물함에 넣는다.
 * - 코드 정의: Firestore codes/{코드} — { active, kind, amount, startAt?, endAt?, maxUses?, used }
 * - 받은 기록: redemptions/{uid} — 계정당 1번(어떤 코드든 하나만, 관리자팀 해석)
 * - 게임 재화만(루비 등). 현금 상품·결제 우회를 열지 않는다(애플 심사)
 * 이 파일은 순수 함수(서버 functions도 같이 씀).
 */

export type RedeemKind = 'rubies' | 'gold' | 'tickets' | 'stamina' | 'universalFragments' | 'runeTickets';
export const REDEEM_KINDS: RedeemKind[] = ['rubies', 'gold', 'tickets', 'stamina', 'universalFragments', 'runeTickets'];

/** 입력 정리: 공백·하이픈 빼고 대문자. 영문·숫자 4~20자만 */
export function normalizeCode(raw: unknown): string | null {
  const s = String(raw ?? '').replace(/[\s-]/g, '').toUpperCase();
  return /^[A-Z0-9]{4,20}$/.test(s) ? s : null;
}

export interface CodeDef {
  active?: boolean;
  kind?: string;
  amount?: number;
  startAt?: number;
  endAt?: number;
  maxUses?: number;
  used?: number;
}

/** 서버가 돌려주는 지급 한 건(앱이 선물함에 넣음 — 선물 id가 같으면 두 번 들어가지 않음) */
export interface RedeemGift {
  id: string; // 'code:<코드>'
  code: string;
  kind: RedeemKind;
  amount: number;
}

export type RedeemFail = 'format' | 'notfound' | 'inactive' | 'early' | 'expired' | 'soldout' | 'used' | 'offline' | 'unavailable';
export type RedeemResult = { ok: true; gift: RedeemGift; again?: boolean } | { ok: false; reason: RedeemFail };

/** 코드 정의로 지금 받을 수 있는지(계정 기록은 따로) */
export function checkCodeDef(code: string, d: CodeDef | undefined, now: number): { ok: true; gift: RedeemGift } | { ok: false; reason: RedeemFail } {
  if (!d) return { ok: false, reason: 'notfound' };
  if (!d.active) return { ok: false, reason: 'inactive' };
  if (d.startAt && now < d.startAt) return { ok: false, reason: 'early' };
  if (d.endAt && now >= d.endAt) return { ok: false, reason: 'expired' };
  if (d.maxUses && (d.used ?? 0) >= d.maxUses) return { ok: false, reason: 'soldout' };
  const kind = REDEEM_KINDS.includes(d.kind as RedeemKind) ? (d.kind as RedeemKind) : null;
  const amount = Math.floor(Number(d.amount));
  if (!kind || !Number.isFinite(amount) || amount <= 0 || amount > 100_000) return { ok: false, reason: 'inactive' };
  return { ok: true, gift: { id: `code:${code}`, code, kind, amount } };
}

export const REDEEM_FAIL_TEXT: Record<RedeemFail, string> = {
  format: '코드는 영문과 숫자 4~20자예요',
  notfound: '없는 코드예요. 다시 확인해 주세요',
  inactive: '지금은 쓸 수 없는 코드예요',
  early: '아직 쓸 수 없는 코드예요',
  expired: '사용 기간이 끝난 코드예요',
  soldout: '선착순이 모두 끝난 코드예요',
  used: '이미 코드 보상을 받은 계정이에요(계정당 한 번)',
  offline: '인터넷 연결을 확인해 주세요',
  unavailable: '지금은 코드를 쓸 수 없어요. 잠시 뒤 다시 시도해 주세요',
};
