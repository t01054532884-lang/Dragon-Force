import type { Difficulty } from './economy';

/**
 * 토스 게임센터 리더보드 점수(관리자팀 승인 2026-12-03, docs/TOSS_GROWTH.md).
 * 점수 = (난이도 순번 × 30 + 클리어 단계) × 1000 + 남은 시간(초, 0~999)
 * - 1.0.7: 쉬움이 30단계까지라 난이도 칸을 20 → 30(쉬움 21~30이 어려움 1~10과 겹치지 않게)
 * - 1.0.9: 35단계까지라 칸을 30 → 40(36~40까지 여유). 예전 점수(×30)는 토스에 남아 있고, 다시 깨면 더 높은 새 점수로 제출됨
 * - 쉬움 0 · 어려움 1 · 매우 어려움 2 → 더 어려운 난이도·더 높은 단계가 먼저, 같은 단계면 빨리 깬 사람이 위
 * - 토스가 최고점을 남기는지 마지막 점수를 남기는지 문서에 없어 → 계정 최고점보다 높을 때만 제출(저장 claimed 'lb:<점수>')
 */
export const STAGE_SLOT = 40;
export const DIFF_INDEX: Record<Difficulty, number> = { easy: 0, hard: 1, extreme: 2 };

export function leaderboardScore(d: Difficulty, stageId: number, remainingMs: number): number {
  const sec = Math.max(0, Math.min(999, Math.floor(remainingMs / 1000)));
  return (DIFF_INDEX[d] * STAGE_SLOT + stageId) * 1000 + sec;
}

/**
 * 챕터 2 점수(제작자 2026-12-23 "챕터 2 기록도 랭킹에", 관리자팀 규칙 — 같은 순위표에 넣음, 챕터 1 식은 그대로).
 * 점수 = (칸 × 40 + 단계 1~20) × 1000 + 성벽 남은 비율(천분율 0~999). 칸: 쉬움 3 · 어려움 4
 * → 2-1 쉬움 121,xxx ~ 2-20 어려움 180,xxx. 챕터 1 최고(매우 어려움 35단계 115,999)보다 항상 위.
 * 어려움 > 쉬움, 높은 단계가 위, 같은 단계면 성벽이 많이 남은 쪽이 위. 만점 성벽은 999로 자르고 음수는 0.
 */
export const CH2_DIFF_SLOT: Record<'easy' | 'hard', number> = { easy: 3, hard: 4 };
export const CH2_STAGES = 20;
export function ch2LeaderboardScore(diff: 'easy' | 'hard', stage: number, wallLeft: number, wallMax: number): number {
  // 내부 장면 단계(21~40)로 들어와도 1~20으로
  const n = stage > CH2_STAGES ? stage - CH2_STAGES : stage;
  if (!Number.isInteger(n) || n < 1 || n > CH2_STAGES) return 0;
  const permille = wallMax > 0 ? Math.max(0, Math.min(999, Math.floor((wallLeft / wallMax) * 1000))) : 0;
  return (CH2_DIFF_SLOT[diff] * STAGE_SLOT + n) * 1000 + permille;
}

const LB = 'lb:';
/** iOS 게임센터(1.1.0)는 따로 'gc:' — 토스·iOS 계정이 달라 최고점 기록을 섞지 않는다 */
export const GC_PREFIX = 'gc:';
/** App Store Connect 게임센터 리더보드 ID(관리자팀이 ASC에서 '최고 점수·높은 점수가 위' 유형으로 만듦) */
export const GC_LEADERBOARD_ID = 'dragonforce_best_clear';
/** 저장된 최고점(없으면 0) */
export function bestScoreOf(claimed: readonly string[], prefix = LB): number {
  let best = 0;
  for (const c of claimed) if (c.startsWith(prefix)) best = Math.max(best, Number(c.slice(prefix.length)) || 0);
  return best;
}
/** 최고점 기록을 하나로 바꿔 넣음 */
export const withBestScore = (claimed: readonly string[], score: number, prefix = LB): string[] => [...claimed.filter((c) => !c.startsWith(prefix)), `${prefix}${score}`];

/** 리뷰 요청(쉬움 3단계 첫 클리어 결과 화면, 계정당 1번) */
export const REVIEW_KEY = 'toss-review-asked';
export const REVIEW_AT = { difficulty: 'easy' as Difficulty, stageId: 3 };
