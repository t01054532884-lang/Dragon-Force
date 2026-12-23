// 드래곤 특공대 결제 서버(Firebase Cloud Functions 2세대, 서울) — docs/PAYMENTS.md
//
// 원칙: 앱이 보낸 영수증·금액은 믿지 않는다. 앱 사용자 = Firebase UID = RevenueCat 앱 사용자 ID.
// 서버가 그 UID로 RevenueCat에 거래를 직접 물어보고, 확인된 거래만 장부(purchases/{스토어_거래ID})에 적은 뒤 지급 내용을 돌려준다.
// - iapCheck : 결제 창을 열기 전에 기간·계정당 구매 횟수 확인
// - iapSync  : RevenueCat 거래 확인 → 새 거래 장부 기록(같은 거래는 한 번만) → 아직 앱에 지급하지 않은 것 돌려줌
// - iapAck   : 앱이 저장까지 끝낸 지급 표시(다음부터 안 돌려줌)
// - rcWebhook: RevenueCat 알림(환불 등)을 장부에 기록
// 장부는 클라이언트가 읽거나 쓸 수 없다(firestore.rules 기본 거부, 관리자 SDK만).

import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import { defineSecret } from 'firebase-functions/params';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { getAuth } from 'firebase-admin/auth';
import { createHash, randomInt } from 'node:crypto';
import {
  applyTransfer,
  canBuy,
  decideTossOrder,
  decideTransfer,
  iapPeriodKey,
  iapProduct,
  isTossOrderId,
  ledgerId,
  passSeasonOf,
  pendingRevokes,
  readRcTransactions,
  skinKeysBoughtThisWeek,
  type IapGrant,
  type IapHistoryItem,
  type LedgerLite,
  type ServerGrant,
  type TransferLog,
  type TransferRec,
  transferBlockedNotice,
  transferTxId,
} from '../../src/data/iap';
import { exchangeAnonCode, getOrderStatus, TossApiError, type MtlsCred } from './tossApi';
import { applyRemotePassEnds } from '../../src/data/passes';
import { VERSION_URL } from '../../src/data/remote';
import { TOSS_LOGIN_GIFT_ID, TOSS_LOGIN_RUBIES, tossLoginRewardDecision, validTossAuthCode } from '../../src/systems/tossLoginGift';
import { promoById, promoMayGrant, promoReady, promoStatusOf, type PromoStatus } from '../../src/data/promo';
import { checkCodeDef, normalizeCode, type CodeDef, type RedeemGift, type RedeemResult } from '../../src/data/redeem';
import { boardSlots, drawSlot, syncBoard, type BoardState, type ServerSkinState, type ServerSpin } from '../../src/data/skinRoulette';

initializeApp();
const db = getFirestore();
setGlobalOptions({ region: 'asia-northeast3', maxInstances: 10 });

/** RevenueCat 비밀 API 키(sk_…): `firebase functions:secrets:set REVENUECAT_SECRET_KEY` */
const RC_SECRET = defineSecret('REVENUECAT_SECRET_KEY');
/** RevenueCat 웹훅 Authorization 값(아무 긴 무작위 문자열): `firebase functions:secrets:set REVENUECAT_WEBHOOK_AUTH` */
const RC_WEBHOOK_AUTH = defineSecret('REVENUECAT_WEBHOOK_AUTH');

const LEDGER = 'purchases';
/** 비소모품 계정 이전 기록(2026-12-20): 한 번 옮길 때마다 한 문서 — 시각 · from uid · to uid, 원래 계정에 "빼기"를 보냈는지 */
const TRANSFERS = 'iapTransfers';

/** 장부 한 줄 */
interface LedgerDoc extends LedgerLite {
  uid: string;
  kind: string;
  transactionId: string;
  store: string;
  sandbox: boolean;
  purchasedAt: number;
  season?: number;
  grant: IapGrant;
  paidRubies: number; // 유료 루비(기획자 요청: 서버 장부는 유료·무료 루비 구분)
  delivered: boolean;
  overLimit: boolean; // 확인 뒤 동시에 두 번 결제된 경우 등 — 돈을 냈으니 지급은 하고 운영 확인용으로 표시
  refunded: boolean;
  /** 비소모품 계정 이전 기록(복원으로 다른 계정이 가져감) */
  transfers?: TransferLog[];
}

function requireUid(auth: { uid: string } | undefined): string {
  if (!auth?.uid) throw new HttpsError('unauthenticated', '로그인이 필요해요');
  return auth.uid;
}

