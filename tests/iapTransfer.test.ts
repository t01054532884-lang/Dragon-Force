import { afterEach, describe, expect, it } from 'vitest';
import {
  applyTransfer,
  decideTransfer,
  iapProduct,
  isTransferable,
  MAX_TRANSFERS,
  pendingRevokes,
  transferBlockedNotice,
  transferTxId,
  type ServerGrant,
  type TransferLog,
  type TransferRec,
} from '../src/data/iap';
import { defaultProgress, type PlayerProgress } from '../src/systems/Progress';
import { applyServerGrant, NoPurchases, restoreAll, setPurchaseProvider, TRANSFER_LIMIT_TEXT, type PurchaseProvider } from '../src/systems/Purchases';

/**
 * 비소모품 계정 이전(관리자팀 2026-12-20): 같은 Apple ID로 산 영구 상품을 새 게스트 계정에서 복원하면 그 계정으로 옮기고 원래 계정에서 뺀다.
 * 서버(functions iapSync·iapAck)와 같은 순수 규칙으로 장부를 메모리에 흉내 내서 확인한다.
 */
const T0 = Date.parse('2026-12-20T12:00:00+09:00');

interface Doc {
  id: string;
  uid: string;
  productId: string;
  transactionId: string;
  purchasedAt: number;
  periodKey: string;
  delivered: boolean;
  refunded?: boolean;
  transfers?: TransferLog[];
}

/** 서버 흉내: 장부 + 이전 기록 */
function server() {
  const ledger = new Map<string, Doc>();
  const recs: TransferRec[] = [];
  let clock = T0;
  let lastRefusal = '';
  const ledgerOf = (uid: string) => [...ledger.values()].filter((d) => d.uid === uid);
  return {
    ledger,
    recs,
    refusal: () => lastRefusal,
    buy(uid: string, productId: string, tx: string) {
      ledger.set(`app_store_${tx}`, { id: `app_store_${tx}`, uid, productId, transactionId: tx, purchasedAt: clock, periodKey: 'once', delivered: false });
    },
    /** 복원: RevenueCat이 이 uid에서 거래를 보여 줌 → 이미 다른 계정 장부면 이전 시도 */
    restore(uid: string, tx: string): boolean {
      const id = `app_store_${tx}`;
      const cur = ledger.get(id)!;
      const d = decideTransfer(cur, uid);
      if (!d.ok) {
        lastRefusal = d.reason;
        return false;
      }
      clock += 60_000;
      const next = applyTransfer(cur, uid, clock);
      ledger.set(id, next);
      for (const r of recs) if (r.ledgerId === id && r.from === uid && !r.revokeDone) r.revokeDone = true; // 다시 옮겨 오면 취소
      recs.push({ id: `${id}_t${next.transfers!.length}`, ledgerId: id, productId: cur.productId, transactionId: cur.transactionId, from: cur.uid, to: uid, at: clock, revokeDone: false });
      return true;
    },
    /** iapSync(revokes: true) */
    sync(uid: string): ServerGrant[] {
      const mine = ledgerOf(uid);
      const { send, drop } = pendingRevokes(uid, recs, mine);
      for (const x of drop) recs.find((r) => r.id === x)!.revokeDone = true;
      const grants = mine
        .filter((d) => !d.delivered && !d.refunded)
        .map((d) => ({ id: d.id, productId: d.productId, transactionId: transferTxId(d.transactionId, d.transfers?.length ?? 0), purchasedAt: d.purchasedAt, grant: iapProduct(d.productId)!.grant }));
      return [...send, ...grants];
    },
    ack(uid: string, ids: string[]) {
      for (const id of ids) {
        if (id.startsWith('xfer:')) {
          const r = recs.find((x) => x.id === id.slice(5));
          if (r && r.from === uid) r.revokeDone = true;
        } else {
          const d = ledger.get(id);
          if (d && d.uid === uid) d.delivered = true;
        }
      }
    },
  };
}

