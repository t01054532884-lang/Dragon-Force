import { getTossShareLink, grantPromotionRewardForGame, isMinVersionSupported, openGameCenterLeaderboard, Review, share, submitGameCenterLeaderBoardScore } from '@apps-in-toss/web-framework';
import type { Difficulty } from '../data/economy';
import { bestScoreOf, leaderboardScore, REVIEW_AT, REVIEW_KEY, withBestScore } from '../data/leaderboard';
import { promoReady, TOSS_PROMO, type PromoId } from '../data/promo';
import { cloud } from './Cloud';
import { Progress } from './Progress';

// 앱인토스 노출 개선(관리자팀 승인 2026-12-03, docs/TOSS_GROWTH.md) — 토스 빌드에서만 불러온다(장면은 VITE_PLATFORM === 'toss'일 때만 import).
// 1) 리더보드: 클리어마다 점수 계산 → 계정 최고점보다 높을 때만 제출 · 로비 '랭킹'
// 2) 리뷰 요청: 쉬움 3단계 첫 클리어 결과 화면 1.5초 뒤 1번(보상·화면 흐름과 묶지 않음)
// 3) 친구 초대 공유: 토스 공유 링크 + 공유 창(보상 없음)
// 4) 프로모션(토스 포인트): 쉬움 1단계 첫 클리어 = 튜토리얼 완료. 코드가 비어 있으면 아무것도 안 함

const APP_LINK = 'intoss://dragon-force';
/** 공유 미리보기 이미지(GitHub Pages, public/og/share.png 1200×630) */
export const OG_IMAGE = 'https://t01054532884-lang.github.io/Dragon-Force/og/share.png';

const ver = (v: `${number}.${number}.${number}`): boolean => {
  try {
    return isMinVersionSupported({ android: v, ios: v });
  } catch {
    return false;
  }
};

/** 리더보드를 쓸 수 있는 토스앱인지(5.221.0+) */
export const leaderboardSupported = (): boolean => ver('5.221.0');

export function openLeaderboard(): void {
  void openGameCenterLeaderboard().catch((e) => console.warn('leaderboard open failed', e));
}

const addClaim = (keyOrList: (c: readonly string[]) => string[]) => {
  const p = Progress.load();
  Progress.save({ ...p, claimed: keyOrList(p.claimed) });
};

/**
 * 클리어마다 이번 점수와 계정 최고점 중 높은 쪽을 제출(1.1.2, 12/13 제작자: 토스 랭킹 40명 → 10명).
 * 예전에는 최고점을 넘을 때만 보내서, 토스 쪽 랭킹이 비워지면 기존 유저가 기록을 새로 깨기 전까지 다시 올라오지 않았다.
 * 토스는 높은 점수를 남기므로 같은 점수를 다시 보내도 손해가 없다. 새 최고점이 성공하면 기록(실패하면 다음 클리어 때 다시).
 */
export async function submitBest(score: number): Promise<'sent' | 'resent' | 'unsupported' | 'failed'> {
  if (!leaderboardSupported()) return 'unsupported';
  const best = bestScoreOf(Progress.load().claimed);
  const send = Math.max(score, best);
  if (send <= 0) return 'failed';
  try {
    const r = await submitGameCenterLeaderBoardScore({ score: String(send) });
    if (r?.statusCode === 'SUCCESS') {
      if (send > best) {
        addClaim((c) => withBestScore(c, send));
        return 'sent';
      }
      return 'resent';
    }
    console.warn('leaderboard submit', r?.statusCode);
  } catch (e) {
    console.warn('leaderboard submit failed', e);
  }
  return 'failed';
}

/** 리뷰 요청(계정당 1번 — 묻기 전에 '물었음'을 먼저 저장) */
export async function askReviewOnce(): Promise<void> {
  if (Progress.load().claimed.includes(REVIEW_KEY)) return;
  addClaim((c) => [...c, REVIEW_KEY]);
  try {
    if (Review.request.isSupported()) await Review.request();
  } catch (e) {
    console.warn('review request failed', e);
  }
}

/** 친구 초대 공유: 토스 공유 링크를 만들어 공유 창으로 */
export async function shareInvite(message: string): Promise<boolean> {
  try {
    const link = await getTossShareLink(APP_LINK, OG_IMAGE);
    await share({ message: `${message}\n${link}` });
    return true;
  } catch (e) {
    console.warn('share failed', e);
    return false;
  }
}

/**
 * 프로모션 지급(계정당 1번): 서버 promoClaim이 먼저 잡아 준 뒤에만 SDK로 지급 → 결과를 promoDone으로 기록.
 * 코드가 비어 있으면(승인 전) 아무것도 안 함. 성공하면 안내 문구를 돌려준다.
 */
export async function grantPromo(id: PromoId): Promise<string | null> {
  const def = TOSS_PROMO[id];
  if (!promoReady(def)) return null;
  try {
    const c = await cloud.call<{ ok: boolean }>('promoClaim', { code: def.code });
    if (!c.ok) return null;
    const result = await grantPromotionRewardForGame({ params: { promotionCode: def.code, amount: def.amount } });
    const r = await cloud.call<{ status: string }>('promoDone', { code: def.code, result: result ?? null });
    return r.status === 'done' ? `${def.label}! 토스 포인트 ${def.amount.toLocaleString()}원을 받았어요` : null;
  } catch (e) {
    console.warn('promo failed (retry later if allowed)', e);
    return null;
  }
}

/**
 * 단계 클리어 뒤(결과 화면): 리더보드 · 리뷰 · 프로모션.
 * firstClear = 이번 판 전에 그 난이도·단계를 깬 적이 없음(정산 전에 확인).
 */
export function onStageClear(o: { difficulty: Difficulty; stageId: number; remainingMs: number; firstClear: boolean }, toast: (msg: string) => void): void {
  void submitBest(leaderboardScore(o.difficulty, o.stageId, o.remainingMs));
  if (o.firstClear && o.difficulty === REVIEW_AT.difficulty && o.stageId === REVIEW_AT.stageId) setTimeout(() => void askReviewOnce(), 1500);
  if (o.firstClear && o.difficulty === 'easy' && o.stageId === 1) void grantPromo('tutorial').then((m) => m && toast(m));
}
