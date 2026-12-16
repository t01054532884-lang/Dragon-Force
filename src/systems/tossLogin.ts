import { TossAuth } from '@apps-in-toss/web-framework';
import { cloud } from './Cloud';
import { addGift } from './Mailbox';
import { Progress } from './Progress';
import { tossLoginGift } from './tossLoginGift';

// 1.1.3 "토스로 로그인하고 시작하기"(기획서 3-1, 토스 빌드에서만 불러옴).
// 토스 로그인 창 → 받은 인증 코드를 서버(tossLoginReward)에 보내 계정당 한 번만 보상 기록 → 선물함에 루비 100.
// 진행 저장은 지금처럼 토스 게임 키 계정 그대로(로그인해도 다른 계정이 되지 않음).

export type TossLoginResult = 'ok' | 'already' | 'cancelled' | 'failed';

export async function tossLoginAndReward(now = Date.now()): Promise<TossLoginResult> {
  let auth: { authorizationCode: string; referrer: string };
  try {
    auth = await TossAuth.login();
  } catch (e) {
    console.warn('토스 로그인 창 실패·취소', e);
    return 'cancelled';
  }
  if (!auth?.authorizationCode) return 'cancelled';
  try {
    const r = await cloud.call<{ granted: boolean }>('tossLoginReward', { authorizationCode: auth.authorizationCode, referrer: auth.referrer });
    if (!r?.granted) return 'already';
    const g = addGift(Progress.load(), tossLoginGift(now));
    if (g.added) Progress.save(g.progress);
    return 'ok';
  } catch (e) {
    console.warn('토스 로그인 보상 실패', e);
    return 'failed';
  }
}

/** 토스 앱이 로그인 기능을 지원하는 버전인지(로그인 자체에는 버전 표시가 없어 같은 묶음의 isIntegrated로 판단) */
export function tossLoginSupported(): boolean {
  try {
    return TossAuth.isIntegrated.isSupported();
  } catch {
    return false;
  }
}
