import { IAP } from '@apps-in-toss/web-framework';
import type { ServerSkinState, ServerSpin } from '../data/skinRoulette';
import { IAP_PRODUCTS, ledgerId, productIdOfTossSku, TOSS_SKU, TOSS_SKU_OPTIONAL, type IapHistoryItem, type ServerGrant } from '../data/iap';
import { holdAudio } from './audioHold';
import { cloud } from './Cloud';
import { deliverPending, enableCashShop, setPayState, setPurchaseProvider, type CheckResult, type PurchaseProvider, type StoreProduct } from './Purchases';

// 앱인토스 인앱결제(toss-iap, 제작자 결정 2026-12-02) — 문서 guide/monetization/in-app-payment · sdk/domains-api/iap
// iOS와 같은 흐름: 서버 확인(iapCheck) → 토스 주문서(createOneTimePurchaseOrder) → processProductGrant 안에서
//   서버 tossVerify(토스 서버에 주문 상태를 묻고 장부에 한 번만 기록) → deliverPending(iapSync → 지급 → iapAck) → true
// - processProductGrant는 결제 뒤 30초 안에 true를 줘야 한다(아니면 토스가 "환불을 신청해주세요" 화면) → 25초에서 끊고 false → 미지급 복구로
// - 미지급 복구: 앱 시작·상점 '구매 복원' 때 getPendingOrders → 같은 확인·지급 → completeProductGrant
// - 결제 창이 떠 있는 동안 게임 소리 멈춤(출시 체크리스트)
// Cloud.ts(connectToss)가 토스 로그인을 마친 뒤에만 불러온다.

const GRANT_TIMEOUT_MS = 25_000;
const supported = (f: { isSupported?: () => boolean }): boolean => {
  try {
    return !!f.isSupported?.();
  } catch {
    return false;
  }
};

/** 토스 오류 코드(error.code) */
const codeOf = (e: unknown): string => String((e as { code?: unknown })?.code ?? '');

let catalog = new Map<string, string>(); // 상품 ID → 토스가 알려 준 가격 문자열("1,200원")
let loading: Promise<void> | null = null;

async function loadCatalog(): Promise<void> {
  loading ??= (async () => {
    if (!supported(IAP.getProductItemList)) return;
    const r = await IAP.getProductItemList();
    const next = new Map<string, string>();
    for (const p of r?.products ?? []) {
      const id = productIdOfTossSku(p.sku);
      if (id) next.set(id, p.displayAmount);
    }
    catalog = next;
  })().finally(() => (loading = null));
  return loading;
}

/** 결제된 주문 하나: 서버가 토스에 확인·장부 기록 → 앱 지급. 지급(또는 예전에 이미 지급)까지 끝나면 true */
async function settle(orderId: string): Promise<boolean> {
  const v = await cloud.call<{ ok: boolean; id?: string; reason?: string }>('tossVerify', { orderId });
  if (!v.ok) {
    console.warn('toss order not verified', orderId, v.reason);
    return false;
  }
  const id = v.id ?? ledgerId('toss', orderId);
  let d = await deliverPending();
  // 다른 지급 확인이 이미 돌던 중이면 그 결과에는 이 주문이 없을 수 있다 → 한 번 더
  if (!d.applied.some((g) => g.id === id)) d = await deliverPending();
  return true;
}

const withTimeout = <T>(p: Promise<T>, ms: number, fallback: T): Promise<T> =>
  Promise.race([p, new Promise<T>((r) => setTimeout(() => r(fallback), ms))]);

let recovering: Promise<void> | null = null;
/** 결제는 됐지만 지급 완료 처리가 안 된 주문(앱 종료·네트워크 오류)을 다시 지급하고 완료 처리 */
export function recoverPendingOrders(): Promise<void> {
  if (!supported(IAP.getPendingOrders)) return Promise.resolve();
  recovering ??= (async () => {
    try {
      const r = await IAP.getPendingOrders();
      for (const o of r?.orders ?? []) {
        const ok = await settle(o.orderId).catch((e) => {
          console.warn('pending order recovery failed (retry later)', o.orderId, e);
          return false;
        });
        if (ok && supported(IAP.completeProductGrant)) await IAP.completeProductGrant({ params: { orderId: o.orderId } }).catch((e) => console.warn('completeProductGrant failed', e));
      }
    } finally {
      recovering = null;
    }
  })();
  return recovering;
}

