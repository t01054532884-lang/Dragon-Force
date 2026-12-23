import type { DragonId, DragonRarity } from './dragons';
import { MYTHIC_DRAGON } from './dragons';

// 개발 6단계 v1.2 — 경제 설정(카드·정수·조각·루비 상자·진행도·주기 보상).
// 원문(기획 수정안 v1.2)에 있는 값은 "원문", 제작자가 11/18에 정한 임시 값은 "제작자 임시",
// 둘 다 없어 AI가 채운 값은 "AI 1차안"으로 표시한다. **모두 임시 밸런스 수치**이며 숫자만 바꾸면 된다.

/** 상자 · 조각 · 장비가 쓰는 등급(신화 드래곤은 빠짐 — 상자에서 안 나오고 조각 표는 MYTHIC_DRAGON에서) */
export type Rarity = Exclude<DragonRarity, 'starter' | 'mythic'>;
export const RARITIES: Rarity[] = ['common', 'rare', 'epic', 'legendary'];
/** 레드(기본 지급)는 조각·범용 교환에서 일반 등급으로 취급(AI 1차안) */
export const econRarity = (r: DragonRarity): Rarity => (r === 'starter' ? 'common' : r === 'mythic' ? 'legendary' : r);
export { MYTHIC_DRAGON } from './dragons';

// ───────── 정수·조각 (원문 5장) ─────────
export const ESSENCE = {
  fragmentsToEssence: { common: 40, rare: 60, epic: 100, legendary: 160 } as Record<Rarity, number>, // 미보유 드래곤 해금
  essenceToFragments: { common: 20, rare: 30, epic: 50, legendary: 80 } as Record<Rarity, number>, // 중복 정수
};

/** 미보유 해금에 필요한 조각 수(신화는 MYTHIC_DRAGON.unlockFragments) */
export const unlockFragments = (r: DragonRarity): number => (r === 'mythic' ? MYTHIC_DRAGON.unlockFragments : ESSENCE.fragmentsToEssence[econRarity(r)]);
/** 이미 가진 드래곤의 정수 1개 = 조각 수(신화는 MYTHIC_DRAGON.essenceToFragments) */
export const dupFragments = (r: DragonRarity): number => (r === 'mythic' ? MYTHIC_DRAGON.essenceToFragments : ESSENCE.essenceToFragments[econRarity(r)]);

// ───────── 5성 이후 범용 조각 (원문 7장) ─────────
export const UNIVERSAL = {
  rate: { common: 5, rare: 4, epic: 2, legendary: 1 } as Record<Rarity, number>, // 초과 조각 N개 → 범용 1개
  legendaryMaxShare: 0.25, // 전설 승급 필요량의 최대 25%까지 범용 조각 사용
};

// ───────── 스테이지 클리어 드래곤 카드 (제작자 임시 2026-11-18) ─────────
// 출격한 드래곤 카드: 최초 클리어 2장 · 반복 클리어 1장 · 실패/시간 초과/포기 0장 · 그 드래곤이 Lv.40이면 카드 대신 100G.
// 골드 정산과 별개로 지급. 미션 시스템과 함께 수급량을 다시 본다.
export const CLEAR_CARDS = { first: 2, repeat: 1, maxLevelGold: 100 };

// ───────── 난이도·진행도 (원문 4장, 난이도 배율은 AI 1차안 — 제작자 승인 2026-11-18) ─────────
export type Difficulty = 'easy' | 'hard' | 'extreme';

/**
 * 난이도별 클리어 보상(제작자 원칙 2026-11-25: 어려울수록 보상이 커야 한다 — 어려움 > 쉬움, 매우 어려움 > 어려움).
 * 같은 단계 번호끼리 비교해 모든 칸이 쉬움 ≤ 어려움 ≤ 매우 어려움이 되게 한곳에 모은다(수치는 임시, AI 1차안).
 * - gold: 전투 골드 배율(어려움 1.5는 예전 HARD_GOLD_MULT 그대로)
 * - clearRubies: 단계 상자 100% 칸 루비(쉬움 100은 11/24 결정 그대로)
 * - cards: 출격 드래곤 카드(최초·반복 클리어)
 * - stamina: 최초 클리어 행동력 선물
 * 단계 상자 25·50% 칸 골드·루비·조각은 STAGE_BOX(1 : 2 : 4), 어려움 최초 클리어 루비는 hardStages.ts(쉬움엔 없음).
 */
