import { registerPlugin } from '@capacitor/core';
import { bestScoreOf, GC_LEADERBOARD_ID, GC_PREFIX, leaderboardScore, withBestScore } from '../data/leaderboard';
import type { Difficulty } from '../data/economy';
import { Progress } from './Progress';

/**
 * iOS 게임센터 리더보드(1.1.0 제작자 12/10): 토스와 같은 점수(leaderboardScore)로 제출, 로비 '랭킹' 버튼에서 게임센터 화면.
 * 네이티브 쪽은 ios/App/App/SceneDelegate.swift의 GameCenterPlugin(앱 안 플러그인, 외부 패키지 없음).
 * - 시작 때 조용히 로그인(로그인 화면은 랭킹 버튼을 누를 때만)
 * - 계정 최고점보다 높을 때만 제출(성공하면 저장 claimed 'gc:<점수>'), 실패하면 다음 클리어 때 다시
 */
interface GameCenterPlugin {
  signIn(): Promise<{ authenticated: boolean }>;
  submitScore(o: { leaderboardId: string; score: number }): Promise<void>;
  showLeaderboard(o: { leaderboardId: string }): Promise<{ shown: 'leaderboard' | 'login' | 'none' }>;
}
const GameCenter = registerPlugin<GameCenterPlugin>('GameCenter');

let signedIn = false;

export async function signInQuietly(): Promise<boolean> {
  try {
    signedIn = (await GameCenter.signIn()).authenticated;
  } catch (e) {
    console.warn('game center sign-in failed', e);
    signedIn = false;
  }
  return signedIn;
}

/** 랭킹 버튼: 'none'이면 게임센터가 꺼져 있음(설정에서 켜 달라고 안내) */
export async function openLeaderboard(): Promise<'leaderboard' | 'login' | 'none'> {
  try {
    return (await GameCenter.showLeaderboard({ leaderboardId: GC_LEADERBOARD_ID })).shown;
  } catch (e) {
    console.warn('game center open failed', e);
    return 'none';
  }
}

export async function submitBest(score: number): Promise<'sent' | 'lower' | 'failed'> {
  if (score <= bestScoreOf(Progress.load().claimed, GC_PREFIX)) return 'lower';
  if (!signedIn && !(await signInQuietly())) return 'failed';
  try {
    await GameCenter.submitScore({ leaderboardId: GC_LEADERBOARD_ID, score });
    const p = Progress.load();
    Progress.save({ ...p, claimed: withBestScore(p.claimed, score, GC_PREFIX) });
    return 'sent';
  } catch (e) {
    console.warn('game center submit failed', e);
    return 'failed';
  }
}

/** 단계 클리어 뒤(결과 화면) */
export function onStageClear(o: { difficulty: Difficulty; stageId: number; remainingMs: number }): void {
  void submitBest(leaderboardScore(o.difficulty, o.stageId, o.remainingMs));
}
