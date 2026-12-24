import type { DragonId } from './dragons';
import type { PassWindow } from './passWindow';
import { passDecoShown, type DecoWhat, type PassDeco } from './passDeco';

/**
 * 챕터 2 패스(id 'c2p1') — 기준: dragon-force-110 docs/plan 챕터2_신규드래곤5종·패스 v0.2 4절, 관리자팀 2026-12-24 요청(ch2-pass).
 * - 챕터 2가 열린 계정에만 보임(드래곤 3마리 + 챕터 1 쉬움 20단계, src/systems/chapter2Unlock.ts와 같은 조건).
 * - 42일 · 30레벨. 레벨 비용 250 + 25 × (n − 1) → 30레벨까지 17,400P(nd1과 같은 식).
 * - 점수: 패스를 시작한 뒤 끝낸 판의 계정 경험치 계산(AccountLevel ACCOUNT_XP)으로 — 챕터 2 판 100% · 챕터 1 판 50%.
 *   새 드래곤 5종 중 한 마리라도 넣은 판은 +20%(관리자팀 12/24: +30%가 아니라 +20%, 설정값). 각 패스는 자기 보너스만 본다(nd1은 +50% 그대로).
 * - 무작위 보상 없음. 상품 2개(신규 패스 · 신화 패스)는 상품 id · 가격이 제작자 결정 전 → 비워 둠(상품표에 안 들어가고 구매 버튼 꺼짐).
 * - 새 드래곤 A~E는 아직 코드에 없음(v0.3 검토 중) → 칸 자리만 두고 slots가 비어 있으면 그 칸은 받을 수 없음('soon').
 * ⚠ 보상 줄 · 시작일 · 수치는 모두 임시(기획 v0.2 표 그대로). 정해지면 이 파일만 바꾼다.
 */
export type C2Slot = 'A' | 'B' | 'C' | 'D' | 'E';
export type C2Track = 'free' | 'pass' | 'myth';
/** 아직 게임에 없는 보상(전술 카드 조각 · 요새 재료 · 꾸미기) — 만들어질 때까지 받을 수 없는 자리 */
export type C2Soon = 'tacticFrag' | 'fortMat' | 'frame' | 'wallDeco' | 'trail' | 'profileBg' | 'fortFlag';
export type C2Item =
  | { kind: 'gold' | 'rubies' | 'dragonTicket' | 'equipTicket' | 'runeTicket'; n: number }
  /** 정해진 새 드래곤 칸의 조각 */
  | { kind: 'slotFrag'; slot: C2Slot; n: number }
  /** 신규 패스로 고르지 않은 영웅(B · C 중 남은 쪽) 조각 */
  | { kind: 'restFrag'; n: number }
  | { kind: 'soon'; what: C2Soon; n: number }
  /** 꾸미기(별빛 꼬리 · 별자리 테두리 · 성운 배경, src/data/passDeco.ts) — 받으면 스킨으로 들어감. 그림이 없으면 출시판에서 칸째 빠짐 */
  | { kind: 'deco'; what: DecoWhat; n: number };

// 출시 스위치는 src/data/release.ts(테스트가 vi.mock으로 켜서 12/28 규칙을 시험할 수 있게 따로 둠)
import { CH2_PASS_RELEASED } from './release';
export { CH2_PASS_RELEASED };

export const CH2_PASS = {
  id: 'c2p1',
  /** 기획 4-3 기본안: 2027-02-01 0시(KST) 이후 업데이트와 같이 — 임시. nd1 종료(2/1 0시)를 더 늘리지 않음 */
  start: Date.parse('2027-02-01T00:00:00+09:00'),
  days: 42,
  levels: 30,
  levelCost: (n: number) => 250 + 25 * (n - 1),
  /** 판 종류별 점수 비율 */
  rate: { ch2: 1, ch1: 0.5 },
  /** 챕터 2 판의 일반 처치 점수: 이 수만큼 잡을 때마다 1점(관리자팀 12/24 ch2-pass-pts — 챕터 1 판 · 계정 경험치는 10마리당 1 그대로). 신규 드래곤 패스 nd1에 더하는 챕터 2 점수도 같은 값 */
  normalPer: 60,
  /** 새 드래곤(slots에 정해진 5종) 중 한 마리라도 넣은 판의 추가 비율 — 설정값(관리자팀 12/24: 0.2) */
  newDragonBonus: 0.2,
  /** 새 드래곤 칸 → 드래곤 id 직접 지정(시험용, 보통은 null — 칸 A~E = nd2a~nd2e가 공개되면 src/data/ch2PassSlots.ts가 이음). A 희귀 · B · C 영웅 · D 전설 · E 신화 */
  slots: { A: null, B: null, C: null, D: null, E: null } as Record<C2Slot, DragonId | null>,
  slotRarity: { A: 'rare', B: 'epic', C: 'epic', D: 'legendary', E: 'mythic' } as Record<C2Slot, 'rare' | 'epic' | 'legendary' | 'mythic'>,
  /** 해금 조각 수(희귀 60 · 영웅 100 · 전설 160 · 신화 240 임시) — 이미 가진 드래곤을 패스로 받으면 이만큼 조각(기획 4-4) */
  unlockFrag: { rare: 60, epic: 100, legendary: 160, mythic: 240 },
  /** 신규 패스로 고르는 영웅 2칸 */
  heroSlots: ['B', 'C'] as C2Slot[],
  /** 신화 패스로 즉시 해금 */
  mythSlot: 'E' as C2Slot,
  /** 상품 번호: 스토어 · 토스 등록 전이라 비워 둠 — 비어 있으면 상품표(src/data/iap.ts)에 안 들어가고 구매 버튼 꺼짐 */
  productId: { pass: '', myth: '' },
  /** 가격(원, 제작자 확정 12/24): 영웅 패스 11,000 · 신화 패스 49,000(App Store · Google Play). 토스는 tossPrice(docs/CH2_PASS.md 9절) */
  price: { pass: 11_000, myth: 49_000 },
  /** 토스 판매가(제작자 확정 12/24): 공급가 × 1.1 규칙 → 영웅 11,000(공급가 10,000) · 신화 48,400(44,000). App Store · Google Play는 price 그대로 */
  tossPrice: { pass: 11_000, myth: 48_400 },
  maxExtraDays: 62,
  popupHideDays: 3,
} as const;

