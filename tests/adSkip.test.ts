import { describe, expect, it } from 'vitest';
import { AD_SKIP } from '../src/data/adSkip';
import { canBuy, iapProduct, krwFor, TOSS_SKU_OPTIONAL, tossSkuMissing, type ServerGrant } from '../src/data/iap';
import { adRewardReady, grantVerifiedAdSkip, hasAdSkip } from '../src/systems/AdSkip';
import { defaultProgress, sanitize } from '../src/systems/Progress';
import { adRubyClaimed, applyServerGrant, claimAdRuby } from '../src/systems/Purchases';

/** 영구 광고 생략권(제작자 확정 2026-12-20): 5,900원 · 계정당 1번 · 비소모성. 부활·광고 루비를 광고 없이 바로(횟수 제한 그대로) */
const ID = 'ad_skip_forever';
const T0 = Date.parse('2026-12-20T12:00:00+09:00');
const YEAR = 365 * 86_400_000;

describe('영구 광고 생략권', () => {
  it('상품표: 5,900원, 계정당 1번, 지급은 생략권 플래그만(루비·골드 없음)', () => {
    expect(AD_SKIP).toMatchObject({ productId: ID, krw: 5_900 });
    expect(iapProduct(ID)).toMatchObject({ kind: 'adskip', krw: 5_900, period: 'once', limit: 1, grant: { rubies: 0, gold: 0, dragonTickets: 0, equipTickets: 0, runeTickets: 0, adSkip: true } });
  });

  it('서버 canBuy: 한 번 사면 다시 못 삼, 환불되면 다시 살 수 있음', () => {
    expect(canBuy(ID, [], T0)).toEqual({ ok: true });
    const bought = [{ productId: ID, periodKey: 'once' }];
    expect(canBuy(ID, bought, T0 + 3 * YEAR)).toEqual({ ok: false, reason: 'limit' });
    expect(canBuy(ID, [{ ...bought[0], refunded: true }], T0)).toEqual({ ok: true });
  });

  it('지급: 플래그가 켜지고 같은 거래·두 번째 구매는 다시 반영하지 않음', () => {
    const p0 = defaultProgress();
    expect(hasAdSkip(p0)).toBe(false);
    const r = grantVerifiedAdSkip(p0, 'tx1');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(hasAdSkip(r.progress)).toBe(true);
    expect(r.progress.rubies).toBe(p0.rubies);
    expect(grantVerifiedAdSkip(r.progress, 'tx1')).toMatchObject({ ok: false });
    expect(grantVerifiedAdSkip(r.progress, 'tx2')).toMatchObject({ ok: false, reason: 'owned' });
  });

  it('서버가 돌려준 지급(applyServerGrant)으로도 켜짐', () => {
    const g: ServerGrant = { id: 'app_store_a1', productId: ID, transactionId: 'a1', purchasedAt: T0, grant: iapProduct(ID)!.grant };
    const r = applyServerGrant(defaultProgress(), g, T0);
    expect(r.ok && hasAdSkip(r.progress)).toBe(true);
  });

  it('저장: 불러오기·클라우드 저장에서 유지되고, 옛 저장(필드 없음)은 꺼짐, true가 아닌 값은 꺼짐', () => {
    const p = { ...defaultProgress(), adSkip: true };
    expect(sanitize(JSON.parse(JSON.stringify(p))).adSkip).toBe(true);
    const old = JSON.parse(JSON.stringify(defaultProgress()));
    delete old.adSkip;
    expect(sanitize(old).adSkip).toBe(false);
    expect(sanitize({ ...old, adSkip: 'yes' }).adSkip).toBe(false);
  });

  it('광고 루비 하루 1번은 생략권이 있어도 그대로', () => {
    const p = { ...defaultProgress(), adSkip: true };
    const c = claimAdRuby(p, T0);
    expect(c.ok).toBe(true);
    if (!c.ok) return;
    expect(adRubyClaimed(c.progress, T0)).toBe(true);
    expect(claimAdRuby(c.progress, T0 + 3_600_000).ok).toBe(false);
  });

  it('광고 자리가 없는 빌드(웹)는 생략권이 있어도 보상 자리를 열지 않음', () => {
    expect(adRewardReady({ ...defaultProgress(), adSkip: true }, 'revive')).toBe(false);
    expect(adRewardReady(defaultProgress(), 'ruby')).toBe(false);
  });

  it('토스: sku 등록 전에는 이 상품만 숨김, 판매가 5,500(공급가 5,000 × 1.1)', () => {
    expect(tossSkuMissing(ID)).toBe(true);
    expect(TOSS_SKU_OPTIONAL.has(ID)).toBe(true);
    expect(krwFor(ID, true)).toBe(5_500);
    expect(krwFor(ID, false)).toBe(5_900);
  });
});
