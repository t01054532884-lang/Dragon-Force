import { describe, expect, it } from 'vitest';
import { IAP_PRODUCTS, TOSS_SKU, decideTossOrder, isTossOrderId, productIdOfTossSku, tossTimeMs } from '../src/data/iap';

// 앱인토스 인앱결제(toss-iap): sku 표·서버 지급 판단(functions tossVerify가 그대로 씀)
const table = { ruby_100: 'ait.0000010000.aaaa.0001', newdragon_bahamut_1: 'ait.0000010000.aaaa.0002', ruby_550: '' };

describe('토스 sku 표', () => {
  it('상품 22종 모두 표에 있고 sku는 토스 sku 모양(1.1.0 열쇠 900·1900은 콘솔 등록 전이라 빈 칸 — 출시 전 관리자팀이 채움)', () => {
    expect(Object.keys(TOSS_SKU).sort()).toEqual(IAP_PRODUCTS.map((p) => p.productId).sort());
    expect(IAP_PRODUCTS.length).toBe(24);
    const PENDING = new Set(['skin_key_900', 'skin_key_1900', 'starter_commander_1', 'ad_skip_forever']);
    for (const s of Object.entries(TOSS_SKU).filter(([id, v]) => v || !PENDING.has(id)).map(([, v]) => v)) expect(s).toMatch(/^ait\.\d{10}\.[0-9a-f]{8}\.[0-9a-f]{10}\.\d{10}$/);
  });
  it('실제 sku로 거꾸로 찾기', () => {
    expect(productIdOfTossSku('ait.0000107708.7b99b3b8.c933a5c78c.6205856442')).toBe('ruby_100');
    expect(productIdOfTossSku('ait.0000107708.7fab1a67.c549fba8fa.6206376931')).toBe('newdragon_bahamut_1');
  });
  it('채워진 sku는 서로 겹치지 않는다', () => {
    const filled = Object.values(TOSS_SKU).filter(Boolean);
    expect(new Set(filled).size).toBe(filled.length);
  });
  it('sku → 상품 ID, 빈 칸·모르는 sku는 없음', () => {
    expect(productIdOfTossSku('ait.0000010000.aaaa.0001', table)).toBe('ruby_100');
    expect(productIdOfTossSku('', table)).toBeUndefined();
    expect(productIdOfTossSku('ait.other', table)).toBeUndefined();
  });
});

describe('토스 시각(KST 고정)', () => {
  it('시간대 없는 값은 KST로 읽는다', () => {
    expect(tossTimeMs('2025-09-12T16:57:12')).toBe(Date.parse('2025-09-12T07:57:12Z'));
    expect(tossTimeMs('2025-09-12T16:57:12Z')).toBe(Date.parse('2025-09-12T16:57:12Z'));
    expect(tossTimeMs(undefined)).toBeUndefined();
    expect(tossTimeMs('엉터리')).toBeUndefined();
  });
});