export const DIFFICULTY_REWARD: Record<Difficulty, { gold: number; clearRubies: number; cards: { first: number; repeat: number }; stamina: number }> = {
  easy: { gold: 1, clearRubies: 100, cards: { first: 2, repeat: 1 }, stamina: 5 }, // 최초 클리어 행동력: 1.0.5에서 쉬움 20·어려움 30·매우 어려움 50 → 모두 5(제작자 2026-11-29). 이미 받은·선물함에 있는 선물은 그대로
  hard: { gold: 1.8, clearRubies: 150, cards: { first: 3, repeat: 2 }, stamina: 5 },
  extreme: { gold: 3.0, clearRubies: 300, cards: { first: 5, repeat: 3 }, stamina: 5 }, // 2026-11-27 제작자: 매우 어려움 보상 늘림(docs/VERY_HARD.md 7절). 최초 클리어 행동력은 1.0.5에서 세 난이도 모두 5(제작자 2026-11-29)
};
// 1.0.9(제작자, 연구소 60레벨 대응): 어려움·매우 어려움 클리어 골드 +20%(1.5 → 1.8, 2.5 → 3.0) — 단계 상자 골드도 같은 배율, 쉬움 그대로
export const DIFFICULTIES: Difficulty[] = ['easy', 'hard', 'extreme'];
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: '쉬움', hard: '어려움', extreme: '매우 어려움' };
/** 첫 출시: 쉬움만 입장(제작자 결정 2026-11-18). 어려움·매우 어려움은 데이터·진행도 저장은 유지하고 "출시 예정"으로만 표시 */
// 어려움 1~20단계 출시(제작자 기획서 2026-11-21). 매우 어려움은 아직 "출시 예정"
// 매우 어려움 1~20단계(2026-11-26, 다음 업데이트 — docs/VERY_HARD.md). 단계 표는 src/data/veryHardStages.ts
export const DIFFICULTY_RELEASED: Record<Difficulty, boolean> = { easy: true, hard: true, extreme: true };
/**
 * 다음 난이도 1단계가 열리는 조건: 앞 난이도에서 서로 다른 단계 n개 클리어.
 * 어려움 = 쉬움 10개(제작자 결정 2026-11-24, 예전 20). 쉬움 10단계 권장 전투력 1,550 > 어려움 1단계 1,350.
 * 매우 어려움 = 어려움 10개(2026-11-26 제작자 확정, 같은 규칙). 어려움 10단계 권장 2,635 > 매우 어려움 1단계 1,800.
 */
export const DIFFICULTY_UNLOCK_AT: Record<Exclude<Difficulty, 'easy'>, number> = { hard: 10, extreme: 10 };
export const DIFFICULTY_MULT: Record<Difficulty, { hp: number; damage: number }> = {
  easy: { hp: 1, damage: 1 },
  hard: { hp: 1.5, damage: 1.25 }, // (쓰지 않음) 어려움은 단계별 표 src/data/hardStages.ts가 대신한다(2026-11-21)
  extreme: { hp: 2.2, damage: 1.5 }, // (쓰지 않음) 매우 어려움은 단계별 표 src/data/veryHardStages.ts(2026-11-26)
};
export const STAGE_COUNT = 20; // 진행도 분모는 20 고정(미구현 단계도 분모에 포함). 21~30은 따로 센다(기획서 21~30 v0.3 4-5)
/** 21~35단계(21~30 1.0.7 · 31~35 1.0.9): 쉬움·어려움·매우 어려움 모두 30단계까지(처음엔 쉬움만 → 같은 날 세 난이도로 확정) */
export const MAX_STAGE = 40; // 1.0.9: 31~35 태엽 성채(연구소 60레벨에 맞춤, 제작자 12/7) · 1.1.3: 36~40 봉인의 심연(1부 끝)
/** 21단계부터의 지역(진행도는 1~20과 따로 셈) */
export const REGIONS = [
  { name: '천공 균열 지대', from: 21, to: 30 },
  { name: '태엽 성채', from: 31, to: 35 },
  { name: '봉인의 심연', from: 36, to: 40 },
] as const;
export const regionOf = (stageId: number) => REGIONS.find((r) => stageId >= r.from && stageId <= r.to) ?? REGIONS[0];
export const maxStage = (_d: Difficulty): number => MAX_STAGE;

