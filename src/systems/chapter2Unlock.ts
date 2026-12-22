/**
 * 챕터 2 열기(제작자 12/21, 관리자팀 전달): 드래곤 3마리 이상 보유 + 챕터 1 쉬움 20단계 클리어.
 * 쉬움 20을 깨면 선물함에 무료 드래곤 개봉권 10장(드래곤 수 상관없이 한 번만, 12/22). 열릴 때 로비에서 "챕터 2 열림" 배너 한 번.
 * 들어가는 길: 로비 단계 선택(챕터 1·2 전환) → 2-n → 출전 편대(FormationScene) → 전투(dev/defense startDefense).
 * 진행 기록은 Progress.ch2.cleared(깬 단계). n단계는 1이거나 n-1을 깼으면 열림.
 */
import { DRAGON_ORDER } from '../data/dragons';
import { CH2_STAGE_COUNT, type Ch2Diff } from '../data/chapter2';
import { addGift } from './Mailbox';
import { Progress, type Ch2DiffSave, type PlayerProgress } from './Progress';

export const CH2_UNLOCK = { dragons: 3, easyStage: 20, tickets: 10, giftId: 'ch2-unlock' };
/** 제작자 12/22 C안: 쉬움 20을 깼는데 드래곤이 1마리뿐이면 영웅 정수 1개 더(개봉권과 따로 판정, 계정당 한 번) */
export const CH2_ESSENCE = { giftId: 'ch2-unlock-essence', amount: 1, maxDragons: 1 };

export const ownedDragons = (p: PlayerProgress): number => DRAGON_ORDER.filter((id) => p.dragons[id]?.unlocked).length;

export function ch2Unlocked(p: PlayerProgress): boolean {
  return ownedDragons(p) >= CH2_UNLOCK.dragons && ch2EasyCleared(p);
}

/** 잠겼을 때 안내 한 줄 */
export function ch2LockText(p: PlayerProgress): string {
  const st = !p.difficulty.easy.cleared.includes(CH2_UNLOCK.easyStage);
  const dr = ownedDragons(p) < CH2_UNLOCK.dragons;
  if (st && dr) return `쉬움 ${CH2_UNLOCK.easyStage}단계를 깨고 드래곤 ${CH2_UNLOCK.dragons}마리를 모으면 챕터 2가 열려요`;
  if (st) return `쉬움 ${CH2_UNLOCK.easyStage}단계를 깨면 챕터 2가 열려요`;
  return `드래곤 ${CH2_UNLOCK.dragons}마리를 모으면 챕터 2가 열려요`;
}

/** 어려움 여는 시점(제작자 12/22: 쉬움 2-10을 깨면 어려움 2-1부터 차례로). 값은 [임시], 이름 · 위치는 확정(2팀 화면이 씀) */
export const CH2_HARD_UNLOCK_AT = 10;
/** 어려움 열림 배너를 이미 띄움(granted, 기기 사이 동기화) */
export const CH2_HARD_OPEN_SEEN = 'ch2-hard-open-seen';

/** 난이도 한 개의 기록(쉬움은 예전 칸 그대로, 어려움은 ch2.hard) */
export function ch2Save(p: PlayerProgress, diff: Ch2Diff): Ch2DiffSave {
  if (diff === 'hard') return { cleared: p.ch2?.hard?.cleared ?? [], chests: p.ch2?.hard?.chests ?? [], reach: p.ch2?.hard?.reach ?? [] };
  return { cleared: p.ch2?.cleared ?? [], chests: p.ch2?.chests ?? [], reach: p.ch2?.reach ?? [] };
}
/** 난이도 한 개의 기록을 바꿔 넣기 */
export function withCh2Save(p: PlayerProgress, diff: Ch2Diff, v: Ch2DiffSave): PlayerProgress {
  if (diff === 'hard') return { ...p, ch2: { ...p.ch2, hard: v } };
  return { ...p, ch2: { ...p.ch2, cleared: v.cleared, chests: v.chests, reach: v.reach } };
}

/** 어려움 열림: 챕터 2가 열려 있고 쉬움 2-CH2_HARD_UNLOCK_AT을 깸 */
export const ch2HardUnlocked = (p: PlayerProgress): boolean => ch2Unlocked(p) && (p.ch2?.cleared ?? []).includes(CH2_HARD_UNLOCK_AT);
/** 어려움이 열렸는데 아직 배너를 안 봄 → 로비에서 한 번 */
export const ch2HardOpenBanner = (p: PlayerProgress): boolean => ch2HardUnlocked(p) && !p.mailbox.granted.includes(CH2_HARD_OPEN_SEEN);
export const markCh2HardOpenSeen = (p: PlayerProgress): PlayerProgress =>
  p.mailbox.granted.includes(CH2_HARD_OPEN_SEEN) ? p : { ...p, mailbox: { ...p.mailbox, granted: [...p.mailbox.granted, CH2_HARD_OPEN_SEEN] } };

/** 열 수 있는 가장 높은 단계(깬 단계 + 1, 최대 20). 어려움이 잠겨 있으면 0 */
export function ch2MaxOpen(p: PlayerProgress, diff: Ch2Diff = 'easy'): number {
  if (diff === 'hard' && !ch2HardUnlocked(p)) return 0;
  const c = ch2Save(p, diff).cleared;
  let n = 1;
  while (n < CH2_STAGE_COUNT && c.includes(n)) n++;
  return n;
}

