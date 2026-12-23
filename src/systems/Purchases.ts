import type { ServerSkinState, ServerSpin } from '../data/skinRoulette';
import { PLATFORM } from '../platform';
import { getLang } from '../i18n';

/**
 * 현금 상품(루비 구매·패키지·특혜·구매 복원)을 화면에 보일지(2026-11-26).
 * 앱인토스는 디지털 상품을 토스 인앱결제로만 팔 수 있고 다른 결제·다른 앱 안내("App Store에서…")가 금지라,
 * 토스 빌드는 처음엔 숨기고, 토스 인앱결제가 준비되면(tossPurchases.installTossPurchases — sku 20종 등록·지원 버전) 켠다. iOS·웹은 그대로.
 * (let 내보내기: 불러간 화면들도 바뀐 값을 본다)
 */
// 1.1.3(기획서 4-2): 토스도 처음부터 보임 — 결제가 준비되는 동안은 버튼을 숨기지 않고 누르면 "준비하고 있어요" 안내.
// 숨기는 것은 토스 앱이 결제를 지원하지 않을 때(한 줄 안내로 대신)와 상품표가 비었을 때뿐.
export let CASH_SHOP = true;
/** 화면에 쓰는 상품 가격(원): 토스 빌드는 토스 판매가(TOSS_KRW), 그 밖은 기획 가격 — 스토어 가격 문자열이 없을 때·'% 가치' 계산용 */
export const priceKrw = (productId: string): number => krwFor(productId, PLATFORM === 'toss');

/**
 * 스토어 현지 가격(2026-12-20 제작자 결정): 게임 안 가격은 스토어가 알려 주는 문자열(RevenueCat StoreProduct.priceString —
 * 한국은 ₩9,900, 대만은 NT$330 등)로 보인다. iOS·안드로이드만 채우고, 상품을 못 받았으면 지금처럼 원화 문자열.
 * 토스는 지금 방식 그대로(토스 판매가 TOSS_KRW, 채우지 않음). '% 가치' 계산은 계속 priceKrw(기획 원화) 기준.
 */
const STORE_PRICES = PLATFORM === 'ios' || PLATFORM === 'android';
const storePrices = new Map<string, string>();
const storePriceListeners = new Set<() => void>();
/**
 * 해외(한국어가 아닌 언어, 2026-12-20 기획팀): 스토어 가격을 받기 전에는 원화 예정가를 잠깐도 보이지 않는다.
 * 받는 중 '…', 끝내 못 받으면(결제 창구 실패·STORE_PRICE_WAIT_MS 지남) '가격 불러오는 중' + 구매 잠금. 한국어는 지금처럼 원화로 대신.
 */
export const STORE_PRICE_WAIT_MS = 15_000;
let storePriceFailed = false;
const foreign = (): boolean => STORE_PRICES && getLang() !== 'ko';
function markStorePriceFailed(): void {
  if (storePriceFailed || storePrices.size) return;
  storePriceFailed = true;
  for (const f of [...storePriceListeners]) f();
}
if (STORE_PRICES && typeof setTimeout === 'function') setTimeout(markStorePriceFailed, STORE_PRICE_WAIT_MS);
/** 이 상품을 지금 살 수 없게 잠글지: 해외인데 스토어 가격을 아직 못 받음 */
export const priceLocked = (productId: string): boolean => foreign() && !storePrices.has(productId);
/** 스토어 가격 문자열을 기억(결제 창구가 켜질 때 한 번, 화면에서 products()를 다시 불렀을 때도) */
export function rememberStorePrices(list: readonly StoreProduct[]): void {
  if (!STORE_PRICES) return;
  let changed = false;
  for (const p of list) {
    if (!p.priceLabel || storePrices.get(p.productId) === p.priceLabel) continue;
    storePrices.set(p.productId, p.priceLabel);
    changed = true;
  }
  if (changed) {
    storePriceFailed = false;
    for (const f of [...storePriceListeners]) f();
  }
}
/** 그 상품의 스토어 가격 문자열(없으면 undefined) */
export const storePrice = (productId: string): string | undefined => storePrices.get(productId);
/**
 * 화면에 쓰는 가격: 스토어 현지 가격, 못 받았으면 원화. style은 원화로 대신할 때의 꼴(지금 화면마다 쓰던 모양 그대로):
 * 'symbol' = ₩9,900(상점·패키지), 'won' = 9,900원(패스 버튼·열쇠)
 */