export type RewardBundle = { gold?: number; rubies?: number; fragments?: { dragonId: DragonId; count: number } };
/**
 * 단계 상자(제작자 요청 2026-11-23): 난이도별 1~20단계를 각각 처음 깰 때마다 상자 1개(예전 25·50·100% 상자 3개를 대신함).
 * 상자 하나는 작게 — 20개 합계가 예전 3개 상자 합계와 같도록(골드만 조금 더): 쉬움 루비 300·레드 조각 20·골드 1,000.
 * 5단계마다(5·10·15·20) 레드 조각이 더 들어 있다. 수치는 임시(제작자 확인 전).
 */
/**
 * 진행도 상자 칸별 값(1.0.6 제작자 확정 2026-12-02: 골드 5G·10G 수준이라 너무 적음 → 늘림, 25·50% 칸 루비도 늘림, 100% 칸 루비는 그대로).
 * gold = 25·50·100% 칸, rubies = 25·50% 칸(100% 칸은 DIFFICULTY_REWARD.clearRubies). 골드 배율 1 : 1.8 : 3.0(전투 골드 배율과 같음, 1.0.9 +20%).
 * 이미 받은 칸은 소급하지 않음(받은 기록 chests는 그대로 — 새로 여는 칸부터 이 값).
 */
export const STAGE_CHEST: Record<Difficulty, { gold: [number, number, number]; rubies: [number, number] }> = {
  easy: { gold: [200, 300, 500], rubies: [20, 30] }, // 1.0.5: 15·15·20G, 5·5루비
  hard: { gold: [360, 540, 900], rubies: [30, 45] }, // 1.0.9 ×1.2(300·450·750) · 1.0.5: 30·30·40G, 10·10루비
  extreme: { gold: [600, 900, 1500], rubies: [60, 90] }, // 1.0.9 ×1.2(500·750·1250) · 1.0.5: 120·120·160G, 33·33루비
};
/** 한 단계 세 칸 합계(골드·25·50% 칸 루비)와 5단계마다 100% 칸 레드 조각 */
export const STAGE_BOX: Record<Difficulty, { gold: number; rubies: number; fragments: number }> = {
  easy: { gold: 1000, rubies: 50, fragments: 5 },
  hard: { gold: 1800, rubies: 75, fragments: 10 }, // 1.0.9 ×1.2
  extreme: { gold: 3000, rubies: 150, fragments: 40 }, // 1.0.9 골드 ×1.2 · 조각 2026-11-27 늘림
};
export const STAGE_BOX_FRAGMENT_EVERY = 5;
/** 100% 칸(단계 클리어) 루비는 난이도와 상관없이 100개(제작자 결정 2026-11-24: 초반 루비가 너무 적다는 테스터 피드백 → 쉬움 20 + 어려움 20 = 4,000개). 25·50% 칸은 그대로 */
export const STAGE_CLEAR_RUBIES = 100; // 쉬움 값. 난이도별은 DIFFICULTY_REWARD.clearRubies(11/25)
export function stageBoxReward(d: Difficulty, stage: number, tier: 1 | 2 | 3 = 3): RewardBundle {
  const b = STAGE_BOX[d];
  const c = STAGE_CHEST[d];
  return {
    gold: c.gold[tier - 1],
    rubies: tier === 3 ? DIFFICULTY_REWARD[d].clearRubies : c.rubies[tier - 1],
    ...(tier === 3 && stage % STAGE_BOX_FRAGMENT_EVERY === 0 ? { fragments: { dragonId: 'red' as DragonId, count: b.fragments } } : {}),
  };
}

