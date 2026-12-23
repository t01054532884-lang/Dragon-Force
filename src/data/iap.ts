import { AD_SKIP } from './adSkip';
import { DEALS, PACKAGES, RUBY_PRODUCTS, STARTER_PACK, type PackageDef } from './economy';
import { ND_PASS, ND_WINDOW } from './ndPass';
import { CH2_PASS, CH2_PASS_RELEASED, C2_WINDOW, c2TossKrw } from './ch2Pass';
import { passOpen, type PassWindow } from './passWindow';
import { PASS } from './pass';
import { RUBY_PASS } from './rubyPass';
import { SKIN_ROULETTE } from './skins';

/**
 * 인앱결제 상품표 20종(루비 5 · 패키지 3 · 특혜 6 · 패스 2 · 루비 패스 1 · 스킨 열쇠 1 · 신규 드래곤 패스 2) — 앱과 서버(functions/)가 같이 쓴다(docs/PAYMENTS.md).
 * - 지급 내용·구매 제한은 economy.ts·pass.ts 값을 그대로 옮긴 것(숫자는 거기서만 바꾼다).
 * - 서버는 RevenueCat이 확인한 거래만 이 표로 지급 내용을 정해 장부에 적고, 앱은 그 장부 내용만 지급한다.
 * - 이 파일은 순수 데이터·함수만(Progress·플랫폼을 불러오지 않음 → 서버 번들에 그대로 들어감).
 */

export type IapKind = 'ruby' | 'package' | 'pass' | 'skinkey' | 'rubypass' | 'ndpass' | 'c2pass' | 'adskip';
/** 구매 제한 기간: 일일·주간·월간(KST) · 계정당 1번(once) · 패스 시즌 · 기간 한정 패스 회차(ndpass — 상품의 passId, 없으면 nd1) · 제한 없음(루비) */
export type IapPeriod = 'daily' | 'weekly' | 'monthly' | 'once' | 'season' | 'ndpass' | 'none';

/** 한 번 결제로 지급하는 것 */
export interface IapGrant {
  rubies: number;
  gold: number;
  dragonTickets: number;
  equipTickets: number;
  runeTickets: number;
  pass?: 'premium' | 'royal';
  /** 스킨 룰렛 열쇠(2026-11-23 밤) */
  skinKeys?: number;
  /** 루비 패스 유료 줄(2026-11-26) */
  rubyPass?: boolean;
  /** 신규 드래곤 패스(1.0.5): 신규 패스 줄 · 바하무트 패스(줄 + 바하무트 즉시 해금) */
  ndPass?: 'pass' | 'bahamut';
  /** 챕터 2 패스(ch2-pass): 신규 패스 줄(고른 영웅 해금) · 신화 패스(줄 + E 해금 + 꾸미기) */
  c2Pass?: 'pass' | 'myth';
  /** 영구 광고 생략권(2026-12-20) */
  adSkip?: boolean;
}

export interface IapProduct {
  productId: string;
  kind: IapKind;
  name: string;
  krw: number; // 기획 가격(App Store 가격 등급에서 가장 가까운 값으로 등록)
  grant: IapGrant;
  period: IapPeriod;
  limit: number; // 기간마다 구매 횟수(루비는 제한 없음 = Infinity)
  /** 기간 한정 패스 상품이면 그 패스 id(구매 확인 · 장부 기간 키가 id별, ch2-pass) */
  passId?: string;
}

const emptyGrant: IapGrant = { rubies: 0, gold: 0, dragonTickets: 0, equipTickets: 0, runeTickets: 0 };
const pkg = (d: PackageDef): IapProduct => ({
  productId: d.productId,
  kind: 'package',
  name: d.name,
  krw: d.krw,
  grant: { rubies: d.rubies ?? 0, gold: d.gold ?? 0, dragonTickets: d.dragonTickets ?? 0, equipTickets: d.equipTickets ?? 0, runeTickets: d.runeTickets ?? 0 },
  period: d.period ?? 'once',
  limit: d.limit,
});

