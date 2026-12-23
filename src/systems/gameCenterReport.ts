import { DRAGON_ORDER } from '../data/dragons';
import { achievementProgress, type PlayerProgress } from './Progress';
import { accountLevel } from './AccountLevel';
import { loadout } from './Loadout';
import { shownValue } from '../data/shown';

/**
 * iOS 게임센터로 보내는 숫자(1.1.0 제작자 12/10 "게임센터 넣어서 데이터 분석 가능한 것들은 같이"):
 * 리더보드 4개 + 업적 12개. App Store Connect(게임센터)에서 참여 수·달성률을 볼 수 있게.
 * ID·이름·설명 표는 docs/GAME_CENTER.md — ASC 등록은 관리자팀. ID를 바꾸면 ASC도 같이 바꿔야 함.
 */
export const GC_LEADERBOARDS = {
  best: 'dragonforce_best_clear', // 종합 점수(토스와 같은 식, 클리어 때 제출 — gameCenter.ts)
  clears: 'dragonforce_total_clears', // 깬 단계 수 합(쉬움+어려움+매우 어려움)
  power: 'dragonforce_best_power', // 가진 드래곤 중 가장 높은 전투력
  level: 'dragonforce_account_level', // 계정 레벨
} as const;

export interface GcAchievementDef {
  id: string;
  /** 게임 업적 id(있으면 그 진행률), 없으면 progress 함수 */
  game?: string;
  progress?: (p: PlayerProgress) => number; // 0~100
}
const pct = (cur: number, goal: number) => Math.max(0, Math.min(100, Math.floor((cur / goal) * 100)));
export const GC_ACHIEVEMENTS: GcAchievementDef[] = [
  // 게임 업적(economy.ts ACHIEVEMENTS) 그대로
  { id: 'df_first_run', game: 'first-run' },
  { id: 'df_first_elite', game: 'first-elite' },
  { id: 'df_kills_1000', game: 'kills-1000' },
  { id: 'df_kills_10000', game: 'kills-10000' },
  // 보상 없는 스토어 업적이라 예전 조건(드래곤 3종 보유) 그대로 — 게임 안 업적 collector-3은 12/24부터 쉬움 5단계 클리어
  { id: 'df_collector_3', progress: (p) => pct(DRAGON_ORDER.filter((id) => p.dragons[id]?.unlocked).length, 3) },
  { id: 'df_rift_easy', game: 'rift-easy' },
  { id: 'df_clock_easy', game: 'clock-easy' },
  // 1.1.3 봉인의 심연(ASC에 먼저 등록해야 함 — docs/GAME_CENTER.md)
  { id: 'df_abyss_easy', game: 'abyss-easy' },
  { id: 'df_part1_clear', game: 'part1-clear' },
  // 던전 업적(dungeons.ts DUNGEON_ACHIEVEMENTS)
  { id: 'df_dungeon_sky_s', progress: (p) => (p.dungeon?.best.level === 'S' ? 100 : 0) },
  { id: 'df_dungeon_forge5_s', progress: (p) => (p.dungeon?.best.equip['5'] === 'S' ? 100 : 0) },
  { id: 'df_dungeon_rune_5', progress: (p) => pct(p.dungeon?.best.rune ?? 0, 5) },
  // 분석용(게임 안 업적 없음): 난이도 해금 — 어디서 막히는지
  { id: 'df_unlock_hard', progress: (p) => (p.difficulty.hard.unlocked.length ? 100 : 0) },
  { id: 'df_unlock_extreme', progress: (p) => (p.difficulty.extreme.unlocked.length ? 100 : 0) },
];

/** 지금 저장 기준으로 보낼 값(클리어 점수 리더보드는 클리어 때 따로) */
export function gcReport(p: PlayerProgress): { leaderboards: { id: string; score: number }[]; achievements: { id: string; percent: number }[] } {
  const prog = new Map(achievementProgress(p).map((a) => [a.id, a]));
  const achievements = GC_ACHIEVEMENTS.map((a) => {
    const g = a.game ? prog.get(a.game) : undefined;
    const percent = g ? (g.done ? 100 : pct(g.cur, g.goal)) : a.progress ? a.progress(p) : 0;
    return { id: a.id, percent };
  });
  const clears = p.difficulty.easy.cleared.length + p.difficulty.hard.cleared.length + p.difficulty.extreme.cleared.length;
  let power = 0;
  // 1.1.3 표기 ×10(관리자팀 2026-12-18): 게임 안 전투력(12,170)과 같은 값으로 보냄. 최고 점수 방식이라 예전 값(1,217)은 새 값이 덮어씀. 깬 단계·계정 레벨은 그대로
  for (const id of DRAGON_ORDER) if (p.dragons[id]?.unlocked) power = Math.max(power, shownValue(loadout(p, id).cp));
  return {
    leaderboards: [
      { id: GC_LEADERBOARDS.clears, score: clears },
      { id: GC_LEADERBOARDS.power, score: power },
      { id: GC_LEADERBOARDS.level, score: accountLevel(p).level },
    ],
    achievements,
  };
}