// ───────── 루비 상자 (원문 6장 + 제작자 임시) ─────────
// v1.2 시스템 개편(2026-11-21): 골드 상자 → 룬 상자(골드는 루비로 직접 구매 — GOLD_OFFERS)
export type BoxId = 'dragon' | 'equipment' | 'rune';
export interface BoxDef {
  name: string;
  desc: string;
  price1: number;
  price10: number; // 10회 묶음 가격(할인율은 화면이 계산해 표시)
  color: number;
}
export const BOXES: Record<BoxId, BoxDef> = {
  // 종합 개선 기획서 v1.1(2026-11-21): 150/1,350 → 250/2,200(10회 12% 할인). 제작자 확정 — 이벤트 루비가 많아 초반 영향은 괜찮음
  dragon: { name: '드래곤·스킬 상자', desc: '정수, 조각, 스킬 카드', price1: 250, price10: 2200, color: 0x6a3fb5 },
  equipment: { name: '장비 상자', desc: '발톱 장식, 비늘 갑주, 목걸이, 반지', price1: 200, price10: 1800, color: 0x2e7d6a }, // 12/21 확정: 100/900 → 200/1,800(룬 상자는 그대로)
  rune: { name: '룬 상자', desc: '룬 조각 15종', price1: 100, price10: 900, color: 0x3b5bd6 }, // v1.2 제안가
};

/** 드래곤·스킬 상자 1차 추첨(원문): 카드 40 · 조각 25 · 정수 15 · 특수 스킬 조각 20 */
export const DRAGON_BOX = {
  // v1.2: 룬(옛 특수 스킬) 조각은 룬 상자로 분리 → 그 20%를 카드 +10 · 조각 +10으로(보장 규칙은 그대로, 정수는 11/25에 11%로)
  kind: { card: 52, fragment: 37, essence: 11 }, // 정수 15 → 11%(제작자 2026-11-25: 10회에 정수 2~3개는 많음, 10회째 희귀 이상 정수 보장은 그대로). 예전 50/35/15
  // 테스터 피드백(2026-11-25: 오로라가 너무 빨리 나옴) → 영웅·전설을 낮춤. 예전 원문 70/22/7/1, 10회 보장 22:7:1, 전설 보장 90회. 수치는 임시
  essenceRarity: { common: 76, rare: 20, epic: 3.5, legendary: 0.5 } as Record<Rarity, number>,
  rareGuarantee: 10, // 매 10회째 희귀 이상 정수(원문)
  legendaryGuarantee: 150, // 150회째 전설 정수(10회 보장보다 우선) — 예전 90
  guaranteeWeights: { rare: 85, epic: 13, legendary: 2 }, // 10회 보장의 희귀:영웅:전설 — 예전 22:7:1
  // 카드·조각을 줄 드래곤: 희귀도를 정수와 같은 70/22/7/1로 뽑고 그 안에서 균등(AI 1차안).
  // 카드는 레드(일반 취급) 포함, 조각·정수는 레드 제외(원문: 레드는 소환 제외, 조각은 진행도·이벤트·미션).
  cardCount: { common: 3, rare: 2, epic: 2, legendary: 1 } as Record<Rarity, number>, // AI 1차안
  /** 조각 결과 수량(1.0.6 제작자 확정 2026-12-02 "2~5개가 뜨면 너무 적다, 5~15로"): 등급 상관없이 5·10·15개 = 25·50·25%(평균 10). 1.0.5: 등급별 10/6/4/2 */
  fragmentBundles: [[5, 25], [10, 50], [15, 25]] as [number, number][],
  specialFragments: 5, // 특수 스킬 조각 5개(15종 균등) — AI 1차안
};

// 신화 0.1% 추가(제작자 확정 2026-12-21): 전설 1%는 그대로, 일반 70 → 69.9. 신화는 저장 때 rarity 'legendary' + uid 'm'(equipment.ts)
export const EQUIPMENT_BOX = { rarity: { common: 69.9, rare: 22, epic: 7, legendary: 1 } as Record<Rarity, number>, mythic: 0.1 };
/**
 * 골드 직접 구매(v1.2: 골드 상자 대신). 예전 골드 상자 기대값(50루비 → 평균 830G, 1루비 ≈ 16.6G)에 맞춘 AI 1차안,
 * 큰 묶음일수록 조금 더(10%·20%).
 */