/** 스토어 상품 이름(App Store Connect·토스 콘솔 등록용) */
export const SKIN_KEY_NAMES = ['스킨 룰렛 열쇠 첫 구매', '스킨 룰렛 열쇠 두 번째', '스킨 룰렛 열쇠'] as const;

/** 이번 주 판에서 지금까지 산 열쇠 수(n)에 맞는 단계: 0 → 900 · 1 → 1,900 · 2 이상 → 4,900 */
export const skinKeyTier = (boughtThisWeek: number) => SKIN_ROULETTE.keyTiers[Math.min(Math.max(0, Math.floor(boughtThisWeek)), SKIN_ROULETTE.keyTiers.length - 1)];
const SKIN_KEY_IDS = new Set<string>(SKIN_ROULETTE.keyTiers.map((t) => t.productId));
export const isSkinKeyProduct = (productId: string): boolean => SKIN_KEY_IDS.has(productId);

export const IAP_PRODUCTS: IapProduct[] = [
  ...RUBY_PRODUCTS.map((r): IapProduct => ({
    productId: r.productId,
    kind: 'ruby',
    name: `루비 ${(r.rubies + r.bonus).toLocaleString('ko-KR')}`,
    krw: r.krw,
    grant: { ...emptyGrant, rubies: r.rubies + r.bonus },
    period: 'none',
    limit: Infinity,
  })),
  ...PACKAGES.map(pkg),
  pkg(STARTER_PACK), // 신규 지휘관 특가(2026-12-20)
  ...DEALS.map(pkg),
  { productId: PASS.productId.premium, kind: 'pass', name: '드래곤 패스 프리미엄', krw: PASS.price.premium, grant: { ...emptyGrant, pass: 'premium' }, period: 'season', limit: 1 },
  { productId: PASS.productId.royal, kind: 'pass', name: '드래곤 패스 로열', krw: PASS.price.royal, grant: { ...emptyGrant, pass: 'royal' }, period: 'season', limit: 1 },
  // 스킨 룰렛 열쇠 1개(제작자 결정 2026-11-23 밤: 4,900원, 현금 결제만). 소모성, 구매 제한 없음
  // 루비 패스(2026-11-26 제작자: ₩25,000 · 가치 500% · 계정당 1번). 비소모성처럼 한 번만
  { productId: RUBY_PASS.productId, kind: 'rubypass', name: '루비 패스', krw: RUBY_PASS.price, grant: { ...emptyGrant, rubyPass: true }, period: 'once', limit: 1 },
  // 1.1.0 단계 가격: 그 주 1번째 900 · 2번째 1,900 · 3번째부터 4,900(skins.ts keyTiers). 장부 periodKey를 주 단위로 남겨 이번 주 산 개수를 센다
  // (예전 4,900 거래는 periodKey 'none'이라 이번 주 개수에 안 들어감). 구매 제한은 canBuy의 단계 검사
  ...SKIN_ROULETTE.keyTiers.map((t, i): IapProduct => ({ productId: t.productId, kind: 'skinkey', name: SKIN_KEY_NAMES[i], krw: t.krw, grant: { ...emptyGrant, skinKeys: 1 }, period: 'weekly', limit: Infinity })),
  // 신규 드래곤 패스(1.0.5 제작자 확정 2026-11-28): 계정당 1번, 패스 기간(ND_PASS) 안에만. 소모성으로 등록하고 서버 장부로 한 번만
  { productId: ND_PASS.productId.pass, kind: 'ndpass', name: '신규 드래곤 패스', krw: ND_PASS.price.pass, grant: { ...emptyGrant, ndPass: 'pass' }, period: 'ndpass', limit: 1, passId: ND_PASS.id },
  { productId: ND_PASS.productId.bahamut, kind: 'ndpass', name: '바하무트 패스', krw: ND_PASS.price.bahamut, grant: { ...emptyGrant, ndPass: 'bahamut' }, period: 'ndpass', limit: 1, passId: ND_PASS.id },
  // 챕터 2 패스(ch2-pass): 상품 id · 가격이 제작자 결정 전이라 비어 있으면 상품표에 넣지 않음(스토어 · 토스 등록 전 결제 창이 열리지 않게)
  // 출시 스위치가 꺼져 있으면 상품 번호가 있어도 상품표에 넣지 않음(ch2-release)
  ...(CH2_PASS_RELEASED && CH2_PASS.productId.pass ? [{ productId: CH2_PASS.productId.pass, kind: 'c2pass', name: '영웅 패스', krw: CH2_PASS.price.pass, grant: { ...emptyGrant, c2Pass: 'pass' }, period: 'ndpass', limit: 1, passId: CH2_PASS.id } satisfies IapProduct] : []),
  ...(CH2_PASS_RELEASED && CH2_PASS.productId.myth ? [{ productId: CH2_PASS.productId.myth, kind: 'c2pass', name: '신화 패스', krw: CH2_PASS.price.myth, grant: { ...emptyGrant, c2Pass: 'myth' }, period: 'ndpass', limit: 1, passId: CH2_PASS.id } satisfies IapProduct] : []),
  // 영구 광고 생략권(제작자 확정 2026-12-20, 5,900원): 비소모성 · 계정당 1번. 지급은 저장 adSkip 플래그(AdSkip.ts)
  { productId: AD_SKIP.productId, kind: 'adskip', name: AD_SKIP.name, krw: AD_SKIP.krw, grant: { ...emptyGrant, adSkip: true }, period: 'once', limit: 1 },
];

