// 구글 로그인(안드로이드 앱 전용, 2026-12-22 제작자 결정 — docs/GOOGLE_LOGIN.md).
// 앱 안 네이티브 플러그인(android/.../GoogleSignInPlugin.java, 구글 Credential Manager)이 계정 고르기 창을 띄워 ID 토큰을 주면
// Firebase 자격 증명으로 바꾼다. iOS·웹·토스에는 이 플러그인이 없다(부르지 않음).
// 웹 클라이언트 ID는 빌드 환경 변수 VITE_GOOGLE_WEB_CLIENT_ID로만 받는다(값은 저장소에 두지 않음).
import { registerPlugin } from '@capacitor/core';

type AuthModule = typeof import('firebase/auth');

interface GoogleSignInPlugin {
  signIn(o: { serverClientId: string }): Promise<{ idToken: string }>;
  signOut(): Promise<void>;
}

const GoogleSignIn = registerPlugin<GoogleSignInPlugin>('GoogleSignIn');

export class GoogleCancelled extends Error {}

/** 웹 클라이언트 ID(Firebase → Authentication → Google → 웹 SDK 구성). 없으면 구글 연결 버튼을 숨긴다 */
export const googleClientId = (): string => ((import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID as string | undefined) ?? '').trim();

/** 플러그인 거절 코드 → 사용자가 닫았으면 GoogleCancelled */
export function isGoogleCancel(e: unknown): boolean {
  const code = (e as { code?: string })?.code;
  return code === 'cancelled' || /cancel/i.test(String((e as { message?: string })?.message ?? ''));
}

/** 구글 계정 고르기 창 → Firebase 자격 증명. 사용자가 닫으면 GoogleCancelled */
export async function googleCredential(A: AuthModule): Promise<import('firebase/auth').OAuthCredential> {
  let res;
  try {
    res = await GoogleSignIn.signIn({ serverClientId: googleClientId() });
  } catch (e) {
    if (isGoogleCancel(e)) throw new GoogleCancelled();
    throw e;
  }
  return A.GoogleAuthProvider.credential(res.idToken);
}

/** 계정 삭제 때 기기에 남은 구글 로그인 상태 지우기(실패해도 무시) */
export async function googleSignOut(): Promise<void> {
  try {
    await GoogleSignIn.signOut();
  } catch {
    /* 무시 */
  }
}
