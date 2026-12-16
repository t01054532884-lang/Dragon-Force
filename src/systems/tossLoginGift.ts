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