export const iapProduct = (productId: string): IapProduct | undefined => IAP_PRODUCTS.find((x) => x.productId === productId);

// ───────── 기간 키(KST) — Progress.dealPeriodKey·Pass.seasonOf와 같은 규칙(tests/iap.test.ts가 일치 확인) ─────────
const KST_MS = 9 * 3_600_000;
const DAY_MS = 86_400_000;
const ymd = (d: Date) => d.toISOString().slice(0, 10);

export const passSeasonOf = (now: number) => Math.max(1, Math.floor((now - PASS.epoch) / (PASS.seasonDays * DAY_MS)) + 1);

/** 구매 시각이 속한 제한 기간 키: 'YYYY-MM-DD' · 'wYYYY-MM-DD'(그 주 월요일) · 'YYYY-MM' · 'once' · 's<시즌>' · 'none' */
export function iapPeriodKey(period: IapPeriod, at: number, passId?: string): string {
  if (period === 'once' || period === 'none') return period;
  if (period === 'ndpass') return passId || ND_PASS.id;
  if (period === 'season') return `s${passSeasonOf(at)}`;
  const d = new Date(at + KST_MS);
  if (period === 'daily') return ymd(d);
  if (period === 'monthly') return ymd(d).slice(0, 7);
  const dow = (d.getUTCDay() + 6) % 7; // 월요일 0
  return `w${ymd(new Date(d.getTime() - dow * DAY_MS))}`;
}

/** 기간 한정 패스 판매(패스 id → 기간 · 신규 패스 상품 · 최상위 상품). 장부 기간 키 = 패스 id라 패스마다 따로 센다 */
const PASS_SALES: Record<string, { window: PassWindow; line: string; top: string }> = {
  [ND_PASS.id]: { window: ND_WINDOW, line: ND_PASS.productId.pass, top: ND_PASS.productId.bahamut },
  [CH2_PASS.id]: { window: C2_WINDOW, line: CH2_PASS.productId.pass, top: CH2_PASS.productId.myth },
};

/** 이 상품이 기간 한정 패스 상품이면 { 패스 id, 줄(신규 패스) / 최상위 }(상품 id가 비어 있으면 없음) */
export function passSaleOf(productId: string): { passId: string; kind: 'line' | 'top' } | null {
  if (!productId) return null;
  for (const [passId, s] of Object.entries(PASS_SALES)) {
    if (s.top && s.top === productId) return { passId, kind: 'top' };
    if (s.line && s.line === productId) return { passId, kind: 'line' };
  }
  return null;
}

