import type { DragonId } from './dragons';
import { itemRubyValue, RUBY_KRW, valuePctFloor, type PassItem } from './pass';
import { BOXES, DRAGON_BOX } from './economy';
import { passEnd, passOpen, remoteEndFor, setRemoteEnd, type PassWindow } from './passWindow';

/**
 * 신규 드래곤 패스(제작자 확정 2026-11-28, 기획 docs/NEW_DRAGON_PASS.md — 관리자팀 1차안 그대로 시작).
 * - 기간 한정 1회(id 'nd1'): 22일(1.1.3에서 53일, 12/24 제작자 결정으로 63일) · 20레벨. 포인트 = 패스 시작 뒤 모은 계정 경험치(드래곤 패스와 같은 계산)
 *   + 신규 드래곤 5종으로 싸운 판은 그 판 경험치의 50%를 더(새 드래곤을 써 보게).
 * - 줄: 무료(기어스 조각 60 = 20레벨까지 하면 기어스 해금) / 신규 패스 ₩11,000(실바·포지·크리스탈 중 골라 조각 100 = 해금)
 *   / 바하무트 패스 ₩33,000(구매 즉시 바하무트 해금 + 신규 패스 줄 + 프로필 테두리). 랜덤 보상 없음(확률 고지 불필요).
 * - 둘 다 계정당 1번, 패스 기간 안에만 판다(서버 canBuy). 신규 패스를 산 뒤 바하무트 패스를 사면 바하무트 해금·테두리만 더 받는다.
 * ⚠ 날짜: 11/30 TestFlight에서 신규 패스가 안 보여(12/1 시작이었음) 관리자팀이 11/30 0시(KST) 시작 · 22일로 당김 — 끝나는 시각(12/22 0시)은 그대로.
 * ⚠ 기간 연장(제작자 승인 2026-12-17, 1.1.3): 22일 → 53일, 끝나는 시각 2026-12-22 0시 → 2027-01-22 0시(KST).
 *   기간은 앱 안 상수라 이 값을 담은 버전이 나와야 앱 화면에 반영된다(1.1.2 이하는 12/22에 닫힘). 서버 canBuy도 같은 값을 쓰므로 functions 재배포 필요.
 * ⚠ 2차 연장(제작자 결정 2026-12-24): 53일 → 63일, 끝나는 시각 2027-01-22 0시 → 2027-02-01 0시(KST) = 2027-01-31 밤까지.
 *   먼저 원격 종료일(version.json ndPassEnd, main 63cc68a)로 1.1.3 이상 모든 플랫폼에 반영했고, 이 상수는 원격 값을 못 받은 기기 · 다음 빌드 · 서버 기본값을 맞추려고 같이 올림.
 */
export const ND_PASS = {
  id: 'nd1',
  start: Date.parse('2026-11-30T00:00:00+09:00'),
  days: 63,
  levels: 20,
  /** Lv.n → n+1 필요 포인트(n = 1~19): 250 · 275 · … 700 → 합 9,025P(하루 3~4판이면 14~16일) */
  levelCost: (n: number) => 250 + 25 * (n - 1),
  /** 신규 드래곤으로 싸운 판의 추가 포인트(그 판 계정 경험치의 50%) */
  newDragonBonus: 0.5,
  newDragons: ['gears', 'silva', 'forge', 'crystal', 'bahamut'] as DragonId[],
  freeDragon: 'gears' as DragonId,
  /** 신규 패스로 고를 수 있는 영웅 3종 */
  heroes: ['silva', 'forge', 'crystal'] as DragonId[],
  legendary: 'bahamut' as DragonId,
  /** 이미 바하무트가 있으면 즉시 해금 대신 조각(전설 해금량) */
  bahamutDupFragments: 160,
  price: { pass: 11_000, bahamut: 33_000 },
  productId: { pass: 'newdragon_pass_1', bahamut: 'newdragon_bahamut_1' },
} as const;

/**
 * 로비 진입 팝업(제작자 요청 11/30, 1.0.5): 패스 기간 안, 앱을 켜고 로비에 처음 들어올 때 한 번.
 * - "3일 동안 보지 않기": 누른 시각부터 hideDays일 동안 안 뜸(기기 설정 Settings.ndPopHideUntil)
 * - X(또는 바깥 누르기)·보러 가기: 이번 실행에서만 닫힘 — 같은 실행 안에서 로비로 돌아와도 다시 안 뜸, 앱을 다시 켜면 뜸
 * - 띄우지 않음: 패스(신규·바하무트)를 산 계정, 결제가 없는 빌드(웹), 첫 전투 튜토리얼을 마치기 전(src/data/tutorial.ts tutorialDone)
 *   (1.1.3: 토스는 결제 상태와 상관없이 띄움 — 1.1.2까지 토스 결제가 준비 전이면 안 떠 "1레벨부터 안 보인다"는 제보, 제작자 방향·관리자팀 승인 2026-12-17)
 */