describe('토스 주문 지급 판단', () => {
  const now = Date.parse('2026-12-02T00:00:00Z');
  const base = { orderId: '13c9a1ff-2baa-4495-bbfa-a0826ba8c7c0', sku: 'ait.0000010000.aaaa.0001', statusDeterminedAt: '2026-12-02T09:00:00' };
  it('결제 완료·구매 완료 + 본인 주문 → 지급(구매 시각은 토스 시각)', () => {
    for (const status of ['PAYMENT_COMPLETED', 'PURCHASED']) {
      expect(decideTossOrder({ ...base, status, purchaserMatched: true }, now, table)).toEqual({
        action: 'grant',
        productId: 'ruby_100',
        purchasedAt: Date.parse('2026-12-02T00:00:00Z'),
        purchaserUnverified: false,
      });
    }
  });
  it('구매자 확인 값이 없으면 지급하되 표시, false면 거절', () => {
    expect(decideTossOrder({ ...base, status: 'PAYMENT_COMPLETED' }, now, table)).toMatchObject({ action: 'grant', purchaserUnverified: true });
    expect(decideTossOrder({ ...base, status: 'PAYMENT_COMPLETED', purchaserMatched: false }, now, table)).toEqual({ action: 'reject', reason: 'purchaser' });
  });
  it('환불·진행 중·실패·없음·다른 앱', () => {
    expect(decideTossOrder({ ...base, status: 'REFUNDED' }, now, table)).toEqual({ action: 'refund' });
    expect(decideTossOrder({ ...base, status: 'ORDER_IN_PROGRESS' }, now, table)).toEqual({ action: 'wait' });
    for (const status of ['FAILED', 'NOT_FOUND', 'MINIAPP_MISMATCH', 'ERROR', '모름']) expect(decideTossOrder({ ...base, status }, now, table)).toEqual({ action: 'reject', reason: 'status' });
  });
  it('표에 없는 sku는 지급하지 않는다', () => {
    expect(decideTossOrder({ ...base, status: 'PURCHASED', sku: 'ait.x' }, now, table)).toEqual({ action: 'reject', reason: 'product' });
    expect(decideTossOrder({ ...base, status: 'PURCHASED', sku: undefined }, now, table)).toEqual({ action: 'reject', reason: 'product' });
  });
  it('시각이 없으면 지금', () => {
    expect(decideTossOrder({ orderId: base.orderId, sku: base.sku, status: 'PURCHASED', purchaserMatched: true }, now, table)).toMatchObject({ purchasedAt: now });
  });
});

describe('토스 주문 ID 모양', () => {
  it('uuid는 통과, 이상한 값은 거절', () => {
    expect(isTossOrderId('13c9a1ff-2baa-4495-bbfa-a0826ba8c7c0')).toBe(true);
    expect(isTossOrderId('../purchases/x')).toBe(false);
    expect(isTossOrderId('')).toBe(false);
    expect(isTossOrderId(123)).toBe(false);
  });
});

// 토스 판매가(제작자 결정 2026-12-02 "딱 떨어지게 바꾸기"): 판매가 = 공급가(10원 단위, 400원 이상) × 1.1, 반올림 없음
import { TOSS_KRW, krwFor } from '../src/data/iap';
import { PASS, passValuePct } from '../src/data/pass';
import { RUBY_PASS, rubyPassValuePct } from '../src/data/rubyPass';
describe('토스 판매가', () => {
  it('20종 모두 토스 콘솔에서 만들 수 있는 금액(공급가 10원 단위 × 1.1)', () => {
    for (const p of IAP_PRODUCTS) {
      const sale = krwFor(p.productId, true);
      const supply = (sale * 10) / 11;
      expect(Number.isInteger(supply) && supply % 10 === 0 && supply >= 400, `${p.productId} ${sale}`).toBe(true);
    }
  });
  it('바뀐 것은 iOS 가격으로 만들 수 없던 5가지 가격뿐', () => {
    const changed = IAP_PRODUCTS.filter((p) => krwFor(p.productId, true) !== p.krw).map((p) => `${p.krw}→${krwFor(p.productId, true)}`);
    expect(new Set(changed)).toEqual(new Set(['1200→1100', '4900→4400', '5900→5500', '19000→19800', '25000→24200', '900→990', '1900→1980'])); // 1.1.0 열쇠 단계 990 · 1,980(제작자 12/10)
    expect(Object.keys(TOSS_KRW).length).toBe(12); // 2026-12-20 신규 지휘관 특가 1,200 → 1,100 · 영구 광고 생략권 5,900 → 5,500
  });
  it('iOS·웹은 기획 가격 그대로', () => {
    for (const p of IAP_PRODUCTS) expect(krwFor(p.productId, false)).toBe(p.krw);
  });
  it('% 가치는 토스 가격 기준으로 다시 계산', () => {
    expect(passValuePct('royal')).toBe(passValuePct('royal', PASS.price.royal));
    expect(passValuePct('royal', krwFor(PASS.productId.royal, true))).toBeLessThan(passValuePct('royal'));
    expect(rubyPassValuePct(krwFor(RUBY_PASS.productId, true))).toBeGreaterThanOrEqual(rubyPassValuePct());
  });
});