/** 서버 장부 한 줄(필요한 것만) */
export interface LedgerLite {
  productId: string;
  periodKey: string;
  refunded?: boolean;
}

/** 이번 주 판(월요일 0시 KST)에 산 스킨 열쇠 수(환불 제외, 단계 상품 모두) */
export function skinKeysBoughtThisWeek(ledger: LedgerLite[], now: number): number {
  const wk = iapPeriodKey('weekly', now);
  return ledger.filter((e) => !e.refunded && e.periodKey === wk && isSkinKeyProduct(e.productId)).length;
}

/**
 * 지금 이 상품을 더 살 수 있나(서버가 결제 창을 열기 전에 확인). 환불된 거래는 세지 않는다.
 * 패스: 프리미엄은 이번 시즌 프리미엄·로열 중 하나라도 있으면 막고, 로열은 로열이 있으면 막는다.
 */
export function canBuy(productId: string, ledger: LedgerLite[], now: number): { ok: true } | { ok: false; reason: 'product' | 'limit' | 'owned' | 'closed' | 'tier' } {
  const def = iapProduct(productId);
  if (!def) return { ok: false, reason: 'product' };
  // 스킨 열쇠 단계 가격(1.1.0): 이번 주 산 개수에 맞는 단계 상품만(다른 단계면 'tier' → 앱이 가격을 다시 받아 옴)
  // 4,900원(skin_key_1)은 언제나 통과: 1.0.9 이하 앱은 이 상품만 알아서, 막으면 새 서버 배포 뒤 옛 앱 열쇠 구매·지급이 끊김(iapCheck·iapSync overLimit). 1.1.0 앱은 서버가 준 단계만 요청
  if (def.kind === 'skinkey' && productId === SKIN_ROULETTE.keyProductId) return { ok: true };
  if (def.kind === 'skinkey') return skinKeyTier(skinKeysBoughtThisWeek(ledger, now)).productId === productId ? { ok: true } : { ok: false, reason: 'tier' };
  if (def.limit === Infinity) return { ok: true };
  const key = iapPeriodKey(def.period, now, def.passId);
  const live = ledger.filter((e) => !e.refunded && e.periodKey === key);
  const sale = def.passId ? PASS_SALES[def.passId] : undefined;
  if (sale) {
    // 기간 한정 패스(id별, ch2-pass): 그 패스 기간 밖이면 못 삼. 최상위(바하무트 · 신화)를 샀으면 둘 다 막고, 신규 패스만 샀으면 최상위는 살 수 있음
    if (!passOpen(sale.window, now)) return { ok: false, reason: 'closed' };
    const owned = (id: string) => !!id && live.some((e) => e.productId === id);
    if (owned(sale.top) || (productId === sale.line && owned(sale.line))) return { ok: false, reason: 'owned' };
    return { ok: true };
  }
  if (def.kind === 'pass') {
    const owned = (id: string) => live.some((e) => e.productId === id);
    if (owned(PASS.productId.royal) || (def.grant.pass === 'premium' && owned(PASS.productId.premium))) return { ok: false, reason: 'owned' };
    return { ok: true };
  }
  return live.filter((e) => e.productId === productId).length >= def.limit ? { ok: false, reason: 'limit' } : { ok: true };
}

// ───────── RevenueCat 응답 읽기(REST v1 GET /subscribers/{앱 사용자 ID}) ─────────
export interface RcTransaction {
  productId: string;
  transactionId: string; // App Store 거래 ID(없으면 RevenueCat 거래 ID)
  purchasedAt: number;
  sandbox: boolean;
  store: string;
}

/** subscriber.non_subscriptions 에서 우리 상품표에 있는 거래만 뽑는다(모르는 상품은 버림) */
export function readRcTransactions(body: unknown): RcTransaction[] {
  const ns = (body as { subscriber?: { non_subscriptions?: Record<string, unknown> } })?.subscriber?.non_subscriptions;
  if (!ns || typeof ns !== 'object') return [];
  const out: RcTransaction[] = [];
  for (const [productId, list] of Object.entries(ns)) {
    if (!iapProduct(productId) || !Array.isArray(list)) continue;
    for (const t of list as Record<string, unknown>[]) {
      const transactionId = String(t.store_transaction_id ?? t.id ?? '');
      const purchasedAt = Date.parse(String(t.purchase_date ?? ''));
      if (!transactionId || !Number.isFinite(purchasedAt)) continue;
      out.push({ productId, transactionId, purchasedAt, sandbox: !!t.is_sandbox, store: String(t.store ?? 'app_store') });
    }
  }
  return out;
}

