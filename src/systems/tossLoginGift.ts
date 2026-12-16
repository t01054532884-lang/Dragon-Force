import type { Gift } from './Mailbox';

// 1.1.3 토스 로그인 첫 보상(기획서 3-1, 관리자팀 Q2: 루비 100 승인). 플랫폼과 무관한 순수 규칙만 — 테스트용.
// 토스 SDK 호출은 tossLogin.ts(토스 빌드에서만 불러옴).

export const TOSS_LOGIN_RUBIES = 100;
export const TOSS_LOGIN_GIFT_ID = 'toss-login:first';

/** 선물함에 넣을 보상(같은 id는 한 번만 — Mailbox.addGift가 막음). 만료 없음 */
export const tossLoginGift = (now: number): Gift => ({
  id: TOSS_LOGIN_GIFT_ID,
  kind: 'rubies',
  amount: TOSS_LOGIN_RUBIES,
  title: '토스 로그인 첫 보상',
  source: '토스로 로그인',
  sender: 'system',
  createdAt: now,
  expiresAt: null,
});

/**
 * "토스로 로그인하고 시작하기" 버튼을 보일지: 빌드 스위치(VITE_TOSS_LOGIN=1 — 콘솔 토스 로그인 신청·검수가 끝난 뒤 켬)와
 * 토스 앱이 로그인 기능을 지원하는지 둘 다.
 */
export const tossLoginShown = (flag: string | undefined, supported: boolean): boolean => flag === '1' && supported;

// ── 서버 판단(functions/src/index.ts tossLoginReward와 같이 씀, 관리자팀 2026-12-17 '가' 확정) ──
// 1차: 앱이 보낸 인증 코드를 토스 서버와 교환하지 않고(mTLS 교환은 콘솔 문서 확인 뒤 2차), 아래 두 가지만 서버에서 막는다.
//  - 같은 uid는 한 번만(장부 tossLoginRewards/{uid})
//  - 같은 authorizationCode는 다시 못 씀(tossLoginCodes/{코드 sha256} — 원문 코드는 저장하지 않음)

export type TossLoginRewardDecision = 'grant' | 'already' | 'code-used';

/** 인증 코드 모양 확인(빈 값·너무 긴 값·문자열이 아닌 값 거절) */
export const validTossAuthCode = (code: unknown): code is string =>
  typeof code === 'string' && code.length > 0 && code.length <= 1024 && !/\s/.test(code);

/** 장부 상태로 지급 여부 결정. 이미 받은 계정이 먼저(같은 코드로 다시 눌러도 '이미 받음') */
export function tossLoginRewardDecision(rewarded: boolean, codeUsed: boolean): TossLoginRewardDecision {
  if (rewarded) return 'already';
  if (codeUsed) return 'code-used';
  return 'grant';
}
