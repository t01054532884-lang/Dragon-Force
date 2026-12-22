/**
 * 챕터 2 난이도(쉬움/어려움) — 화면 쪽 연결 파일(개발 2팀, 12/22 관리자팀: 어려움 20단계 첫 출시 포함).
 * 로비 탭·잠금 줄·열림 알림·결과 화면은 이 파일만 부른다.
 *
 * ⚠ 지금은 임시 본문: 1팀의 난이도 데이터·저장 커밋 전이라
 *   - 어려움 탭은 화면 시험(?dev=1&ch2hard=1)에서만 보인다(CH2_HARD_SHOWN). 출시 화면에는 아직 안 나옴
 *   - 여는 단계 = 쉬움 2-10 클리어 뒤(확정) — 1팀 상수 CH2_HARD_UNLOCK_AT을 읽게 바꾼다
 *   - 어려움 단계 진행은 저장이 없어 1단계만 열린 것으로 보여 준다
 * 1팀 커밋이 나오면 아래 함수의 본문만 1팀 함수로 바꾸면 된다(화면 코드는 그대로).
 *
 * 연결 때 바꿀 이름(1팀 12/22 확정, 여는 단계 10도 확정):
 *   Ch2Diff                 → data/chapter2.ts  Ch2Diff
 *   CH2_HARD_UNLOCK_AT      → systems/chapter2Unlock.ts  CH2_HARD_UNLOCK_AT
 *   ch2HardOpen(p)          → ch2HardUnlocked(p)
 *   ch2DiffStageOpen(p,d,n) → ch2StageOpen(p, n, d)
 *   ch2DiffMaxOpen(p,d)     → ch2MaxOpen(p, d)
 *   ch2HardNoticeDue / markCh2HardNotice → ch2HardOpenBanner(p) / markCh2HardOpenSeen(p)(mailbox.granted에 남김, 기기 사이 동기화 — 로비에서 Progress.save)
 *   ch2HardShown()          → 지우고 늘 true
 *   결과 화면: defense.ts showDefenseResult 호출에 diff 한 줄(1팀 파일, 연결 때 1팀과 함께) · 편대 { stage, diff }는 이미 넘김
 */
import { DIFFICULTY_LABEL } from '../data/economy';
import { CH2_STAGE_COUNT } from '../data/chapter2';
import { ch2MaxOpen, ch2StageOpen } from '../systems/chapter2Unlock';
import { markTip, tipSeen } from '../systems/Settings';
import type { PlayerProgress } from '../systems/Progress';

export type Ch2Diff = 'easy' | 'hard';
export const CH2_DIFFS: readonly Ch2Diff[] = ['easy', 'hard'];
export const ch2DiffLabel = (d: Ch2Diff): string => DIFFICULTY_LABEL[d];

/** 어려움을 여는 쉬움 단계(2-n 클리어 뒤, 확정 10). 1팀 상수로 바꿀 자리 */
export const CH2_HARD_UNLOCK_AT = 10;

/** [임시] 어려움 탭을 보일지: 1팀 연결 전에는 화면 시험에서만 */
export function ch2HardShown(): boolean {
  if (typeof location === 'undefined') return false;
  const q = new URLSearchParams(location.search);
  return q.has('dev') && q.has('ch2hard');
}

/** 어려움이 열렸는지 — [임시] 쉬움 2-CH2_HARD_UNLOCK_AT을 깼으면 */
export function ch2HardOpen(p: PlayerProgress): boolean {
  return (p.ch2?.cleared ?? []).includes(CH2_HARD_UNLOCK_AT);
}

/** 잠긴 어려움 탭을 눌렀을 때 한 줄 */
export const ch2HardLockText = (): string => `쉬움 2-${CH2_HARD_UNLOCK_AT}을 깨면 어려움이 열려요`;

/** 난이도별 n단계가 열렸는지 — [임시] 어려움은 저장이 없어 1단계만 */
export function ch2DiffStageOpen(p: PlayerProgress, d: Ch2Diff, n: number): boolean {
  if (d === 'easy') return ch2StageOpen(p, n);
  return ch2HardOpen(p) && n === 1;
}

/** 난이도별 열 수 있는 가장 높은 단계 — [임시] 어려움은 1 */
export function ch2DiffMaxOpen(p: PlayerProgress, d: Ch2Diff): number {
  return d === 'easy' ? ch2MaxOpen(p) : 1;
}

/** 난이도별 깬 단계 수 — [임시] 어려움은 저장이 없어 0 (연결: p.ch2.hard) */
export function ch2DiffCleared(p: PlayerProgress, d: Ch2Diff): number {
  return d === 'easy' ? new Set(p.ch2?.cleared ?? []).size : 0;
}

/** 권장 편대 전투력 — 연결 때 ch2Stage(n, diff).recCp(어려움 2-1 = 90,000). 지금은 로비가 쉬움 값을 씀 */
export const ch2DiffStageCount = (_d: Ch2Diff): number => CH2_STAGE_COUNT;

/** 어려움 열림 알림(로비 팝업 한 번, 이 기기 기준) */
const NOTICE_TIP = 'ch2-hard-open';
export const ch2HardNoticeDue = (p: PlayerProgress): boolean => ch2HardShown() && ch2HardOpen(p) && !tipSeen(NOTICE_TIP);
export const markCh2HardNotice = (): void => markTip(NOTICE_TIP);