/** 서버가 앱에 돌려주는 지급 한 건(장부 문서 ID = id) */
export interface ServerGrant {
  id: string;
  productId: string;
  transactionId: string;
  purchasedAt: number;
  grant: IapGrant;
  season?: number; // 패스: 구매한 시즌
  /** 비소모품 계정 이전(2026-12-20): true면 지급이 아니라 "이 계정에서 빼기"(다른 계정이 같은 거래를 복원해 권한을 가져감) */
  revoke?: true;
  /** 이전 횟수 상한에 걸려 복원하지 못함(2026-12-20) → 앱은 지급·확인 없이 "고객센터 문의" 안내만 */
  blocked?: true;
}

// ───────── 비소모품 계정 이전(관리자팀 2026-12-20, Apple 3.1.1 "구매 복원") ─────────
// 같은 Apple ID·구글 계정으로 산 영구 상품을 새 게스트 계정에서 복원하면, 장부 한 줄의 주인(uid)을 복원한 계정으로 옮기고
// 원래 계정에서는 뺀다(이전 방식 — 두 계정이 동시에 가지지 않음). 루비 같은 재화는 다시 주지 않는다: 소모품·기간제는 옮기지 않음.

const zeroGrant: IapGrant = { rubies: 0, gold: 0, dragonTickets: 0, equipTickets: 0, runeTickets: 0 };

/** 옮길 수 있는 상품 종류: 영구 광고 생략권 · 루비 패스(둘 다 비소모품) */
export const TRANSFERABLE_KINDS: ReadonlySet<IapKind> = new Set<IapKind>(['adskip', 'rubypass']);
export const isTransferable = (productId: string): boolean => {
  const d = iapProduct(productId);
  return !!d && TRANSFERABLE_KINDS.has(d.kind);
};

/** 장부 한 줄에 남기는 이전 기록 */
export interface TransferLog {
  from: string;
  to: string;
  at: number;
}

/** 거래 하나당 이전 최대 횟수(관리자팀 2026-12-20: 루비 패스 칸 다시 받기 남용 방지). 넘으면 거부 → 고객센터 문의 */
export const MAX_TRANSFERS = 3;

/** 이미 다른 계정 장부에 있는 거래를 복원한 계정(toUid)으로 옮길지 */
export function decideTransfer(
  doc: { uid: string; productId: string; refunded?: boolean; transfers?: TransferLog[] },
  toUid: string,
): { ok: true } | { ok: false; reason: 'same' | 'kind' | 'refunded' | 'limit' } {
  if (doc.uid === toUid) return { ok: false, reason: 'same' };
  if (!isTransferable(doc.productId)) return { ok: false, reason: 'kind' };
  if (doc.refunded) return { ok: false, reason: 'refunded' };
  if ((doc.transfers?.length ?? 0) >= MAX_TRANSFERS) return { ok: false, reason: 'limit' };
  return { ok: true };
}

/** 상한에 걸린 복원을 앱에 알리는 항목(지급 없음, 확인 안 함) */
export const transferBlockedNotice = (ledgerDocId: string, productId: string, at: number): ServerGrant => ({
  id: `xferlimit:${ledgerDocId}`,
  productId,
  transactionId: '',
  purchasedAt: at,
  grant: zeroGrant,
  blocked: true,
});

/** 이전 뒤 장부 한 줄: 주인을 바꾸고 아직 지급 안 함으로(새 계정이 받게), 이전 기록을 덧붙인다. 지급 내용·금액은 그대로 */
export function applyTransfer<T extends { uid: string; delivered: boolean; transfers?: TransferLog[] }>(doc: T, toUid: string, at: number): T {
  return { ...doc, uid: toUid, delivered: false, transfers: [...(doc.transfers ?? []), { from: doc.uid, to: toUid, at }] };
}