export const GOLD_OFFERS: { id: string; rubies: number; gold: number }[] = [
  { id: 'gold-s', rubies: 50, gold: 800 },
  { id: 'gold-m', rubies: 450, gold: 8_000 },
  { id: 'gold-l', rubies: 1_000, gold: 20_000 },
];

// ───────── 업적(일회성) — 기존 소환권 보상을 루비로 (AI 1차안: 소환권 1장 = 150루비) ─────────
// 이미 받은 업적·소환권은 그대로 둔다(기존권은 무료 개봉권으로 보존).
export const ACHIEVEMENTS = [
  { id: 'first-run', text: '첫 출격: 30초 이상 전투', rubies: 150 },
  { id: 'first-elite', text: '엘리트 첫 처치', rubies: 300 },
  { id: 'kills-1000', text: '마수 누적 1,000마리 처치', rubies: 300 },
  { id: 'kills-10000', text: '마수 누적 10,000마리 처치', rubies: 750 },
  { id: 'collector-3', text: '드래곤 3종 보유', rubies: 300 },
  // 1.0.7 천공 균열 지대(기획서 v0.3 4-5 "21~30 업적은 새로"): 쉬움 21~30단계를 모두 클리어. 루비는 AI 1차안
  { id: 'rift-easy', text: '쉬움 21~30단계 천공 균열 지대 정복', rubies: 500 },
  // 1.0.9 태엽 성채(31-35 기획서 4절): 쉬움 31~35 모두 클리어
  { id: 'clock-easy', text: '쉬움 31~35단계 태엽 성채 정복', rubies: 300 },
  // 1.1.3 봉인의 심연(기획서 1-7): 쉬움 36~40 모두 클리어 300 · 1부 완결(쉬움 40 클리어) 500
  { id: 'abyss-easy', text: '쉬움 36~40단계 봉인의 심연 정복', rubies: 300 },
  { id: 'part1-clear', text: '쉬움 40단계 클리어 1부 완결', rubies: 500 },
];

// ───────── 주기 보상 (원문 5장 예시 + AI 1차안 수량, 초기화는 제작자 임시: KST 자정·월요일·매월 1일) ─────────
export type Period = 'daily' | 'weekly' | 'monthly' | 'event';
export type MissionMetric = 'clears' | 'normalKills' | 'eliteKills' | 'dailyDays' | 'sorties' | 'growth' | 'dungeons';
export type MissionReward = { gold?: number; rubies?: number; pickCards?: number; randomFragments?: number; stamina?: number };

/**
 * 랜덤 조각 보상의 등급 확률(제작자 요청 2026-11-22: 아무 드래곤이나 고르게 하면 전설만 고르게 되므로 랜덤 지급).
 * 등급을 먼저 뽑고 그 등급 안에서 출시된 드래곤 중 균등(레드는 일반에 포함). 수치는 AI 1차안.
 */
export const RANDOM_FRAGMENT_RARITY: Record<Rarity, number> = { common: 60, rare: 28, epic: 10, legendary: 2 };
/**
 * 카드 보상(미션·활동 상자·출석의 "드래곤 카드 N장")은 고르지 않고 무작위(제작자 2026-11-25: 고르게 하면 높은 등급만 고르게 됨).
 * 내가 가진 드래곤 중에서, 등급을 이 비중으로 먼저 뽑고(가진 등급만으로 다시 나눔) 그 등급 안에서 균등. 레드는 일반.
 * 높은 등급일수록 크게 낮춤 — 수치는 임시(AI 1차안).
 */
