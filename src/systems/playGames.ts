import { registerPlugin } from '@capacitor/core';
import { bestScoreOf, leaderboardScore, withBestScore } from '../data/leaderboard';
import type { Difficulty } from '../data/economy';
import { Progress } from './Progress';
import { gcReport, GC_LEADERBOARDS } from './gameCenterReport';

/**
 * 안드로이드 랭킹(Google Play 게임즈 서비스 v2, 2026-12-22 제작자 요청 — docs/PLAY_GAMES.md). iOS gameCenter.ts와 같은 일을 한다.
 * 네이티브 쪽은 android/.../PlayGamesPlugin.java(앱 안 플러그인). 점수 계산은 iOS와 같은 함수(gcReport·leaderboardScore) → 두 플랫폼 숫자가 같다.
 * 리더보드 ID는 Play Console이 만들어 주는 값이라 환경 변수(VITE_PGS_LB_*)로만 받는다(값은 저장소에 두지 않음). 리더보드는 iOS와 같은 4개, 업적은 아직 없음.
 */
interface PlayGamesPlugin {
  isEnabled(): Promise<{ enabled: boolean }>;
  signIn(o: { interactive: boolean }): Promise<{ authenticated: boolean }>;
  submitScore(o: { leaderboardId: string; score: number }): Promise<void>;
  showLeaderboards(): Promise<void>;
}
const PlayGames = registerPlugin<PlayGamesPlugin>('PlayGames');

const env = import.meta.env;
/** iOS 리더보드 이름 → Play Console 리더보드 ID */
export const PGS_LEADERBOARDS: Record<keyof typeof GC_LEADERBOARDS, string> = {
  best: ((env.VITE_PGS_LB_BEST as string | undefined) ?? '').trim(),
  clears: ((env.VITE_PGS_LB_CLEARS as string | undefined) ?? '').trim(),
  power: ((env.VITE_PGS_LB_POWER as string | undefined) ?? '').trim(),
  level: ((env.VITE_PGS_LB_LEVEL as string | undefined) ?? '').trim(),
};
/** iOS ID(gcReport가 주는 id) → Play ID. 비어 있으면 그 리더보드는 안 보냄 */
const byGcId = new Map(Object.entries(GC_LEADERBOARDS).map(([k, gc]) => [gc as string, PGS_LEADERBOARDS[k as keyof typeof GC_LEADERBOARDS]]));
/** 저장(claimed)에 남기는 최고점 표시 — iOS 'gc:'와 따로 */
export const PGS_PREFIX = 'pgs:';

/** 이 빌드에 리더보드 ID가 하나라도 있나(없으면 랭킹 버튼을 숨김) */
export const pgsConfigured = (): boolean => Object.values(PGS_LEADERBOARDS).some((v) => v);

let enabled: boolean | null = null;
let signedIn = false;

async function isEnabled(): Promise<boolean> {
  if (enabled !== null) return enabled;
  try {
    enabled = pgsConfigured() && (await PlayGames.isEnabled()).enabled;
  } catch {
    enabled = false;
  }
  return enabled;
}

async function signIn(interactive: boolean): Promise<boolean> {
  if (!(await isEnabled())) return false;
  try {
    signedIn = (await PlayGames.signIn({ interactive })).authenticated;
  } catch (e) {
    console.warn('play games sign-in failed', e);
    signedIn = false;
  }
  return signedIn;
}

/** 앱 시작: 로그인 상태만 확인(v2는 Play 게임즈 계정으로 자동 로그인, 창은 랭킹 버튼을 누를 때만) */
export const signInQuietly = (): Promise<boolean> => signIn(false);

/** 랭킹 버튼: 'none'이면 Play 게임즈를 쓸 수 없음(안내), 'login'이면 로그인 창을 닫음 */
export async function openLeaderboard(): Promise<'leaderboard' | 'login' | 'none'> {
  if (!(await isEnabled())) return 'none';
  if (!signedIn && !(await signIn(true))) return 'login';
  try {
    await PlayGames.showLeaderboards();
    void syncProgress(); // 방금 로그인했으면 밀린 값도 보냄
    return 'leaderboard';
  } catch (e) {
    console.warn('play games open failed', e);
    return 'none';
  }
}

/** 클리어 점수: 계정 최고점보다 높을 때만(성공하면 저장 'pgs:<점수>'), 실패하면 다음 클리어 때 다시 */
export async function submitBest(score: number): Promise<'sent' | 'lower' | 'failed'> {
  const id = PGS_LEADERBOARDS.best;
  if (!id) return 'failed';
  if (score <= bestScoreOf(Progress.load().claimed, PGS_PREFIX)) return 'lower';
  if (!signedIn && !(await signIn(false))) return 'failed';
  try {
    await PlayGames.submitScore({ leaderboardId: id, score });
    const p = Progress.load();
    Progress.save({ ...p, claimed: withBestScore(p.claimed, score, PGS_PREFIX) });
    return 'sent';
  } catch (e) {
    console.warn('play games submit failed', e);
    return 'failed';
  }
}

const sent = new Map<string, number>();
let syncing = false;

/** 로비에 들어올 때: 깬 단계·최고 전투력·계정 레벨(바뀐 것만). 로그인 안 됐으면 아무것도 안 함 */
export async function syncProgress(): Promise<void> {
  if (syncing) return;
  syncing = true;
  try {
    if (!signedIn && !(await signIn(false))) return;
    for (const l of gcReport(Progress.load()).leaderboards) {
      const id = byGcId.get(l.id);
      if (!id || l.score <= 0 || (sent.get(id) ?? -1) >= l.score) continue;
      await PlayGames.submitScore({ leaderboardId: id, score: l.score });
      sent.set(id, l.score);
    }
  } catch (e) {
    console.warn('play games sync failed', e);
  } finally {
    syncing = false;
  }
}

/** 단계 클리어 뒤(결과 화면) */
export function onStageClear(o: { difficulty: Difficulty; stageId: number; remainingMs: number }): void {
  void submitBest(leaderboardScore(o.difficulty, o.stageId, o.remainingMs));
}