/** 앱에 보내는 거래 번호: 이전마다 다른 번호(같은 계정으로 다시 옮겨 와도 앱의 거래 기록 withTx가 "이미 받음"으로 막지 않게) */
export const transferTxId = (transactionId: string, transfers = 0): string => (transfers > 0 ? `${transactionId}#t${transfers}` : transactionId);

/** 원래 계정에 보낼 "빼기" 알림 한 건(iapTransfers 문서) */
export interface TransferRec {
  id: string;
  ledgerId: string;
  productId: string;
  transactionId: string;
  from: string;
  to: string;
  at: number;
  revokeDone: boolean;
}

/**
 * uid에 보낼 빼기 알림: 이 계정에서 옮겨 간 기록 중 아직 처리 안 한 것.
 * 그 계정 장부에 같은 상품의 살아 있는 거래가 아직 있으면(직접 다시 샀거나, 다시 옮겨 왔음) 빼지 않고 처리 끝(drop).
 */
export function pendingRevokes(uid: string, recs: TransferRec[], ledger: LedgerLite[]): { send: ServerGrant[]; drop: string[] } {
  const send: ServerGrant[] = [];
  const drop: string[] = [];
  for (const r of recs) {
    if (r.from !== uid || r.revokeDone) continue;
    if (ledger.some((e) => e.productId === r.productId && !e.refunded)) {
      drop.push(r.id);
      continue;
    }
    send.push({ id: `xfer:${r.id}`, productId: r.productId, transactionId: r.transactionId, purchasedAt: r.at, grant: zeroGrant, revoke: true });
  }
  return { send, drop };
}

/** 장부 문서 ID: 스토어 + 거래 ID(같은 거래는 한 번만 기록·지급) */
export const ledgerId = (store: string, transactionId: string) => `${store}_${transactionId}`.replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 200);

// ───────── 앱인토스 인앱결제(toss-iap, 제작자 결정 2026-12-02) ─────────
// 토스 콘솔이 상품마다 sku(예: ait.0000010000.af647449.3bd55cfd00.0000000475)를 만들어 준다 → 우리 상품 ID와 잇는 표.
// 상품 유형은 전부 '소모품'으로 등록하고 구매 횟수는 서버 장부(canBuy)가 지킨다(iOS와 같은 규칙).
// 2026-12-02 관리자팀이 콘솔에 20종 등록(모두 소모품·노출 켬) → 받은 sku. 빈 칸이 있으면 토스 상점에 현금 상품이 나오지 않고, 서버는 표에 없는 sku를 지급하지 않는다.
// sku는 비밀 값이 아니다(앱이 결제 창을 열 때 쓰는 공개 식별자).
export const TOSS_SKU: Record<string, string> = {
  ruby_100: 'ait.0000107708.7b99b3b8.c933a5c78c.6205856442',
  ruby_550: 'ait.0000107708.98627c0c.d3624ddfb2.6205919344',
  ruby_1350: 'ait.0000107708.02ff0a2d.61de1d6e17.6205966114',
  ruby_2800: 'ait.0000107708.23146c0c.0b8c667d36.6205999632',
  ruby_7500: 'ait.0000107708.66bea3e9.6b812fb11c.6206011346',
  pkg_growth_1: 'ait.0000107708.ebf8e843.d611f1e155.6206054508',
  pkg_gear_1: 'ait.0000107708.a1eb71fb.194926c779.6206065610',
  pkg_rune_1: 'ait.0000107708.72d4e700.04c1d274ce.6206078226',
  deal_daily_ruby: 'ait.0000107708.4e032136.6fb00f731b.6206123048',
  deal_daily_summon: 'ait.0000107708.9ee43bc2.54e7feb9b2.6206134472',
  deal_weekly_growth: 'ait.0000107708.aef99aac.b53bd2838f.6206145686',
  deal_weekly_summon: 'ait.0000107708.19c63406.f3e1d3a2c6.6206191070',
  deal_monthly_res: 'ait.0000107708.9c539e2a.0b5f1b519d.6206420156',
  deal_monthly_summon: 'ait.0000107708.8dea6354.37c8474c92.6206214424',
  pass_premium_s: 'ait.0000107708.d5171bc7.1d12950ba7.6206260153',
  pass_royal_s: 'ait.0000107708.a0d42727.e5432e3a70.6206271512',
  ruby_pass_1: 'ait.0000107708.6fbec959.12f40f91cf.6206283145',
  skin_key_1: 'ait.0000107708.29b79965.4253983357.6206328927',
  // 1.1.0 열쇠 단계 가격: 토스 콘솔 등록 뒤 관리자팀이 sku를 채움(빈 칸이면 토스에서 그 단계를 못 삼 → 출시 전 필수)
  skin_key_900: 'ait.0000107708.920a4a83.57a59a03e7.6924193285',
  skin_key_1900: 'ait.0000107708.b17ba7d8.9f9e42eaf6.6924231653',
  newdragon_pass_1: 'ait.0000107708.7286757c.861e0a5aac.6206432022',
  newdragon_bahamut_1: 'ait.0000107708.7fab1a67.c549fba8fa.6206376931',
  // 신규 지휘관 특가(2026-12-20): 관리자팀이 콘솔에 등록하면 채움. 빈 칸이면 토스 상점에서 그 카드만 숨김(TOSS_SKU_OPTIONAL)
  starter_commander_1: '',
  // 영구 광고 생략권(2026-12-20): 위와 같이 관리자팀 콘솔 등록 전까지 빈 칸 → 토스 상점에서 그 카드만 숨김
  ad_skip_forever: '',
};

