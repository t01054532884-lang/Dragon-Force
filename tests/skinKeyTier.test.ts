import { describe, expect, it } from 'vitest';
import { canBuy, iapPeriodKey, iapProduct, krwFor, skinKeyTier, skinKeysBoughtThisWeek, type LedgerLite, type ServerGrant } from '../src/data/iap';
import { defaultProgress, sanitize } from '../src/systems/Progress';
import { applyServerGrant } from '../src/systems/Purchases';
import { skinKeysThisWeek, syncServerSkinState } from '../src/systems/Skins';

// 1.1.0 제작자 12/10: 스킨 룰렛 열쇠 단계 가격 — 그 주 판에서 1번째 900 → 2번째 1,900 → 3번째부터 4,900, 새 판이면 다시 900
const WED = Date.parse('2026-12-16T12:00:00+09:00');
const NEXT_MON = Date.parse('2026-12-21T00:00:00+09:00');
const row = (productId: string, at: number, refunded = false): LedgerLite => ({ productId, periodKey: iapPeriodKey(iapProduct(productId)!.period, at), refunded });
const grant = (productId: string, tx: string, at: number): ServerGrant => ({ id: `app_store_${tx}`, productId, transactionId: tx, purchasedAt: at, grant: iapProduct(productId)!.grant });

describe('스킨 열쇠 단계 가격', () => {
  it('단계: 0개 → 900 · 1개 → 1,900 · 2개 이상 → 4,900(skin_key_1)', () => {
    expect([0, 1, 2, 3, 9].map((n) => skinKeyTier(n).productId)).toEqual(['skin_key_900', 'skin_key_1900', 'skin_key_1', 'skin_key_1', 'skin_key_1']);
  });
  it('가격: iOS 900 · 1,900 · 4,900 / 토스 990 · 1,980 · 4,400(공급가 900 · 1,800 · 4,000 × 1.1)', () => {
    expect(['skin_key_900', 'skin_key_1900', 'skin_key_1'].map((id) => krwFor(id, false))).toEqual([900, 1900, 4900]);
    expect(['skin_key_900', 'skin_key_1900', 'skin_key_1'].map((id) => krwFor(id, true))).toEqual([990, 1980, 4400]);
  });
  it('서버 canBuy: 900·1,900은 이번 주 산 개수에 맞을 때만(아니면 tier), 4,900은 옛 앱 호환으로 언제나', () => {
    expect(canBuy('skin_key_900', [], WED)).toEqual({ ok: true });
    expect(canBuy('skin_key_1', [], WED)).toEqual({ ok: true }); // 1.0.9 이하 앱 호환: 4,900원은 언제나 통과
    const one = [row('skin_key_900', WED)];
    expect(canBuy('skin_key_900', one, WED)).toEqual({ ok: false, reason: 'tier' });
    expect(canBuy('skin_key_1900', one, WED)).toEqual({ ok: true });
    const two = [...one, row('skin_key_1900', WED)];
    expect(canBuy('skin_key_1', two, WED)).toEqual({ ok: true });
    expect(canBuy('skin_key_1', [...two, row('skin_key_1', WED), row('skin_key_1', WED)], WED)).toEqual({ ok: true }); // 3번째부터 계속 4,900
  });
  it('새 판(월요일 0시)이면 다시 900부터 · 환불은 세지 않음 · 예전 4,900 거래(periodKey none)는 이번 주 개수에 안 들어감', () => {
    const two = [row('skin_key_900', WED), row('skin_key_1900', WED)];
    expect(skinKeysBoughtThisWeek(two, NEXT_MON)).toBe(0);
    expect(canBuy('skin_key_900', two, NEXT_MON)).toEqual({ ok: true });
    expect(skinKeysBoughtThisWeek([row('skin_key_900', WED, true)], WED)).toBe(0);
    expect(skinKeysBoughtThisWeek([{ productId: 'skin_key_1', periodKey: 'none' }], WED)).toBe(0);
  });
  it('앱: 지급 때 그 주 산 수 +1, 주가 바뀌면 0, 서버 수(weekBought)로 맞춤, 저장 보정', () => {
    let p = defaultProgress();
    expect(skinKeysThisWeek(p, WED)).toBe(0);
    const a = applyServerGrant(p, grant('skin_key_900', 't1', WED), WED);
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    p = a.progress;
    expect([p.skins.keys, skinKeysThisWeek(p, WED)]).toEqual([1, 1]);
    const b = applyServerGrant(p, grant('skin_key_1900', 't2', WED + 1), WED);
    if (!b.ok) throw new Error('grant');
    p = b.progress;
    expect([p.skins.keys, skinKeysThisWeek(p, WED), skinKeysThisWeek(p, NEXT_MON)]).toEqual([2, 2, 0]);
    const s = syncServerSkinState(p, { keysLeft: 2, owned: [], board: p.skins.board, weekBought: 4 }, WED);
    expect(skinKeysThisWeek(s, WED)).toBe(4);
    const raw = JSON.parse(JSON.stringify(defaultProgress()));
    delete raw.skins.buys; // 예전 저장
    expect(sanitize(raw).skins.buys).toBeUndefined();
    expect(sanitize({ ...raw, skins: { ...raw.skins, buys: { week: 'w2026-12-14', n: -3 } } }).skins.buys).toEqual({ week: 'w2026-12-14', n: 0 });
  });
});
