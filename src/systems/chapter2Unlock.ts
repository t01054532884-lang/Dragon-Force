/**
 * 챕터 2 열기(제작자 12/21, 관리자팀 전달): 드래곤 3마리 이상 보유 + 챕터 1 쉬움 20단계 클리어.
 * 열릴 때 로비에서 "챕터 2 열림" 배너 + 선물함에 무료 드래곤 개봉권 10장(기존 이용자도 조건을 만족하면 한 번만).
 * 들어가는 길: 로비 단계 선택(챕터 1·2 전환) → 2-n → 출전 편대(FormationScene) → 전투(dev/defense startDefense).
 * 진행 기록은 Progress.ch2.cleared(깬 단계). n단계는 1이거나 n-1을 깼으면 열림.
 */
import { DRAGON_ORDER } from '../data/dragons';
import { CH2_STAGE_COUNT } from '../data/chapter2';
import { addGift } from './Mailbox';
import { Progress, type PlayerProgress } from './Progress';

export const CH2_UNLOCK = { dragons: 3, easyStage: 20, tickets: 10, giftId: 'ch2-unlock' };

export const ownedDragons = (p: PlayerProgress): number => DRAGON_ORDER.filter((id) => p.dragons[id]?.unlocked).length;

export function ch2Unlocked(p: PlayerProgress): boolean {
  return ownedDragons(p) >= CH2_UNLOCK.dragons && p.difficulty.easy.cleared.includes(CH2_UNLOCK.easyStage);
}

/** 잠겼을 때 안내 한 줄 */
export function ch2LockText(p: PlayerProgress): string {
  const st = !p.difficulty.easy.cleared.includes(CH2_UNLOCK.easyStage);
  const dr = ownedDragons(p) < CH2_UNLOCK.dragons;
  if (st && dr) return `쉬움 ${CH2_UNLOCK.easyStage}단계를 깨고 드래곤 ${CH2_UNLOCK.dragons}마리를 모으면 챕터 2가 열려요`;
  if (st) return `쉬움 ${CH2_UNLOCK.easyStage}단계를 깨면 챕터 2가 열려요`;
  return `드래곤 ${CH2_UNLOCK.dragons}마리를 모으면 챕터 2가 열려요`;
}

/** 열 수 있는 가장 높은 단계(깬 단계 + 1, 최대 20) */
export function ch2MaxOpen(p: PlayerProgress): number {
  const c = p.ch2?.cleared ?? [];
  let n = 1;
  while (n < CH2_STAGE_COUNT && c.includes(n)) n++;
  return n;
}

export const ch2StageOpen = (p: PlayerProgress, n: number): boolean => n >= 1 && n <= ch2MaxOpen(p);

/** 조건을 막 만족했으면 개봉권 10장을 선물함에(한 번만). added = 이번에 넣음 → 로비가 "챕터 2 열림" 배너 */
export function grantCh2Unlock(p: PlayerProgress, now: number): { added: boolean; progress: PlayerProgress } {
  if (!ch2Unlocked(p)) return { added: false, progress: p };
  return addGift(p, {
    id: CH2_UNLOCK.giftId, kind: 'tickets', amount: CH2_UNLOCK.tickets, title: `무료 드래곤 개봉권 ${CH2_UNLOCK.tickets}장`,
    body: '챕터 2 열림 축하 선물', source: '챕터 2 열림', sender: 'system', createdAt: now, expiresAt: null,
  });
}

/** 챕터 2 n단계 클리어 기록(저장) */
export function recordCh2Clear(n: number): void {
  const p = Progress.load();
  if (p.ch2.cleared.includes(n)) return;
  Progress.save({ ...p, ch2: { ...p.ch2, cleared: [...p.ch2.cleared, n].sort((a, b) => a - b) } });
}
