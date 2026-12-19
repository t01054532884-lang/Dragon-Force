import { ads, type AdSlot } from './Ads';
import { withTx, type PlayerProgress, type Result } from './Progress';

/** 영구 광고 생략권을 가졌나(결제 서버가 검증한 구매만 저장에 true) */
export const hasAdSkip = (p: PlayerProgress): boolean => p.adSkip === true;

/**
 * 그 자리 보상을 지금 받을 수 있나: 생략권이 있으면 광고 준비와 상관없이(그 빌드에 광고 자리가 있을 때만 → 웹은 그대로 없음),
 * 없으면 광고가 지금 준비됐을 때만.
 */
export const adRewardReady = (p: PlayerProgress, slot: AdSlot): boolean => (hasAdSkip(p) ? ads.supported(slot) : ads.ready(slot));

/**
 * 비소모품 계정 이전(2026-12-20): 다른 계정이 같은 거래를 복원해 가져가면 이 계정에서 권한만 뺀다.
 * 루비 패스는 받은 칸 기록(claimed)을 그대로 둔다(다시 옮겨 와도 같은 칸을 두 번 받지 않게). 바뀐 게 없으면 'none'
 */
export function revokeTransferred(p: PlayerProgress, kind: string): Result {
  if (kind === 'adskip' && p.adSkip) return { ok: true, progress: { ...p, adSkip: false } };
  if (kind === 'rubypass' && p.rubyPass.owned) return { ok: true, progress: { ...p, rubyPass: { ...p.rubyPass, owned: false } } };
  return { ok: false, reason: 'none' };
}

/** 결제 서버가 검증한 생략권 구매만 반영(같은 거래 한 번, 계정당 1번) */
export function grantVerifiedAdSkip(p: PlayerProgress, transactionId: string): Result {
  if (hasAdSkip(p)) return { ok: false, reason: 'owned' };
  return withTx(p, `adskip:${transactionId}`, () => ({ ok: true, progress: { ...p, adSkip: true } }));
}
