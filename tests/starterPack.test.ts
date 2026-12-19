import { describe, expect, it } from 'vitest';
import { LAUNCH_FEATURED_PACK, PACKAGES, STARTER_PACK } from '../src/data/economy';
import { canBuy, iapProduct, krwFor, TOSS_SKU_OPTIONAL, tossSkuMissing, type ServerGrant } from '../src/data/iap';
import { defaultProgress } from '../src/systems/Progress';
import { applyServerGrant, grantVerifiedPackage, packageBought } from '../src/systems/Purchases';

/** 신규 지휘관 특가(제작자 확정 2026-12-20): 1,200원 · 계정당 1번 · 루비 300 + 골드 20,000 + 드래곤 개봉권 1 */
const ID = 'starter_commander_1';
const T0 = Date.parse('2026-12-20T12:00:00+09:00');
const YEAR = 365 * 86_400_000;

describe('신규 지휘관 특가', () => {
  it('상품표: 1,200원, 계정당 1번(once), 구성', () => {
    expect(STARTER_PACK).toMatchObject({ productId: ID, krw: 1_200, limit: 1, period: 'once', rubies: 300, gold: 20_000, dragonTickets: 1 });
    expect(iapProduct(ID)).toMatchObject({ kind: 'package', krw: 1_200, period: 'once', limit: 1, grant: { rubies: 300, gold: 20_000, dragonTickets: 1, equipTickets: 0, runeTickets: 0 } });
    expect(PACKAGES.some((p) => p.productId === ID)).toBe(false); // 한정 탭이 아니라 상점 맨 앞 카드
  });

  it('서버 canBuy: 한 번 사면 언제든 다시 못 삼, 환불되면 다시 살 수 있음', () => {
    expect(canBuy(ID, [], T0)).toEqual({ ok: true });
    const bought = [{ productId: ID, periodKey: 'once' }];
    expect(canBuy(ID, bought, T0)).toEqual({ ok: false, reason: 'limit' });
    expect(canBuy(ID, bought, T0 + 3 * YEAR)).toEqual({ ok: false, reason: 'limit' });
    expect(canBuy(ID, [{ ...bought[0], refunded: true }], T0)).toEqual({ ok: true });
    // 다른 패키지를 산 기록은 상관없음(기존 이용자도 1번 살 수 있음)
    expect(canBuy(ID, [{ productId: 'pkg_growth_1', periodKey: 'once' }], T0)).toEqual({ ok: true });
  });

  it('지급: 루비 300 · 골드 20,000 · 드래곤 개봉권 1, 같은 거래는 한 번만, 사면 상점 기록으로 사라짐', () => {
    const p0 = defaultProgress();
    expect(packageBought(p0, ID, T0)).toBe(0);
    const r = grantVerifiedPackage(p0, 'tx1', ID, T0);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.progress.rubies - p0.rubies).toBe(300);
    expect(r.progress.gold - p0.gold).toBe(20_000);
    expect(r.progress.summon.legacyTickets - p0.summon.legacyTickets).toBe(1);
    expect(packageBought(r.progress, ID, T0 + YEAR)).toBe(1); // 계정당 → 1년 뒤에도 산 것으로
    expect(grantVerifiedPackage(r.progress, 'tx1', ID, T0)).toMatchObject({ ok: false });
    expect(grantVerifiedPackage(r.progress, 'tx2', ID, T0)).toMatchObject({ ok: false, reason: 'limit' }); // 앱 기록으로도 1번
  });

  it('서버가 돌려준 지급(applyServerGrant)도 같은 구성', () => {
    const def = iapProduct(ID)!;
    const g: ServerGrant = { id: `app_store_s1`, productId: ID, transactionId: 's1', purchasedAt: T0, grant: def.grant };
    const r = applyServerGrant(defaultProgress(), g, T0);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.progress.rubies - defaultProgress().rubies).toBe(300);
    expect(packageBought(r.progress, ID, T0)).toBe(1);
  });

  it('토스: sku 등록 전에는 그 상품만 숨김(상점 전체는 켬), 판매가 1,100', () => {
    expect(tossSkuMissing(ID)).toBe(true);
    expect(TOSS_SKU_OPTIONAL.has(ID)).toBe(true);
    expect(tossSkuMissing(ID, { [ID]: 'ait.0000107708.00000000.0000000000.0000000000' })).toBe(false);
    expect(krwFor(ID, true)).toBe(1_100);
    expect(krwFor(ID, false)).toBe(1_200);
  });

  it('해외 출시 기념 배너는 새 상품이 아니라 기존 성장 지원 패키지', () => {
    expect(LAUNCH_FEATURED_PACK).toBe('pkg_growth_1');
    expect(PACKAGES.some((p) => p.productId === LAUNCH_FEATURED_PACK)).toBe(true);
  });
});