export function priceText(productId: string, style: 'symbol' | 'won' = 'symbol'): string {
  const s = storePrices.get(productId);
  if (s) return s;
  if (foreign()) return storePriceFailed ? '가격 불러오는 중' : '…';
  return style === 'won' ? `${priceKrw(productId).toLocaleString()}원` : `₩${priceKrw(productId).toLocaleString()}`;
}
/** 스토어 가격이 도착하거나 바뀔 때 알림(반환값을 부르면 해제) */
export const onStorePrices = (f: () => void): (() => void) => {
  storePriceListeners.add(f);
  return () => storePriceListeners.delete(f);
};

/**
 * 토스 결제 준비 상태(1.1.3, 기획서 4-2). 토스 빌드에서만 바뀐다(iOS·웹은 늘 'ready'로 두고 쓰지 않음).
 * loading = 서버 로그인·결제 준비 중 · ready = 결제 가능 · failed = 연결 실패(다시 시도) · unsupported = 토스 앱이 결제 미지원 · off = 상품표 미완성·서버 설정 없음
 */
export type PayState = 'loading' | 'ready' | 'failed' | 'unsupported' | 'off';
export let PAY_STATE: PayState = PLATFORM === 'toss' ? 'loading' : 'ready';
const payListeners = new Set<() => void>();
/** 현금 상품을 화면에 둘지: 준비 중·실패여도 보이고, 미지원·꺼짐이면 숨김 */
export const cashVisible = (s: PayState): boolean => s !== 'unsupported' && s !== 'off';
export function setPayState(s: PayState): void {
  if (PLATFORM !== 'toss' || PAY_STATE === s) return;
  PAY_STATE = s;
  CASH_SHOP = cashVisible(s);
  for (const f of [...payListeners]) f();
}
/** 토스 결제 상태가 바뀌면(열린 화면을 다시 그리게). 반환값을 부르면 해제 */
export const onPayState = (f: () => void): (() => void) => {
  payListeners.add(f);
  return () => payListeners.delete(f);
};
/** 토스에서 아직 결제를 못 할 때 누르면 보여 줄 말(결제 가능·토스 아님이면 null) */
export function payWaitText(s: PayState = PAY_STATE, available = purchases.available): string | null {
  if (PLATFORM !== 'toss' || available) return null;
  if (s === 'loading') return '결제를 준비하고 있어요. 잠시 뒤 다시 눌러 주세요';
  if (s === 'failed') return '연결이 안 됐어요. 다시 연결하고 있어요';
  if (s === 'unsupported') return '토스 앱을 최신 버전으로 업데이트하면 살 수 있어요';
  return '지금은 결제할 수 없어요';
}
/** 연결 실패 때 다시 로그인(Cloud가 채움 — 순환 import 피하려고 자리만) */
let payRetry: () => void = () => {};
export const setPayRetry = (f: () => void): void => {
  payRetry = f;
};
export const retryPay = (): void => {
  if (PLATFORM === 'toss' && PAY_STATE === 'failed') payRetry();
};
export const enableCashShop = (): void => {
  CASH_SHOP = true;
  setPayState('ready');
};
import { DEALS, FREE_DAILY_GIFT, PACKAGES, RUBY_PRODUCTS, STARTER_PACK, type PackageDef } from '../data/economy';
import { iapProduct, krwFor, passSaleOf, passSeasonOf, type IapGrant, type IapHistoryItem, type ServerGrant } from '../data/iap';
import { accountXp } from './AccountLevel';
import { restorePassFlags } from './passRecs';
import { grantVerifiedPass } from './Pass';
import { grantVerifiedRubyPass } from './RubyPass';
import { grantVerifiedAdSkip, revokeTransferred } from './AdSkip';
import { grantVerifiedNdPass } from './NdPass';
import { grantVerifiedC2Pass } from './Ch2Pass';
import { grantVerifiedSkinKeys } from './Skins';
import { dealPeriodKey, Progress, withTx, type PlayerProgress, type Result } from './Progress';