/**
 * 토스 판매가(원, 부가세 포함) — 토스는 판매가 = 공급가(10원 단위) × 1.1, 반올림 없음(관리자팀이 콘솔에서 확인 2026-12-02).
 * 제작자 결정 "딱 떨어지게 바꾸기": iOS 가격으로는 만들 수 없는 5개 가격만 아래처럼(지급량은 그대로). 나머지는 iOS와 같음.
 * 1,200→1,100(공급가 1,000) · 4,900→4,400(4,000) · 5,900→5,500(5,000) · 19,000→19,800(18,000) · 25,000→24,200(22,000)
 * 화면은 토스가 알려 주는 displayAmount를 먼저 쓰고, 이 표는 그 전·'% 가치' 계산용. 서버는 가격을 비교하지 않는다(상품 ID로만 지급).
 */
export const TOSS_KRW: Record<string, number> = {
  ruby_100: 1_100,
  deal_daily_ruby: 1_100,
  starter_commander_1: 1_100,
  ad_skip_forever: 5_500, // 5,900 → 공급가 5,000 × 1.1(관리자팀 2026-12-20: 5,900원에 가까운 값, ruby_550과 같음)
  ...Object.fromEntries(SKIN_ROULETTE.keyTiers.map((t) => [t.productId, t.tossKrw])), // 열쇠 990(공급가 900) · 1,980(1,800) · 4,400(4,000)
  ruby_550: 5_500,
  pkg_growth_1: 5_500,
  deal_weekly_growth: 5_500,
  [PASS.productId.royal]: 19_800,
  [RUBY_PASS.productId]: 24_200,
  ...(CH2_PASS_RELEASED ? c2TossKrw() : {}), // 신화 패스 48,400(공급가 44,000, 제작자 확정 12/24) · 영웅 패스 11,000 — 상품 번호가 정해지면 들어감
};

/** 상품 가격(원): 토스면 토스 판매가, 아니면 기획 가격(App Store) */
export const krwFor = (productId: string, toss: boolean): number => (toss ? TOSS_KRW[productId] : undefined) ?? iapProduct(productId)?.krw ?? 0;

