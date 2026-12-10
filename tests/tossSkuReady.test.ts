import { describe, expect, it } from 'vitest';
import { IAP_PRODUCTS, TOSS_SKU, TOSS_SKU_OPTIONAL } from '../src/data/iap';
import { tossSkusReady } from '../src/systems/tossPurchases';

describe('1.1.0 토스 sku', () => {
  it('모든 상품 sku가 채워져 있고 빠진 것을 봐주지 않음', () => {
    expect(IAP_PRODUCTS.filter((p) => !TOSS_SKU[p.productId]).map((p) => p.productId)).toEqual([]);
    expect(TOSS_SKU_OPTIONAL.size).toBe(0);
    expect(tossSkusReady()).toBe(true);
    expect(tossSkusReady({ ...TOSS_SKU, skin_key_1900: '' })).toBe(false);
  });
  it('sku가 서로 겹치지 않음', () => {
    const v = Object.values(TOSS_SKU).filter(Boolean);
    expect(new Set(v).size).toBe(v.length);
  });
});