export const RANDOM_CARD_RARITY: Record<Rarity, number> = { common: 85, rare: 12, epic: 2.5, legendary: 0.5 };
export interface MissionDef {
  id: string;
  period: Period;
  text: string;
  metric: MissionMetric;
  goal: number;
  reward: MissionReward;
  /** 이벤트 미션 기간(KST 날짜 'YYYY-MM-DD', 끝 날짜 포함) */
  from?: string;
  to?: string;
}
export const MISSIONS: MissionDef[] = [
  // 2026-11-21 상시 활동 점수(src/data/activity.ts): 일일 미션 5개, 하나 받을 때마다 활동 점수 20(하루 100)
  { id: 'd-sortie', period: 'daily', text: '30초 넘게 전투 1번 하기', metric: 'sorties', goal: 1, reward: {} },
  { id: 'd-clear', period: 'daily', text: '스테이지 1회 클리어', metric: 'clears', goal: 1, reward: { pickCards: 1 } },
  // 2026-11-20: 몬스터 수 −30%·판 길이 단축(1단계 클리어 판 처치 약 340~530마리) → 일일 처치 목표 1,000 → 300(약 한 판)
  { id: 'd-kills', period: 'daily', text: '몬스터 300마리 처치', metric: 'normalKills', goal: 300, reward: { gold: 300 } },
  { id: 'd-elite', period: 'daily', text: '엘리트 3마리 처치', metric: 'eliteKills', goal: 3, reward: {} },
  { id: 'd-growth', period: 'daily', text: '연구소, 드래곤, 룬, 장비 중 아무거나 1번 강화', metric: 'growth', goal: 1, reward: {} },
  { id: 'w-clear', period: 'weekly', text: '스테이지 10회 클리어', metric: 'clears', goal: 10, reward: { pickCards: 5 } },
  { id: 'w-elite', period: 'weekly', text: '엘리트 15마리 처치', metric: 'eliteKills', goal: 15, reward: { randomFragments: 10 } },
  // 1.0.9 던전(기획서 v0.3 8절, 임시): 종류 상관없이 입장(연습 판 제외) — 수치는 src/data/dungeons.ts DUNGEON_MISSION
  { id: 'w-dungeon', period: 'weekly', text: '던전 10회 입장', metric: 'dungeons', goal: 10, reward: { rubies: 100, stamina: 10 } },
  { id: 'm-daily', period: 'monthly', text: '일일 미션 20일 완료', metric: 'dailyDays', goal: 20, reward: { rubies: 300, pickCards: 5 } },
  // 이벤트: 기간 목표 → 정수·조각·루비. 지금 진행 중인 이벤트 없음(기간을 넣으면 화면에 나온다).
];
/** 일일 미션 "완료한 날" = 그날 일일 미션 보상을 모두 받은 날 */
export const DAILY_IDS = MISSIONS.filter((m) => m.period === 'daily').map((m) => m.id);
export const KST_OFFSET_MS = 9 * 3600_000;

// ───────── 인앱결제: 루비 묶음(첫 출시에 넣기 — 제작자 결정 2026-11-20) ─────────
// ⚠ 기획자 수정안(2026-11-20, 미확정 — 경제 밸런스 시뮬레이션·Apple 실제 판매가 확인 후 확정, docs/MONETIZATION_PLAN.md 4절).
// 실제 가격은 App Store Connect 상품 가격(스토어가 알려 줌), 여기는 상품 ID와 지급 루비만.
// productId는 App Store Connect·RevenueCat에 같은 이름으로 등록 — 한 번 만들면 바꿀 수 없으니 등록 전에 확정.
// krw = 화면에 먼저 보여 줄 예정 가격(스토어가 실제 가격을 알려 주면 그 문자열로 바뀜)
export const RUBY_PRODUCTS: { productId: string; rubies: number; bonus: number; krw: number }[] = [
  { productId: 'ruby_100', rubies: 100, bonus: 0, krw: 1_200 },
  { productId: 'ruby_550', rubies: 500, bonus: 50, krw: 5_900 },
  { productId: 'ruby_1350', rubies: 1000, bonus: 350, krw: 11_000 }, // = 10회 소환 1,350루비
  { productId: 'ruby_2800', rubies: 2000, bonus: 800, krw: 22_000 },
  { productId: 'ruby_7500', rubies: 5000, bonus: 2500, krw: 55_000 },
];

/**
 * 기간 한정 패키지(제작자 요청 2026-11-22: 상점에 패키지 칸 — 보석 대신 루비, 열쇠 대신 장비·룬 개봉권).
 * 구성·가격 확정(아래 PACKAGES 주석). 결제가 연결되면 검증된 거래만 grantVerifiedPackage로 지급, 계정당 limit회.
 * 가치 기준: 장비·룬 상자 1회 = 루비 100, 드래곤 상자 1회 = 루비 250, 골드 20,000 = 루비 1,000.
 */
