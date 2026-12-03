import { normalizeCode, REDEEM_FAIL_TEXT, type RedeemFail, type RedeemGift, type RedeemResult } from '../data/redeem';
import { cloud } from './Cloud';
import { addGift } from './Mailbox';
import { Progress } from './Progress';

// 추천 코드(쿠폰, 2026-12-03 제작자 지시 — docs/REDEEM_CODE.md): 서버 redeemCode가 판단 → 돌려받은 보상을 선물함에 넣는다.
// 앱 혼자 지급하지 않는다. 같은 코드를 다시 넣으면 서버가 같은 보상을 돌려주고, 선물 id('code:<코드>')로 한 번만 들어간다.

const DAY = 86_400_000;
export const CODE_GIFT_DAYS = 30;

/** 코드 입력을 쓸 수 있는지(서버 연결이 되는 빌드·계정) */
export const redeemAvailable = (): boolean => cloud.enabled;

export type RedeemOutcome = { ok: true; gift: RedeemGift; added: boolean } | { ok: false; reason: RedeemFail };

export async function redeem(raw: string, now = Date.now()): Promise<RedeemOutcome> {
  const code = normalizeCode(raw);
  if (!code) return { ok: false, reason: 'format' };
  if (!cloud.enabled) return { ok: false, reason: 'unavailable' };
  let r: RedeemResult;
  try {
    r = await cloud.call<RedeemResult>('redeemCode', { code });
  } catch (e) {
    console.warn('redeemCode failed', e);
    return { ok: false, reason: typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'unavailable' };
  }
  if (!r.ok) return r;
  const res = addGift(Progress.load(), {
    id: r.gift.id,
    kind: r.gift.kind,
    amount: r.gift.amount,
    title: '추천 코드 보상',
    source: `추천 코드 ${r.gift.code}`,
    sender: 'operator',
    createdAt: now,
    expiresAt: now + CODE_GIFT_DAYS * DAY,
  });
  if (res.added) Progress.save(res.progress);
  // 이미 선물함에 넣은 적이 있는 같은 코드면(다시 입력) 계정당 한 번 안내
  return res.added ? { ok: true, gift: r.gift, added: true } : { ok: false, reason: 'used' };
}

export const redeemFailText = (reason: RedeemFail): string => REDEEM_FAIL_TEXT[reason];