// 인앱결제(제작자 결정 2026-11-20: Firebase + RevenueCat — docs/PAYMENTS.md).
// 흐름: ① 서버에 "살 수 있나"(기간·계정당 횟수) 확인 → ② App Store 결제(RevenueCat) → ③ 서버가 RevenueCat에 거래를 확인하고
// 장부(purchases/{스토어_거래ID})에 적음 → ④ 앱은 서버가 돌려준 "아직 안 받은 지급"만 반영 → ⑤ 받았다고 서버에 알림(ack).
// 앱이 꺼져 ④·⑤를 못 했으면 다음 실행·구매 복원 때 서버가 다시 돌려준다(같은 거래는 거래 ID로 한 번만 반영).
// 웹·토스·데모·서버 설정 전에는 NoPurchases(결제 없음) → 상점은 "App Store 앱에서" 안내.

/** 스토어가 알려 주는 상품 가격(₩5,900 등 현지 문자열) */
export interface StoreProduct {
  productId: string;
  priceLabel: string;
}
/** 예전 이름(루비 충전 창) */
export type RubyProduct = StoreProduct;

export type CheckResult = { ok: true } | { ok: false; reason: 'limit' | 'owned' | 'product' | 'unavailable' | 'offline' | 'closed' | 'tier' };

export interface PurchaseProvider {
  /** 이 플랫폼에서 결제를 쓸 수 있나 */
  readonly available: boolean;
  products(): Promise<StoreProduct[]>;
  /** 서버: 지금 살 수 있나(기간·계정당 구매 횟수) */
  check(productId: string): Promise<CheckResult>;
  /** 스토어 결제 창. 끝나면 'done', 사용자가 닫으면 'cancelled', 보호자 승인 대기 등은 'pending', 토스 앱이 오래돼 결제를 못 하면 'update' */
  purchase(productId: string): Promise<'done' | 'cancelled' | 'pending' | 'update'>;
  /** 스토어 구매 복원(애플 필수 버튼) */
  restore(): Promise<void>;
  /** 서버: RevenueCat 거래 확인 → 장부 기록 → 아직 앱에 지급하지 않은 것 */
  pending(): Promise<ServerGrant[]>;
  /** 서버: 앱에 지급(저장) 끝났음 */
  ack(ids: string[]): Promise<void>;
  /** 서버 스킨 룰렛: 남은 열쇠·판·아직 지급 안 한 추첨 */
  skinState(): Promise<ServerSkinState>;
  /** 서버 스킨 룰렛: 열쇠 1개로 1회 추첨(열쇠 부족·판 완료는 오류 메시지 'keys'·'done') */
  skinSpin(): Promise<ServerSkinState & { spin: ServerSpin }>;
  /** 서버 스킨 룰렛: 추첨 지급(저장) 끝났음 */
  skinAck(ids: string[]): Promise<void>;
}

/** 결제 없음(웹·토스·데모·서버 설정 전) */
export const NoPurchases: PurchaseProvider = {
  available: false,
  products: async () => [],
  check: async () => ({ ok: false, reason: 'unavailable' }),
  purchase: async () => 'cancelled',
  restore: async () => {},
  pending: async () => [],
  ack: async () => {},
  skinState: async () => {
    throw new Error('unavailable');
  },
  skinSpin: async () => {
    throw new Error('unavailable');
  },
  skinAck: async () => {},
};

export let purchases: PurchaseProvider = NoPurchases;
/** 플랫폼 초기화(iOS + Firebase 연결)에서 RevenueCat 구현으로 바꿔 끼운다 */
const readyListeners = new Set<() => void>();
export const setPurchaseProvider = (p: PurchaseProvider): void => {
  purchases = p;
  if (p.available) for (const f of [...readyListeners]) f();
  // 스토어 현지 가격을 미리 받아 둔다(실패해도 원화로 보이니 기다리지 않음)
  if (p.available && STORE_PRICES)
    void p
      .products()
      .then((list) => {
        rememberStorePrices(list);
        if (!list.length) markStorePriceFailed();
      })
      .catch((e) => {
        console.warn('store price fetch failed', e);
        markStorePriceFailed();
      });
};
/**
 * 결제가 늦게 켜질 때 알림(토스: 로그인·클라우드 맞추기 뒤에 결제 창구를 끼우므로 로비가 먼저 그려질 수 있음 →
 * 그때 스킨 룰렛 칸이 빠졌다가 로비를 다시 들어와야 보이던 문제, 12/11 제작자 제보). 반환값을 부르면 해제.
 */