export interface PackageDef {
  productId: string;
  name: string;
  krw: number;
  limit: number; // 기간(period)마다 구매 횟수 — 한정 패키지는 계정당
  period?: 'daily' | 'weekly' | 'monthly' | 'once'; // 없으면 'once'(계정당)
  rubies?: number;
  gold?: number;
  dragonTickets?: number; // 드래곤·스킬 상자 무료 개봉권
  equipTickets?: number; // 장비 상자 무료 개봉권
  runeTickets?: number; // 룬 상자 무료 개봉권
}
// 구성 확정(제작자 2026-11-23: "패키지 구성 확정 좋아")
export const PACKAGES: PackageDef[] = [
  { productId: 'pkg_growth_1', name: '성장 지원 패키지', krw: 5_900, limit: 1, rubies: 500, gold: 20_000, dragonTickets: 3 },
  { productId: 'pkg_gear_1', name: '장비 강화 패키지', krw: 11_000, limit: 1, rubies: 300, equipTickets: 15 },
  { productId: 'pkg_rune_1', name: '룬 성장 패키지', krw: 11_000, limit: 1, rubies: 300, runeTickets: 15 },
];

/**
 * 신규 지휘관 특가(제작자 확정 2026-12-20, 관리자팀): 전 국가·한국 포함, 기존 이용자도 계정당 1번.
 * 상점 맨 앞 카드("계정당 1회"), 사면 사라진다. 토스는 sku 등록 전까지 숨김(TOSS_SKU_OPTIONAL).
 * 토스 판매가는 1,100(토스는 공급가 × 1.1이라 1,200을 만들 수 없음 — ruby_100과 같은 규칙, TOSS_KRW).
 */
export const STARTER_PACK: PackageDef = { productId: 'starter_commander_1', name: '신규 지휘관 특가', krw: 1_200, limit: 1, period: 'once', rubies: 300, gold: 20_000, dragonTickets: 1 };
/** 해외 출시 기념(2026-12-20): 한국어가 아닌 언어에서 기존 성장 지원 패키지를 상점 앞쪽에 "출시 기념" 배너로 보인다(새 상품 아님) */
export const LAUNCH_FEATURED_PACK = 'pkg_growth_1';

/**
 * 일일·주간·월간 특혜(제작자 요청 2026-11-23: 참고 시안처럼 상점에 일일/주간/월간 특혜 탭).
 * 기간마다 limit회(KST 자정·월요일·1일 초기화). 가치 기준은 PACKAGES와 같음. 무료 일일 선물은 결제 없이 하루 1번.
 * 구성·가격 확정(제작자 2026-11-23: "이대로 확정").
 */
export const DEALS: PackageDef[] = [
  { productId: 'deal_daily_ruby', name: '일일 루비 꾸러미', krw: 1_200, limit: 1, period: 'daily', rubies: 150, gold: 10_000 },
  { productId: 'deal_daily_summon', name: '일일 소환 꾸러미', krw: 3_300, limit: 1, period: 'daily', rubies: 100, dragonTickets: 2 },
  { productId: 'deal_weekly_growth', name: '주간 성장 꾸러미', krw: 5_900, limit: 1, period: 'weekly', rubies: 600, gold: 30_000, equipTickets: 5 },
  { productId: 'deal_weekly_summon', name: '주간 소환 꾸러미', krw: 11_000, limit: 1, period: 'weekly', rubies: 500, dragonTickets: 5, runeTickets: 5 },
  { productId: 'deal_monthly_res', name: '월간 자원 상자', krw: 22_000, limit: 1, period: 'monthly', rubies: 2_500, gold: 100_000, equipTickets: 10, runeTickets: 10 },
  { productId: 'deal_monthly_summon', name: '월간 소환 상자', krw: 33_000, limit: 1, period: 'monthly', rubies: 1_500, dragonTickets: 15 },
];
/** 무료 일일 선물(결제 없음, 하루 1번) — 확정(2026-11-23) */
export const FREE_DAILY_GIFT = { gold: 1_000, rubies: 10 };