export const ch2StageOpen = (p: PlayerProgress, n: number, diff: Ch2Diff = 'easy'): boolean => n >= 1 && n <= ch2MaxOpen(p, diff);

/**
 * 쉬움 20단계를 깨면 드래곤 수와 상관없이 개봉권 10장을 선물함에(한 번만, 관리자팀 12/22: 2마리 이하는 3마리를 모을 길이 없었음).
 * 그때 아직 잠겨 있으면 granted에 CH2_OPEN_WAIT를 남겨, 나중에 3마리가 되는 순간 '챕터 2 열림' 배너를 띄운다.
 */
export const CH2_OPEN_WAIT = 'ch2-open-wait';
/** '챕터 2 열림' 배너를 이미 띄움(granted에 남김, 기기 사이 동기화) */
export const CH2_OPEN_SEEN = 'ch2-open-seen';

export const ch2EasyCleared = (p: PlayerProgress): boolean => p.difficulty.easy.cleared.includes(CH2_UNLOCK.easyStage);

/**
 * 쉬움 20 클리어 선물. added = 무엇이든 새로 넣음(저장 필요), ticketsAdded = 개봉권을 이번에 넣음(배너 판정용).
 * 영웅 정수는 개봉권을 받았는지와 상관없이 "지금 1마리 + 정수 기록 없음"이면 넣는다(이미 개봉권만 받은 저장도).
 */
export function grantCh2Unlock(p: PlayerProgress, now: number): { added: boolean; ticketsAdded: boolean; progress: PlayerProgress } {
  if (!ch2EasyCleared(p)) return { added: false, ticketsAdded: false, progress: p };
  const lone = ownedDragons(p) <= CH2_ESSENCE.maxDragons;
  const t = grantCh2Tickets(p, now);
  if (!lone) return { added: t.added, ticketsAdded: t.added, progress: t.progress };
  const e = addGift(t.progress, {
    id: CH2_ESSENCE.giftId, kind: 'epicEssence', amount: CH2_ESSENCE.amount, title: `영웅 드래곤 정수 ${CH2_ESSENCE.amount}개`,
    body: '챕터 2 편대를 꾸릴 수 있게 드리는 선물이에요', source: '쉬움 20단계 클리어 선물', sender: 'system', createdAt: now, expiresAt: null,
  });
  return { added: t.added || e.added, ticketsAdded: t.added, progress: e.progress };
}

function grantCh2Tickets(p: PlayerProgress, now: number): { added: boolean; progress: PlayerProgress } {
  const open = ch2Unlocked(p);
  const r = addGift(p, {
    id: CH2_UNLOCK.giftId, kind: 'tickets', amount: CH2_UNLOCK.tickets, title: `무료 드래곤 개봉권 ${CH2_UNLOCK.tickets}장`,
    body: open ? '챕터 2 열림 축하 선물' : `드래곤 ${CH2_UNLOCK.dragons}마리를 모으면 챕터 2가 열려요`,
    source: open ? '챕터 2 열림' : '쉬움 20단계 클리어 선물', sender: 'system', createdAt: now, expiresAt: null,
  });
  if (!r.added || open) return r;
  return { added: true, progress: { ...r.progress, mailbox: { ...r.progress.mailbox, granted: [...r.progress.mailbox.granted, CH2_OPEN_WAIT] } } };
}

/**
 * 로비 '챕터 2 열림' 배너를 띄울지. 개봉권을 이번에 넣었으면 tickets: true(선물함 안내 문구).
 * - 열려 있고 이번에 선물을 넣음 → 배너(예전과 같음)
 * - 잠긴 채 선물을 먼저 받았다가(CH2_OPEN_WAIT) 이제 열림 → 배너 한 번
 * - 예전 판에서 열림과 함께 선물을 받은 사람은 이미 배너를 봤으므로 안 띄움
 */
export function ch2OpenBanner(p: PlayerProgress, justAdded: boolean): { show: boolean; tickets: boolean } {
  if (!ch2Unlocked(p)) return { show: false, tickets: false };
  const g = p.mailbox.granted;
  if (g.includes(CH2_OPEN_SEEN)) return { show: false, tickets: false };
  if (justAdded && !g.includes(CH2_OPEN_WAIT)) return { show: true, tickets: true };
  if (g.includes(CH2_OPEN_WAIT)) return { show: true, tickets: false };
  return { show: false, tickets: false };
}

export const markCh2OpenSeen = (p: PlayerProgress): PlayerProgress =>
  p.mailbox.granted.includes(CH2_OPEN_SEEN) ? p : { ...p, mailbox: { ...p.mailbox, granted: [...p.mailbox.granted, CH2_OPEN_SEEN] } };

/** 챕터 2 n단계 클리어 기록(저장) */
export function recordCh2Clear(n: number, diff: Ch2Diff = 'easy'): void {
  const p = Progress.load();
  const v = ch2Save(p, diff);
  if (v.cleared.includes(n)) return;
  Progress.save(withCh2Save(p, diff, { ...v, cleared: [...v.cleared, n].sort((a, b) => a - b) }));
}