export const onPurchasesReady = (f: () => void): (() => void) => {
  readyListeners.add(f);
  return () => readyListeners.delete(f);
};

/** 서버가 검증한 거래만 루비로 지급. 같은 거래 ID는 한 번만(재시도·중복 요청 방지). */
export function grantVerifiedRubies(p: PlayerProgress, transactionId: string, rubies: number): Result {
  if (!Number.isInteger(rubies) || rubies <= 0) return { ok: false, reason: 'amount' };
  if (RUBY_PRODUCTS.length === 0) return { ok: false, reason: 'disabled' };
  return withTx(p, `iap:${transactionId}`, () => ({ ok: true, progress: { ...p, rubies: p.rubies + rubies } }));
}

const allPackages = (): PackageDef[] => [...PACKAGES, STARTER_PACK, ...DEALS];

/** 이번 기간(한정은 계정 전체)에 이 상품을 산 횟수 — 상점 기록 shopLog에서 센다(화면 표시용, 최종 확인은 서버) */
export function packageBought(p: PlayerProgress, productId: string, now = Date.now()): number {
  const def = allPackages().find((x) => x.productId === productId);
  const key = `${productId}@${dealPeriodKey(def?.period ?? 'once', now)}#`;
  return p.shopLog.filter((t) => t.startsWith(key)).length;
}

/**
 * 검증된 패키지·특혜 거래 지급(루비·골드·개봉권). 같은 거래 ID는 한 번만.
 * enforceLimit: 앱 기록으로 기간마다 limit회 확인(테스트·예전 경로). 서버가 이미 확인한 지급은 false(돈을 낸 결제는 반드시 지급).
 * at: 구매 시각(shopLog의 기간 키 — 자정 직전 결제가 다음 날 반영돼도 산 날로 센다).
 */
export function grantVerifiedPackage(p: PlayerProgress, transactionId: string, productId: string, now = Date.now(), enforceLimit = true, at = now): Result {
  const def = allPackages().find((x) => x.productId === productId);
  if (!def) return { ok: false, reason: 'product' };
  if (enforceLimit && packageBought(p, productId, now) >= def.limit) return { ok: false, reason: 'limit' };
  return withTx(p, `pkg:${productId}:${transactionId}`, () => ({
    ok: true,
    progress: {
      ...addGrant(p, { rubies: def.rubies ?? 0, gold: def.gold ?? 0, dragonTickets: def.dragonTickets ?? 0, equipTickets: def.equipTickets ?? 0, runeTickets: def.runeTickets ?? 0 }),
      shopLog: [...p.shopLog, `${productId}@${dealPeriodKey(def.period ?? 'once', at)}#${transactionId}`].slice(-300),
    },
  }));
}

function addGrant(p: PlayerProgress, g: IapGrant): PlayerProgress {
  return {
    ...p,
    rubies: p.rubies + g.rubies,
    gold: p.gold + g.gold,
    summon: {
      ...p.summon,
      legacyTickets: p.summon.legacyTickets + g.dragonTickets,
      equipTickets: (p.summon.equipTickets ?? 0) + g.equipTickets,
      runeTickets: (p.summon.runeTickets ?? 0) + g.runeTickets,
    },
  };
}

/**
 * 서버 장부의 지급 한 건을 진행 저장에 반영. 서버가 이미 결제·횟수를 확인했으므로 앱은 다시 막지 않는다.
 * - 같은 거래는 한 번만(거래 ID) → 'duplicate'(이미 받음, ack 해도 됨)
 * - 패스는 구매한 시즌이 지났으면 'expired'(지난 시즌 칸은 받을 수 없음 — docs/PAYMENTS.md 결정 대기)
 */