/**
 * 원격 설정(1.1.3): 앱과 같은 version.json의 ndPassEnd를 읽어 canBuy의 신규 드래곤 패스 기간을 앱과 맞춘다(src/data/ndPass.ts setNdRemoteEnd).
 * 10분마다 한 번 받고, 실패하면 1분 뒤 다시(그동안 지난 값 또는 앱 상수). canBuy를 부르는 곳은 모두 ledgerOf를 먼저 부르므로 거기서 함께 맞춘다.
 */
let remoteAt = 0;
async function syncRemoteConfig(): Promise<void> {
  if (Date.now() - remoteAt < 10 * 60_000) return;
  remoteAt = Date.now() - 9 * 60_000; // 실패하면 1분 뒤 다시
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 3000);
    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, { signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return;
    applyRemotePassEnds((await res.json()) as { ndPassEnd?: unknown; passEnds?: unknown }); // 패스 id마다(ch2-pass)
    remoteAt = Date.now();
  } catch {
    /* 지난 값 유지 */
  }
}

async function ledgerOf(uid: string): Promise<(LedgerDoc & { id: string })[]> {
  const [snap] = await Promise.all([db.collection(LEDGER).where('uid', '==', uid).get(), syncRemoteConfig()]);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as LedgerDoc) }));
}

/** 결제 창을 열기 전: 이 상품을 지금 더 살 수 있나 */
export const iapCheck = onCall(async (req) => {
  const uid = requireUid(req.auth);
  const productId = String((req.data as { productId?: unknown })?.productId ?? '');
  return canBuy(productId, await ledgerOf(uid), Date.now());
});