/** 콘솔 등록 전이어도 토스 상점 전체를 끄지 않는 상품. 지금은 없음: 열쇠 단계 900·1,900도 12/11 sku 등록(841694d)이라 모든 상품이 sku가 있어야 상점이 켜짐 */
// 2026-12-20: 신규 지휘관 특가는 관리자팀이 콘솔에 등록할 때까지 빈 칸 → 상점 전체는 켜고 그 상품만 숨김(ShopScene)
export const TOSS_SKU_OPTIONAL: ReadonlySet<string> = new Set<string>(['starter_commander_1', 'ad_skip_forever']);
/** 토스에서 이 상품 sku가 아직 비었나(빈 단계는 살 수 없음 → '준비 중') */
export const tossSkuMissing = (productId: string, table: Record<string, string> = TOSS_SKU): boolean => !table[productId];

/** 토스 sku → 우리 상품 ID(표에 없거나 빈 칸이면 undefined) */
export function productIdOfTossSku(sku: string, table: Record<string, string> = TOSS_SKU): string | undefined {
  if (!sku) return undefined;
  for (const [productId, s] of Object.entries(table)) if (s && s === sku) return productId;
  return undefined;
}

/** 토스 주문 상태(파트너 API get-order-status 응답의 success) */
export type TossOrderStatus = 'MINIAPP_MISMATCH' | 'NOT_FOUND' | 'ORDER_IN_PROGRESS' | 'PAYMENT_COMPLETED' | 'PURCHASED' | 'FAILED' | 'REFUNDED' | 'ERROR';
export interface TossOrder {
  orderId: string;
  status: TossOrderStatus | string;
  sku?: string;
  statusDeterminedAt?: string;
  purchaserMatched?: boolean;
}

/** 토스 시각('yyyy-MM-ddTHH:mm:ss', KST 고정 · 시간대 표시 없음) → ms. 시간대가 붙어 있으면 그대로 읽는다 */
export function tossTimeMs(s: string | undefined): number | undefined {
  if (!s) return undefined;
  const t = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}+09:00`);
  return Number.isFinite(t) ? t : undefined;
}

/**
 * 서버가 토스 주문을 장부에 적을지 판단(순수 함수 — tests/tossIap.test.ts).
 * - 결제 완료(PAYMENT_COMPLETED)·구매 완료(PURCHASED)만 지급. 환불(REFUNDED)은 표시만
 * - purchaserMatched가 false면 다른 사람 주문 → 거절. 값이 없으면(헤더를 안 받는 경우 — 문서끼리 설명이 다름) 받아들이고 표시
 */
export type TossDecision =
  | { action: 'grant'; productId: string; purchasedAt: number; purchaserUnverified: boolean }
  | { action: 'refund' }
  | { action: 'wait' }
  | { action: 'reject'; reason: 'status' | 'purchaser' | 'product' };
export function decideTossOrder(o: TossOrder, now: number, table: Record<string, string> = TOSS_SKU): TossDecision {
  if (o.status === 'REFUNDED') return { action: 'refund' };
  if (o.status === 'ORDER_IN_PROGRESS') return { action: 'wait' };
  if (o.status !== 'PAYMENT_COMPLETED' && o.status !== 'PURCHASED') return { action: 'reject', reason: 'status' };
  if (o.purchaserMatched === false) return { action: 'reject', reason: 'purchaser' };
  const productId = productIdOfTossSku(o.sku ?? '', table);
  if (!productId) return { action: 'reject', reason: 'product' };
  return { action: 'grant', productId, purchasedAt: tossTimeMs(o.statusDeterminedAt) ?? now, purchaserUnverified: o.purchaserMatched !== true };
}

/** 토스 주문 ID 모양 확인(uuid 계열 — 영문·숫자·하이픈, 길이 제한) */
export const isTossOrderId = (s: unknown): s is string => typeof s === 'string' && /^[A-Za-z0-9-]{8,80}$/.test(s);

/** 구매 내역 한 줄(서버 iapHistory → 화면) */
export interface IapHistoryItem {
  id: string;
  productId: string;
  purchasedAt: number;
  refunded: boolean;
}
