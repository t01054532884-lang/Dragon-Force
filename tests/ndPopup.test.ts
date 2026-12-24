import { describe, expect, it } from 'vitest';
import { expectedPullsForLegendary, legendaryUnlockRubies, ND_PASS, ND_POPUP, ndMaxValuePct, ndPopupDue, ndPopupHideUntil, ndTrackRubyValue, ndValuePct } from '../src/data/ndPass';
import { RUBY_KRW } from '../src/data/pass';

// 1.0.5 신규 드래곤 패스 로비 팝업(제작자 요청 11/30) · 가치 %
const DAY = 86_400_000;
const t0 = ND_PASS.start + 2 * DAY;
const base = { now: t0, purchased: false, payments: true, tutorial: false, hideUntil: 0, shownThisRun: false };

describe('신규 드래곤 패스 로비 팝업', () => {
  it('기간 안, 처음 로비에 오면 뜬다', () => {
    expect(ndPopupDue(base)).toBe(true);
  });
  it('"3일 동안 보지 않기": 2일 뒤엔 안 뜨고 3일 뒤엔 뜬다', () => {
    const hideUntil = ndPopupHideUntil(t0);
    expect(ND_POPUP.hideDays).toBe(3);
    expect(ndPopupDue({ ...base, hideUntil, now: t0 + 2 * DAY })).toBe(false);
    expect(ndPopupDue({ ...base, hideUntil, now: t0 + 3 * DAY - 1 })).toBe(false);
    expect(ndPopupDue({ ...base, hideUntil, now: t0 + 3 * DAY })).toBe(true);
  });
  it('X: 같은 실행에서는 다시 안 뜨고, 앱을 다시 켜면(새 실행) 뜬다', () => {
    expect(ndPopupDue({ ...base, shownThisRun: true })).toBe(false);
    expect(ndPopupDue({ ...base, shownThisRun: false })).toBe(true);
  });
  it('패스를 산 계정·결제 없는 빌드·튜토리얼 중·기간 밖에는 안 뜬다', () => {
    expect(ndPopupDue({ ...base, purchased: true })).toBe(false);
    expect(ndPopupDue({ ...base, payments: false })).toBe(false);
    expect(ndPopupDue({ ...base, tutorial: true })).toBe(false);
    expect(ndPopupDue({ ...base, now: ND_PASS.start - 1 })).toBe(false);
    expect(ndPopupDue({ ...base, now: ND_PASS.start + ND_PASS.days * DAY })).toBe(false);
  });
});

describe('신규 드래곤 패스 가치 %(루비 환산 × 루비 1개 원화 ÷ 가격, 10% 단위)', () => {
  it('신규 패스 줄 = 6,100루비 → 450%(12/21 장비 개봉권 환산 100 → 200)', () => {
    expect(ndTrackRubyValue('pass')).toBe(6100);
    expect(Math.round((6100 * RUBY_KRW) / ND_PASS.price.pass * 100)).toBe(452);
    expect(ndValuePct('pass')).toBe(450);
  });
  it('바하무트 = 6,100 + 상자 전설 기대 비용(128.1회 × 220 = 28,187루비) → 850%, 로비 "최대"도 850%', () => {
    // 상자 확률·보장·가격이 바뀌면 여기서 실패 → 가치 %와 docs/PAYMENTS.md를 다시 계산할 것
    expect(+expectedPullsForLegendary().toFixed(1)).toBe(128.1);
    expect(legendaryUnlockRubies()).toBe(28187);
    expect(ndValuePct('bahamut')).toBe(840); // 12/24: 846.59% → 10% 단위 내림
    expect(ndMaxValuePct()).toBe(840);
  });
});
