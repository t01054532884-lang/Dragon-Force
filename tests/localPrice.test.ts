import { describe, expect, it, vi } from 'vitest';

/**
 * 스토어 현지 가격(2026-12-20 제작자 결정): iOS·안드로이드는 RevenueCat priceString, 못 받으면 원화, 토스·웹은 원화 그대로
 *
 * 빠르게(2팀 12/23, 관리자팀 요청 — 컴퓨터가 바쁠 때 5초 제한에 걸림): 예전엔 판마다 vi.resetModules()로 저장 · 경제표 · 번역 사전까지
 * 모두 다시 불러왔다(7번). Purchases는 처음 불러올 때 PLATFORM으로 상태를 정하므로, 플랫폼은 그때그때 읽는 값으로 바꿔 두고
 * Purchases 파일 하나만 주소 뒤 ?n=으로 새로 불러온다(나머지 모듈은 한 번만 — 검사 내용은 그대로).
 */
let platform = 'web';
vi.mock('../src/platform', async (orig) => {
  const real = await orig<typeof import('../src/platform')>();
  return { ...real, get PLATFORM() { return platform; } };
});
let seq = 0;
async function load(pf: string): Promise<typeof import('../src/systems/Purchases')> {
  platform = pf;
  return import(/* @vite-ignore */ `../src/systems/Purchases.ts?n=${++seq}`);
}

// 첫 테스트가 Purchases·i18n·상품표를 처음 불러와 느린 컴퓨터에서 15초를 넘길 때가 있어 넉넉히(2026-12-20)
describe('게임 안 가격 표시', { timeout: 60_000 }, () => {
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

describe('해외: 원화를 보이지 않음(2026-12-20 기획팀)', () => {
  it('영어 iOS: 받기 전 …, 못 받으면 가격 불러오는 중 + 잠금, 받으면 현지 가격', async () => {
    vi.useFakeTimers();
    try {
      const P = await load('ios');
      const { setLang } = await import('../src/i18n');
      setLang('en');
      expect(P.priceText('ruby_550')).toBe('…');
      expect(P.priceLocked('ruby_550')).toBe(true);
      vi.advanceTimersByTime(P.STORE_PRICE_WAIT_MS + 1);
      expect(P.priceText('ruby_550')).toBe('가격 불러오는 중');
      const r = await P.buyProduct('ruby_550');
      expect(r).toMatchObject({ ok: false }); // 결제 창구 없음 또는 가격 잠금 → 결제 창을 열지 않음
      P.rememberStorePrices([{ productId: 'ruby_550', priceLabel: 'NT$170' }]);
      expect(P.priceText('ruby_550')).toBe('NT$170');
      expect(P.priceLocked('ruby_550')).toBe(false);
      expect(P.priceLocked('ruby_100')).toBe(true); // 못 받은 다른 상품은 계속 잠금
      setLang('ko');
      expect(P.priceText('ruby_100')).toBe(`₩${P.priceKrw('ruby_100').toLocaleString()}`); // 한국어는 원화로 대신
      expect(P.priceLocked('ruby_100')).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('가격 잠금이면 결제 창구가 있어도 결제 창을 열지 않음', async () => {
    const P = await load('android');
    const { setLang } = await import('../src/i18n');
    setLang('en');
    let opened = 0;
    P.setPurchaseProvider({ ...P.NoPurchases, available: true, products: async () => [], purchase: async () => (opened++, 'cancelled') });
    expect(await P.buyProduct('ruby_550')).toEqual({ ok: false, reason: 'price' });
    expect(opened).toBe(0);
    setLang('ko');
  });

  it('토스·웹은 언어와 상관없이 지금 방식', async () => {
    const P = await load('toss');
    const { setLang } = await import('../src/i18n');
    setLang('en');
    expect(P.priceLocked('ruby_550')).toBe(false);
    expect(P.priceText('ruby_550')).toBe(`₩${P.priceKrw('ruby_550').toLocaleString()}`);
    setLang('ko');
  });
});

// 2026-12-20 제작자 결정 "해외에서도 스토어 현지 가격으로": 영어·번체·일본어 사전의 가격 문장은 ₩ 없이 {0}(현지 가격 문자열)을 받는다.
// 토스 문장(한국에서만 보임)만 예외.
describe('해외 사전: 가격 문장에 ₩가 남지 않음', { timeout: 60_000 }, () => {
  it('en · zh-TW · ja 사전 값에 ₩는 토스 문장에만', async () => {
    const dicts = {
      en: (await import('../src/i18n/en')).EN,
      'zh-TW': (await import('../src/i18n/zh-TW')).ZH_TW,
      ja: (await import('../src/i18n/ja')).JA,
    } as Record<string, Record<string, string>>;
    for (const [lang, d] of Object.entries(dicts)) {
      const left = Object.entries(d).filter(([k, v]) => v.includes('₩') && !k.includes('토스'));
      expect(left, lang).toEqual([]);
    }
  });
  it('스토어 가격 문자열을 넣은 열쇠·패스 문장은 그 언어 + 현지 가격 그대로', async () => {
    const { registerDict, setLang, tr } = await import('../src/i18n');
    registerDict('zh-TW', (await import('../src/i18n/zh-TW')).ZH_TW);
    registerDict('ja', (await import('../src/i18n/ja')).JA);
    setLang('zh-TW');
    expect(tr('열쇠 가격은 이번 주 첫 번째 NT$30, 두 번째 NT$60, 세 번째부터 NT$170')).toBe('本週鑰匙價格：第1把NT$30、第2把NT$60、第3把起NT$170');
    expect(tr('신규 패스\nNT$330')).toBe('新巨龍通行證\nNT$330');
    setLang('ja');
    expect(tr('바하무트 패스\n¥4,900')).toBe('バハムートパス\n¥4,900');
    setLang('en');
    expect(tr('열쇠 가격은 이번 주 첫 번째 $0.99, 두 번째 $1.99, 세 번째부터 $4.99')).not.toMatch(/₩|원/);
    setLang('ko');
  });
});