const TossPurchases: PurchaseProvider = {
  available: true,

  async products(): Promise<StoreProduct[]> {
    if (!catalog.size) await loadCatalog().catch((e) => console.warn('toss product list failed', e));
    return [...catalog].map(([productId, priceLabel]) => ({ productId, priceLabel }));
  },

  async check(productId): Promise<CheckResult> {
    try {
      return await cloud.call<CheckResult>('iapCheck', { productId });
    } catch (e) {
      console.warn('iapCheck failed', e);
      return { ok: false, reason: navigator.onLine === false ? 'offline' : 'unavailable' };
    }
  },

  purchase(productId) {
    const sku = TOSS_SKU[productId];
    if (!sku) return Promise.reject(new Error(`no toss sku: ${productId}`));
    if (!supported(IAP.createOneTimePurchaseOrder)) return Promise.resolve('update' as const);
    return new Promise((resolve, reject) => {
      const release = holdAudio();
      let cleanup: (() => void) | undefined;
      let finished = false;
      const finish = (r: 'done' | 'cancelled' | 'pending' | 'update' | Error) => {
        if (finished) return;
        finished = true;
        try {
          cleanup?.();
        } catch {
          /* 이미 정리됨 */
        }
        release();
        if (r instanceof Error) reject(r);
        else resolve(r);
      };
      try {
        cleanup = IAP.createOneTimePurchaseOrder({
          options: {
            sku,
            processProductGrant: ({ orderId }) =>
              withTimeout(
                settle(orderId).catch((e) => {
                  console.warn('grant failed (pending recovery will retry)', orderId, e);
                  return false;
                }),
                GRANT_TIMEOUT_MS,
                false,
              ),
          },
          onEvent: (e) => {
            if (e.type === 'success') finish('done');
          },
          onError: (e) => {
            const c = codeOf(e);
            if (c === 'USER_CANCELED') finish('cancelled');
            else if (c === 'PAYMENT_PENDING') finish('pending');
            else if (c === 'UNSUPPORTED_APP_VERSION') finish('update');
            // 결제는 됐는데 지급 단계가 실패·지연: 'done'으로 넘기면 buyProduct가 지급을 다시 확인하고, 안 되면 "구매 복원" 안내
            else if (c === 'PRODUCT_NOT_GRANTED_BY_PARTNER' || c === 'TOSS_SERVER_VERIFICATION_FAILED') finish('done');
            else finish(e instanceof Error ? e : new Error(c || 'toss payment error'));
          },
        });
        // SDK가 주문서를 열기도 전에 오류를 바로 알린 경우(finish 때 cleanup이 아직 없었음) → 지금 정리
        if (finished) cleanup?.();
      } catch (e) {
        finish(codeOf(e) === 'UNSUPPORTED_APP_VERSION' ? 'update' : e instanceof Error ? e : new Error(String(e)));
      }
    });
  },

  /** 구매 복원: 토스의 미지급 주문 복구(서버 장부 지급은 restoreAll이 이어서) */
  restore: () => recoverPendingOrders(),

  pending: () => cloud.call<ServerGrant[]>('iapSync'),
  ack: async (ids) => {
    await cloud.call('iapAck', { ids });
  },
  skinState: () => cloud.call<ServerSkinState>('skinState'),
  skinSpin: () => cloud.call<ServerSkinState & { spin: ServerSpin }>('skinSpin'),
  skinAck: async (ids) => {
    await cloud.call('skinAck', { ids });
  },
};

/** 구매 내역(서버 장부, 최근 100건) */
export const purchaseHistory = (): Promise<IapHistoryItem[]> => cloud.call<IapHistoryItem[]>('iapHistory');

/** 상품 20종 sku가 모두 콘솔 등록값으로 채워졌는지(하나라도 빈칸이면 토스 상점에 현금 상품을 켜지 않음 — 누를 수 없는 빈 버튼 방지) */
// 1.1.0 열쇠 단계(900·1,900)는 콘솔 등록 전이면 빈 칸이어도 상점 전체를 끄지 않음 — 그 단계만 '준비 중'(SkinScene, tossSkuMissing)
export const tossSkusReady = (table: Record<string, string> = TOSS_SKU): boolean => IAP_PRODUCTS.every((p) => !!table[p.productId] || TOSS_SKU_OPTIONAL.has(p.productId));

/** 토스 로그인 뒤: 결제 창구 교체 → 현금 상품 켜기 → 미지급 주문 복구·서버 장부 지급 */
export async function installTossPurchases(): Promise<void> {
  if (!tossSkusReady()) {
    console.info('toss IAP off (sku not registered)');
    return setPayState('off');
  }
  if (!supported(IAP.createOneTimePurchaseOrder)) {
    console.info('toss IAP off (unsupported Toss app version)');
    return setPayState('unsupported'); // 1.1.3: 버튼 대신 "토스 앱을 최신 버전으로…" 한 줄
  }
  // 토스 가격 문자열을 먼저 받아 둔다 → 상점을 처음 열 때부터 결제창과 같은 금액(출시 체크리스트 "주문 금액과 결제창 금액 일치")
  await loadCatalog().catch((e) => console.warn('toss product list failed', e));
  setPurchaseProvider(TossPurchases);
  enableCashShop();
  await recoverPendingOrders().catch((e) => console.warn('pending order recovery failed (retry next launch)', e));
  await deliverPending().catch((e) => console.warn('pending grant check failed (retry next launch)', e));
}
