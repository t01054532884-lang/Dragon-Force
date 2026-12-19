# 구글플레이 데이터 보안 양식 근거 (2026-12-19, 개발 2팀 · 브랜치 android-play-114)

안드로이드 빌드(`VITE_PLATFORM=android`)가 실제로 보내거나 저장하는 것을 코드에서 찾아 정리했다. 콘솔 제출은 관리자팀.
"Google 공개 문서 기준"이라고 적은 줄은 우리 코드가 아니라 SDK가 하는 일이라, 제출 직전에 해당 회사의 공식 데이터 공개 페이지로 다시 확인한다.

## 1. 수집·전송하는 것
| Play 양식 항목 | 무엇 | 어디로 | 목적 | 근거(코드) |
|---|---|---|---|---|
| 기기 또는 기타 ID | Firebase 익명 사용자 ID(앱 안에서 만든 무작위 ID, 이름·메일 없음) | Google Firebase(Auth·Firestore·Functions) | 앱 기능(클라우드 저장), 계정 관리 | `src/systems/Cloud.ts`(익명 로그인, `users/{uid}`) |
| 기기 또는 기타 ID | 광고 ID(AdMob, 매니페스트에 `com.google.android.gms.permission.AD_ID`) | Google AdMob | 광고(보상형만, 비개인 맞춤 `npa: true`), 부정 클릭 방지·측정 | `src/systems/Ads.ts`, 빌드 매니페스트 |
| 앱 활동: 기타 사용자 작업 | 게임 진행 저장(드래곤·장비·재화·단계 기록 등) | Firebase Firestore `users/{uid}` | 앱 기능(기기 바꿔도 이어 하기) | `src/systems/Cloud.ts`, `firestore.rules` |
| 금융 정보: 구매 내역 | 인앱 결제 기록(상품 ID·거래 ID·지급 여부). 카드 정보는 Google Play가 처리, 앱은 받지 않음 | RevenueCat(앱 사용자 ID = Firebase 익명 ID), Firebase Functions 장부(iapCheck·iapSync·iapAck·iapRedeliver·iapHistory) | 앱 기능(결제 확인·지급·복원), 부정 방지 | `src/systems/iosPurchases.ts`(안드로이드도 같은 RevenueCat 경로), `functions/src/index.ts` |
| 앱 활동: 기타 | 쿠폰(추천 코드) 입력값 | Firebase Functions `redeemCode` | 앱 기능 | `src/systems/RedeemCode.ts` |
| (SDK) 대략적인 위치·앱 상호작용·진단·기기 ID | AdMob SDK가 IP 주소(대략 위치), 광고 노출·클릭, 진단 정보, 광고 ID·앱 세트 ID를 수집 — Google 공개 문서 기준 | Google | 광고, 분석, 부정 방지 | Google Mobile Ads SDK 데이터 공개 페이지에서 재확인 |

## 2. 수집하지 않는 것(안드로이드)
- 이름·이메일·전화번호·주소: 없음. 안드로이드에는 Apple 로그인 버튼이 없고(`canLinkApple`은 iOS만) 익명 로그인만 쓴다.
- 정밀 위치·연락처·사진·파일·마이크·카메라: 권한도 없고 쓰지 않음(빌드 매니페스트 권한: INTERNET, ACCESS_NETWORK_STATE, AD_ID, ADSERVICES 3종, BILLING, WAKE_LOCK, FOREGROUND_SERVICE — 뒤 4개 그룹은 AdMob·결제 라이브러리가 넣음).
- 분석 도구(Firebase Analytics 등)·충돌 보고(Crashlytics): 넣지 않음.
- 업데이트 확인(`public/version.json`)·원격 설정은 GitHub Pages에서 파일만 받고, 우리 쪽에 아무것도 보내지 않음.

## 3. 양식의 공통 질문
- 전송 중 암호화: 예(모두 HTTPS — Firebase·RevenueCat·AdMob).
- 삭제 요청: 앱 안 설정 → "계정 삭제"로 Firestore 저장과 계정을 지움(`Cloud.ts` deleteDoc). 웹에서 요청하는 길(삭제 안내 페이지 URL)은 Play에서 따로 요구하므로 관리자팀이 준비.
- 필수 여부: 클라우드 저장은 시작 때 자동(익명), 광고는 사용자가 "광고 보기"를 누를 때만 표시. 광고 ID는 SDK가 시작 때 읽을 수 있다.
- 제3자 "공유": Firebase·RevenueCat·AdMob은 우리 대신 처리하는 서비스 제공자. AdMob 광고 ID를 Google 광고에 쓰는 부분을 "공유"로 볼지는 Play 도움말 정의로 관리자팀이 판단.
