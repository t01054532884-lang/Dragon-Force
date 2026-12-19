import { describe, expect, it } from 'vitest';
import { IAP_PRODUCTS, TOSS_SKU, TOSS_SKU_OPTIONAL } from '../src/data/iap';
import { tossSkusReady } from '../src/systems/tossPurchases';

describe('1.1.0 토스 sku', () => {
  it('모든 상품 sku가 채워져 있고 빠진 것을 봐주지 않음(신규 지휘관 특가·영구 광고 생략권은 콘솔 등록 전이라 그 카드만 숨김)', () => {
    expect(IAP_PRODUCTS.filter((p) => !TOSS_SKU[p.productId]).map((p) => p.productId)).toEqual(['starter_commander_1', 'ad_skip_forever']);
    expect([...TOSS_SKU_OPTIONAL]).toEqual(['starter_commander_1', 'ad_skip_forever']);
    expect(tossSkusReady()).toBe(true);
    expect(tossSkusReady({ ...TOSS_SKU, skin_key_1900: '' })).toBe(false);
  });
  it('sku가 서로 겹치지 않음', () => {
    const v = Object.values(TOSS_SKU).filter(Boolean);
    expect(new Set(v).size).toBe(v.length);
  });
});
