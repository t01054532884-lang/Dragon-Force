import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// 앱인토스 결제 흐름(toss-iap): 토스 SDK·서버를 가짜로 두고 "결제 성공 / 취소 / 결제는 됐는데 서버 지급 실패 → 복구 / 중복 지급 없음"을 본다.
// (앱인토스 문서의 필수 테스트 시나리오: 결제 성공 · 결제 성공(서버 실패) · 에러)

type GrantCb = (p: { orderId: string }) => boolean | Promise<boolean>;
const sdk = vi.hoisted(() => ({
  orders: [] as { orderId: string; sku: string }[],
  completed: [] as string[],
  // 다음 주문서에서 일어날 일
  next: { kind: 'pay' as 'pay' | 'cancel' | 'error', orderId: 'o-1', code: '' },
  grantResult: undefined as boolean | undefined,
  cleanups: 0,
}));
vi.mock('@apps-in-toss/web-framework', () => {
  const ok = () => true;
  const IAP = {
    getProductItemList: Object.assign(async () => ({ products: [{ sku: 'sku-100', type: 'CONSUMABLE', displayName: '루비', displayAmount: '1,210원', iconUrl: '', description: '' }] }), { isSupported: ok }),
    createOneTimePurchaseOrder: Object.assign(
      (p: { options: { sku: string; processProductGrant: GrantCb }; onEvent: (e: { type: 'success'; data: unknown }) => void; onError: (e: unknown) => void }) => {
        const n = sdk.next;
        void (async () => {
          if (n.kind === 'cancel') return p.onError({ code: 'USER_CANCELED' });
          if (n.kind === 'error') return p.onError({ code: n.code });
          sdk.orders.push({ orderId: n.orderId, sku: p.options.sku }); // 결제 완료(토스가 주문을 만듦)
          sdk.grantResult = await p.options.processProductGrant({ orderId: n.orderId });
          if (sdk.grantResult) {
            sdk.orders = sdk.orders.filter((o) => o.orderId !== n.orderId);
            p.onEvent({ type: 'success', data: { orderId: n.orderId } });
          } else p.onError({ code: 'PRODUCT_NOT_GRANTED_BY_PARTNER' });
        })();
        return () => void sdk.cleanups++;
      },
      { isSupported: ok },
    ),
    getPendingOrders: Object.assign(async () => ({ orders: sdk.orders.map((o) => ({ ...o, paymentCompletedDate: '' })) }), { isSupported: ok }),
    completeProductGrant: Object.assign(
      async ({ params }: { params: { orderId: string } }) => {
        sdk.completed.push(params.orderId);
        sdk.orders = sdk.orders.filter((o) => o.orderId !== params.orderId);
        return true;
      },
      { isSupported: ok },
    ),
  };
  return { IAP };
});

// 가짜 서버: tossVerify가 장부에 한 번만 적고, iapSync는 아직 지급 안 한 것, iapAck는 지급 표시
const server = vi.hoisted(() => ({
  ledger: new Map<string, { productId: string; delivered: boolean }>(),
  failVerify: false,
  calls: [] as string[],
}));
vi.mock('../src/systems/Cloud', () => ({
  cloud: {
    async call(name: string, data: { orderId?: string; ids?: string[]; productId?: string }) {
      server.calls.push(name);
      if (name === 'iapCheck') return { ok: true };
      if (name === 'tossVerify') {
        if (server.failVerify) throw new Error('server down');
        const id = `toss_${data.orderId}`;
        if (!server.ledger.has(id)) server.ledger.set(id, { productId: 'ruby_100', delivered: false });
        return { ok: true, id };
      }
      if (name === 'iapSync')
        return [...server.ledger]
          .filter(([, e]) => !e.delivered)
          .map(([id, e]) => ({ id, productId: e.productId, transactionId: id.slice(5), purchasedAt: Date.now(), grant: { rubies: 100, gold: 0, dragonTickets: 0, equipTickets: 0, runeTickets: 0 } }));
      if (name === 'iapAck') {
        for (const id of data.ids ?? []) server.ledger.get(id)!.delivered = true;
        return { done: data.ids?.length ?? 0 };
      }
      throw new Error(`unexpected ${name}`);
    },
  },
}));

