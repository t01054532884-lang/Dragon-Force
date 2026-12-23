/**
 * 레벨업 스킬 선택 "광고 보고 새로고침"(제작자 결정 2026-12-21, 챕터 1·2 공통 모듈).
 * - 선택 화면마다 REROLL_RULES.perScreen번. 판당 상한은 perRun(0 = 없음)
 * - 보상형 광고 흐름은 Ads.ts 그대로: 끝까지 본 경우('rewarded')에만 새로고침, 취소·실패면 그대로
 * - 영구 광고 생략권(AdSkip)이 있으면 광고 없이 바로(부활과 같은 규칙)
 * - 버튼은 광고 자리가 있는 빌드에서만(토스·iOS·안드로이드). 배포 웹은 광고가 없어 숨김
 * - 새로 뽑을 때 방금 나온 카드는 되도록 뺌: 원래 뽑기 함수를 여러 번 굴려 겹침이 가장 적은 결과(진화·핵심 보장은 원래 함수 안에서 그대로)
 * - 분석 이벤트: 앱에 분석 SDK가 없어(개인정보 신고서 "분석 도구 없음") 기기 저장에 횟수만 쌓고 밖으로 보내지 않음.
 *   나중에 SDK를 붙이면 rerollEvents.onEvent에 연결
 * 챕터 1(GameScene.showCards)과 챕터 2(dev/defenseLevelUp)가 같이 쓰므로, 화면 코드는 각자 두고 규칙·광고·기록만 여기에.
 */
import { ads, type AdSlot } from './Ads';
import { hasAdSkip } from './AdSkip';
import { Progress } from './Progress';
import { store } from '../platform';

export const REROLL_RULES = {
  /** 선택 화면 하나에 몇 번 */
  perScreen: 1,
  /** 판당 상한(0 = 없음, 제작자 12/21: 두지 않음) */
  perRun: 0,
  /** 광고 자리: 토스는 새로고침 전용 그룹(VITE_TOSS_AD_REWARDED_REROLL, 비어 있으면 Ads.ts가 부활 그룹으로 대체), 그 밖의 플랫폼은 같은 창구 */
  slot: 'reroll' as AdSlot,
  /** 방금 나온 카드를 빼려고 다시 굴려 보는 횟수 */
  freshTries: 8,
};

export type RerollEvent = 'reroll_shown' | 'reroll_used' | 'reroll_ad_done';
const COUNT_KEY = 'dragon-force:reroll-stats';

export const rerollEvents: { onEvent: ((e: RerollEvent, data: Record<string, string | number>) => void) | null } = { onEvent: null };

/** 이벤트 기록(기기 저장 횟수 + 연결된 수집기) */
export function rerollTrack(e: RerollEvent, data: Record<string, string | number> = {}): void {
  try {
    const j = JSON.parse(store.getItem(COUNT_KEY) ?? '{}') as Record<string, number>;
    j[e] = (j[e] ?? 0) + 1;
    store.setItem(COUNT_KEY, JSON.stringify(j));
  } catch {
    /* 저장소 없음 */
  }
  rerollEvents.onEvent?.(e, data);
}

/** 기기에 쌓인 횟수(측정·QA용) */
export function rerollStats(): Record<RerollEvent, number> {
  try {
    const j = JSON.parse(store.getItem(COUNT_KEY) ?? '{}') as Record<string, number>;
    return { reroll_shown: j.reroll_shown ?? 0, reroll_used: j.reroll_used ?? 0, reroll_ad_done: j.reroll_ad_done ?? 0 };
  } catch {
    return { reroll_shown: 0, reroll_used: 0, reroll_ad_done: 0 };
  }
}

/** 이 빌드에서 버튼을 그릴지(광고 자리가 있을 때만 → 배포 웹은 숨김. 생략권도 광고 자리가 있는 빌드에서만) */
export const rerollSupported = (): boolean => ads.supported(REROLL_RULES.slot);

/** 광고 없이 바로 되는지(영구 광고 생략권) */
export const rerollFree = (): boolean => hasAdSkip(Progress.load());

/** 판 하나·화면 하나의 사용 횟수 */
export class RerollCounter {
  run = 0;
  screen = 0;
  /** 새 선택 화면이 열릴 때 */
  newScreen(): void {
    this.screen = 0;
  }
  /** 지금 버튼을 보일지 */
  canShow(): boolean {
    if (!rerollSupported()) return false;
    if (this.screen >= REROLL_RULES.perScreen) return false;
    return REROLL_RULES.perRun <= 0 || this.run < REROLL_RULES.perRun;
  }
  used(): void {
    this.run++;
    this.screen++;
  }
  /** 이 화면에서 남은 횟수(챕터 2 화면 표시 "새로고침 1/1") */
  left(): number {
    return Math.max(0, REROLL_RULES.perScreen - this.screen);
  }
}

export type RerollResult = 'ok' | 'cancelled' | 'unavailable';

/** 새로고침 요청: 생략권이면 바로, 아니면 보상형 광고를 끝까지 봤을 때만 'ok' */
export async function rerollRequest(where: string): Promise<RerollResult> {
  if (rerollFree()) {
    rerollTrack('reroll_used', { where, ad: 0 });
    return 'ok';
  }
  if (!ads.ready(REROLL_RULES.slot)) return 'unavailable';
  const r = await ads.show(REROLL_RULES.slot);
  if (r !== 'rewarded') return r === 'cancelled' ? 'cancelled' : 'unavailable';
  rerollTrack('reroll_ad_done', { where });
  rerollTrack('reroll_used', { where, ad: 1 });
  return 'ok';
}

/** 방금 나온 카드와 겹침이 가장 적은 새 선택지(roll은 원래 뽑기 함수 그대로 → 보장 규칙 유지) */
export function rerollFresh<T>(roll: () => T[], prev: readonly T[], key: (t: T) => string): T[] {
  const old = new Set(prev.map(key));
  let best: T[] | null = null;
  let bestN = Infinity;
  for (let i = 0; i < REROLL_RULES.freshTries; i++) {
    const r = roll();
    const n = r.filter((t) => old.has(key(t))).length;
    if (n < bestN) {
      best = r;
      bestN = n;
    }
    if (n === 0) break;
  }
  return best ?? roll();
}
