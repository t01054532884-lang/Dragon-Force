/**
 * 챕터 2 패스 점수 · 토스 가격(관리자팀 12/24 ch2-pass-pts).
 * 챕터 2 판은 일반 처치 60마리당 1점(챕터 1 판 · 계정 경험치는 10마리당 1 그대로), 클리어 100 / 진 판 30 · 엘리트 10은 그대로.
 */
import { describe, expect, it } from 'vitest';
import { ACCOUNT_XP, runXp } from '../src/systems/AccountLevel';
import { CH2_PASS, c2TossKrw } from '../src/data/ch2Pass';
import { c2PriceKrw, c2ValuePct } from '../src/data/ch2PassValue';
import { krwFor } from '../src/data/iap';

const total = Array.from({ length: CH2_PASS.levels - 1 }, (_, i) => CH2_PASS.levelCost(i + 1)).reduce((a, b) => a + b, 0);
const run = { cleared: true, counted: true, eliteKills: 3, normalKills: 2_900 };

describe('챕터 2 판 점수', () => {
  it('일반 처치는 60마리당 1(상수 하나), 계정 경험치 기본은 10마리당 1 그대로', () => {
    expect(CH2_PASS.normalPer).toBe(60);
    expect(ACCOUNT_XP.normalPer).toBe(10);
    expect(runXp(run, CH2_PASS.normalPer)).toBe(100 + 30 + 48); // 클리어 100 · 엘리트 3 × 10 · 2,900 ÷ 60 = 48
    expect(runXp(run)).toBe(100 + 30 + 290); // 챕터 1 셈(예전 챕터 2 셈)
    expect(runXp({ ...run, cleared: false }, CH2_PASS.normalPer)).toBe(30 + 30 + 48); // 진 판 30
  });
  it('2,900마리 · 엘리트 3 · 클리어 · 하루 3.5판이면 30레벨까지 26~32일', () => {
    expect(total).toBe(17_400);
    const days = total / (runXp(run, CH2_PASS.normalPer) * 3.5);
    expect(days).toBeGreaterThanOrEqual(26);
    expect(days).toBeLessThanOrEqual(32);
    expect(Math.round(days * 10) / 10).toBe(27.9);
    // 새 드래곤을 넣은 판(+20%): c2AfterRun과 같은 버림
    const withNew = Math.floor(runXp(run, CH2_PASS.normalPer) * (1 + CH2_PASS.newDragonBonus));
    expect(withNew).toBe(213);
    expect(Math.round((total / (withNew * 3.5)) * 10) / 10).toBe(23.3);
  });
});

describe('토스 가격', () => {
  it('신화 패스 토스 48,400(공급가 44,000 × 1.1) · App Store · Google Play 49,000 · 영웅 패스는 세 곳 11,000', () => {
    expect(CH2_PASS.price).toEqual({ pass: 11_000, myth: 49_000 });
    expect(CH2_PASS.tossPrice).toEqual({ pass: 11_000, myth: 48_400 });
    expect(Math.round(44_000 * 1.1)).toBe(48_400);
    expect(c2PriceKrw('myth', true)).toBe(48_400);
    expect(c2PriceKrw('myth', false)).toBe(49_000);
  });
  it('가치 %: 토스 신화 630% · 그 밖 620% · 영웅 680%(빈 보상 대체 · 10% 단위 내림)', () => {
    expect(c2ValuePct('myth', c2PriceKrw('myth', true))).toBe(630); // 빈 보상 대체(12/24) 뒤 37,587루비 ÷ 48,400 = 632.8% → 내림 630
    expect(c2ValuePct('myth', c2PriceKrw('myth', false))).toBe(620); // 625.03% → 내림 620
    expect(c2ValuePct('pass', c2PriceKrw('pass', true))).toBe(680); // 9,200루비 → 681.5% → 680
  });
  it('상품 번호는 비워 둠 → 토스 가격표에도 아직 없음, 번호가 생기면 48,400으로 들어감', () => {
    expect(CH2_PASS.productId).toEqual({ pass: '', myth: '' });
    expect(c2TossKrw()).toEqual({});
    expect(c2TossKrw({ pass: 'c2_epic', myth: 'c2_myth' })).toEqual({ c2_epic: 11_000, c2_myth: 48_400 });
    expect(krwFor('', true)).toBe(0);
  });
});