/** RevenueCat에 이 사용자의 거래를 묻고, 새 거래를 장부에 적은 뒤, 아직 지급 안 한 것을 돌려준다 */
export const iapSync = onCall({ secrets: [RC_SECRET] }, async (req): Promise<ServerGrant[]> => {
  const uid = requireUid(req.auth);
  // 앱인토스 사용자: RevenueCat에 묻지 않는다(토스 주문은 tossVerify가 장부에 적음) → 장부에서 아직 지급 안 한 것만
  if (isTossUid(uid)) return undelivered(await ledgerOf(uid));
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(uid)}`, {
    headers: { Authorization: `Bearer ${RC_SECRET.value()}`, Accept: 'application/json' },
  });
  if (!res.ok) {
    console.error('RevenueCat 응답 오류', res.status, await res.text().catch(() => ''));
    throw new HttpsError('unavailable', '결제 확인 서버에 연결하지 못했어요');
  }
  const txs = readRcTransactions(await res.json());
  const ledger = await ledgerOf(uid);
  const known = new Set(ledger.map((e) => e.id));
  const blocked: ServerGrant[] = []; // 이전 횟수 상한에 걸린 복원(새 앱에만 알림)

  for (const t of txs.sort((a, b) => a.purchasedAt - b.purchasedAt)) {
    const id = ledgerId(t.store, t.transactionId);
    if (known.has(id)) continue;
    const def = iapProduct(t.productId)!;
    const doc: LedgerDoc = {
      uid,
      productId: t.productId,
      kind: def.kind,
      transactionId: t.transactionId,
      store: t.store,
      sandbox: t.sandbox,
      purchasedAt: t.purchasedAt,
      periodKey: iapPeriodKey(def.period, t.purchasedAt, def.passId),
      ...(def.kind === 'pass' ? { season: passSeasonOf(t.purchasedAt) } : {}),
      grant: def.grant,
      paidRubies: def.grant.rubies,
      delivered: false,
      overLimit: !canBuy(t.productId, ledger, t.purchasedAt).ok,
      refunded: false,
    };
    try {
      // create: 같은 거래 문서가 이미 있으면 실패 → 다른 계정(복원으로 옮겨 간 거래)이나 동시 요청이 먼저 적은 것. 다시 지급하지 않음
      await db.collection(LEDGER).doc(id).create({ ...doc, createdAt: FieldValue.serverTimestamp() });
      ledger.push({ id, ...doc });
      known.add(id);
      if (doc.overLimit) console.warn('구매 제한 초과 결제(지급함, 운영 확인 필요)', uid, id);
    } catch (e) {
      if ((e as { code?: number }).code !== 6) throw e; // 6 = ALREADY_EXISTS
      // 비소모품(영구 광고 생략권·루비 패스)은 복원한 이 계정으로 옮긴다(원래 계정에서는 뺌). 소모품·기간제는 지금처럼 다시 지급하지 않음
      const moved = await transferToMe(uid, id);
      if (moved === 'limit') blocked.push(transferBlockedNotice(id, t.productId, Date.now()));
      else if (moved) {
        ledger.push(moved);
        known.add(id);
      }
    }
  }

  // 새 앱({ revokes: true })에만: 이 계정에서 다른 계정으로 옮겨 간 비소모품 "빼기" 알림(옛 앱은 모르는 알림이라 보내지 않고 남겨 둠)
  const v2 = (req.data as { revokes?: unknown } | undefined)?.revokes === true;
  const revokes = v2 ? await revokesFor(uid, ledger) : [];
  return [...revokes, ...(v2 ? blocked : []), ...undelivered(ledger)];
});

/**
 * 이미 다른 계정 장부에 있는 거래를 uid로 옮긴다(트랜잭션 한 번): 주인 변경 · 아직 지급 안 함 · 이전 기록 덧붙임 + 이전 기록 문서.
 * 이 계정으로 다시 옮겨 오는 경우, 이 계정에 아직 안 보낸 같은 거래의 "빼기"는 취소한다. 옮기지 않으면 null.
 */
async function transferToMe(uid: string, id: string): Promise<(LedgerDoc & { id: string }) | 'limit' | null> {
  const ref = db.collection(LEDGER).doc(id);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return null;
    const cur = snap.data() as LedgerDoc;
    const d = decideTransfer(cur, uid);
    if (!d.ok && d.reason === 'limit') {
      // 상한 초과: 옮기지 않고 거부 기록만(분석팀이 iapTransfers에서 이상 패턴 확인). 같은 계정의 거듭된 시도는 한 문서에 횟수로
      tx.set(
        db.collection(TRANSFERS).doc(`${id}_blocked_${uid}`),
        { ledgerId: id, productId: cur.productId, transactionId: cur.transactionId, from: cur.uid, to: uid, blocked: true, revokeDone: true, attempts: FieldValue.increment(1), lastAt: Date.now() },
        { merge: true },
      );
      console.warn('비소모품 이전 상한 초과(거부)', id, cur.uid, '→', uid);
      return 'limit';
    }
    if (!d.ok) return null;
    const back = await tx.get(db.collection(TRANSFERS).where('ledgerId', '==', id));
    const at = Date.now();
    const next = applyTransfer(cur, uid, at);
    const n = next.transfers!.length;
    tx.update(ref, { uid, delivered: false, transfers: next.transfers, transferredAt: FieldValue.serverTimestamp() });
    const rec: Omit<TransferRec, 'id'> = { ledgerId: id, productId: cur.productId, transactionId: cur.transactionId, from: cur.uid, to: uid, at, revokeDone: false };
    tx.create(db.collection(TRANSFERS).doc(`${id}_t${n}`), { ...rec, createdAt: FieldValue.serverTimestamp() });
    for (const b of back.docs) if (b.get('from') === uid && !b.get('revokeDone')) tx.update(b.ref, { revokeDone: true, cancelled: true });
    console.info('비소모품 계정 이전', id, cur.uid, '→', uid);
    return { id, ...next };
  });
}

/** uid에 보낼 빼기 알림. 보낼 필요 없는 것(그 계정이 같은 상품을 아직 가짐)은 바로 처리 끝으로 */
async function revokesFor(uid: string, ledger: LedgerLite[]): Promise<ServerGrant[]> {
  const snap = await db.collection(TRANSFERS).where('from', '==', uid).where('revokeDone', '==', false).get();
  const recs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TransferRec, 'id'>) }));
  const { send, drop } = pendingRevokes(uid, recs, ledger);
  await Promise.all(drop.map((x) => db.collection(TRANSFERS).doc(x).update({ revokeDone: true, skipped: true })));
  return send;
}

/** 장부에서 아직 앱에 지급하지 않은 것(환불 제외, 산 순서) */
const undelivered = (ledger: (LedgerDoc & { id: string })[]): ServerGrant[] =>
  ledger
    .filter((e) => !e.delivered && !e.refunded)
    .sort((a, b) => a.purchasedAt - b.purchasedAt)
    .map((e) => ({ id: e.id, productId: e.productId, transactionId: transferTxId(e.transactionId, e.transfers?.length ?? 0), purchasedAt: e.purchasedAt, grant: e.grant, ...(e.season ? { season: e.season } : {}) }));

/** 앱이 지급을 저장까지 끝냄 → 다음부터 돌려주지 않는다(본인 장부만) */
export const iapAck = onCall(async (req) => {
  const uid = requireUid(req.auth);
  const ids = (req.data as { ids?: unknown })?.ids;
  if (!Array.isArray(ids) || ids.length > 100) throw new HttpsError('invalid-argument', 'ids');
  let done = 0;
  for (const raw of ids) {
    // 빼기 알림(xfer:<이전 기록>): 그 계정이 빼기까지 저장했으면 처리 끝
    if (String(raw).startsWith('xfer:')) {
      const xref = db.collection(TRANSFERS).doc(String(raw).slice(5));
      await db.runTransaction(async (tx) => {
        const snap = await tx.get(xref);
        if (!snap.exists || snap.get('from') !== uid || snap.get('revokeDone')) return;
        tx.update(xref, { revokeDone: true, revokedAt: FieldValue.serverTimestamp() });
        done++;
      });
      continue;
    }
    const ref = db.collection(LEDGER).doc(String(raw));
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists || snap.get('uid') !== uid || snap.get('delivered')) return;
      tx.update(ref, { delivered: true, deliveredAt: FieldValue.serverTimestamp() });
      done++;
    });
  }
  return { done };
});

/**
 * 1.0.5: 저장을 자동으로 고를 때(이 기기 / 서버 기록) 고르지 않은 쪽에만 있던 결제 지급을 다시 받게 한다.
 * 앱이 보낸 거래 번호 중 본인 장부에 있고 환불되지 않은 것만 delivered=false로 → 다음 iapSync가 돌려주고,
 * 앱은 거래 기록(withTx)으로 중복을 막으며 지급한다. 장부를 새로 만들거나 금액을 바꾸지 않는다.
 */
export const iapRedeliver = onCall(async (req) => {
  const uid = requireUid(req.auth);
  const txs = (req.data as { txs?: unknown })?.txs;
  if (!Array.isArray(txs) || txs.length > 100) throw new HttpsError('invalid-argument', 'txs');
  const want = new Set(txs.map((t) => String(t)).filter((t) => t.length > 0 && t.length < 200));
  let marked = 0;
  for (const e of await ledgerOf(uid)) {
    if (!want.has(String(e.transactionId)) || e.refunded || !e.delivered) continue;
    await db.collection(LEDGER).doc(e.id).update({ delivered: false, redeliverAt: FieldValue.serverTimestamp() });
    marked++;
  }
  return { marked };
});

// ───────────────────────── 앱인토스(toss-iap, 2026-12-02) ─────────────────────────
// 토스 사용자 = 토스 익명 사용자 식별 키(anonKey, 미니앱마다 고정) → Firebase UID 'toss_<sha256 앞 40자>'.
// - tossLogin : 앱이 SDK로 받은 일회용 인증 코드를 서버가 mTLS로 교환 → anonKey → Firebase 커스텀 토큰
//               (앱이 보낸 anonKey는 믿지 않는다 — 문서 guide/authentication/anonymous-key-auth-code)
// - tossVerify: 결제 직후(processProductGrant)·미지급 복구 때 주문 ID로 토스 서버에 상태를 묻고, 결제됐으면 장부에 한 번만 적는다
//               → 지급은 기존 iapSync/iapAck(iOS와 같은 장부·같은 구매 제한 canBuy)
// - iapHistory: 구매 내역 화면(게임 출시 체크리스트 "결제 내역을 사용자가 확인할 수 있어요")
// 인증서·개인 키: 콘솔 → 개발 > mTLS 인증서 → `firebase functions:secrets:set TOSS_MTLS_CERT` / `TOSS_MTLS_KEY`(제작자가 직접)
const TOSS_MTLS_CERT = defineSecret('TOSS_MTLS_CERT');
const TOSS_MTLS_KEY = defineSecret('TOSS_MTLS_KEY');
const TOSS_USERS = 'tossUsers'; // 서버만 읽고 씀(firestore.rules 기본 거부): anonKey(구매자 확인 헤더용)
const isTossUid = (uid: string) => uid.startsWith('toss_');
const tossCred = (): MtlsCred => ({ cert: TOSS_MTLS_CERT.value(), key: TOSS_MTLS_KEY.value() });

export const tossLogin = onCall({ secrets: [TOSS_MTLS_CERT, TOSS_MTLS_KEY] }, async (req) => {
  const code = String((req.data as { code?: unknown })?.code ?? '');
  if (!code || code.length > 512) throw new HttpsError('invalid-argument', 'code');
  let anonKey: string;
  try {
    anonKey = await exchangeAnonCode(tossCred(), code);
  } catch (e) {
    console.warn('토스 인증 코드 교환 실패', e instanceof TossApiError ? e.code : e);
    throw new HttpsError(e instanceof TossApiError && e.code === '4011' ? 'unauthenticated' : 'unavailable', 'toss-auth');
  }
  if (!anonKey) throw new HttpsError('unavailable', 'toss-auth');
  const uid = `toss_${createHash('sha256').update(anonKey).digest('hex').slice(0, 40)}`;
  await db.collection(TOSS_USERS).doc(uid).set({ anonKey, lastLoginAt: FieldValue.serverTimestamp() }, { merge: true });
  return { token: await getAuth().createCustomToken(uid, { toss: true }) };
});

// 토스 로그인 첫 보상(1.1.3, 관리자팀 '가' 확정): "토스로 로그인하고 시작하기"로 받은 인증 코드 → 계정당 한 번 루비 100(앱이 선물함에 넣음).
// 장부 tossLoginRewards/{uid}(지급 기록) · tossLoginCodes/{코드 sha256}(같은 코드 다시 쓰기 차단). 둘 다 서버만 읽고 씀(firestore.rules 기본 거부).
// 1차는 코드를 토스 서버와 교환하지 않는다(mTLS generate-token 교환은 콘솔 문서 확인 뒤 2차) → 판단 규칙은 src/systems/tossLoginGift.ts
const TOSS_LOGIN_REWARDS = 'tossLoginRewards';
const TOSS_LOGIN_CODES = 'tossLoginCodes';

export const tossLoginReward = onCall(async (req) => {
  const uid = requireUid(req.auth);
  if (!isTossUid(uid)) throw new HttpsError('permission-denied', 'toss-only');
  const { authorizationCode, referrer } = (req.data ?? {}) as { authorizationCode?: unknown; referrer?: unknown };
  if (!validTossAuthCode(authorizationCode)) throw new HttpsError('invalid-argument', 'authorizationCode');
  const codeHash = createHash('sha256').update(authorizationCode).digest('hex');
  const rewardRef = db.collection(TOSS_LOGIN_REWARDS).doc(uid);
  const codeRef = db.collection(TOSS_LOGIN_CODES).doc(codeHash);
  return db.runTransaction(async (tx) => {
    const [reward, code] = await Promise.all([tx.get(rewardRef), tx.get(codeRef)]);
    const d = tossLoginRewardDecision(reward.exists, code.exists);
    if (d !== 'grant') return { granted: false, reason: d };
    const ref = referrer === 'SANDBOX' ? 'SANDBOX' : 'DEFAULT';
    tx.create(codeRef, { uid, at: FieldValue.serverTimestamp() });
    tx.create(rewardRef, { uid, rubies: TOSS_LOGIN_RUBIES, giftId: TOSS_LOGIN_GIFT_ID, codeHash, referrer: ref, at: FieldValue.serverTimestamp() });
    return { granted: true };
  });
});

export const tossVerify = onCall({ secrets: [TOSS_MTLS_CERT, TOSS_MTLS_KEY] }, async (req) => {
  const uid = requireUid(req.auth);
  if (!isTossUid(uid)) throw new HttpsError('permission-denied', 'toss-only');
  const orderId = (req.data as { orderId?: unknown })?.orderId;
  if (!isTossOrderId(orderId)) throw new HttpsError('invalid-argument', 'orderId');
  const anonKey = ((await db.collection(TOSS_USERS).doc(uid).get()).get('anonKey') as string | undefined) ?? undefined;
  let order;
  try {
    order = await getOrderStatus(tossCred(), orderId, anonKey);
  } catch (e) {
    console.warn('토스 주문 조회 실패', orderId, e instanceof TossApiError ? e.code : e);
    throw new HttpsError('unavailable', 'toss-order');
  }
  const now = Date.now();
  const d = decideTossOrder(order, now);
  const id = ledgerId('toss', orderId);
  const ref = db.collection(LEDGER).doc(id);
  if (d.action === 'refund') {
    const snap = await ref.get();
    if (snap.exists && snap.get('uid') === uid && !snap.get('refunded')) await ref.update({ refunded: true, refundedAt: FieldValue.serverTimestamp() });
    return { ok: false, reason: 'refunded' };
  }
  if (d.action === 'wait') return { ok: false, reason: 'pending' };
  if (d.action === 'reject') {
    console.warn('토스 주문 지급 거절', uid, orderId, order.status, d.reason);
    return { ok: false, reason: d.reason };
  }
  const def = iapProduct(d.productId)!;
  const ledger = await ledgerOf(uid);
  const doc: LedgerDoc = {
    uid,
    productId: d.productId,
    kind: def.kind,
    transactionId: orderId,
    store: 'toss',
    sandbox: false,
    purchasedAt: d.purchasedAt,
    periodKey: iapPeriodKey(def.period, d.purchasedAt, def.passId),
    ...(def.kind === 'pass' ? { season: passSeasonOf(d.purchasedAt) } : {}),
    grant: def.grant,
    paidRubies: def.grant.rubies,
    delivered: false,
    overLimit: !canBuy(d.productId, ledger.filter((e) => e.id !== id), d.purchasedAt).ok,
    refunded: false,
  };
  try {
    // 같은 주문은 한 번만(재시도·복구·동시 요청). 다른 계정이 먼저 적은 주문이면 지급하지 않는다
    await ref.create({ ...doc, purchaserUnverified: d.purchaserUnverified, createdAt: FieldValue.serverTimestamp() });
    if (doc.overLimit) console.warn('구매 제한 초과 결제(지급함, 운영 확인 필요)', uid, id);
  } catch (e) {
    if ((e as { code?: number }).code !== 6) throw e; // 6 = ALREADY_EXISTS
    const owner = (await ref.get()).get('uid');
    if (owner !== uid) {
      console.warn('다른 계정이 이미 적은 토스 주문', uid, orderId);
      return { ok: false, reason: 'purchaser' };
    }
  }
  return { ok: true, id };
});

export const iapHistory = onCall(async (req): Promise<IapHistoryItem[]> => {
  const uid = requireUid(req.auth);
  return (await ledgerOf(uid))
    .sort((a, b) => b.purchasedAt - a.purchasedAt)
    .slice(0, 100)
    .map((e) => ({ id: e.id, productId: e.productId, purchasedAt: e.purchasedAt, refunded: !!e.refunded }));
});

// ───────────────────────── 추천 코드(쿠폰, 2026-12-03 제작자 지시, docs/REDEEM_CODE.md) ─────────────────────────
// codes/{코드}: { active, kind, amount, startAt?, endAt?, maxUses?, used } — 운영자가 Firestore 콘솔에서 만든다
// redemptions/{uid}: 계정당 1번(어떤 코드든). 같은 계정이 같은 코드를 다시 넣으면 같은 보상을 다시 돌려준다
//   → 앱이 선물함 저장 전에 꺼졌어도 다시 받을 수 있고, 선물 id('code:<코드>')가 같아 두 번 들어가지는 않는다
// 서버는 보상 내용만 정하고, 앱은 그 내용을 선물함에 넣는다(앱 혼자 지급하지 않음). 게임 재화만(결제 상품 없음)
const CODES = 'codes';
const REDEMPTIONS = 'redemptions';

export const redeemCode = onCall(async (req): Promise<RedeemResult> => {
  const uid = requireUid(req.auth);
  const code = normalizeCode((req.data as { code?: unknown })?.code);
  if (!code) return { ok: false, reason: 'format' };
  const codeRef = db.collection(CODES).doc(code);
  const redRef = db.collection(REDEMPTIONS).doc(uid);
  return db.runTransaction(async (tx): Promise<RedeemResult> => {
    const [red, def] = await Promise.all([tx.get(redRef), tx.get(codeRef)]);
    if (red.exists) {
      // 같은 코드를 다시: 같은 보상을 돌려줌(선물함 중복 방지는 앱의 선물 id) · 다른 코드: 계정당 한 번
      const prev = red.get('gift') as RedeemGift | undefined;
      return prev && red.get('code') === code ? { ok: true, gift: prev, again: true } : { ok: false, reason: 'used' };
    }
    const c = checkCodeDef(code, def.exists ? (def.data() as CodeDef) : undefined, Date.now());
    if (!c.ok) return c;
    tx.create(redRef, { uid, code, gift: c.gift, at: FieldValue.serverTimestamp() });
    tx.update(codeRef, { used: FieldValue.increment(1) });
    return { ok: true, gift: c.gift };
  });
});

// ───────────────────────── 앱인토스 프로모션(토스 포인트) 중복 방지(2026-12-03, docs/TOSS_GROWTH.md) ─────────────────────────
// 앱이 SDK(grantPromotionRewardForGame)로 지급하기 전에 서버가 promoGrants/{uid}_{code}를 먼저 잡는다 → 계정당 1번(기기를 바꿔도).
// 상태: claimed(시도 중·결과 모름 → 다시 시도하지 않음) · done · retry(4110·ERROR → 다시 가능) · failed.
// 코드가 src/data/promo.ts에 없거나 비어 있으면 거절(승인 전에는 아무것도 안 함). 배포는 프로모션 승인 뒤.
const PROMO = 'promoGrants';

export const promoClaim = onCall(async (req) => {
  const uid = requireUid(req.auth);
  if (!isTossUid(uid)) throw new HttpsError('permission-denied', 'toss-only');
  const code = String((req.data as { code?: unknown })?.code ?? '');
  if (!promoReady(promoById(code))) return { ok: false, reason: 'code' };
  const ref = db.collection(PROMO).doc(`${uid}_${code}`.replace(/[^A-Za-z0-9_.-]/g, '_'));
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const cur = snap.exists ? (snap.get('status') as PromoStatus) : undefined;
    if (!promoMayGrant(cur)) return { ok: false, reason: 'claimed' };
    tx.set(ref, { uid, code, status: 'claimed', claimedAt: FieldValue.serverTimestamp(), tries: FieldValue.increment(1) }, { merge: true });
    return { ok: true };
  });
});

export const promoDone = onCall(async (req) => {
  const uid = requireUid(req.auth);
  if (!isTossUid(uid)) throw new HttpsError('permission-denied', 'toss-only');
  const { code, result } = (req.data ?? {}) as { code?: unknown; result?: unknown };
  const ref = db.collection(PROMO).doc(`${uid}_${String(code ?? '')}`.replace(/[^A-Za-z0-9_.-]/g, '_'));
  const status = promoStatusOf(result);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.get('uid') !== uid || snap.get('status') !== 'claimed') return { status: snap.get('status') ?? 'none' };
    const rewardKey = result && typeof result === 'object' && 'key' in result ? String((result as { key: unknown }).key).slice(0, 200) : null;
    const errorCode = result && typeof result === 'object' && 'errorCode' in result ? String((result as { errorCode: unknown }).errorCode).slice(0, 40) : null;
    tx.update(ref, { status, rewardKey, errorCode, doneAt: FieldValue.serverTimestamp() });
    return { status };
  });
});

// ───────────────────────── 스킨 룰렛(서버 추첨, 2026-11-24) ─────────────────────────
// 열쇠는 현금 결제라 추첨을 서버가 한다: 앱 저장을 되돌려 다시 뽑거나 열쇠 수를 고치는 것을 막는다.
// - 남은 열쇠 = 장부의 열쇠 구매(환불 제외) − 서버가 기록한 사용 수
// - 상태 skinRoulette/{uid}: 사용 수·보유 스킨·이번 주 판(뽑은 칸)
// - 추첨 기록 skinSpins/{id}: 앱이 지급·저장을 끝내면 skinAck로 delivered 표시(그 전까지 skinState가 다시 돌려줌)
const ROULETTE = 'skinRoulette';
const SPINS = 'skinSpins';

interface RouletteDoc {
  spent: number;
  owned: string[];
  board: BoardState;
}

/** 산 열쇠 총수 + 이번 주 판에 산 수(1.1.0 단계 가격) */
async function keysBought(uid: string, now: number): Promise<{ total: number; week: number }> {
  const ledger = await ledgerOf(uid);
  return { total: ledger.filter((e) => e.kind === 'skinkey' && !e.refunded).reduce((a, e) => a + (e.grant.skinKeys ?? 1), 0), week: skinKeysBoughtThisWeek(ledger, now) };
}

const rouletteOf = (d: Partial<RouletteDoc> | undefined, now: number): RouletteDoc => ({
  spent: d?.spent ?? 0,
  owned: d?.owned ?? [],
  board: syncBoard(d?.board ?? { week: '', picked: [] }, now),
});

async function pendingSpins(uid: string): Promise<ServerSpin[]> {
  const snap = await db.collection(SPINS).where('uid', '==', uid).where('delivered', '==', false).get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServerSpin, 'id'>) })).map(({ id, week, slot, essenceRoll, at }) => ({ id, week, slot, essenceRoll, at })).sort((a, b) => a.at - b.at);
}

/** 룰렛 화면을 열 때: 남은 열쇠·보유 스킨·이번 주 판·아직 지급 안 한 추첨 */
export const skinState = onCall(async (req): Promise<ServerSkinState> => {
  const uid = requireUid(req.auth);
  const now = Date.now();
  const [kb, snap, pending] = await Promise.all([keysBought(uid, now), db.collection(ROULETTE).doc(uid).get(), pendingSpins(uid)]);
  const st = rouletteOf(snap.data() as Partial<RouletteDoc> | undefined, now);
  return { keysLeft: Math.max(0, kb.total - st.spent), owned: st.owned, board: st.board, pending, weekBought: kb.week };
});

/** 열쇠 1개로 1회 추첨(서버 난수). 열쇠 부족 → failed-precondition 'keys', 판을 다 받음 → 'done' */
export const skinSpin = onCall(async (req): Promise<ServerSkinState & { spin: ServerSpin }> => {
  const uid = requireUid(req.auth);
  const now = Date.now();
  const kb = await keysBought(uid, now);
  const bought = kb.total;
  const ref = db.collection(ROULETTE).doc(uid);
  const spinRef = db.collection(SPINS).doc();
  const out = await db.runTransaction(async (tx) => {
    const st = rouletteOf((await tx.get(ref)).data() as Partial<RouletteDoc> | undefined, now);
    if (bought - st.spent < 1) throw new HttpsError('failed-precondition', 'keys');
    const slot = drawSlot(boardSlots(st.owned, st.board.picked, now), st.board.picked, randomInt(0, 1_000_000_000) / 1_000_000_000);
    if (!slot) throw new HttpsError('failed-precondition', 'done');
    const spin: ServerSpin = { id: spinRef.id, week: st.board.week, slot, essenceRoll: randomInt(0, 1_000_000_000) / 1_000_000_000, at: now };
    const next: RouletteDoc = {
      spent: st.spent + 1,
      owned: slot.skin && !st.owned.includes(slot.skin) ? [...st.owned, slot.skin] : st.owned,
      board: { week: st.board.week, picked: [...st.board.picked, slot.id] },
    };
    tx.set(ref, { ...next, updatedAt: FieldValue.serverTimestamp() });
    const { id: _id, ...rec } = spin;
    tx.create(spinRef, { ...rec, uid, delivered: false, createdAt: FieldValue.serverTimestamp() });
    return { spin, next };
  });
  const pending = await pendingSpins(uid);
  return { spin: out.spin, keysLeft: Math.max(0, bought - out.next.spent), owned: out.next.owned, board: out.next.board, pending, weekBought: kb.week };
});

/** 앱이 추첨 결과 지급을 저장까지 끝냄 → 다음부터 돌려주지 않는다(본인 것만) */
export const skinAck = onCall(async (req) => {
  const uid = requireUid(req.auth);
  const ids = (req.data as { ids?: unknown })?.ids;
  if (!Array.isArray(ids) || ids.length > 100) throw new HttpsError('invalid-argument', 'ids');
  let done = 0;
  for (const raw of ids) {
    const ref = db.collection(SPINS).doc(String(raw));
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists || snap.get('uid') !== uid || snap.get('delivered')) return;
      tx.update(ref, { delivered: true, deliveredAt: FieldValue.serverTimestamp() });
      done++;
    });
  }
  return { done };
});

/**
 * RevenueCat 웹훅: 환불(CANCELLATION)을 장부에 기록한다. 루비 회수 규칙은 아직 미정(docs/MONETIZATION_PLAN.md 0-1)이라
 * 여기서는 기록만 하고, 아직 앱에 지급하지 않은 거래는 더 이상 지급하지 않는다.
 * RevenueCat 대시보드 → Integrations → Webhooks: URL = 이 함수 주소, Authorization = REVENUECAT_WEBHOOK_AUTH 값.
 */
export const rcWebhook = onRequest({ secrets: [RC_WEBHOOK_AUTH] }, async (req, res) => {
  const auth = String(req.headers.authorization ?? '');
  const expected = RC_WEBHOOK_AUTH.value();
  if (req.method !== 'POST' || (auth !== expected && auth !== `Bearer ${expected}`)) {
    res.status(401).send('unauthorized');
    return;
  }
  const ev = (req.body as { event?: Record<string, unknown> })?.event ?? {};
  const type = String(ev.type ?? '');
  const txId = String(ev.transaction_id ?? '');
  const store = String(ev.store ?? 'app_store').toLowerCase();
  await db.collection('iapEvents').add({ type, txId, store, productId: ev.product_id ?? null, appUserId: ev.app_user_id ?? null, env: ev.environment ?? null, at: FieldValue.serverTimestamp() });
  if (type === 'CANCELLATION' && txId) {
    await db.collection(LEDGER).doc(ledgerId(store, txId)).set(
      { refunded: true, refundedAt: FieldValue.serverTimestamp(), refundReason: ev.cancel_reason ?? null, transactionId: txId, store },
      { merge: true },
    );
  }
  res.status(200).send('ok');
});