/** 앱 흉내: deliverPending과 같이 받은 것 반영 → 처리 끝은 ack */
function deliver(s: ReturnType<typeof server>, uid: string, p: PlayerProgress): PlayerProgress {
  const done: string[] = [];
  for (const g of s.sync(uid)) {
    const r = applyServerGrant(p, g, T0);
    if (r.ok) p = r.progress;
    if (r.ok || r.reason !== 'product') done.push(g.id);
  }
  s.ack(uid, done);
  return p;
}

describe('비소모품 계정 이전', () => {
  it('옮길 수 있는 것은 영구 광고 생략권·루비 패스뿐(소모품·기간제는 거부)', () => {
    expect(isTransferable('ad_skip_forever')).toBe(true);
    expect(isTransferable('ruby_pass_1')).toBe(true);
    for (const id of ['ruby_100', 'pkg_growth_1', 'starter_commander_1', 'deal_daily_ruby', 'pass_premium_s', 'skin_key_1', 'newdragon_pass_1']) {
      expect(isTransferable(id)).toBe(false);
      expect(decideTransfer({ uid: 'A', productId: id }, 'B')).toEqual({ ok: false, reason: 'kind' });
    }
    expect(decideTransfer({ uid: 'A', productId: 'ad_skip_forever', refunded: true }, 'B')).toEqual({ ok: false, reason: 'refunded' });
    expect(decideTransfer({ uid: 'A', productId: 'ad_skip_forever' }, 'A')).toEqual({ ok: false, reason: 'same' });
  });

  it('영구 광고 생략권: 같은 거래로 A → B → 다시 A, 언제나 한 계정만 가짐 · 이전 기록(시각·from·to)', () => {
    const s = server();
    let a = defaultProgress();
    let b = defaultProgress();
    s.buy('A', 'ad_skip_forever', 'tx1');
    a = deliver(s, 'A', a);
    expect(a.adSkip).toBe(true);

    // 새 게스트 B가 같은 Apple ID로 복원
    expect(s.restore('B', 'tx1')).toBe(true);
    b = deliver(s, 'B', b);
    a = deliver(s, 'A', a);
    expect([a.adSkip, b.adSkip]).toEqual([false, true]);

    // A가 다시 복원 → A로 돌아옴(같은 거래, 앱 거래 기록에 막히지 않음)
    expect(s.restore('A', 'tx1')).toBe(true);
    a = deliver(s, 'A', a);
    b = deliver(s, 'B', b);
    expect([a.adSkip, b.adSkip]).toEqual([true, false]);

    const doc = s.ledger.get('app_store_tx1')!;
    expect(doc.uid).toBe('A');
    expect(doc.transfers).toEqual([
      { from: 'A', to: 'B', at: T0 + 60_000 },
      { from: 'B', to: 'A', at: T0 + 120_000 },
    ]);
    expect(s.recs.every((r) => r.revokeDone)).toBe(true);
    // 다음 동기화에는 보낼 것이 없음
    expect(s.sync('A')).toEqual([]);
    expect(s.sync('B')).toEqual([]);
  });

  it('A가 빼기를 받기 전에 다시 옮겨 오면 빼기는 취소되고 생략권은 계속 유지', () => {
    const s = server();
    let a = deliver((s.buy('A', 'ad_skip_forever', 'tx1'), s), 'A', defaultProgress());
    s.restore('B', 'tx1');
    s.restore('A', 'tx1'); // A는 그 사이 앱을 안 열었음
    a = deliver(s, 'A', a);
    expect(a.adSkip).toBe(true);
    expect(s.sync('A')).toEqual([]);
  });

  it('루비 패스: 옮기면 원래 계정은 유료 줄만 잠기고 받은 칸 기록은 그대로, 루비를 다시 주지 않음', () => {
    const s = server();
    let a = defaultProgress();
    s.buy('A', 'ruby_pass_1', 'rp1');
    a = deliver(s, 'A', a);
    a = { ...a, rubyPass: { ...a.rubyPass, claimed: ['paid-1', 'paid-2'] } };
    const rubies = a.rubies;
    s.restore('B', 'rp1');
    let b = deliver(s, 'B', defaultProgress());
    a = deliver(s, 'A', a);
    expect(b.rubyPass.owned).toBe(true);
    expect(a.rubyPass).toEqual({ owned: false, claimed: ['paid-1', 'paid-2'] });
    expect(a.rubies).toBe(rubies);
    expect(b.rubies).toBe(defaultProgress().rubies);
  });

  it('소모품(루비)은 다른 계정에서 복원해도 옮기지도 다시 주지도 않음', () => {
    const s = server();
    s.buy('A', 'ruby_100', 'r1');
    deliver(s, 'A', defaultProgress());
    expect(s.restore('B', 'r1')).toBe(false);
    const b = deliver(s, 'B', defaultProgress());
    expect(b.rubies).toBe(defaultProgress().rubies);
    expect(s.ledger.get('app_store_r1')!.uid).toBe('A');
    expect(s.recs).toEqual([]);
  });

  it('원래 계정이 같은 상품을 따로 또 샀으면 빼지 않음', () => {
    const s = server();
    let a = deliver((s.buy('A', 'ad_skip_forever', 'tx1'), s), 'A', defaultProgress());
    s.restore('B', 'tx1');
    s.buy('A', 'ad_skip_forever', 'tx2'); // 다른 Apple ID로 A가 다시 삼
    a = deliver(s, 'A', a);
    expect(a.adSkip).toBe(true);
    expect(s.recs[0].revokeDone).toBe(true);
  });

  it('앱에 보내는 거래 번호는 이전마다 다름', () => {
    expect(transferTxId('tx1')).toBe('tx1');
    expect(transferTxId('tx1', 1)).toBe('tx1#t1');
    expect(transferTxId('tx1', 2)).toBe('tx1#t2');
  });

  it('거래 하나당 이전은 최대 3번: 4번째 복원은 거부되고 지금 계정이 그대로 가짐, 앱은 지급 없이 고객센터 안내', async () => {
    expect(MAX_TRANSFERS).toBe(3);
    const s = server();
    let a = deliver((s.buy('A', 'ad_skip_forever', 'tx1'), s), 'A', defaultProgress());
    let b = defaultProgress();
    expect(s.restore('B', 'tx1')).toBe(true); // 1
    expect(s.restore('A', 'tx1')).toBe(true); // 2
    expect(s.restore('B', 'tx1')).toBe(true); // 3
    b = deliver(s, 'B', b);
    a = deliver(s, 'A', a);
    expect([a.adSkip, b.adSkip]).toEqual([false, true]);
    expect(s.restore('A', 'tx1')).toBe(false); // 4번째 거부
    expect(s.refusal()).toBe('limit');
    expect(s.ledger.get('app_store_tx1')!.uid).toBe('B');
    expect(s.ledger.get('app_store_tx1')!.transfers).toHaveLength(3);

    // 앱: 서버가 보낸 상한 안내는 지급·확인 없이 blocked로만 돌려줌 → 구매 복원 버튼이 TRANSFER_LIMIT_TEXT를 띄움
    const acked: string[] = [];
    const notice = transferBlockedNotice('app_store_tx1', 'ad_skip_forever', T0);
    const p: PurchaseProvider = {
      available: true,
      products: async () => [],
      check: async () => ({ ok: true }),
      purchase: async () => 'done',
      restore: async () => {},
      pending: async () => [notice],
      ack: async (ids) => void acked.push(...ids),
    };
    setPurchaseProvider(p);
    const d = await restoreAll();
    expect(d).toMatchObject({ applied: [], blocked: ['ad_skip_forever'] });
    expect(acked).toEqual([]);
    expect(applyServerGrant(defaultProgress(), notice, T0).ok).toBe(false); // 혹시 지급 함수에 들어가도 아무것도 주지 않음
    expect(applyServerGrant(defaultProgress(), { ...notice, blocked: undefined }, T0).ok).toBe(false);
    expect(TRANSFER_LIMIT_TEXT).toContain('고객센터');
  });
});

afterEach(() => setPurchaseProvider(NoPurchases));