export const ND_POPUP = { hideDays: 3 };
export function ndPopupDue(o: { now: number; purchased: boolean; payments: boolean; tutorial: boolean; hideUntil: number; shownThisRun: boolean }): boolean {
  if (!ndOpen(o.now) || o.purchased || !o.payments || o.tutorial || o.shownThisRun) return false;
  return o.now >= o.hideUntil;
}
export const ndPopupHideUntil = (now: number) => now + ND_POPUP.hideDays * 86_400_000;

/** 패스 화면에 유료 줄(영웅 고르기·신규 패스 줄·구매 버튼)을 보일지: 결제가 있는 앱(웹 제외)에서 현금 칸이 켜져 있으면. 1.1.2까지 iOS 고정이라 토스에서 빠졌음 */
export const ndPaidShown = (platform: string, cashShop: boolean, devAll = false): boolean => devAll || (platform !== 'web' && cashShop);

/**
 * 원격 종료일(1.1.3, 관리자팀 승인 2026-12-17): GitHub Pages의 version.json에 { "ndPassEnd": { "id": "nd1", "end": "2027-02-22T00:00:00+09:00" } }를
 * 넣으면 앱(모든 플랫폼)과 서버 canBuy가 같은 값을 읽어 기간을 늘린다. 앱을 새로 내지 않고 연장하려고 — 1.1.2는 이 칸이 없어 12/22에 닫혔음.
 * - 늦추기만: 앱 상수보다 이르면 무시, 상수 + ND_REMOTE_MAX_DAYS일보다 늦으면 거기서 자름(오타로 끝없이 열리지 않게)
 * - 다른 패스 id(다음 회차)용 값이면 무시. 못 받거나(토스 CSP·네트워크) 값이 이상하면 앱 상수 그대로
 */
export const ND_REMOTE_MAX_DAYS = 62;
/** 기간 · 원격 종료일은 패스 id마다 따로(src/data/passWindow.ts, ch2-pass 2026-12-24) — nd1 규칙은 그대로 */
export const ND_WINDOW: PassWindow = { id: ND_PASS.id, start: ND_PASS.start, days: ND_PASS.days, maxExtraDays: ND_REMOTE_MAX_DAYS };
export const ndRemoteEnd = (value: unknown): number => remoteEndFor(ND_WINDOW, value);
/** version.json의 ndPassEnd 값만 적용(예전 호출 그대로). 새 칸 passEnds까지 읽으려면 src/data/passes.ts applyRemotePassEnds */
export const setNdRemoteEnd = (value: unknown): number => setRemoteEnd(ND_WINDOW, { ndPassEnd: value });
export const ndEnd = () => passEnd(ND_WINDOW);
/** 패스 기간 안인가(판매·보상 받기 모두 이 안에서만) */
export const ndOpen = (now: number) => passOpen(ND_WINDOW, now);

/** 패스 칸 보상: 드래곤 패스 재화 + 정해진 드래곤 조각(무료 줄 기어스) + 고른 영웅 조각(신규 패스 줄) */
export type NdItem = Exclude<PassItem, { kind: 'randFrag' | 'redFrag' | 'uniFrag' }> | { kind: 'dragonFrag'; id: DragonId; n: number } | { kind: 'pickFrag'; n: number };
export type NdTrack = 'free' | 'pass';

const g = (n: number): NdItem => ({ kind: 'gold', n });
const r = (n: number): NdItem => ({ kind: 'rubies', n });
const dt = (n: number): NdItem => ({ kind: 'dragonTicket', n });
const et = (n: number): NdItem => ({ kind: 'equipTicket', n });
const rt = (n: number): NdItem => ({ kind: 'runeTicket', n });
const gears = (n: number): NdItem => ({ kind: 'dragonFrag', id: ND_PASS.freeDragon, n });
const pick = (n: number): NdItem => ({ kind: 'pickFrag', n });

/**
 * 레벨 1~20 보상(인덱스 0 = Lv.1). AI 1차안(기획서 3절):
 * - 무료: 기어스 조각 5·10·10·10·10·5·10 = 60(희귀 해금량), 골드, 루비 170, 드래곤 개봉권 2
 * - 신규 패스: 고른 영웅 조각 25 × 4(5·10·15·20레벨) = 100(영웅 해금량), 루비 1,500, 드래곤 개봉권 5, 장비·룬 개봉권 각 4
 */
export const ND_REWARDS: Record<NdTrack, NdItem[]> = {
  free: [g(1000), r(20), gears(5), g(1500), dt(1), gears(10), g(2000), r(30), gears(10), g(2500), r(30), gears(10), g(3000), dt(1), gears(10), r(40), g(4000), gears(5), r(50), gears(10)],
  pass: [r(150), et(2), dt(1), g(5000), pick(25), r(200), rt(2), dt(1), g(8000), pick(25), r(250), et(2), dt(1), rt(2), pick(25), r(300), g(10000), dt(2), r(600), pick(25)],
};

