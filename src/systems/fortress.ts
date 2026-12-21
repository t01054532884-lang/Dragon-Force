/**
 * 챕터 2 요새 강화 저장 · 구매(규칙은 data/fortress.ts). 화면(2팀)은 여기 함수만 부름.
 * - 저장 자리: PlayerProgress.ch2.fort (예전 저장에는 없음 → 모두 0단계)
 * - 골드만 씀(루비 없음). 클라우드는 다른 쪽과 합치지 않고 고른 쪽 그대로(골드를 쓴 쪽과 단계가 같이 가야 해서 — 장비 강화와 같음)
 */
import { FORT_IDS, fortCost, fortEffects, fortItem, fortLv, type FortEffects, type FortId, type FortLevels } from '../data/fortress';
import { Progress, type PlayerProgress } from './Progress';

export type FortUpgradeResult = { ok: true; progress: PlayerProgress; cost: number; level: number } | { ok: false; reason: 'max' | 'gold' | 'locked'; cost: number };

/** 저장의 요새 단계(없으면 빈 값) */
export const fortLevels = (p: PlayerProgress): FortLevels => p.ch2?.fort ?? {};
/** 한 항목 지금 단계 */
export const fortLevel = (p: PlayerProgress, id: FortId): number => fortLv(fortLevels(p), id);
/** 다음 단계 비용(최대면 0) */
export const fortNextCost = (p: PlayerProgress, id: FortId): number => fortCost(id, fortLevel(p, id) + 1);
/** 전투 효과(챕터 2 디펜스가 판 시작 때 읽음) */
export const fortEffectsOf = (p: PlayerProgress): FortEffects => fortEffects(fortLevels(p));

/** 한 단계 올리기(새 객체). 요새 화면을 언제 열지는 화면 쪽에서 판단 */
export function upgradeFort(p: PlayerProgress, id: FortId): FortUpgradeResult {
  if (!FORT_IDS.includes(id)) return { ok: false, reason: 'locked', cost: 0 };
  const lv = fortLevel(p, id);
  if (lv >= fortItem(id).max) return { ok: false, reason: 'max', cost: 0 };
  const cost = fortCost(id, lv + 1);
  if (p.gold < cost) return { ok: false, reason: 'gold', cost };
  const fort: FortLevels = { ...fortLevels(p), [id]: lv + 1 };
  return { ok: true, cost, level: lv + 1, progress: { ...p, gold: p.gold - cost, ch2: { ...p.ch2, fort } } };
}

/** 저장까지 한 번에(화면용). 실패면 저장 안 함 */
export function buyFort(id: FortId): FortUpgradeResult {
  const r = upgradeFort(Progress.load(), id);
  if (r.ok) Progress.save(r.progress);
  return r;
}
