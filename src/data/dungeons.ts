// 던전 3종(1.0.9, 기획팀 던전3종 기획서 v0.3 — 제작자 확정 2026-12-06). 수치는 모두 임시(측정 뒤 조정) — 던전 수치는 이 파일 한 곳.
import type { Difficulty, Rarity } from './economy';

export type DungeonId = 'level' | 'equip' | 'rune';
export const DUNGEON_IDS: DungeonId[] = ['level', 'equip', 'rune'];
export type DungeonGrade = 'S' | 'A' | 'B' | 'C' | 'F';
export const GRADE_ORDER: DungeonGrade[] = ['F', 'C', 'B', 'A', 'S'];
export const gradeRank = (g: DungeonGrade | null | undefined) => (g ? GRADE_ORDER.indexOf(g) : -1);

export interface DungeonDef {
  id: DungeonId;
  name: string;
  game: string; // 미니게임 이름
  /** 해금: 그 난이도의 그 단계를 깨면 */
  unlock: { difficulty: Difficulty; stage: number };
  /** 입장 행동력(실패·포기 환불 없음) */
  stamina: number;
  /** 횟수: 하루(KST 자정) 또는 한 주(KST 월요일 0시) */
  limit: number;
  period: 'daily' | 'weekly';
  /** 해금 팝업 한 줄 설명 */
  blurb: string;
  reward: string;
}

export const DUNGEONS: Record<DungeonId, DungeonDef> = {
  level: { id: 'level', name: '레벨업 던전', game: '용의 하늘길', unlock: { difficulty: 'easy', stage: 20 }, stamina: 5, limit: 3, period: 'daily', blurb: '하루 3번, 출격 드래곤 카드를 받아요', reward: '카드 획득' },
  equip: { id: 'equip', name: '장비 던전', game: '대장간 담금질', unlock: { difficulty: 'hard', stage: 20 }, stamina: 5, limit: 3, period: 'daily', blurb: '하루 3번, 고른 부위의 장비를 받아요', reward: '장비 획득' },
  rune: { id: 'rune', name: '룬 던전', game: '룬 찾기', unlock: { difficulty: 'extreme', stage: 10 }, stamina: 5, limit: 1, period: 'weekly', blurb: '한 주에 한 번, 룬 조각을 받아요', reward: '룬 조각 획득' },
};

// ── 3-1 레벨업 던전 「용의 하늘길」 ──
export const SKY = {
  durationMs: 40_000,
  lanes: 3,
  hearts: 3,
  /** 구슬 수 → 등급(하트 0이면 한 단계 아래, C에서 내려가면 실패) */
  grade: { S: 30, A: 22, B: 15, C: 1 },
  /** 4-1 등급별 출격 드래곤 카드(실패 1장 = 위로 보상). Lv.40이면 장당 maxLevelGold */
  cards: { S: 5, A: 4, B: 3, C: 2, F: 1 } as Record<DungeonGrade, number>,
  maxLevelGold: 100,
};

// ── 3-2 장비 던전 「대장간 담금질」 ──
export interface ForgeTier {
  /** 바늘 한 번 왕복 시간(첫 번째 → 다섯째 두드림, 그 사이는 고르게) ms */
  sweepMs: [number, number];
  /** 판정 폭: 게이지 길이 대비 비율 */
  green: number;
  yellow: number; // 초록 양쪽 각각
  /** 초록 위치가 두드릴 때마다 바뀜 */
  moving: boolean;
  /** 바늘 속도가 고르지 않음(가운데에서 빨라짐) */
  uneven: boolean;
  /** 둘째·넷째 두드림은 반대쪽 끝에서 출발 */
  reverse: boolean;
}
export const FORGE = {
  strikes: 5,
  /** 점수: 초록 2 · 노랑 1 · 빨강 0 → 10점 만점 */
  grade: { S: 9, A: 7, B: 5, C: 2 },
  tiers: [
    { sweepMs: [1600, 1200], green: 0.18, yellow: 0.12, moving: false, uneven: false, reverse: false },
    { sweepMs: [1400, 1050], green: 0.15, yellow: 0.11, moving: false, uneven: false, reverse: false },
    { sweepMs: [1200, 900], green: 0.12, yellow: 0.1, moving: true, uneven: false, reverse: false },
    { sweepMs: [1050, 800], green: 0.1, yellow: 0.09, moving: true, uneven: true, reverse: false },
    { sweepMs: [900, 700], green: 0.08, yellow: 0.08, moving: true, uneven: true, reverse: true },
  ] as ForgeTier[],
  maxTier: 5,
  /** 4-2 단계별 장비 등급 확률(%) — S·A·B 등급일 때. 5단계 = 장비 상자와 같음 */
  rarity: [
    { common: 78, rare: 20, epic: 1.8, legendary: 0.2 },
    { common: 76, rare: 21, epic: 2.6, legendary: 0.4 },
    { common: 74, rare: 21.5, epic: 3.9, legendary: 0.6 },
    { common: 72, rare: 22, epic: 5.2, legendary: 0.8 },
    { common: 70, rare: 22, epic: 7, legendary: 1 },
  ] as Record<Rarity, number>[],
};

// ── 3-3 룬 던전 「룬 찾기」 ──
export const RUNE_HUNT = {
  cups: 3,
  /** 라운드별 섞는 횟수 · 한 번 섞는 시간(ms) */
  rounds: [
    { swaps: 3, swapMs: 500 },
    { swaps: 5, swapMs: 400 },
    { swaps: 7, swapMs: 330 },
    { swaps: 9, swapMs: 280 },
    { swaps: 12, swapMs: 220 },
  ],
  /** 맞힐 때마다 그 룬 조각 +3(1~5번 → 3·6·9·12·15) */
  perHit: 3,
  /** 15종 모두 Lv.10이면 조각 1개 = 골드 */
  maxedGold: 20,
};

// ── 8절 미션·업적 ──
export const DUNGEON_MISSION = { id: 'w-dungeon', text: '던전 10회 입장', goal: 10, reward: { rubies: 100, stamina: 10 } };
export const DUNGEON_ACHIEVEMENTS = [
  { id: 'dg-sky-s', text: '용의 하늘길 S 등급', rubies: 200 },
  { id: 'dg-forge5-s', text: '대장간 담금질 5단계 S 등급', rubies: 300 },
  { id: 'dg-rune-5', text: '룬 찾기 5번 모두 맞히기', rubies: 300 },
];

/** 등급 판정(점수 ≥ 기준) */
export function gradeOf(score: number, t: { S: number; A: number; B: number; C: number }): DungeonGrade {
  if (score >= t.S) return 'S';
  if (score >= t.A) return 'A';
  if (score >= t.B) return 'B';
  if (score >= t.C) return 'C';
  return 'F';
}
/** 하늘길 등급: 구슬 수 + 하트를 다 잃었으면 한 단계 아래 */
export function skyGrade(orbs: number, heartsLeft: number): DungeonGrade {
  const g = gradeOf(orbs, SKY.grade);
  if (heartsLeft > 0 || g === 'F') return g;
  return GRADE_ORDER[GRADE_ORDER.indexOf(g) - 1];
}
export const forgeGrade = (score: number) => gradeOf(score, FORGE.grade);