export function applyServerGrant(p: PlayerProgress, g: ServerGrant, now: number): Result {
  const def = iapProduct(g.productId);
  if (!def) return { ok: false, reason: 'product' };
  if (g.blocked || g.id.startsWith('xferlimit:')) return { ok: false, reason: 'blocked' }; // 이전 상한 안내: 아무것도 주지 않음
  if (g.revoke) return revokeTransferred(p, def.kind); // 다른 계정으로 옮겨 간 비소모품: 권한만 뺌
  if (def.kind === 'ruby') return grantVerifiedRubies(p, g.transactionId, g.grant.rubies);
  if (def.kind === 'package') return grantVerifiedPackage(p, g.transactionId, g.productId, now, false, g.purchasedAt);
  if (def.kind === 'skinkey') return grantVerifiedSkinKeys(p, g.transactionId, g.grant.skinKeys ?? def.grant.skinKeys ?? 1, g.purchasedAt);
  if (def.kind === 'rubypass') return grantVerifiedRubyPass(p, g.transactionId);
  if (def.kind === 'adskip') return grantVerifiedAdSkip(p, g.transactionId);
  if (def.kind === 'ndpass') return grantVerifiedNdPass(p, g.transactionId, g.grant.ndPass ?? def.grant.ndPass ?? 'pass', now);
  if (def.kind === 'c2pass') return grantVerifiedC2Pass(p, g.transactionId, g.grant.c2Pass ?? def.grant.c2Pass ?? 'pass', now); // 챕터 2 패스(상품 id 정해지면 동작)
  const season = g.season ?? passSeasonOf(g.purchasedAt);
  if (season !== passSeasonOf(now)) return { ok: false, reason: 'expired' };
  return grantVerifiedPass(p, g.transactionId, g.grant.pass ?? 'premium', now);
}

export interface Delivered {
  /** 이번에 새로 받은 지급 */
  applied: ServerGrant[];
  /** 지급 합계(화면 안내용) */
  total: IapGrant;
  /** 이전 횟수 상한에 걸려 복원하지 못한 상품 ID(2026-12-20) → "고객센터 문의" 안내 */
  blocked?: string[];
}

/** 복원 상한 안내(구매 복원 버튼에서) */
export const TRANSFER_LIMIT_TEXT = '이 구매는 여러 계정으로 옮겨져 더 복원할 수 없어요. 고객센터로 문의해 주세요';

let delivering: Promise<Delivered> | null = null;
/**
 * 반영한 지급 기록(번호 순, 최근 50건). 토스는 지급이 결제 창 안(processProductGrant)에서 끝나서
 * 결제 뒤 deliverPending에는 새 지급이 없다 → buyProduct가 "결제를 시작한 뒤 반영된 것"을 이 기록에서 모은다(toss-iap).
 */
let appliedSeq = 0;
let appliedLog: { seq: number; g: ServerGrant }[] = [];
const appliedSince = (mark: number): ServerGrant[] => appliedLog.filter((x) => x.seq > mark).map((x) => x.g);
const totalOf = (applied: ServerGrant[]): IapGrant => {
  const total = emptyTotal();
  for (const g of applied) {
    for (const k of ['rubies', 'gold', 'dragonTickets', 'equipTickets', 'runeTickets'] as const) total[k] += g.grant[k] ?? 0;
    total.skinKeys = (total.skinKeys ?? 0) + (g.grant.skinKeys ?? 0);
  }
  return total;
};

/** 서버가 돌려준 "아직 안 받은 지급"을 모두 반영하고 받았다고 알린다. 동시에 여러 번 불러도 한 번만 돈다. */
export function deliverPending(now = Date.now()): Promise<Delivered> {
  if (!purchases.available) return Promise.resolve({ applied: [], total: emptyTotal() });
  delivering ??= (async () => {
    try {
      const list = await purchases.pending();
      const applied: ServerGrant[] = [];
      const done: string[] = [];
      const blocked: string[] = [];
      for (const g of list) {
        if (g.blocked) {
          blocked.push(g.productId); // 지급·확인 없이 안내만
          continue;
        }
        const r = applyServerGrant(Progress.load(), g, now);
        if (r.ok && g.revoke) Progress.save(r.progress); // 빼기는 저장만(받은 것·복원 완료 안내에 넣지 않음)
        else if (r.ok) {
          Progress.save(r.progress);
          applied.push(g);
          appliedLog = [...appliedLog, { seq: ++appliedSeq, g }].slice(-50);
        }
        // 성공·이미 받음·지난 시즌 패스 모두 "처리 끝". 상품을 모르는 것(앱이 옛 버전)은 남겨 두고 업데이트 뒤 받는다
        if (r.ok || r.reason !== 'product') done.push(g.id);
      }
      if (done.length) await purchases.ack(done).catch((e) => console.warn('지급 확인 알림 실패(다음에 다시)', e));
      return { applied, total: totalOf(applied), ...(blocked.length ? { blocked } : {}) };
    } finally {
      delivering = null;
    }
  })();
  return delivering;
}

