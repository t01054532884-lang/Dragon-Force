import { afterEach, describe, expect, it, vi } from 'vitest';

/** 스토어 현지 가격(2026-12-20 제작자 결정): iOS·안드로이드는 RevenueCat priceString, 못 받으면 원화, 토스·웹은 원화 그대로 */
async function load(platform: string) {
  vi.resetModules();
  vi.stubEnv('VITE_PLATFORM', platform);
  return import('../src/systems/Purchases');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('게임 안 가격 표시', () => {
  it('iOS: 스토어 가격을 받으면 그 문자열, 못 받은 상품은 원화', async () => {
    const P = await load('ios');
    expect(P.priceText('ruby_550')).toBe(`₩${P.priceKrw('ruby_550').toLocaleString()}`);
    expect(P.priceText('ruby_550', 'won')).toBe(`${P.priceKrw('ruby_550').toLocaleString()}원`);
    let calls = 0;
    const off = P.onStorePrices(() => calls++);
    P.rememberStorePrices([{ productId: 'ruby_550', priceLabel: 'NT$170' }, { productId: 'ruby_100', priceLabel: '' }]);
    expect(P.priceText('ruby_550')).toBe('NT$170');
    expect(P.priceText('ruby_550', 'won')).toBe('NT$170');
    expect(P.storePrice('ruby_550')).toBe('NT$170');
    expect(P.priceText('ruby_100')).toBe(`₩${P.priceKrw('ruby_100').toLocaleString()}`); // 빈 문자열은 무시 → 원화
    expect(calls).toBe(1);
    P.rememberStorePrices([{ productId: 'ruby_550', priceLabel: 'NT$170' }]); // 같은 값이면 알리지 않음
    expect(calls).toBe(1);
    off();
  });

  it('안드로이드도 같은 방식', async () => {
    const P = await load('android');
    P.rememberStorePrices([{ productId: 'ruby_550', priceLabel: '₩5,900' }]);
    expect(P.priceText('ruby_550', 'won')).toBe('₩5,900');
  });

  it('토스·웹은 스토어 가격을 쓰지 않고 지금 방식(원화) 그대로', async () => {
    for (const pf of ['toss', 'web']) {
      const P = await load(pf);
      P.rememberStorePrices([{ productId: 'ruby_550', priceLabel: 'NT$170' }]);
      expect(P.storePrice('ruby_550')).toBeUndefined();
      expect(P.priceText('ruby_550')).toBe(`₩${P.priceKrw('ruby_550').toLocaleString()}`);
    }
  });
});