/** 토스 판매가 표(iap.ts TOSS_KRW에 합침) — 상품 번호가 비어 있으면 빈 표 */
export const c2TossKrw = (pid: Record<'pass' | 'myth', string> = CH2_PASS.productId): Record<string, number> =>
  Object.fromEntries((['pass', 'myth'] as const).filter((k) => pid[k]).map((k) => [pid[k], CH2_PASS.tossPrice[k]]));

export const C2_WINDOW: PassWindow = { id: CH2_PASS.id, start: CH2_PASS.start, days: CH2_PASS.days, maxExtraDays: CH2_PASS.maxExtraDays, remoteStart: true }; // 챕터 2 출시일 = version.json passEnds 줄의 start(없으면 위 상수)

// 칸 → 드래곤(공개 여부 포함)과 새 드래곤 목록은 src/data/ch2PassSlots.ts(c2SlotDragon · c2NewDragons)
/** 패스 구매 · 신화 패스 가능 여부(상품 id가 정해졌나) */
export const c2Sellable = (kind: 'pass' | 'myth') => CH2_PASS.productId[kind] !== '';

const g = (n: number): C2Item => ({ kind: 'gold', n });
const r = (n: number): C2Item => ({ kind: 'rubies', n });
const dt = (n: number): C2Item => ({ kind: 'dragonTicket', n });
const et = (n: number): C2Item => ({ kind: 'equipTicket', n });
const rt = (n: number): C2Item => ({ kind: 'runeTicket', n });
const A = (n: number): C2Item => ({ kind: 'slotFrag', slot: 'A', n });
const D = (n: number): C2Item => ({ kind: 'slotFrag', slot: 'D', n });
const rest = (n: number): C2Item => ({ kind: 'restFrag', n });
const soon = (what: C2Soon, n = 1): C2Item => ({ kind: 'soon', what, n });
const deco = (what: DecoWhat): C2Item => ({ kind: 'deco', what, n: 1 });

/**
 * 빈 보상 대체(관리자팀 결정 12/24, 기획팀 챕터2패스_빈보상_대체안 7-1절 · 1B — 덜어 내는 칸 없음).
 * - 전술 카드 조각 · 요새 재료(게임에 없는 물건) → 골드 · 루비. 무작위 개봉권 · 룰렛 스킨은 넣지 않음
 * - 요새 깃발(영웅 30) · 성벽 장식(신화 10)은 2팀이 만들면 꾸미기, 못 만들면 루비 100 · 200 → 아래 스위치 하나로 고름
 *   (화면 가치 %는 c2ValuePct가 실제 구성으로 다시 계산 — 손으로 적지 않음. 10% 단위 내림: 둘 다 루비면 신화 625.03% → 620%)
 */
export interface C2DecoReady {
  /** 요새 깃발(영웅 패스 30레벨) */
  fortFlag: boolean;
  /** 성벽 장식(신화 패스 10레벨) */
  wallDeco: boolean;
}
export const C2_DECO_READY: C2DecoReady = { fortFlag: false, wallDeco: false };
/** 꾸미기를 못 만들 때 대신 주는 루비(7-1절). 신화 줄 꾸미기(테두리 · 꼬리 · 배경)는 그림이 없어 숨길 때 성벽 장식과 같은 기준 200(관리자팀 12/24 — 돈을 낸 첫 칸이 비어 보이지 않게) */
export const C2_DECO_FALLBACK = { fortFlag: 100, wallDeco: 200, frame: 200, trail: 200, profileBg: 200 } as const;