const emptyTotal = (): IapGrant => ({ rubies: 0, gold: 0, dragonTickets: 0, equipTickets: 0, runeTickets: 0 });

export type BuyResult =
  | { ok: true; delivered: Delivered }
  | { ok: false; reason: 'unavailable' | 'busy' | 'cancelled' | 'pending' | 'limit' | 'owned' | 'product' | 'offline' | 'failed' | 'undelivered' | 'closed' | 'update' | 'tier' | 'preparing' | 'connect' | 'price' };

let buying = false;

/** 상점 버튼 하나로: 서버 확인 → 결제 → 서버 검증 → 지급. 결과에 따라 화면이 안내만 하면 된다. */
export async function buyProduct(productId: string): Promise<BuyResult> {
  if (!purchases.available) {
    // 토스: 결제 준비 중·연결 실패면 그 안내(실패면 다시 연결도 시작)
    if (PLATFORM === 'toss') {
      retryPay();
      return { ok: false, reason: PAY_STATE === 'loading' ? 'preparing' : PAY_STATE === 'failed' ? 'connect' : PAY_STATE === 'unsupported' ? 'update' : 'unavailable' };
    }
    return { ok: false, reason: 'unavailable' };
  }
  if (priceLocked(productId)) return { ok: false, reason: 'price' }; // 해외: 현지 가격을 못 받았으면 결제 창을 열지 않음
  if (buying) return { ok: false, reason: 'busy' };
  buying = true;
  try {
    const c = await purchases.check(productId);
    if (!c.ok) return { ok: false, reason: c.reason };
    const mark = appliedSeq;
    const r = await purchases.purchase(productId);
    if (r !== 'done') return { ok: false, reason: r };
    await deliverPending();
    // 결제를 시작한 뒤 반영된 지급(토스는 결제 창 안에서 이미 반영됨). 결제는 됐는데 서버 확인이 아직이면(드묾) 다음 실행·구매 복원 때 지급된다
    const applied = appliedSince(mark);
    return applied.length ? { ok: true, delivered: { applied, total: totalOf(applied) } } : { ok: false, reason: 'undelivered' };
  } catch (e) {
    console.warn('결제 실패', e);
    return { ok: false, reason: 'failed' };
  } finally {
    buying = false;
  }
}

/** 구매 복원: 스토어 복원 + 서버 장부에서 아직 안 받은 지급 */
export async function restoreAll(): Promise<Delivered | null> {
  if (!purchases.available) return null;
  await purchases.restore().catch((e) => console.warn('스토어 복원 실패(서버 장부는 계속 확인)', e));
  const d = await deliverPending();
  await restorePassesFromLedger();
  return d;
}

/**
 * 기간 한정 패스 구매를 서버 장부로 되살림(관리자팀 12/24): 예전 앱이 저장에서 passes를 지웠고 예비 사본(passMarks)도 없을 때.
 * 이미 받은 지급은 장부가 다시 보내지 않으므로(iapAck 뒤 delivered) 구매 내역(iapHistory)에서 패스 상품을 찾아 산 표시만 켠다.
 */
export async function restorePassesFromLedger(): Promise<string[]> {
  try {
    const { cloud } = await import('./Cloud');
    const items = await cloud.call<IapHistoryItem[]>('iapHistory');
    const p = Progress.load();
    const r = restorePassFlags(p, Array.isArray(items) ? items : [], passSaleOf, accountXp(p));
    if (r.restored.length) Progress.save(r.progress);
    return r.restored;
  } catch (e) {
    console.warn('pass ledger restore failed (retry on next restore)', e);
    return [];
  }
}

/** 결제 전 안내(상점·루비 충전·패스 화면 공통, 전자상거래법 청약철회 고지 — 법률 검토 전 초안, docs/legal/) */
export const PAY_NOTICE =
  PLATFORM === 'toss'
    ? // 앱인토스(toss-iap): 결제는 토스 인앱결제, 환불은 iOS = Apple 고객센터 · Android = 토스 앱 '환불받기'(문서 guide/monetization/in-app-payment FAQ)
      "결제는 토스 인앱결제로 진행돼요\n환불: iPhone은 Apple 고객센터, Android는 토스 앱 '환불받기'\n" +
      '미성년자는 보호자 동의 후 구매해 주세요\n받은 유료 상품을 쓰지 않았다면 7일 안에\n청약철회를 요청할 수 있고, 쓰거나 연 상품은 철회가 제한돼요'
    : (PLATFORM === 'android' ? '결제·환불은 Google Play 정책을 따라요' : '결제·환불은 App Store 정책을 따라요') + '\n미성년자는 보호자 동의 후 구매해 주세요\n' +
      '받은 유료 상품을 쓰지 않았다면 7일 안에 청약철회를 요청할 수 있고,\n쓰거나 연 상품은 철회가 제한돼요\n유료 상품은 결제 서버 확인 뒤 지급돼요';

