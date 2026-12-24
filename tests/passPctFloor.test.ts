import { describe, expect, it } from 'vitest';
import { PASS, passValuePct, passValueRaw, valuePctFloor } from '../src/data/pass';
import { ND_PASS, ndMaxValuePct, ndValuePct, ndValueRaw } from '../src/data/ndPass';
import { RUBY_PASS, rubyPassValuePct, rubyPassValueRaw } from '../src/data/rubyPass';
import { krwFor } from '../src/data/iap';

// 관리자팀 12/24: 화면 가치 %는 10% 단위 내림 — 어떤 패스 · 가격(앱 · 토스)에서도 보이는 값 ≤ 실제 값
const CASES: [string, (toss: boolean) => [number, number]][] = [
  ['드래곤 패스 프리미엄', (t) => { const p = krwFor(PASS.productId.premium, t); return [passValuePct('premium', p), passValueRaw('premium', p)]; }],
  ['드래곤 패스 로열', (t) => { const p = krwFor(PASS.productId.royal, t); return [passValuePct('royal', p), passValueRaw('royal', p)]; }],
  ['신규 드래곤 패스', (t) => { const p = krwFor(ND_PASS.productId.pass, t); return [ndValuePct('pass', p), ndValueRaw('pass', p)]; }],
  ['바하무트 패스', (t) => { const p = krwFor(ND_PASS.productId.bahamut, t); return [ndValuePct('bahamut', p), ndValueRaw('bahamut', p)]; }],
  ['루비 패스', (t) => { const p = krwFor(RUBY_PASS.productId, t); return [rubyPassValuePct(p), rubyPassValueRaw(p)]; }],
];

describe('패스 가치 % 10% 단위 내림', () => {
  for (const [name, f] of CASES)
    for (const toss of [false, true])
      it(`${name}(${toss ? '토스' : '앱'}): 보이는 값 ≤ 실제 값, 차이 10%p 미만, 10의 배수`, () => {
        const [shown, raw] = f(toss);
        expect(raw).toBeGreaterThan(0);
        expect(shown).toBeLessThanOrEqual(raw + 1e-6);
        expect(raw - shown).toBeLessThan(10);
        expect(shown % 10).toBe(0);
      });
  it('지금 값(기본 가격 · 토스): 프리미엄 1,070 · 로열 1,600(토스 1,540) · 신규 450 · 바하무트 840 · 루비 500(토스 510)', () => {
    expect(passValuePct('premium')).toBe(1_070);
    expect(passValuePct('royal')).toBe(1_600);
    expect(passValuePct('royal', krwFor(PASS.productId.royal, true))).toBe(1_540);
    expect(ndValuePct('pass')).toBe(450);
    expect(ndValuePct('bahamut')).toBe(840);
    expect(ndMaxValuePct()).toBe(840);
    expect(rubyPassValuePct()).toBe(500);
    expect(rubyPassValuePct(krwFor(RUBY_PASS.productId, true))).toBe(510);
  });
  it('딱 떨어지는 값은 부동소수점 때문에 한 단계 낮아지지 않음(500.0 → 500, 499.999… → 500)', () => {
    expect(valuePctFloor(500)).toBe(500);
    expect(valuePctFloor(499.99999999999994)).toBe(500);
    expect(valuePctFloor(0.1 * 3 * 1000 + 0.1 * 2 * 1000)).toBe(500); // 500.00000000000006
    expect(valuePctFloor(((15_350 * (11_000 / 1_350)) / 25_000) * 100)).toBe(500); // 루비 패스 500.30%
    expect(valuePctFloor(509.99)).toBe(500);
    expect(valuePctFloor(510)).toBe(510);
    // 실제로 1e-6%p 넘게 모자라면 올리지 않음
    expect(valuePctFloor(499.9999)).toBe(490);
  });
});
