import { RUBY_KRW, itemRubyValue, type PassItem } from './pass';
import { legendaryUnlockRubies } from './ndPass';
import { C2_REWARDS, CH2_PASS, type C2Item, type C2Track } from './ch2Pass';

/**
 * 신화 강림 패스 가격 대비 가치(%) — 신규 드래곤 패스 ndValuePct와 같은 환산(루비 환산 × 루비 1개 원화 ÷ 가격), 단 10% 단위 내림(아래). 2팀 ch2-names 12/24.
 * - 일반: 일반 줄 보상 + 고른 영웅(B · C, 영웅 등급) 해금. 영웅 해금은 "이미 가졌으면 받는 조각"(unlockFrag 영웅 100개 × 10루비)으로 낮게 잡음
 * - 신화: 일반 전부 + E(신화) 즉시 해금 + 꾸미기 4. E는 상자에서 안 나오는 등급이라 바하무트 패스처럼 "상자에서 아무 전설 1개를 얻는 기대 비용"(legendaryUnlockRubies)으로 보수적으로
 * - 꾸미기(테두리 · 성벽 장식 · 꼬리 · 배경 · 깃발)는 0(바하무트 패스 테두리와 같음). 루비로 대신 주면 그 루비만큼
 */
const FRAG_RUBY = 10;
const itemRubies = (it: C2Item): number => {
  if (it.kind === 'slotFrag' || it.kind === 'restFrag') return it.n * FRAG_RUBY;
  if (it.kind === 'soon' || it.kind === 'deco') return 0;
  return itemRubyValue(it as PassItem);
};
type Rewards = Record<C2Track, C2Item[][]>;
/** rewards: 다른 구성(꾸미기 · 루비 대체)의 값을 시험할 때만 넘김 — 화면은 기본값(실제 보상표) */
export const c2TrackRubies = (t: C2Track, rewards: Rewards = C2_REWARDS): number => rewards[t].flat().reduce((s, it) => s + itemRubies(it), 0);
export const c2HeroUnlockRubies = (): number => CH2_PASS.unlockFrag.epic * FRAG_RUBY;

export function c2PassRubies(kind: 'pass' | 'myth', rewards: Rewards = C2_REWARDS): number {
  const line = c2TrackRubies('pass', rewards) + c2HeroUnlockRubies();
  return kind === 'pass' ? line : line + c2TrackRubies('myth', rewards) + legendaryUnlockRubies();
}
/** 화면 · 가치 계산용 가격(원): 토스는 토스 판매가(신화 48,400), 그 밖은 기획 가격(App Store · Google Play 49,000) */
export const c2PriceKrw = (kind: 'pass' | 'myth', toss: boolean): number => (toss ? CH2_PASS.tossPrice : CH2_PASS.price)[kind];
/** 실제 가치(%, 자르지 않은 값) */
export const c2ValueRaw = (kind: 'pass' | 'myth', price: number = CH2_PASS.price[kind], rewards: Rewards = C2_REWARDS): number => ((c2PassRubies(kind, rewards) * RUBY_KRW) / price) * 100;
/** 화면 가치 %: 10% 단위 **내림**(관리자팀 12/24 — 반올림하면 625.03%를 630%로 실제보다 크게 적어 표시광고 문제. 보이는 값 ≤ 실제 값) */
export function c2ValuePct(kind: 'pass' | 'myth', price: number = CH2_PASS.price[kind], rewards: Rewards = C2_REWARDS): number {
  return Math.floor(c2ValueRaw(kind, price, rewards) / 10) * 10;
}

/** 토스 판매가 후보: 공급가(10원 단위) × 1.1, 반올림 없음 → 목표 가격 바로 아래 · 위(docs/TOSS_IAP.md) */
export function tossNearPrices(krw: number): { below: number; above: number } {
  const supply = Math.floor(krw / 1.1 / 10) * 10;
  const p = (s: number) => Math.round(s * 11) / 10;
  const below = p(supply) <= krw ? p(supply) : p(supply - 10);
  return { below, above: below === krw ? krw : p(supply + 10) };
}
