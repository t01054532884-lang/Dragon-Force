/**
 * 챕터 2 난이도(쉬움/어려움) — 화면 쪽 연결 파일(개발 2팀, 12/22 관리자팀: 어려움 20단계 첫 출시 포함).
 * 로비 탭·잠금 줄·열림 알림·결과 화면은 이 파일만 부른다. 규칙·저장은 모두 1팀 함수(data/chapter2.ts · systems/chapter2Unlock.ts)를 그대로 읽는다.
 * - 어려움 탭: 챕터 2가 열린 이용자에게 늘 보임(잠겨 있으면 "어려움 잠김", 누르면 안내 한 줄)
 * - 열림 = 쉬움 2-CH2_HARD_UNLOCK_AT 클리어(1팀 ch2HardUnlocked), 단계 진행은 난이도별 저장(Progress.ch2.hard)
 * - 열림 알림: 1팀 ch2HardOpenBanner / markCh2HardOpenSeen(mailbox.granted에 남김 → 기기를 바꿔도 한 번만)
 */
import { CH2_DIFF_LABEL, CH2_DIFFS as DIFFS, CH2_STAGE_COUNT, ch2Stage, type Ch2Diff } from '../data/chapter2';
import { CH2_HARD_UNLOCK_AT, ch2HardOpenBanner, ch2HardUnlocked, ch2MaxOpen, ch2Save, ch2StageOpen, markCh2HardOpenSeen } from '../systems/chapter2Unlock';
import type { PlayerProgress } from '../systems/Progress';

export type { Ch2Diff };
export const CH2_DIFFS: readonly Ch2Diff[] = DIFFS;
export const ch2DiffLabel = (d: Ch2Diff): string => CH2_DIFF_LABEL[d];
export { CH2_HARD_UNLOCK_AT };

/** 어려움이 열렸는지(쉬움 2-10 클리어) */
export const ch2HardOpen = (p: PlayerProgress): boolean => ch2HardUnlocked(p);

/** 잠긴 어려움 탭을 눌렀을 때 한 줄 */
export const ch2HardLockText = (): string => `쉬움 2-${CH2_HARD_UNLOCK_AT}을 깨면 어려움이 열려요`;

/** 난이도별 n단계가 열렸는지 */
export const ch2DiffStageOpen = (p: PlayerProgress, d: Ch2Diff, n: number): boolean => ch2StageOpen(p, n, d);

/** 난이도별 열 수 있는 가장 높은 단계(어려움이 잠겨 있으면 1을 보여 줌 — 1팀 ch2MaxOpen은 0) */
export const ch2DiffMaxOpen = (p: PlayerProgress, d: Ch2Diff): number => Math.max(1, ch2MaxOpen(p, d));

/** 난이도별 깬 단계 수 */
export const ch2DiffCleared = (p: PlayerProgress, d: Ch2Diff): number => new Set(ch2Save(p, d).cleared).size;

/** 권장 편대 전투력(1팀 값: 어려움 = 쉬움 × CH2_DIFF.hard.recMult) */
export const ch2DiffRecCp = (n: number, d: Ch2Diff): number => ch2Stage(n, d).recCp;

export const ch2DiffStageCount = (_d: Ch2Diff): number => CH2_STAGE_COUNT;

/** 어려움 열림 알림(로비 팝업 한 번, 계정 기준) */
export const ch2HardNoticeDue = (p: PlayerProgress): boolean => ch2HardOpenBanner(p);
export const markCh2HardNotice = (p: PlayerProgress): PlayerProgress => markCh2HardOpenSeen(p);