/** 드래곤 조각 값(드래곤 패스 가치 계산과 같은 기준: 조각 1개 = 루비 10) */
const FRAG_RUBY = 10;
export const ndItemRubyValue = (it: NdItem): number =>
  it.kind === 'dragonFrag' || it.kind === 'pickFrag' ? it.n * FRAG_RUBY : itemRubyValue(it as PassItem);
export const ndTrackRubyValue = (t: NdTrack) => ND_REWARDS[t].reduce((s, it) => s + ndItemRubyValue(it), 0);

/**
 * 드래곤·스킬 상자에서 아무 전설 정수 1개를 얻을 때까지의 기대 개봉 수(openDragonBoxOnce 규칙 그대로):
 * 매 회 정수 kind.essence% × 전설 essenceRarity.legendary%, 희귀 이상 정수 없이 rareGuarantee−1회면 다음은 희귀 이상(guaranteeWeights),
 * 전설 없이 legendaryGuarantee−1회면 다음은 전설. 보장 카운터 상태(10 × 150)마다 정확히 계산(지금 값 128.1회).
 */
export function expectedPullsForLegendary(): number {
  const B = DRAGON_BOX;
  const kT = Object.values(B.kind).reduce((a, b) => a + b, 0);
  const rT = Object.values(B.essenceRarity).reduce((a, b) => a + b, 0);
  const gT = B.guaranteeWeights.rare + B.guaranteeWeights.epic + B.guaranteeWeights.legendary;
  const ess = B.kind.essence / kT;
  const pLeg = ess * (B.essenceRarity.legendary / rT);
  const pRareUp = ess * ((B.essenceRarity.rare + B.essenceRarity.epic) / rT);
  const gLeg = B.guaranteeWeights.legendary / gT;
  const T = B.rareGuarantee;
  const L = B.legendaryGuarantee;
  // E[ten][leg] = 남은 기대 개봉 수. leg가 큰 쪽부터 채운다
  const E: number[][] = Array.from({ length: T }, () => new Array<number>(L).fill(0));
  for (let leg = L - 1; leg >= 0; leg--) {
    for (let ten = T - 1; ten >= 0; ten--) {
      if (leg >= L - 1) E[ten][leg] = 1;
      else if (ten >= T - 1) E[ten][leg] = 1 + (1 - gLeg) * E[0][leg + 1];
      else E[ten][leg] = 1 + pRareUp * E[0][leg + 1] + (1 - pLeg - pRareUp) * E[ten + 1][leg + 1];
    }
  }
  return E[0][0];
}
/** 전설 해금 1번의 루비 가치 = 기대 개봉 수 × 10회 묶음 1회 단가(더 싼 쪽). 지금 128.1 × 220 = 28,187루비 */
export const legendaryUnlockRubies = (): number => Math.round(expectedPullsForLegendary() * (BOXES.dragon.price10 / 10));

/**
 * 가격 대비 가치(%) — passValuePct와 같은 방식(루비 환산 × 루비 1개 원화 ÷ 가격, 10% 단위 내림).
 * - 신규 패스: 신규 패스 줄(고른 영웅 조각 1개 = 10루비, 기존 드래곤 패스 기준) — 6,100루비 → 450%(12/21 장비 개봉권 환산 200, 전에는 5,700 · 420%)
 * - 바하무트 패스: 신규 패스 줄 + 바하무트 즉시 해금 = 상자에서 아무 전설 1개를 얻는 기대 비용(legendaryUnlockRubies, 28,187루비)
 *   → 34,287루비 → 846.59% → 화면 840%(12/24 10% 단위 내림, 그 전 반올림 850%). 특정 전설 확정(바하무트)은 랜덤 전설보다 비싸지만 보수적으로 반영하지 않음.
 * 2026-11-30 관리자팀 승인(420%·840%). 근거는 docs/PAYMENTS.md "신규 드래곤 패스 가치 %".
 * 보상 칸·가격·상자 확률·상자 가격이 바뀌면 tests/ndPopup.test.ts가 실패한다 → %와 문서를 다시 맞출 것.
 */
export function ndValueRaw(kind: 'pass' | 'bahamut', price: number = ND_PASS.price[kind]): number {
  const rubies = ndTrackRubyValue('pass') + (kind === 'bahamut' ? legendaryUnlockRubies() : 0);
  return ((rubies * RUBY_KRW) / price) * 100;
}
/** 화면 가치 %: 10% 단위 내림(pass.ts valuePctFloor, 관리자팀 12/24 — 바하무트 846.59% → 840%) */
export const ndValuePct = (kind: 'pass' | 'bahamut', price: number = ND_PASS.price[kind]): number => valuePctFloor(ndValueRaw(kind, price));
/** 로비·패스 메뉴의 "최대 ○○% 가치"(두 패스 중 큰 값) */
export const ndMaxValuePct = (): number => Math.max(ndValuePct('pass'), ndValuePct('bahamut'));