/** 화면 안내 문구 */
export function buyFailText(reason: Exclude<BuyResult, { ok: true }>['reason']): string | null {
  switch (reason) {
    case 'cancelled':
    case 'busy':
      return null;
    case 'unavailable':
      return PLATFORM === 'toss' ? '지금은 결제할 수 없어요. 잠시 뒤 다시 시도해 주세요' : '결제는 App Store 앱에서 할 수 있어요';
    case 'preparing':
      return payWaitText('loading', false);
    case 'connect':
      return payWaitText('failed', false);
    case 'update':
      return '이 기능을 쓰려면 토스 앱을 최신 버전으로 업데이트해 주세요';
    case 'limit':
      return '이번 기간에 살 수 있는 횟수를 모두 샀어요';
    case 'owned':
      return '이미 가지고 있어요';
    case 'closed':
      return '판매 기간이 아니에요';
    case 'tier':
      return '열쇠 가격이 바뀌었어요. 다시 눌러 주세요';
    case 'price':
      return '가격을 불러오는 중이에요. 잠시 뒤 다시 시도해 주세요';
    case 'pending':
      return '결제 승인을 기다리는 중이에요. 승인되면 자동으로 지급돼요';
    case 'undelivered':
      return '결제 확인이 늦어지고 있어요. 잠시 뒤 "구매 복원"을 눌러 주세요';
    case 'offline':
      return '인터넷 연결을 확인해 주세요';
    default:
      return '결제를 완료하지 못했어요. 잠시 뒤 다시 시도해 주세요';
  }
}

/** 지급 합계 → "루비 550 · 골드 20,000 · 드래곤 개봉권 3" */
export function grantLine(t: IapGrant): string {
  const parts: string[] = [];
  if (t.rubies) parts.push(`루비 ${t.rubies.toLocaleString()}`);
  if (t.gold) parts.push(`골드 ${t.gold.toLocaleString()}`);
  if (t.dragonTickets) parts.push(`드래곤 개봉권 ${t.dragonTickets}`);
  if (t.equipTickets) parts.push(`장비 개봉권 ${t.equipTickets}`);
  if (t.runeTickets) parts.push(`룬 개봉권 ${t.runeTickets}`);
  if (t.skinKeys) parts.push(`스킨 열쇠 ${t.skinKeys}`);
  return parts.join(' · ');
}

/** 무료 일일 선물: KST 하루 1번 골드·루비 */
export const freeDailyClaimed = (p: PlayerProgress, now: number) => p.shopLog.includes(`free@${dealPeriodKey('daily', now)}`);
/** 광고 보고 루비(2026-11-26 제작자: 루비 상점에서 광고 보면 100개, 하루 1번, KST 0시 초기화) */
export const AD_RUBY = { rubies: 100, perDay: 1 };
export const adRubyClaimed = (p: PlayerProgress, now: number) => p.shopLog.includes(`adruby@${dealPeriodKey('daily', now)}`);
export function claimAdRuby(p: PlayerProgress, now: number): Result {
  if (adRubyClaimed(p, now)) return { ok: false, reason: 'claimed' };
  return { ok: true, progress: { ...p, rubies: p.rubies + AD_RUBY.rubies, shopLog: [...p.shopLog, `adruby@${dealPeriodKey('daily', now)}`].slice(-300) } };
}

export function claimFreeDaily(p: PlayerProgress, now: number): Result {
  if (freeDailyClaimed(p, now)) return { ok: false, reason: 'claimed' };
  return {
    ok: true,
    progress: { ...p, gold: p.gold + FREE_DAILY_GIFT.gold, rubies: p.rubies + FREE_DAILY_GIFT.rubies, shopLog: [...p.shopLog, `free@${dealPeriodKey('daily', now)}`].slice(-300) },
  };
}