import { IAP_PRODUCTS, TOSS_SKU } from '../src/data/iap';
import { buyProduct, CASH_SHOP, purchases, setPurchaseProvider, NoPurchases } from '../src/systems/Purchases';
import { Progress, defaultProgress } from '../src/systems/Progress';
import { installTossPurchases, tossSkusReady } from '../src/systems/tossPurchases';

const saved = { ...TOSS_SKU };
const rubies = () => Progress.load().rubies;

beforeEach(() => {
  for (const p of IAP_PRODUCTS) TOSS_SKU[p.productId] = `sku-${p.productId}`;
  TOSS_SKU.ruby_100 = 'sku-100';
  Object.assign(sdk, { orders: [], completed: [], next: { kind: 'pay', orderId: 'o-1', code: '' }, grantResult: undefined, cleanups: 0 });
  Object.assign(server, { ledger: new Map(), failVerify: false, calls: [] });
  Progress.save(defaultProgress());
});
afterEach(() => {
  Object.assign(TOSS_SKU, saved);
  setPurchaseProvider(NoPurchases);
});

describe('토스 결제 켜기', () => {
  it('sku가 하나라도 빈칸이면 켜지 않는다(빈 버튼 방지)', async () => {
    TOSS_SKU.ruby_550 = '';
    expect(tossSkusReady()).toBe(false);
    await installTossPurchases();
    expect(purchases.available).toBe(false);
  });
  it('저장소의 표(2026-12-02 콘솔 등록)는 20종이 다 채워져 있음 → 켜짐', () => {
    expect(tossSkusReady(saved)).toBe(true);
  });
  it('20종 다 채워지면 결제 창구·현금 상품이 켜지고 토스 가격 문자열을 쓴다', async () => {
    await installTossPurchases();
    expect(purchases.available).toBe(true);
    expect(CASH_SHOP).toBe(true);
    expect(await purchases.products()).toContainEqual({ productId: 'ruby_100', priceLabel: '1,210원' });
  });
});

describe('토스 결제 흐름', () => {
  beforeEach(async () => {
    await installTossPurchases();
  });

  it('결제 성공 → 서버 확인 → 지급 → 토스에 true, 주문서 정리', async () => {
    const before = rubies();
    const r = await buyProduct('ruby_100');
    expect(r.ok).toBe(true);
    expect(rubies() - before).toBe(100);
    expect(sdk.grantResult).toBe(true);
    expect(sdk.cleanups).toBe(1);
    expect(server.calls).toEqual(expect.arrayContaining(['iapCheck', 'tossVerify', 'iapSync', 'iapAck']));
  });

  it('취소하면 아무것도 지급하지 않는다', async () => {
    sdk.next = { kind: 'cancel', orderId: 'o-2', code: '' };
    const before = rubies();
    expect(await buyProduct('ruby_100')).toEqual({ ok: false, reason: 'cancelled' });
    expect(rubies()).toBe(before);
    expect(sdk.cleanups).toBe(1);
  });

  it('토스 앱이 오래됐으면 업데이트 안내', async () => {
    sdk.next = { kind: 'error', orderId: '', code: 'UNSUPPORTED_APP_VERSION' };
    expect(await buyProduct('ruby_100')).toEqual({ ok: false, reason: 'update' });
  });

  it('결제는 됐는데 서버가 죽음 → 토스에 false, 지급 없음 → 다음 실행 때 복구로 한 번만 지급·완료 처리', async () => {
    server.failVerify = true;
    sdk.next = { kind: 'pay', orderId: 'o-3', code: '' };
    const before = rubies();
    const r = await buyProduct('ruby_100');
    expect(sdk.grantResult).toBe(false);
    expect(r).toEqual({ ok: false, reason: 'undelivered' }); // "잠시 뒤 구매 복원" 안내
    expect(rubies()).toBe(before);
    expect(sdk.orders.map((o) => o.orderId)).toEqual(['o-3']); // 토스에 미결 주문으로 남음

    server.failVerify = false;
    await installTossPurchases(); // 다음 실행
    expect(rubies() - before).toBe(100);
    expect(sdk.completed).toEqual(['o-3']);
    await installTossPurchases(); // 또 실행해도 다시 지급하지 않음
    expect(rubies() - before).toBe(100);
  });
});