/**
 * 레벨 1~30 보상(인덱스 0 = Lv.1). 한 칸에 여러 개면 한 번에 받음. 빈 칸([])은 보상 없음(신화 줄).
 * 합계: 무료 A 60(20레벨 해금) + 10 · D 40 · 루비 300 · 골드 22,500 · 드래곤 개봉권 2
 *   / 신규 패스 고르지 않은 영웅 100 · 루비 1,750(+ 깃발 대신 100) · 골드 41,000 · 드래곤 개봉권 6 · 장비 · 룬 개봉권 각 6 · 깃발 1
 *   / 신화 패스 꾸미기 4(테두리 · 성벽 장식 · 꼬리 · 배경, 성벽 장식 대신 루비 200) — 전투력을 올리는 물건 없음
 */
/** decoShown: 꾸미기 3종(테두리 · 꼬리 · 배경)을 보여 줄지 — false(출시판에 그림 없음)면 꾸미기 칸을 숨기고 루비 200으로 대신(관리자팀 12/24) */
export function c2RewardsFor(ready: C2DecoReady, decoShown: boolean = passDecoShown()): Record<C2Track, C2Item[][]> {
  const dc = (what: PassDeco): C2Item[] => [decoShown ? deco(what) : r(C2_DECO_FALLBACK[what])];
  return {
    free: [
      [g(1000)], [r(20)], [A(5)], [g(1500)], [g(1500)], [A(5)], [g(2000)], [r(30)], [A(10)], [dt(1)],
      [g(2500)], [A(10)], [r(30)], [r(30)], [A(10), D(10)], [g(3000)], [A(5)], [r(40)], [A(5)], [A(10)],
      [g(3500)], [D(10)], [r(40)], [g(3500)], [A(10)], [g(4000)], [r(50)], [D(10)], [dt(1)], [D(10), r(60)],
    ],
    pass: [
      [r(150)], [et(2)], [dt(1)], [g(5000)], [r(150)], [rt(2)], [dt(1)], [g(8000)], [r(200)], [rest(20)],
      [et(2)], [g(3000)], [dt(1)], [g(10000)], [r(200)], [rt(2)], [rest(20)], [dt(1)], [r(100)], [r(250)],
      [et(2)], [g(12000)], [rest(20)], [dt(2)], [r(300)], [rt(2)], [rest(20)], [g(3000)], [r(400)],
      [rest(20), ready.fortFlag ? deco('fortFlag') : r(C2_DECO_FALLBACK.fortFlag)],
    ],
    myth: Array.from({ length: 30 }, (_, i): C2Item[] =>
      i === 0 ? dc('frame') : i === 9 ? [ready.wallDeco ? deco('wallDeco') : r(C2_DECO_FALLBACK.wallDeco)] : i === 19 ? dc('trail') : i === 29 ? dc('profileBg') : []),
  };
}
export const C2_REWARDS: Record<C2Track, C2Item[][]> = c2RewardsFor(C2_DECO_READY);

/** 보상 이름(화면) */
export const C2_SOON_LABEL: Record<C2Soon, string> = {
  tacticFrag: '전술 카드 조각', fortMat: '요새 재료', frame: '별자리 테두리', wallDeco: '성벽 장식', trail: '별빛 꼬리', profileBg: '성운 배경', fortFlag: '요새 깃발',
};

/** 로비 팝업 차례(기획 4-3): 한 번 켤 때 하나. nd1이 7일 이하 남았고 안 산 계정이면 nd1, 아니면 새 패스, 새 패스를 띄울 수 없으면 nd1 */
export const ND1_FIRST_DAYS = 7;
export function pickPassPopup(o: { nd1Due: boolean; nd1DaysLeft: number; c2Due: boolean }): 'nd1' | 'c2' | null {
  if (o.nd1Due && o.nd1DaysLeft <= ND1_FIRST_DAYS) return 'nd1';
  if (o.c2Due) return 'c2';
  return o.nd1Due ? 'nd1' : null;
}

/** 챕터 2 패스 로비 팝업을 띄울 수 있나(nd1 ndPopupDue와 같은 조건 + 보이는 계정만). "3일 동안 보지 않기"는 패스마다 따로(Settings.c2PopHideUntil) */
export function c2PopupDue(o: { now: number; visible: boolean; purchased: boolean; payments: boolean; tutorial: boolean; hideUntil: number; shownThisRun: boolean }): boolean {
  if (!o.visible || o.purchased || !o.payments || o.tutorial || o.shownThisRun) return false;
  return o.now >= o.hideUntil;
}
export const c2PopupHideUntil = (now: number) => now + CH2_PASS.popupHideDays * 86_400_000;
