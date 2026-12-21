# 안드로이드 구글 로그인 (2026-12-22, 개발 2팀)

제작자 결정(관리자팀 전달): 안드로이드는 익명 게스트 계정이라 앱을 다시 깔거나 폰을 바꾸면 진행이 사라진다 → 구글 계정을 붙여 지킨다.
iOS(Apple 연결)·토스(토스 로그인)는 이번 범위가 아니다.

## 방식
- **게스트에 붙이기(Apple과 같은 방식)**: 지금 Firebase 익명 계정에 구글 자격 증명을 `linkWithCredential`로 붙인다 → UID가 그대로라 서버 기록·결제 기록·선물함이 그대로 이어진다.
- **충돌**: 그 구글 계정이 이미 다른 기록(예전 폰·재설치 전)에 붙어 있으면(`auth/credential-already-in-use`) "이 Google 계정에는 이미 저장된 기록이 있어요. 그 계정으로 바꿀까요?" 창.
  - 바꾸기: 지금 게스트 진행을 게스트 서버 기록에 올린 뒤(`cloud.flush`) 그 계정으로 로그인 → 이 기기 기록과 서버 기록이 다르면 기존 "고르기" 창(자동 덮어쓰기 없음, `docs/CLOUD.md`).
  - 취소: 지금 게스트 그대로.
- **계정 삭제**: 구글 창으로 한 번 더 확인(최근 로그인 조건) → 서버 기록 → Firebase 계정 → 기기에 남은 구글 로그인 상태 지우기 → 이 기기 저장 → 새 게스트.
- 이름·사진은 쓰지 않는다. Firebase 인증 기록에는 구글이 주는 이메일·고유 ID가 남는다(개인정보처리방침에 추가 필요 — 초안은 관리자팀 공유 폴더).

## 화면
- 첫 실행(언어 고른 뒤): `Google로 계속하기`(흰 바탕·색 G 표시) / `게스트로 시작하기`. 클라이언트 ID가 없는 빌드는 이 단계를 건너뛴다.
- 설정 → 계정: `게스트` 또는 `Google 연결됨`, [Google로 연결] 버튼. 안드로이드에서는 Apple 버튼 대신 이 버튼만 보인다.
- 문구 4개 언어(ko/en/ja/zh-TW).

## 코드
| 파일 | 내용 |
|---|---|
| `android/app/src/main/java/com/dragonforce/app/GoogleSignInPlugin.java` | 앱 안 네이티브 플러그인 `GoogleSignIn`: `signIn({serverClientId})` → `{idToken}`, `signOut()`. 구글 Credential Manager의 "Google로 로그인" 창 |
| `MainActivity.java` | 플러그인 등록 |
| `android/app/build.gradle` | `androidx.credentials:credentials:1.6.0`, `credentials-play-services-auth:1.6.0`, `com.google.android.libraries.identity.googleid:googleid:1.2.1` (버전 고정) |
| `src/systems/googleAuth.ts` | 플러그인 호출 → `GoogleAuthProvider.credential(idToken)` |
| `src/systems/Account.ts` · `Cloud.ts` | `provider: 'google'`, `canLinkGoogle` · `linkGoogle` · `switchToGoogle`, 삭제 처리 |
| `src/scenes/LobbyScene.ts` · `src/ui/onboarding.ts` | 설정 계정 칸·바꾸기 창, 첫 실행 버튼 |

**외부 플러그인 대신 직접 쓴 이유(한 줄)**: 후보 중 MIT/Apache + Capacitor 8 + 관리 중을 모두 맞는 것은 `@capacitor-firebase/authentication`뿐인데, 네이티브 Firebase(google-services.json)와 iOS 쪽 Firebase SDK까지 들어와 iOS 빌드가 바뀐다. 구글 공식 Credential Manager(androidx.credentials는 Apache 2.0, googleid·play-services-auth는 Android SDK 라이선스 — 구글 Play 서비스 공통 약관)를 70줄 플러그인으로 감싸면 안드로이드에만 들어가고 iOS 빌드는 그대로다. (`@capgo/capacitor-social-login`은 MPL-2.0, `@codetrix-studio/capacitor-google-auth`는 2024년 이후 관리 중단·Capacitor 6.)

## 설정 값
- `VITE_GOOGLE_WEB_CLIENT_ID`: Firebase → Authentication → Google → 웹 SDK 구성의 **웹** 클라이언트 ID. Codemagic 그룹 `firebase`, 개발 PC는 `.env.local`. 값은 저장소에 넣지 않는다. 없으면 버튼이 숨는다.
- 서명 키 지문(SHA-1·SHA-256, 앱 서명 키 + 업로드 키)을 Firebase 안드로이드 앱에 등록해야 로그인 창이 토큰을 준다. 제작자 콘솔 작업 순서는 관리자팀 공유 폴더 `구글로그인-제작자-콘솔작업.md`.

## 확인
- 웹 미리보기(`--mode android`): 첫 실행 버튼·설정 버튼·바꾸기 창 모양만 확인(2026-12-22, 캡처 ui-v2/google-*.jpg). 실제 로그인은 네이티브 플러그인이 있어야 해서 웹에선 안 된다.
- **남은 확인(콘솔 작업 뒤, Play 내부 테스트판)**: ① 새 게스트 → 연결 → 설정에 "Google 연결됨" ② 앱 삭제·재설치 → 게스트 → 같은 구글 계정 연결 → 바꾸기 → 예전 진행 ③ 진행이 있는 두 기기 → 고르기 창 ④ 계정 삭제 → 다음 연결 때 계정 고르기 창 ⑤ 구글 계정이 없는 폰 → "로그인하지 못했어요" 안내.
- 로컬 PC에는 JDK 21이 없어 자바 코드는 Codemagic 안드로이드 빌드에서 처음 컴파일된다.
